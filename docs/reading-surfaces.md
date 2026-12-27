# Reading surfaces and accessible content presentation

The existing site now carries the two-world direction into the content below its heroes. Dark uses blue-black archival panels, clear boundaries and icy accents. Light uses warm opaque exhibition cards, softer corners and burgundy controls. Two original low-detail architectural material photographs provide the page background; text is placed on opaque reading surfaces.

## Scope

- Reading backgrounds: `public/art/backgrounds/reading-{dark,light}-v1.{avif,webp}`. Generated with built-in image_gen. Full prompts and original source paths: `reading-background-prompts.json`. Dimensions and byte sizes: `reading-background-assets.json`. Re-encode with `scripts/optimize-reading-backgrounds.mjs`.
- Theme tokens and reading layout: `app/reading-surfaces.css`, imported last in `app/layout.tsx`.
- Collection cards have larger body text, readable metadata, stable surfaces, a visible record action and an accessible name drawn from the record title. Descriptions and catalogue facts remain identical in both themes.
- Collection controls keep native inputs/selects/buttons, explicit labels, named search/filter/layout regions, selected-state checkmarks and a live result count.
- Source pages, record details, reading desk, character rooms and atlas evidence use matching opaque panels. Canon/reference/theory labels remain explicit words with the same meaning in both themes.
- The shared dialog exposes its expanded state and controlled dialog ID. Enter opens it, Escape closes it, and focus returns to Browse. The theme control exposes its toggled state.
- A two-tone visible focus ring works over both light panels and dark photographs. Controls have generous hit areas. Reduced-motion and forced-colors preferences have dedicated styles. Mobile result cards use one column, and metadata is no longer reduced to tiny low-contrast captions.

## Validation and limits

The implementation targets relevant WCAG 2.2 AA behaviors: readable text contrast, non-color state cues, keyboard operation, descriptive names, visible focus, status announcements and reflow. Guidance: https://www.w3.org/TR/WCAG22/ .

A read-only browser probe checks computed text colors against composited CSS backgrounds on reading surfaces. It uses the 4.5:1 normal-text and 3:1 large-text thresholds. It caught legacy low-contrast pagination buttons, home screen-section copy, atlas badges and world-index controls; these were corrected. Photograph-backed hero text and schematic maps require separate visual assessment and are outside this probe. It is not a full accessibility audit or screen-reader certification.

Browser checks cover 14 representative routes in both themes, including home, book/screen/character/place collections, timeline, sources, a book detail, atlas/map, reading desk, character rooms and guided routes. The 320×844 reflow checks found no whole-page horizontal overflow. Exact reflow results: `reading-reflow-checks.json`. The reusable browser probe is `scripts/reading-contrast-probe.js`.

Manual interaction checks: searching for Misery returns one matching work and an updated status; Tab moves to the native sort control with a visible focus ring; Browse opens via Enter, closes via Escape, and restores focus to its trigger. Facts, source confidence, saved-record data and story relationships were preserved.

Production build and release checks are recorded in the task result. The live image checker now includes all 92 hero and reading-background exports, and must run only after encoding finishes and the preview is restarted. No public deployment was made.

## Final results

Production build passed with TypeScript and all 589 static pages. All three release checks passed. The final computed-text contrast probe covered 3,892 rendered text nodes across 28 route/theme combinations, with zero failures in its defined reading-surface scope. The 28 reflow checks at 320 px found no whole-page horizontal overflow. All 92 hero/background image exports returned the correct image bytes.

Screenshots: `reading-light-desktop.png`, `reading-dark-desktop.png` and `reading-dark-mobile.png`. Detailed contrast results: `reading-contrast-checks.json`. Full WCAG conformance, assistive-technology coverage and text-over-photograph contrast have not been certified by these bounded checks.
