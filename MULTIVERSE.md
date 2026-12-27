# Stephen King Multiverse

An English-language Next.js prototype within the existing Stephen King Universe library.

## Direction

One website, two connected ways to explore:

- **The library**: books, stories, screen adaptations, people and places. Preserve the established home and Literary Works palette, typography and artwork.
- **The multiverse**: the librarian’s other wing, an atmospheric atlas for exploring cross-story connections. Retain its own existing visual treatment.

The mysterious librarian provides a narrative bridge. Their notes are original fictional editorial copy, not quotations from Stephen King. The home page and shared Explore menu both link to the atlas, and the atlas links back to the library. The reading-room trail remains available separately.

## Preview

`npm run dev -- --hostname 127.0.0.1 --port 3019`

Open http://127.0.0.1:3019/multiverse .

## Routes

- `/multiverse`: searchable, filterable world map, selectable dossier and zoom controls.
- `/multiverse/graph`: place and character connections with claim-level certainty and named work sources.
- `/multiverse/timeline`: selected publication timeline, not a shared in-world chronology.
- `/multiverse/sources`: evidence guide and official source links.
- `/multiverse/world/[slug]`: six world dossiers.

Selected example data lives in `lib/multiverse.ts`. Canon, reference and theory are distinct claim categories. Map categories describe the displayed relationship to the Tower; individual connections may have different strengths. Spoiler controls reveal claim text and dossier character lists. Map and graph headings may themselves reveal connections.

Uses existing local atmospheric artwork. No additional services, sign-in or API keys.
