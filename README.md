# Craters & Meteorites Index

An open, normalized global reference atlas of 100 confirmed Earth impact craters, major atmospheric airbursts, and notable recovered meteorites spanning all seven continents. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring an interactive "Drop a Crater Over Your City" scale overlay, side-by-side crater and meteorite comparison, eight curated Top 10 lists, and cross-links across the [mainindex.fun](https://mainindex.fun) network.

Part of the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/impacts.sqlite` and `src/data/impacts.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset validation tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_DINO_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_VOLCANO_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`.

## Media & R2 Target
Target R2 bucket: `crater-index-media` (proposed CDN: `https://crater.mainindex.fun`). When `VITE_MEDIA_URL` is unset, `src/lib/media.ts` returns `null` so zero broken `<img>` or `<video>` tags render.

## License
MIT © Maciej (mac9001).
