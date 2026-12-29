import { type Dispatch, type SetStateAction } from "react";
import type { Country } from "../types";
import { useSearchParams } from "react-router-dom";
import CountryCard from "./CountryCard";

interface MainProps {
  list: Country[];
  setList: Dispatch<SetStateAction<Country[]>>;
  data: Country[];
}

export default function Main({ data, list, setList }: MainProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") ?? "";
  const searchRegion = searchParams.get("region") ?? "";
  const regions = Array.from(new Set(data.map((country) => country.region))).filter(Boolean).sort();

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function handleFavorite(item: Country): void {
    setList((prev) =>
      prev.some((country) => country.name === item.name)
        ? prev.filter((country) => country.name !== item.name)
        : [...prev, item],
    );
  }

  const filteredCountries = data.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) &&
    (!searchRegion || item.region === searchRegion),
  );

  return (
    <>
      <h1 className="sr-only">Explore countries</h1>
      <div role="search" aria-label="Countries" className="mt-8 flex w-full flex-col gap-10 md:flex-row sm:px-12 px-4 items-center md:justify-between max-w-360">
        <div className="relative w-full max-w-100">
          <label htmlFor="country-search" className="sr-only">
            Search for a country
          </label>
          <svg
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute left-8 top-1/2 h-5 w-5 -translate-y-1/2 dark:text-grey-50"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M8.5 3a5.5 5.5 0 1 0 3.47 9.77l3.63 3.63 1.06-1.06-3.63-3.63A5.5 5.5 0 0 0 8.5 3Zm-4 5.5a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clipRule="evenodd" />
          </svg>

          <input
            id="country-search"
            type="search"
            value={searchTerm}
            onChange={(e) => updateFilter("search", e.target.value)}
            placeholder="Search for a country..."
            className="text-preset-4-semibold h-14 w-full rounded-md bg-white dark:bg-blue-900 pl-16 pr-4 shadow-md border-none placeholder:text-gray-600 dark:placeholder:text-gray-300"
          />
        </div>

        <div className="relative w-65 max-w-full">
          <label htmlFor="region-filter" className="sr-only">
            Filter countries by region
          </label>
          <select
            id="region-filter"
            className="region-filter text-preset-4-semibold h-14 w-full appearance-none rounded-md bg-white px-6 pr-12 shadow-md border-none dark:bg-blue-900 cursor-pointer"
            value={searchRegion}
            onChange={(e) => updateFilter("region", e.target.value)}
          >
            <option value="">Filter by Region</option>
            {regions.map((region) => <option key={region} value={region}>{region}</option>)}
          </select>

          <svg
            aria-hidden="true"
            focusable="false"
            className="region-filter-icon pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      <p
        role="status"
        aria-atomic="true"
        className={filteredCountries.length === 0 ? "text-center w-full text-preset-1 mt-6" : "sr-only"}
      >
        {filteredCountries.length === 0
          ? "No countries found."
          : `${filteredCountries.length} ${filteredCountries.length === 1 ? "country" : "countries"} found.`}
      </p>

      {filteredCountries.length > 0 && (
        <ul
          role="list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 place-items-center gap-8 w-full px-4 m-0 h-fit max-w-360"
          aria-label="Country results"
        >
          {filteredCountries.map((item) => (
            <CountryCard
              key={item.name}
              country={item}
              bookmarked={list.some((country) => country.name === item.name)}
              onBookmark={() => handleFavorite(item)}
            />
          ))}
        </ul>
      )}
    </>
  );
}
