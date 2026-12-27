# The reading room — first experiment

Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Open `/library`, or use the invitation below the existing homepage hero. No publishing or upstream changes have been made.

## Try it

1. Open the book on the desk.
2. Follow the town to Derry.
3. Examine and turn over the covered character card.
4. Continue to Insomnia and return to the desk.
5. Notice the changed unsigned note and completed borrowing slip. Reload: your place is kept.
6. Choose “Forget my visit”, confirm, and check that the note and covered card return to their initial state.

The local browser key is `sku-library-visit-v1`. It stores only visited reading-room stops and whether the character name has been uncovered. Nothing is sent to a server. If storage is blocked, navigation still works and memory survives in the current mounted library session only. The trail can be explored in any order.

## The unseen librarian (internal voice guide)

- Courteous, economical, familiar without explaining why.
- Notices what the reader has actually opened; never claims knowledge beyond that.
- Leaves a recommendation as if it was expected, never commands the visitor.
- One slightly misplaced detail is enough. No threats, jump scares, clown imagery, balloons or explicit identity clues.
- Notes are original fictional writing. Book, person and place connections remain separately documented.

The Henry Bowers card links to It. Insomnia is recommended through Derry, not through a claimed appearance by Henry. The guided text avoids plot details. Full archive pages remain unchanged and may contain spoilers; their links sit inside a labelled sources disclosure.

## Artwork

`public/art/library/desk-v1.webp`: 1440 × 960, 88,300 bytes. Generated with the built-in image generation tool, then resized and encoded to WebP. The interactive book binding and clipping are HTML/CSS editorial objects, not official cover art or fictional source evidence. Existing publishers’ covers and screen posters retain their original sources.

Final image prompt:

> Use case: photorealistic-natural. Asset type: atmospheric background for an interactive literary library website. Create a cinematic wide landscape photograph of an absent librarian's old walnut circulation desk in a small New England library after closing. Camera slightly elevated, looking across a large mostly EMPTY scratched dark wooden desk, with a small antique green-shaded brass reading lamp at the upper right, warm pool of amber light crossing the tabletop, deep blue green shelves and blurred books in the distant background, a vacant wooden chair behind the desk. The center and lower two thirds must be uncluttered bare wood: real HTML book, index card and clipping will be overlaid there. Restrained analog film grain, aged warm paper palette, dark teal shadows, believable material texture, quiet and subtly unsettling but welcoming. No people, faces, hands, balloons, clowns, gore, typography, text, symbols or watermarks. No cards or books on the tabletop. Wide 3:2 composition.

## Checks

- `pnpm exec tsc --noEmit`
- `pnpm exec eslint components/LibraryMemory.tsx components/LibrarianDesk.tsx components/LibraryReading.tsx lib/library-trail.ts app/library app/page.tsx`
- `pnpm test` (production build and existing release checks)
- `node --test tests/library.test.mjs` (browser-memory parsing, note progression, record links and image budget)

The first experiment uses CSS perspective/transforms, responsive layout, accessible links and buttons, Next.js image sizing, reduced-motion support and local browser memory. It has no chatbot or external AI service at runtime.

## Entrance redesign

The homepage is now the entrance to the same library. It includes a native-dialog library index and searchable index of books/stories, characters and places; three editorial book selections using existing Open Library covers; a schematic reading map with three selectable towns; a Shining book/film/television shelf using existing Open Library/TMDB records; and the unsigned note shared with the desk’s local browser memory. The fictional map is clearly labelled as an editorial reading map, not canonical coordinates.

New image: `public/art/library/entrance-v1.webp` (1600 × 900, 83,422 bytes), created with the built-in image generation tool and compressed to WebP.

Final entrance image prompt:

> Use case: photorealistic-natural. Asset type: wide photographic hero for Stephen King fan library website. A quietly unsettling but inviting old small-town New England public library at dusk, viewed from just inside its open doorway. Cinematic analog photography with warm amber brass reading lamps, deep desaturated teal green shadows, old walnut shelving, aged hardback books, long perspective toward a softly lit reading room. A corner of a return desk and a single closed book in the foreground at far right. No person present. The left third is mostly dark negative space for HTML headline; main architectural depth and inviting pool of lamplight occupy the right two thirds. A doorway within the room is slightly ajar. Restrained film texture, realistic materials, elegant editorial atmosphere, believable space. Wide landscape composition about 16:9. No typography, readable text, logos, watermarks, faces, hands, balloons, clown imagery, ghosts, monsters or gore.

Additional checks: `node --test tests/home.test.mjs` covers search matching and ranking, existing cover records, and the entrance image budget.
