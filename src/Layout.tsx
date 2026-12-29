import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import type { HeaderProps } from "./components/Header";

function focusMain(main: HTMLElement | null) {
  main?.focus({ preventScroll: true });
  main?.scrollIntoView?.({ block: "start" });
}

function getPageTitle(pathname: string) {
  if (pathname === "/") return "Explore countries";
  if (pathname === "/bookmarks") return "Bookmarks";
  if (pathname.startsWith("/country/")) {
    try {
      return decodeURIComponent(pathname.slice("/country/".length));
    } catch {
      return "Country details";
    }
  }
  return "Page not found";
}

export default function Layout({ dark, setDark }: HeaderProps) {
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    document.title = `${getPageTitle(pathname)} | Where in the world?`;
    if (previousPath.current !== pathname) {
      focusMain(main.current);
      previousPath.current = pathname;
    }
  }, [pathname]);

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          // HashRouter uses the fragment for routing. Focus the landmark without changing it.
          event.preventDefault();
          focusMain(main.current);
        }}
      >
        Skip to main content
      </a>
      <Header dark={dark} setDark={setDark} />
      <main
        id="main-content"
        ref={main}
        tabIndex={-1}
        className="min-h-screen dark:text-white flex flex-col gap-6 justify-start items-center dark:bg-blue-950 bg-gray-100"
      >
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
