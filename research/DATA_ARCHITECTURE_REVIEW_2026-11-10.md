# Data architecture review — 2026-11-10

## Decision

Keep the current JSON-backed publication architecture for now. Update the data model and validation before expanding the character rooms across the bibliography. There is no demonstrated capacity or query-performance reason to introduce a live database today. There are already concrete consistency and maintenance reasons to consolidate the records.

A database migration should follow an actual authoring requirement: local structured authoring can use SQLite; a shared online editorial application with concurrent writers should use a managed client/server database such as PostgreSQL. The public website can continue to consume generated, validated snapshots in either case. A graph visualization does not, by itself, justify introducing a separate graph database.

## What the running project actually uses

- The application imports JSON files through `lib/data.ts` and book-specific adapters. There is no database engine/client dependency, ORM, server write endpoint or database connection in this app.
- Records are read at build/render time. Collection search receives compact presentation records; the three character rooms import their own small cast datasets for browser interaction.
- Saved records, theme and reading progress are browser-local features, not shared server records or account synchronization.
- README describes Vercel deployment, but this review did not inspect a deployed hosting account, traffic analytics, billing or external databases. Recommendations concern this workspace and its declared deployment model.

## Measured snapshot

| Measure | Count |
| --- | ---: |
| JSON files under data | 32 |
| Combined on-disk JSON bytes | 2,426,619 (2.43 MB decimal) |
| Raw work records | 294 |
| Distinct work titles after current title-based merge | 291 |
| Global character profiles | 138 |
| Character appearances | 166 |
| Edition records | 128 |
| Screen adaptation records | 96 |
| Character-name records | 144 |
| Character-role records | 128 |
| Character-room entries | 83 across three rooms |
| Character-room relationship rows | 121 |
| Distinct room-only characters absent from the global registry | 48 |
| Existing automated tests executed | 59 passed |

The 2.43 MB includes research snapshots and image-prompt/audit metadata. It is not the amount downloaded by every browser visit. The current production JavaScript files total about 1.32 MB on disk across the entire build, not per route and not compressed transfer size. No live traffic/load benchmark was performed; the recommendation does not claim a measured latency improvement from changing database engines.

## Findings

### 1. Character identity and profile publication are coupled

The three rooms contain 48 distinct identities that are absent from `data/characters.json`: seven Institute characters, two IT characters and 39 Stand characters. That is intentional at the individual-page level, because not every supporting character needs a dedicated public page. However, the global search and general Characters catalogue use only the global registry. A character can therefore exist in a book room but be absent from the site-wide character index/search.

Examples include Kojak, Leo Rockway, Lucy Swann, Susan Stern and Dayna Jurgens. A consolidated registry would currently contain 186 distinct slug-based identities, before any separate editorial identity reconciliation. Having a registry row must not automatically require publishing an individual page. Room files should reference stable entity IDs and store only book-specific prominence, grouping and presentation information.

Relevant code: `lib/site-search.ts:18`, `lib/data.ts:88`, `lib/stand.ts:1`, `data/stand-cast.json`.

### 2. Canonical work IDs are not resolved consistently for editions

Three titles have two raw work IDs. `data/work-id-aliases.json` already identifies the duplicate aliases. The live adapter merges works by title, but `workEditions()` compares the original edition work ID directly to the retained live ID without applying that alias map.

Three edition records consequently refer to superseded work IDs:

- Elevation: `entity:4bf4bb101c43997bc750d617`
- Gwendy's Button Box: `entity:2504bf3bfcbc1ef9ccd39a8e`
- Cycle of the Werewolf: `edition:openlibrary-cover:3270e1eaa91592e2c35a6786`

Those edition rows are present in raw data but excluded from the live retained work's edition lookup. This is a concrete adapter consistency issue, not evidence that JSON has run out of capacity. A foreign-key check against raw works alone does not catch it because the superseded IDs still exist in the raw works array.

Relevant code: `lib/data.ts:79`, `lib/data.ts:106`, `data/work-id-aliases.json`.

### 3. Publication versions and physical editions need distinct concepts

The current project has useful edition-scoped notes, source classes, uncertainty flags and spoiler controls. However, much of the version distinction is expressed through separate work titles, free-text scope notes and room-specific structures. The Stand demonstrates the need for explicit version membership: the 1978 text, the expanded 1990 text and an individual physical printing are different concepts.

Recommended model:

- Work: the abstract literary work.
- Text version: original, revised, expanded or materially different text.
- Edition: a published manifestation/printing with publisher, date, ISBN and identifiers.
- Character: a stable identity; names/aliases may be scoped to a version.
- Appearance: character plus text version, evidence and uncertainty.
- Role/prominence: character plus work/version, explicitly editorial.
- Relationship: two identities, a typed relation, version scope and spoiler level.
- Claim/evidence: a proposition, supporting/competing sources, review status and optional chapter/page locator.

