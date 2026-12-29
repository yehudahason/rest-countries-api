import { useId, type Ref } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Country } from "../types";

interface CountryCardProps {
  country: Country;
  bookmarked: boolean;
  onBookmark: () => void;
  removeOnly?: boolean;
  bookmarkRef?: Ref<HTMLButtonElement>;
}

export default function CountryCard({
  country,
  bookmarked,
  onBookmark,
  removeOnly = false,
  bookmarkRef,
}: CountryCardProps) {
  const nameId = useId();
  const location = useLocation();

  return (
    <li className="relative bg-white dark:bg-blue-900 text-gray-950 min-h-70 w-65 max-w-full dark:text-white shadow-md rounded-t-md flex flex-col text-left">
      <Link
        to={`/country/${encodeURIComponent(country.name)}`}
        state={{ from: location.pathname + location.search }}
        aria-labelledby={nameId}
        className="block rounded-t-md"
      >
        <img
          src={country.flags.png}
          alt=""
          className="w-full aspect-5/3 max-h-40 object-cover rounded-t-md"
        />
        <div className="flex flex-col justify-center gap-1 h-fit p-4 text-preset-5 text-left">
          <h2 id={nameId} className="text-preset-3 mb-2 wrap-break-word">
            {country.name}
          </h2>
          <p>
            Population: <span className="text-gray-700 dark:text-gray-300">{country.population.toLocaleString("en-US")}</span>
          </p>
          <p>
            Region: <span className="text-gray-700 dark:text-gray-300">{country.region || "Not available"}</span>
          </p>
          <p>
            Capital: <span className="text-gray-700 dark:text-gray-300">{country.capital || "Not available"}</span>
          </p>
        </div>
      </Link>

      <button
        ref={bookmarkRef}
        type="button"
        aria-label={removeOnly ? `Remove ${country.name} from bookmarks` : `Bookmark ${country.name}`}
        aria-pressed={removeOnly ? undefined : bookmarked}
        onClick={onBookmark}
        className="bg-white text-gray-950 rounded-full cursor-pointer p-2 absolute top-1 right-1"
      >
        <svg
          aria-hidden="true"
          focusable="false"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 -960 960 960"
          fill="currentColor"
        >
          <path d={bookmarked
            ? "M240-120v-640q0-33 23.5-56.5T320-840h320q33 0 56.5 23.5T720-760v640L480-223 240-120Z"
            : "M200-120v-640q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v640L480-240 200-120Zm80-122 200-86 200 86v-518H280v518Zm0-518h400-400Z"} />
        </svg>
      </button>
    </li>
  );
}
