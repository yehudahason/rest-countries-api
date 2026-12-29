import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { Country } from "./types";
import data from "../public/data.json";

const countries = (data as Country[]).filter((country) =>
  ["France", "Germany", "Israel", "South Africa"].includes(country.name),
);
const france = countries.find((country) => country.name === "France")!;
const germany = countries.find((country) => country.name === "Germany")!;
const israel = countries.find((country) => country.name === "Israel")!;

function renderApp(path = "/", favorites: Country[] = [], seedData = true) {
  window.history.replaceState(null, "", `#${path}`);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: 0 } },
  });
  if (seedData) client.setQueryData(["repoData"], countries);
  const user = userEvent.setup();
  render(<QueryClientProvider client={client}><App /></QueryClientProvider>);
  return user;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Keyboard and screen-reader navigation", () => {
  it("has named landmarks and a single page heading; skip link works without changing the hash", async () => {
    const user = renderApp("/?search=France");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByRole("search", { name: "Countries" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Explore countries" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Where in the world" })).toHaveAttribute("aria-current", "page");

    await user.tab();
    expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
    expect(window.location.hash).toBe("#/?search=France");
    await user.tab();
    expect(screen.getByRole("searchbox", { name: "Search for a country" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("combobox", { name: "Filter countries by region" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "France" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Bookmark France" })).toHaveFocus();
  });

  it("toggles dark mode with Space and keeps its accessible name and state stable", async () => {
    const user = renderApp();
    const theme = screen.getByRole("button", { name: "Dark Mode", pressed: false });
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(theme).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Dark Mode", pressed: true })).toHaveFocus();
    expect(document.documentElement).toHaveClass("dark");
    await user.keyboard("{Enter}");
    expect(theme).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("opens country details with Enter, focuses the new page, and restores search and region on Back", async () => {
    const user = renderApp("/?search=France&region=Europe");
    const card = screen.getByRole("link", { name: "France" });
    card.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { level: 1, name: "France" })).toBeInTheDocument();
    expect(document.title).toBe("France | Where in the world?");
    expect(screen.getByRole("img", { name: "Flag of France" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveFocus();
    expect(screen.getByText("Native name:").tagName).toBe("DT");

    await user.tab();
    expect(screen.getByRole("link", { name: "Back" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
    expect(screen.getByRole("searchbox")).toHaveValue("France");
    expect(screen.getByRole("combobox")).toHaveValue("Europe");
    expect(screen.getByRole("link", { name: "France" })).toBeInTheDocument();
  });

  it("makes neighboring countries keyboard navigable and updates the details immediately", async () => {
    const user = renderApp("/country/France");
    const borders = screen.getByRole("list", { name: "Border countries" });
    const border = within(borders).getByRole("link", { name: "Germany" });
    border.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { level: 1, name: "Germany" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("gives an unknown country a heading and an accessible way back", () => {
    renderApp("/country/unknown");
    expect(screen.getByRole("heading", { level: 1, name: "Country not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute("href", "#/");
  });
});

describe("Country search and filters", () => {
  it("announces results and no-results while preserving keyboard focus", async () => {
    const user = renderApp();
    const search = screen.getByRole("searchbox", { name: "Search for a country" });
    expect(screen.getByRole("status")).toHaveTextContent("4 countries found.");
    await user.type(search, "israel");
    expect(search).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("1 country found.");
    expect(screen.getByRole("list", { name: "Country results" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Israel" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "France" })).not.toBeInTheDocument();
    await user.type(search, "x");
    expect(screen.getByRole("status")).toHaveTextContent("No countries found.");
    expect(screen.queryByRole("list", { name: "Country results" })).not.toBeInTheDocument();
    expect(search).toHaveFocus();
    await user.clear(search);
    expect(screen.getByRole("status")).toHaveTextContent("4 countries found.");
  });

  it("keeps the insertion caret in the middle of the search query", async () => {
    const user = renderApp("/?search=Frnce");
    const search = screen.getByRole<HTMLInputElement>("searchbox");
    search.focus();
    search.setSelectionRange(2, 2);
    await user.keyboard("a");
    expect(search).toHaveValue("France");
    expect(search.selectionStart).toBe(3);
    expect(search).toHaveFocus();
    expect(screen.getByRole("link", { name: "France" })).toBeInTheDocument();
  });

  it("combines region and name filtering and preserves the query when either filter changes", async () => {
    const user = renderApp("/?search=a");
    const region = screen.getByRole("combobox", { name: "Filter countries by region" });
    await user.selectOptions(region, "Europe");
    expect(screen.getByRole("searchbox")).toHaveValue("a");
    expect(region).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("2 countries found.");
    expect(screen.getByRole("link", { name: "France" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Germany" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Israel" })).not.toBeInTheDocument();
    await user.clear(screen.getByRole("searchbox"));
    expect(region).toHaveValue("Europe");
    await user.selectOptions(region, "");
    expect(screen.getByRole("status")).toHaveTextContent("4 countries found.");
  });
});

describe("Bookmarks", () => {
  it("uses a separate toggle with a stable accessible name, pressed state and keyboard activation", async () => {
    const user = renderApp("/?search=France");
    const bookmark = screen.getByRole("button", { name: "Bookmark France", pressed: false });
    bookmark.focus();
    await user.keyboard(" ");
    expect(bookmark).toHaveAttribute("aria-pressed", "true");
    expect(bookmark).toHaveFocus();
    expect(screen.getByRole("heading", { level: 1, name: "Explore countries" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("favorites")!)).toEqual([france]);
    await user.keyboard("{Enter}");
    expect(bookmark).toHaveAttribute("aria-pressed", "false");
    expect(JSON.parse(localStorage.getItem("favorites")!)).toEqual([]);
  });

  it("moves focus to the next remove button, then the previous one, then the empty state", async () => {
    const user = renderApp("/bookmarks", [france, germany, israel]);
    expect(screen.getByRole("link", { name: "Bookmarks" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { level: 1, name: "Bookmarks" })).toBeInTheDocument();
    screen.getByRole("button", { name: "Remove Germany from bookmarks" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Remove Israel from bookmarks" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("2 saved countries.");
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Remove France from bookmarks" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("No bookmarks saved yet.");
    expect(screen.getByRole("status")).toHaveFocus();
    expect(JSON.parse(localStorage.getItem("favorites")!)).toEqual([]);
  });

  it("returns to bookmarks when accessing details from a saved country", async () => {
    const user = renderApp("/bookmarks", [france]);
    screen.getByRole("link", { name: "France" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { level: 1, name: "France" })).toBeInTheDocument();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { level: 1, name: "Bookmarks" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "France" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveFocus();
  });
});

describe("Accessible application states", () => {
  it("announces loading and displays the results in the main landmark", async () => {
    let resolveFetch!: (response: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { resolveFetch = resolve; })));
    renderApp("/", [], false);
    expect(screen.getByRole("status")).toHaveTextContent("Loading countries");
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("status"));
    resolveFetch(new Response(JSON.stringify(countries)));
    expect(await screen.findByRole("heading", { level: 1, name: "Explore countries" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("4 countries found.");
  });

  it("announces a fetch error and offers an accessible retry action", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(countries)));
    vi.stubGlobal("fetch", fetchMock);
    const user = renderApp("/", [], false);
    expect(await screen.findByRole("alert")).toHaveTextContent("Please try again.");
    const retry = screen.getByRole("button", { name: "Retry" });
    retry.focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Explore countries" })).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("main")).toHaveFocus();
  });
});
