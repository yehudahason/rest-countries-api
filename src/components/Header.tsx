import { NavLink } from "react-router-dom";

export type HeaderProps = {
  dark: boolean;
  setDark: (value: boolean | ((prev: boolean) => boolean)) => void;
};

export default function Header({ dark, setDark }: HeaderProps) {
  const baseUrl = import.meta.env.BASE_URL;

  return (
    <header className="dark:bg-blue-900 dark:border-blue-950 shadow-lg border-gray-200 border-b">
      <nav aria-label="Main navigation" className="max-w-360 mx-auto flex flex-wrap gap-4 justify-between items-center sm:px-14 px-4 py-8 text-gray-950 dark:text-white">
        <NavLink to="/" end className="sm:text-preset-2 text-preset-5">
          Where in the world
        </NavLink>
        <div className="flex justify-center items-center gap-4 sm:gap-6">
          <NavLink to="/bookmarks" aria-label="Bookmarks" className="p-2 rounded">
            <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 -960 960 960" fill="currentColor">
              <path d="M160-80v-560q0-33 23.5-56.5T240-720h320q33 0 56.5 23.5T640-640v560L400-200 160-80Zm80-121 160-86 160 86v-439H240v439Zm480-39v-560H280v-80h440q33 0 56.5 23.5T800-800v560h-80ZM240-640h320-320Z" />
            </svg>
          </NavLink>

          <button
            className="flex items-center gap-2 cursor-pointer min-h-10 rounded"
            type="button"
            aria-pressed={dark}
            onClick={() => setDark((prev) => !prev)}
          >
            <img
              className="sm:w-8 sm:h-8 h-5 w-5"
              src={`${baseUrl}${dark ? "sun-light33.png" : "dark-moon2.png"}`}
              alt=""
            />
            <span className="sm:text-preset-4-semibold text-preset-6-semibold">
              Dark Mode
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