Public routes and legacy IDs should be retained as aliases. A migration must preserve disputed appearances and competing sources rather than automatically selecting one answer. The three room schemas do not currently express all facts and version notes uniformly, so a generated normalized view should precede changing the storage engine.

### 4. The authoring pipeline is incomplete

Three package commands reference files absent from the workspace:

- `scripts/enrich-google-books.mjs`
- `scripts/enrich-screen-tmdb.mjs`
- `scripts/build-research-index.mjs`

Therefore those documented commands cannot currently reproduce or refresh their outputs. Some stored manifests are historical import snapshots: `data/manifest.json` reports 115 characters and 275 works from August, whereas current files contain 138 and 294. That manifest should be labelled as an import snapshot, not treated as live catalogue statistics. Likewise, the 115-character community-research snapshot is not expected to cover newer characters automatically.

### 5. Coverage is good but the default test command is narrower than the full suite

All 59 existing tests passed during this review. `package.json` currently runs only `tests/release.test.mjs` from its default `test` command after a build. Domain tests for cast integrity, edition scope, aliases and spoiler rules require the separate full-suite invocation.

A consolidated validator should cover all datasets, source IDs, canonical ID resolution, public destinations, version-scoped aliases and relationships. Source confidence and canon/reference/theory categories must remain distinct from editorial prominence. Existing raw checks found no duplicate entity IDs, missing raw appearance/name/edition targets, or duplicate appearance pairs; that is a positive baseline, not a complete semantic validation.

## Recommended next implementation

1. Introduce one shared entity registry without forcing every character to have a full page. Import the 48 room-only identities and make site search point them to the correct selected room file until dedicated pages exist. Preserve current URLs.
2. Resolve legacy work IDs through a single canonical-ID helper for all linked records, beginning with the three affected edition rows. Add tests against the live retained catalogue, not only raw arrays.
3. Introduce shared schemas for works, text versions, editions, identities, aliases, roles, relationships, sources and claims. Keep room layout separate from facts. Generate the existing UI-friendly files from that model so visual redesign is unnecessary.
4. Add a complete validation/build pipeline. Restore or retire missing enrichment commands explicitly. Generate current statistics separately from historical snapshots, and run the full test suite in the default release check.
5. Keep JSON as the publication source while one local workflow supplies content. Reassess the authoring database when online editing, multiple simultaneous editors, revision approval, scheduled ingestion or cross-device user accounts are actually in scope.

This phase has an immediate correctness benefit even if the storage engine remains unchanged. It also produces a cleaner migration boundary if a database is introduced later.

## Engine choices and migration triggers

| Option | Fit for this project | Decision |
| --- | --- | --- |
| Structured JSON plus generated indexes | Current public, read-mostly site with local editorial changes and build-time publication | Keep now; consolidate and validate |
| Local SQLite authoring store plus JSON exports | A single local editorial tool needing structured queries and transactional edits | Reasonable optional next authoring step, not required for current scale |
| Managed PostgreSQL plus generated/public read models | Shared online editing, concurrent writers, accounts and server-side updates | Preferred future direction if those features are commissioned |
| Separate graph database | A graph display alone is not a demonstrated storage requirement | No current justification |

SQLite's own guidance distinguishes simple/local storage from centralized client/server workloads and notes that SQLite is viable for many websites: https://www.sqlite.org/whentouse.html . The reason to defer it here is lack of a required authoring workflow, not fear of 54 or several thousand character records.

If the declared Vercel deployment is used, a writable local SQLite file must not be treated as durable shared production storage. Vercel documents the lack of a single persistent filesystem across function instances: https://vercel.com/kb/guide/is-sqlite-supported-in-vercel . This does not rule out local build-time SQLite or an independently hosted database service.

PostgreSQL supports primary keys, foreign keys, uniqueness and check constraints, which would support a future normalized editorial store: https://www.postgresql.org/docs/current/ddl-constraints.html . Those constraints do not replace literary source review or version-aware identity decisions.

Next.js supports reading data on the server and sending only the interactive view's required data to client components: https://nextjs.org/docs/app/getting-started/server-and-client-components . The public presentation can retain that architecture independently of the authoring database.

## Verification and scope

Read source adapters, cast datasets, search construction, storage features, package commands, deployment configuration and existing tests. Measured data sizes/counts and raw/canonical reference integrity. Executed `node --test tests/*.test.mjs`: 59 passed. No application behavior, source records, dependency versions or storage engine were changed by this review. The machine-readable findings are saved at `artifacts/data-model-audit.json`.
