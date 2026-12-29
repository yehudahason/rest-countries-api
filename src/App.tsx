import { HashRouter, Route, Routes } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Main from "./components/Main";
import Layout from "./Layout";
import type { Country } from "./types";
import CountryPage from "./CountryPage";
import BookMarks from "./BookMarks";
import BackLink from "./components/BackLink";

export default function App() {
  const [dark, setDark] = useState(false);
  const retryFocus = useRef(false);
  const retryButton = useRef<HTMLButtonElement>(null);
  const [list, setList] = useState<Country[]>(() => {
    try {
      const saved = localStorage.getItem("favorites");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const baseUrl = import.meta.env.BASE_URL;
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem("favorites", JSON.stringify(list));
    } catch {
      // The app remains usable when browser storage is unavailable.
    }
  }, [list]);

  const { isLoading, isFetching, error, data, refetch } = useQuery<Country[]>({
    queryKey: ["repoData"],
    queryFn: async () => {
      const response = await fetch(`${baseUrl}data.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    },
  });

  useEffect(() => {
    if (!retryFocus.current || isFetching) return;
    // Do not steal focus if the user moved to another control while waiting.
    if (document.activeElement === document.body || document.activeElement === retryButton.current) {
      if (data) document.getElementById("main-content")?.focus();
      else retryButton.current?.focus();
    }
    retryFocus.current = false;
  }, [data, isFetching, error]);

  const loading = isLoading ? (
    <p role="status" className="mt-8 text-preset-4-semibold">Loading countries…</p>
  ) : error && !data ? (
    <section className="p-8">
      <h1 className="text-preset-1">Unable to load countries</h1>
      <p role="alert">Please try again.</p>
      <button
        ref={retryButton}
        type="button"
        className="mt-4 rounded bg-white dark:bg-blue-900 px-4 py-2 shadow-md"
        onClick={() => {
          retryFocus.current = true;
          void refetch();
        }}
      >
        Retry
      </button>
    </section>
  ) : null;

  return (
    <HashRouter useTransitions={false}>
      <Routes>
        <Route element={<Layout dark={dark} setDark={setDark} />}>
          <Route path="/" element={loading ?? <Main data={data ?? []} list={list} setList={setList} />} />
          <Route path="/country/:name" element={loading ?? <CountryPage data={data ?? []} />} />
          <Route path="/bookmarks" element={<BookMarks setList={setList} list={list} />} />
          <Route path="*" element={<section className="w-full max-w-360 px-4 py-12"><BackLink /><h1 className="text-preset-1">Page not found</h1></section>} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
