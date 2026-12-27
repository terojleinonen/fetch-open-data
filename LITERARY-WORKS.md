# Literary Works — reader-facing catalogue

The local experiment’s `/works` page now shares the homepage’s black, paper-white, muted green and red visual direction and its global navigation. Individual work detail pages retain their existing layout.

The opening uses three existing Open Library cover records (Carrie, It and Misery), with only the center cover prioritized. No new decorative raster artwork was added. A typographic title card replaces unavailable covers. The screen-adaptation count shown for a work is derived from the existing adaptation relationships; no new relationships are asserted.

The catalogue supports:

- Full-dataset search across titles, publication years, work types, existing publisher/collection metadata, linked character names and linked places.
- Type filters, newest/oldest/title ordering, and cover/list views.
- Three editorial reading paths: first encounters; works associated with Derry in the existing place records; and works with screen adaptations in the existing dataset.
- 24 rendered results initially, with another 24 available on demand. All search and filters always inspect the complete dataset.
- Visible filtered counts, a clear empty state, filter reset and reduced-motion behavior.

Shared site search is prepared on the server as a compact title/type/link index, without exposing the entire research datasets to the navigation client. The index includes books/stories, films/series, characters and places. Both the homepage and the Literary Works page use it.

Validation: production build and release checks; TypeScript; focused lint; `node --test tests/library.test.mjs tests/home.test.mjs tests/literary.test.mjs`; browser checks for search, paths, sorting, list view, incremental loading, mobile sizing, themes and navigation.
