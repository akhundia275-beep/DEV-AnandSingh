# BBQ Brothers

[Open the restaurant website](https://akhundia275-beep.github.io/DEV-AnandSingh/) · [Menu](https://akhundia275-beep.github.io/DEV-AnandSingh/#menu) · [Contact](https://akhundia275-beep.github.io/DEV-AnandSingh/contact/)

A React menu for BBQ Brothers in Sector 132, Noida. Browse 55 dishes, save favourites, try a table order and find the restaurant on Google Maps. Prices are illustrative. Demo orders do not trigger payments or food preparation.

## Run locally

Use Node.js 24 or later. Run these commands from the repository root.

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:5173/ or append `?table=03` to preview a table QR code. Use `npm run dev` for development and `npm test` for API tests. The local Express server stores submissions in an ignored SQLite file under `data/`. Local test data is independent of the live service.

## Hosting

GitHub Pages serves the generated `docs/` folder from `main`. Run `npm run build:pages` after changes and commit the generated pages with the source. This replaces the generated directory and renders HTML for the home, about, contact and cart routes. Sharp generates smaller display copies from the originals in `public/`. The sitemap lists the three indexable routes.

The contact and demo order forms on GitHub Pages use the hosted BBQ Brothers API. The server accepts those requests from the configured GitHub Pages origin. Update the origin, API URL and site metadata before hosting on a different account.

The application source is in `src/`, static assets are in `public/`, and `server.js` and `api.js` provide the local server. Keep database files, credentials and customer records out of source control.
