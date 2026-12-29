# Frontend Mentor - REST Countries API with color theme switcher

![Screenshot of the REST Countries application](screenshot.png)

A responsive React application for exploring countries around the world. Browse country profiles, search and filter by region, explore neighboring countries, and save your favorites. The interface supports light and dark themes and is designed to be usable with a keyboard and screen readers.

This project is a solution to the [REST Countries API with color theme switcher challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/rest-countries-api-with-color-theme-switcher-5cacc469fec04111f7b848ca).

## Links

- [Live website](https://yehudahason.github.io/rest-countries-api/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/rest-countries-api-with-color-theme-switcher-5cacc469fec04111f7b848ca)
- [GitHub repository](https://github.com/yehudahason/rest-countries-api)

## Features

- **Country explorer:** Browse 250 countries and territories, including their flags, populations, regions, and capitals.
- **Search and filtering:** Search by country name or filter by geographical region, individually or together. Filters are stored in the URL so filtered views can be shared.
- **Country details:** View native names, population, regions, capital, top-level domains, currencies, and languages.
- **Border-country navigation:** Follow links to neighboring countries directly from a country profile.
- **Bookmarks:** Save and remove favorite countries. Bookmarks are stored locally in the browser and retained across page reloads.
- **Theme switcher:** Toggle between light and dark modes.
- **Responsive layout:** A country-card grid adapts to mobile, tablet, and desktop screens.
- **Application states:** Clear loading, empty-result, empty-bookmark, and error messages, with a retry action when country data fails to load.

## Built with

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface |
| TypeScript | Typed country data and application state |
| Vite | Development server and production build |
| Tailwind CSS v4 | Responsive styling and theme utilities |
| React Router v7 | Client-side navigation and URL-based filters |
| TanStack Query v5 | Country data fetching, caching, and request states |
| Local Storage | Persistent bookmarks |
| Vitest and React Testing Library | Automated regression tests |
| ESLint | Code-quality and React Hooks checks |
| GitHub Pages | Static site hosting |

## How it works

The app is a frontend-only single-page application. TanStack Query fetches the bundled country dataset from [`public/data.json`](public/data.json), so a separate backend, database, account, or API key is not required. The dataset is a static snapshot rather than a live source of current country statistics.

Country flag images are loaded from [FlagCDN](https://flagcdn.com/). An internet connection is needed to load external flag images and Google Fonts.

React Router uses hash-based navigation, which allows country detail pages and bookmarks to work on GitHub Pages without custom server-side routing. Search and region filters are stored in the URL, and bookmarks are saved in the browser.

### Routes

| URL fragment | Description |
| --- | --- |
| `#/` | Explore all countries |
| `#/?search=France&region=Europe` | Explore a filtered country list |
| `#/country/France` | View France's country details |
| `#/bookmarks` | View saved countries |

## Accessibility

The application includes accessibility improvements for keyboard navigation, screen readers, and users who rely on high-contrast settings:

- Native links, buttons, inputs, and region selection controls with accessible names.
- A skip-to-main-content link, named navigation and search landmarks, and consistent page headings.
- Visible focus indicators in both themes.
- Focus management when navigating between pages and removing saved countries.
- Screen-reader announcements for search result counts, loading states, errors, and bookmark-list changes.
- A theme toggle and bookmark buttons with accessible pressed states.
- Descriptive alternative text for country-detail flags and decorative images hidden from assistive technology.
- Improved text contrast and forced-colors support for Windows High Contrast mode.

## Getting started

### Prerequisites

- Node.js 24 recommended
- npm

### Installation

```bash
git clone https://github.com/yehudahason/rest-countries-api.git
cd rest-countries-api
npm ci
npm run dev
```

Open [http://localhost:5173/rest-countries-api/](http://localhost:5173/rest-countries-api/) in your browser, or use the URL printed by Vite.

## Project structure

```text
public/
  data.json                 # Bundled country dataset
src/
  components/
    BackLink.tsx            # Reusable back navigation
    CountryCard.tsx         # Country summary and bookmark control
    Footer.tsx              # Site attribution
    Header.tsx              # Navigation and theme toggle
    Main.tsx                # Country search, filters, and results
  types/
    index.ts                # TypeScript country interfaces
  App.tsx                   # Routes, shared state, and data fetching
  BookMarks.tsx             # Saved countries and removal focus management
  CountryPage.tsx           # Country details and border-country navigation
  Layout.tsx                # Landmarks, route titles, and focus management
  Main.test.tsx             # Interaction and accessibility regression tests
  accessibility.test.ts     # Focus, contrast, and forced-colors CSS tests
  setupTests.ts             # Test setup and DOM matchers
  index.css                 # Theme tokens, typography, and accessibility styles
  main.tsx                  # React application entry point
```

## Development and testing

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run lint` | Check the source code with ESLint |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |

The 17 automated tests cover keyboard navigation, accessible names and states, search and region filtering, search caret stability, country and border navigation, bookmark persistence, focus recovery after bookmark removal, loading and retry states, and CSS focus/contrast regression checks.

The interaction tests use Vitest, jsdom, React Testing Library, and user-event. They help prevent accessibility regressions but do not replace manual testing with a real browser and assistive technology.

## Deployment

The project is configured for GitHub Pages using Vite's base path, `/rest-countries-api/`.

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`. To publish them to the repository's `gh-pages` branch:

```bash
npm run deploy
```

The deploy command automatically runs the production build first. Configure GitHub Pages to serve from the root of the `gh-pages` branch.

## Author

Coded by **Yehuda Hason**.

- GitHub - [@yehudahason](https://github.com/yehudahason)
- Frontend Mentor - [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)

## Acknowledgments

- [Frontend Mentor](https://www.frontendmentor.io/) for the challenge and design resources.
- [FlagCDN / Flagpedia](https://flagpedia.net/) for country flag images.
