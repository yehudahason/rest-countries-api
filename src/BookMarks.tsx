import type { Country } from "./types";
import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import CountryCard from "./components/CountryCard";
import BackLink from "./components/BackLink";

type BookMarksProps = {
  list: Country[];
  setList: Dispatch<SetStateAction<Country[]>>;
};

export default function BookMarks({ list, setList }: BookMarksProps) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const emptyMessage = useRef<HTMLParagraphElement>(null);
  const pendingFocus = useRef<{ name?: string } | null>(null);

  function removeBookmark(item: Country, index: number) {
    pendingFocus.current = { name: (list[index + 1] ?? list[index - 1])?.name };
    setList((prev) => prev.filter((country) => country.name !== item.name));
  }

  useEffect(() => {
    if (!pendingFocus.current) return;
    const target = pendingFocus.current.name;
    if (target) buttons.current.get(target)?.focus();
    else emptyMessage.current?.focus();
    pendingFocus.current = null;
  }, [list]);

  return (
    <section className="w-full py-12 sm:px-8 px-3 max-w-360 mx-auto">
      <BackLink />
      <h1 className="sr-only">Bookmarks</h1>
      <p
        ref={emptyMessage}
        tabIndex={-1}
        role="status"
        aria-atomic="true"
        className={list.length === 0 ? "text-center w-full text-preset-1 mt-6" : "sr-only"}
      >
        {list.length === 0 ? "No bookmarks saved yet." : `${list.length} saved ${list.length === 1 ? "country" : "countries"}.`}
      </p>
      {list.length > 0 && (
        <ul
          role="list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 place-items-center gap-8 w-full p-0 m-0 h-fit max-w-360"
          aria-label="Bookmarked countries"
        >
          {list.map((item, index) => (
            <CountryCard
              key={item.name}
              country={item}
              bookmarked
              removeOnly
              onBookmark={() => removeBookmark(item, index)}
              bookmarkRef={(button) => {
                if (button) buttons.current.set(item.name, button);
                else buttons.current.delete(item.name);
              }}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
