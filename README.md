# Pramaan · the showcase

A one-page site that presents [Pramaan](https://pramaan.parthmistry.me), title-risk intelligence for Indian land: rules
rebuild a parcel's ownership chain, a calibrated XGBoost model gives the chance of a dispute, an options engine prices the
bayana from that risk, and a double-entry escrow ledger moves the money once. The page follows one real parcel from the
app's recorded world (Survey 35, Jejuri) from its records to the escrow ledger, then shows the measured results, the
architecture and the limits. Every number on it was recorded from Pramaan's running backend.

- Showcase: https://pramaan-showcase.pages.dev
- Live app: https://pramaan.parthmistry.me (four demo roles, synthetic records, virtual money, no sign-up)
- App code: https://github.com/parthmistry903/pramaan-title-intelligence

## Run it

Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:4321
```

```bash
npm run build      # static site in dist/
npm run preview    # serve dist/
npm run check      # astro check: types and templates
```

The site is [Astro](https://astro.build) with no client framework: HTML, CSS, inline SVG, CSS 3D transforms and a few
small TypeScript modules. The hero's land plate is CSS 3D over an SVG of the parcels; nothing loads a 3D or chart library.

## Where the data comes from

`src/data/*.json` was extracted from the app's recorded snapshot (seed 42, model v1-8e40ce03, records as of 1 Dec 2026)
by `tools/extract_data.py`, which lives beside this repository rather than in it. `src/data/facts.ts` holds the measured
numbers that live in the app's docs (tests, latency, pricing agreement, problem statistics), each with its source. Nothing
on the page is invented or rounded up.

## Social card

`src/pages/og.astro` is the 1200×630 card. With `npm run dev` running, `scripts/og.sh` renders it to `public/og.png` with
headless Chrome.

## Deploy

Cloudflare Pages:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment | `NODE_VERSION` = `22` (or newer) |

It is deployed by direct upload:

```bash
npm run build && npx wrangler pages deploy dist --project-name pramaan-showcase --branch main
```

`public/_headers` sets caching and security headers. Change `site` in `astro.config.mjs` if the domain changes.

## Credit

A project by [Parth Mistry](https://code.parthmistry.me) ·
[GitHub](https://github.com/parthmistry903) ·
[LinkedIn](https://www.linkedin.com/in/parth-mistry-771064329)

Pramaan is an academic decision-support prototype, not legal advice. Every record is synthetic and every rupee virtual.
