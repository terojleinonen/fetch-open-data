# Horror direction — 6 November 2026

The homepage now puts Stephen King’s books, film and television adaptations first. The reading-room experiment remains a secondary connection trail.

## Visual direction

Ordinary places with one unsettling interruption: an empty street, one illuminated upstairs window, and an unanswered telephone. Original artwork and original atmospheric copy; no borrowed character likenesses, film compositions, title music or title-sequence footage.

Dark theme: charcoal `#0b0c0e`, paper-white `#eeeae2`, muted institutional green `#81958d`, with restrained red accents (`#ad272c` actions and `#eb514b` title). These are this project’s design choices, not an official Stephen King palette. The light theme uses a colder off-white and grey-green rather than warm library parchment.

The opening is immediately usable. A single slow image movement and title entrance suggest a film title card; the signal brightens gently twice without flashing. All these animations are disabled for reduced-motion preferences. There is no autoplay audio or mandatory intro video.

## Reference

The Institute title-sequence stills published by Fifth Corner Films show the useful contrast between familiar objects and clinical menace: a breakfast bowl with a knife, chess pieces, fluorescent corridors and hospital beds. Reference: https://fifthcornerfilms.com/institute . This informed the contrast and restraint, not copied assets.

The Institute spotlight links to the existing novel and TV records. Its season-two production announcement is dated and links to Stephen King’s official news post: https://stephenking.com/news/the-institute-season-two-771.html . No premiere date is asserted. Book covers and posters continue to use the existing Open Library/TMDB records.

## New image

`public/art/library/town-after-dark-v1.webp` — 1600 pixels wide, 74,718 bytes. Generated using the built-in image generation tool, then compressed to WebP. Previous library artwork is retained for comparison.

Final prompt:

> Use case: photorealistic-natural. Asset type: panoramic hero photograph for an independent horror fiction, film and television fan website. An entirely original cinematic American small-town New England street at the edge of night, late autumn, viewed from the sheltered dark doorway of an ordinary corner shop. Wet asphalt, modest clapboard houses, a closed diner, distant forest, cold grey overcast sky, one upstairs window still lit with a faint sickly fluorescent green light. At far right foreground on the wall an old ordinary payphone with a dark red telephone handset hanging loose on its cord. No people at all, no supernatural creature shown. Threat comes from absence, deep shadow and the feeling that something ordinary is wrong. Desaturated near-black charcoal, cold institutional green, off-white and one restrained dark red accent. Slight 1980s analog film grain, believable natural texture, architectural realism, restrained unsettling horror. Wide landscape 16:9, generous mostly dark negative space on left 40 percent for large white HTML title. The street and lone lit window occupy right half. No typography, no readable signs, no logos, no watermarks, no library, bookshelves, balloons, clown, sewer drain, trademark character designs, gore or copied film compositions.

## Checks

`pnpm test` builds the production site and runs the release checks. `node --test tests/library.test.mjs tests/home.test.mjs` checks search, record links, memory, note progression and image budgets. Browser QA covers the dark and light themes, phone layout, navigation and book/screen entry points.
