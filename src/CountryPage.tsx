import type { Country } from "./types";
import { Link, useLocation, useParams } from "react-router-dom";
import BackLink from "./components/BackLink";

export default function CountryPage({ data }: { data: Country[] }) {
  const { name } = useParams();
  const location = useLocation();
  const country = data.find((item) => item.name === name);
  const from = location.state?.from;
  const backTo = typeof from === "string" && (from === "/" || from.startsWith("/?") || from === "/bookmarks") ? from : "/";
  const borders = (country?.borders ?? [])
    .map((code) => data.find((item) => item.alpha3Code === code))
    .filter((item): item is Country => !!item);

  return (
    <section className="w-full py-12 sm:px-8 px-3 max-w-360 mx-auto">
      <BackLink to={backTo} />
      {!country ? (
        <h1 className="text-preset-1">Country not found</h1>
      ) : (
        <div className="flex custom:justify-center custom:items-start items-center flex-col custom:flex-row max-w-7xl pt-4 gap-16">
          <div className="w-140 max-w-full">
            <img src={country.flag} className="object-cover aspect-5/3 w-full" alt={`Flag of ${country.name}`} />
          </div>

          <div className="flex justify-center flex-col items-center gap-6 max-w-140 w-full min-w-0">
            <h1 className="text-preset-1 dark:text-white text-gray-950 text-left w-full wrap-break-word">{country.name}</h1>
            <div className="grid sm:grid-cols-2 grid-cols-1 sm:gap-4 w-full">
              <dl>
                <Fact label="Native name" value={country.nativeName} />
                <Fact label="Population" value={country.population.toLocaleString("en-US")} />
                <Fact label="Region" value={country.region} />
                <Fact label="Sub region" value={country.subregion} />
                <Fact label="Capital" value={country.capital} />
              </dl>
              <dl>
                <Fact label="Top level domain" value={country.topLevelDomain?.join(", ")} />
                <Fact label="Currencies" value={country.currencies?.map((item) => item.name).join(", ")} />
                <Fact label="Languages" value={country.languages?.map((item) => item.name).join(", ")} />
              </dl>
            </div>

            <div className="flex sm:flex-row w-full justify-start flex-col gap-4">
              <h2 className="font-bold pt-1 w-full max-w-35">Border countries:</h2>
              {borders.length ? (
                <ul role="list" aria-label="Border countries" className="flex flex-wrap items-start justify-start gap-4 max-w-100">
                  {borders.map((border) => (
                    <li key={border.alpha3Code}>
                      <Link
                        to={`/country/${encodeURIComponent(border.name)}`}
                        state={{ from: backTo }}
                        className="block text-preset-4-light rounded bg-white px-2 dark:bg-blue-900 shadow-sm min-h-8"
                      >
                        {border.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p>No land borders listed.</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Fact({ label, value }: { label: string; value?: string }) {
  return (
    <div className="text-preset-4-light wrap-break-word">
      <dt className="inline text-preset-4-semibold">{label}:</dt>{" "}
      <dd className="inline">{value || "Not available"}</dd>
    </div>
  );
}
