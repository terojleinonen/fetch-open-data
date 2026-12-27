# Stephen King Universe

An English-language scholarly and editorial guide to Stephen King's works,
characters, screen adaptations, places, timeline, and source evidence.

## Requirements

- Node.js `>=22.13.0 <23`
- pnpm `11.28.13`

## Local development

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Open `http://localhost:3000`.

## Release checks

```bash
pnpm run lint
pnpm test
```

Run `pnpm test` to validate the catalogue, build the production site and run the regression suite. The delivery tests check image paths, a 48 MiB public directory budget, a 512 KiB per-image limit and a 25 KiB gzip budget for homepage HTML. These limits exclude the transfer cost of additional scripts, stylesheets and fonts.

The build checks a digest of catalogue inputs, export code, lockfile, generated JSON and search assets. Unchanged builds reuse the verified snapshot. Run `pnpm run catalogue:v2:refresh` for a full rebuild. Commit the generated snapshot, export.sha256, search manifest and referenced search assets together.

## Vercel

Import the GitHub repository into Vercel. The framework preset should be
detected as Next.js. Use these settings if manual configuration is necessary:

- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm run build`
- Output directory: leave empty (Next.js default)
- Node.js: 22.x (minimum 22.13)

The prebuild step uses a local PGlite database to export the reviewed catalogue to JSON. Pages use the snapshot at build time. No hosted database or API key is required to serve the site.

## Local enrichment credentials

Copy `.env.example` to `.env.local` and set only the credentials you use:

```env
TMDB_READ_ACCESS_TOKEN=
GOOGLE_BOOKS_API_KEY=
```

Environment files are ignored by Git. Do not add `NEXT_PUBLIC_` or `VITE_`
prefixes to either credential.

Google Books requests are made only by the local enrichment script. Every
request requires and includes `GOOGLE_BOOKS_API_KEY`; the key is never written
to generated JSON or included in browser assets.

```bash
pnpm run enrich:google-books
pnpm run enrich:tmdb
```

## Catalogue maintenance

See [data/README.md](data/README.md) for canonical IDs, source registration, review states and pending factual checks. Run `pnpm data:check` before publication; `pnpm data:preview` shows proposed structural changes without writing. The pre-cleanup snapshot (local image directories redacted in two prompt files, with original hashes recorded in the manifest) is in `archives/data-cleanup-baseline-v1/`.

## Active PostgreSQL catalogue

[catalogue-v2/README.md](catalogue-v2/README.md) defines the new clean catalogue, including all named literary works, collaborations and unpublished works, evidence-scoped physical descriptions and place environments. It contains a separate PostgreSQL schema, 292 reviewed written-text identities, 164 sourced content links, 1151 character identities, including 75 with supported visible traits (62 human), and 46 places with work links and environment descriptions. One place environment remains a research lead. Thirty characters have multiple visible-feature categories within one story stage; public descriptions keep works, revisions and stages separate and also respect a protected appearance. The 703 official-index observations remain at 303 mapped, six needing further research and 394 pending. [The bibliography report](catalogue-v2/reports/bibliography-02-shorts.md) lists all written texts; [the latest people/place report](catalogue-v2/reports/people-places-current.md) provides sources, stage boundaries and protected spoilers. `pnpm catalogue:v2:prepare` opens the isolated local PGlite database; `pnpm catalogue:v2:test` verifies its rules. The website now reads `catalogue-v2/public/site.json`, a public materialized view generated from the persistent PGlite/PostgreSQL database before `dev` and `build`. There is no legacy fallback. The explicit media migration adds 120 inherited covers, 84 cached TMDB production identities and 83 posters; all 203 cover/poster files are delivered locally with source attribution and content hashes. Old literary profiles, awards and unreviewed adaptation links are not imported. See [cutover report](catalogue-v2/reports/site-cutover-16.md).
