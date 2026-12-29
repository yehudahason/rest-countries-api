// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./index.css", import.meta.url), "utf8");

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]+)\\}`, "m"));
  if (!match) throw new Error(`Missing CSS rule: ${selector}`);
  return match[1];
}

function declaration(rule: string, property: string): string {
  const match = rule.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`));
  if (!match) throw new Error(`Missing CSS declaration: ${property}`);
  return match[1].trim();
}

function luminance(color: string): number {
  const hex = color.slice(1);
  const full = hex.length === 3 ? hex.split("").map((channel) => channel.repeat(2)).join("") : hex;
  const [r, g, b] = full.match(/../g)!.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe("Accessibility CSS", () => {
  const focusSelector = ":where(a, button, input, select, [tabindex]):focus-visible";

  it("applies a visible two-color focus ring to all interactive element types in both themes", () => {
    const light = cssRule(focusSelector);
    const dark = cssRule(`.dark ${focusSelector}`);
    expect(declaration(light, "outline")).toMatch(/^3px solid #[0-9a-f]+$/i);
    expect(declaration(light, "outline-offset")).toBe("3px");
    const lightOutline = declaration(light, "outline").match(/#[0-9a-f]+/i)![0];
    const lightRing = declaration(light, "box-shadow").match(/#[0-9a-f]+/i)![0];
    const darkOutline = declaration(dark, "outline-color");
    const darkRing = declaration(dark, "box-shadow").match(/#[0-9a-f]+/i)![0];
    expect(contrast(lightOutline, lightRing)).toBeGreaterThanOrEqual(3);
    expect(contrast(darkOutline, darkRing)).toBeGreaterThanOrEqual(3);
  });

  it("shows the skip link when it receives focus", () => {
    expect(declaration(cssRule(".skip-link"), "transform")).toContain("translateY");
    expect(declaration(cssRule(".skip-link:focus"), "transform")).toBe("none");
  });

  it("keeps the footer text and links legible against their light and dark backgrounds", () => {
    const darkBackground = css.match(/--color-blue-950:\s*(#[0-9a-f]+)/i)![1];
    for (const [selector, background] of [
      [".attribution", "#f3f4f6"],
      [".attribution a", "#f3f4f6"],
      [".dark .attribution", darkBackground],
      [".dark .attribution a", darkBackground],
    ]) {
      expect(contrast(declaration(cssRule(selector), "color"), background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(declaration(cssRule(".attribution a"), "text-decoration")).toBe("underline");
    expect(cssRule(".attribution a:hover")).not.toContain("opacity");
  });

  it("preserves focus indication and the native select arrow in forced-colors mode", () => {
    const forced = css.split("@media (forced-colors: active)")[1];
    expect(forced).toBeDefined();
    expect(forced).toMatch(/outline-color:\s*Highlight/);
    expect(forced).toMatch(/\.region-filter\s*\{\s*appearance:\s*auto/);
    expect(forced).toMatch(/\.region-filter-icon\s*\{\s*display:\s*none/);
  });
});
