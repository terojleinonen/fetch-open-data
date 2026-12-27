# Catalogue data contract

The active JSON files are the canonical, database-ready working catalogue. Their public facts are not automatically verified. Original imports and the pre-cleanup content code are preserved in `archives/data-cleanup-baseline-v1/`, with SHA-256 checksums.

## Identity and relationships

- `works.json` has 291 explicit work identities. `work-id-aliases.json` redirects three retired IDs to their canonical IDs. Same-name records must not be merged automatically. Publication editions and same-name stories/collections remain separate.
- `editions.json`, character appearances/roles, collection membership and claim references use canonical work IDs. The application still resolves retired IDs. Existing URL slugs are preserved.
- `characters.json` has 138 identities; `character-names.json` retains canonical names and aliases. An `unknown` entity type is deliberately unresolved.
- `adaptations.json` retains 96 records. `format` distinguishes films, television projects and eight episodes. `parentSeriesTitle` is an inherited title hint. A parent production is not guessed; eight parent relationships remain queued.
- `places.json` contains the original 25 place records formerly embedded in `lib/places.ts`. `kind`, `region`, `mapStatus` and inspiration remain separate. `coordinateSystem: schematic` explicitly identifies SVG diagram positions; these are not latitude/longitude.
- `descriptive-dossiers.json` contains the existing written character details, tentative leads and place orientations formerly embedded in presentation code. Spoiler flags and evidence scope are retained.

## Publication and review

`recordStatus: published` means that the catalogue record is already shown on the website. It says nothing about whether a film has been released or a fact is verified.

`reviewStatus` is `pending`, `partial` or explicitly reviewed. Cleanup never assigns a fully reviewed state. Claim-level `verification` remains authoritative for individual claims, and existing imported claim grades are preserved.

`book-editorial.json` is the evidence ledger for 108 reviewed publication dates and introductions. The corresponding `works.year` is its aligned publication projection. Other dates remain unreviewed. Five previously code-applied date corrections are marked `migrated-correction`, not newly verified. For 25 changed stored years, `legacyYear` retains the original value. The public effective years did not change.

`antagonist-status.json` uses `isAntagonist: null` for 61 unresolved candidates. `false` is retained for the existing deliberately unassigned records; `classification: not-assigned` does not assert that someone can never be an antagonist in any work. The 128 legacy work-specific role proposals remain pending.

## Sources and claims

`sources.json` identifies 876 source documents/revisions by URL and optional revision ID. It is a registry, not a list of 876 independent or verified authorities. Provider names, retrieval dates and license notices are retained. A source document has no global truth score.

Inline `sourceRef` and relationship `sourceRefs` point to that registry. Existing cast-local `sourceId` keys remain valid within their local source lists and have matching global `sourceRef` bridges. They must not be interpreted as global IDs.

Character claims now have stable IDs. Appearance `claimIds` only point to the corresponding character/work `appearsIn` claims. `evidenceCoverage` distinguishes a relationship reference, an imported claim and a missing source. Registering a generic API source never verifies an appearance. Numeric confidence values are retained as legacy scores, explicitly not calibrated probabilities.

## Review queue and tooling

`review-queue.json` is a generated view of unresolved questions. Resolve the underlying record/evidence, not just the queue row. After the 2026-11-14 appearance source review it has 625 tasks, with overlapping entities:

- 185 publication dates;
- 128 appearance proposals;
- 128 work-specific role proposals;
- 115 entity types;
- 61 antagonist candidates;
- 8 episode-parent links;
- 0 relationship-source gaps (the seven IT novel links now have directly matched official reference evidence).

The seven new `appearsIn` claims retain exact source-entry locators, a review date and `secondary-verified` status. The official character index supports novel appearances only; it does not verify screen appearances, descriptions, narrative importance or a named edition/page. Legacy confidence scores and all other imported claims are unchanged. The dated review ledger is `docs/appearance-review-2026-11-14.json`; its pre-review snapshot is `archives/appearance-review-2026-11-14/`.

Run `pnpm data:preview` for a read-only normalization preview, `pnpm data:clean` to apply prevalidated structural changes, and `pnpm data:check` to reject drift. A repeat on clean data changes nothing. Validation rejects orphan references, conflicting routes and mismatched evidence links before writing. Writes are individually atomic and normal write errors roll back the applied batch. The source snapshot provides recovery if a process is interrupted.

The snapshot is excluded from application type checking and linting. Source metadata, licenses, source scopes, uncertain facts and all existing characters/appearances are retained. This cleanup is not a new factual source review or a PostgreSQL deployment.
