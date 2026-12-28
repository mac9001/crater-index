# AGENTS.md: Craters & Meteorites Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 confirmed Earth impact craters, major impact events/airbursts, and notable recovered meteorites across all seven continents. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`).
- Hub id: `craters`
- Package & Worker name: `crater-index`
- Default `SITE_URL`: `https://craterindex.mainindex.fun`
- Target R2 bucket: `crater-index-media`
- Proposed R2 CDN: `https://crater.mainindex.fun` (wired via `VITE_MEDIA_URL` in `src/lib/media.ts`; returns `null` when unset so zero broken media tags render)
- Theme: `zinc` (dark pitted iron-nickel meteorite aesthetic `#0b0b0e` / `#141418`, zinc `#a1a1aa`/`#d4d4d8`, atmospheric entry ember `#f97316`)

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`Article` / `Place`, `FAQPage`, `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`:
- `regions.csv` (7 geographic regions spanning all 7 continents)
- `types.csv` (7: Complex Crater, Simple Crater, Multi-Ring Basin, Airburst Event, Iron Meteorite, Stony/Pallasite Meteorite, Crater Field)
- `eras.csv` (5: Precambrian >541 Ma, Paleozoic, Mesozoic, Cenozoic, Historical/Modern)
- `structures.csv` (5: Exposed Surface, Lake-Filled, Buried/Subsurface, Eroded Remnant, Specimen/Event)
- `countries.csv` (all countries/territories represented in `impacts.csv`, zero unused)
- `impacts.csv` (100 ranked entries with coordinates, `diameter_km`, `depth_m`, `age_ma`, `year_or_age_display`, `composition`, `impactor_size_m`, `mass_kg`, `energy_mt_tnt`, `exposed_status`, `wikipedia_slug`, `summary`, `geology_note`, `significance_note`)
- `impact_crosslinks.csv` (links to Dino Index, Landmark Index, Volcano Index, and Mountain Index)

`scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, computes diameter, age, energy, and mass rankings, and outputs `db/impacts.sqlite` + `src/data/impacts.json`.

## Env
Build-time env: `SITE_URL`, `VITE_MEDIA_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_DINO_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_VOLCANO_SITE_URL`, `VITE_MOUNTAIN_SITE_URL`. About, Contact, Privacy, and Terms pages are included for AdSense readiness.
