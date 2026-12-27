# Two realities: principal-page hero images

Nine paired scenes: home/library entrance, literary works/stacks, characters/portrait gallery, places/cartography room, adaptations/old cinema, librarian’s desk, guided connections/bookmark, multiverse/observatory and sources/research archive. The light image is the reassuring appearance; the dark edit reveals an anomaly while retaining camera and architecture. All are original atmospheric interpretations, not official King artwork or factual depictions.

The backgrounds now span the viewport and continue behind navigation. The old small image panels have been removed from the principal headings. Timeline reuses the works pair; antagonists reuses the characters pair. Atlas map/graph/timeline/sources reuse the observatory pair. Individual book, character, place and guided-route records retain their own layouts.

## Format choice

- AVIF is the primary delivery format; WebP is the alternative in CSS `image-set()`.
- Both formats have lossless capabilities, but the delivered photographic hero images deliberately use **lossy compression**. A lossless format does not guarantee a small file.
- JPEG XL is a promising modern lossless format, also supporting progressive display and lossless JPEG recompression. Browser rollout is still in transition; it is not the sole delivery format for this project.
- Mozilla’s format comparison: https://hacks.mozilla.org/2026/08/intent-to-ship-jpeg-xl/
- MDN format and fallback guide: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
- WebP compression reference: https://developers.google.com/speed/webp/docs/compression

For the same 1536×864 light entrance image, a lossless WebP is 1,438,510 bytes, JPEG quality 80 is 210,443 bytes, WebP quality 78 is 126,384 bytes, and the AVIF comparison encode at quality 57 is 88,082 bytes. These are file-size measurements at the stated settings, not a claim of mathematically equal quality. Encoded assets were visually reviewed.

## Delivery and limits

Final assets: `public/art/heroes/` — 72 files, comprising 18 scenes × two viewport sizes × two codecs. Total **4,512,526 bytes (4.51 MB)**, compared with **40,753,698 bytes (40.75 MB)** for the 18 generated PNG masters alone. Each visit uses the active theme, responsive size and one supported codec; it does not need the whole collection.

- Desktop: 1536×864, maximum 180,000 bytes per file.
- Mobile: 768×432, maximum 65,000 bytes per file.
- Total collection budget: 6,000,000 bytes.
- Metadata stripped; no PNG or JPEG master copies in the delivery folder.
- Early theme initialization selects the saved reality before image styles are applied. CSS switches the active background rather than placing two downloaded images behind each other.
- The original generated masters remain outside the project in the image tool’s output directory. They are not copied into `public`, `data` or `artifacts`.

`data/hero-image-audit.json` records every output’s size, dimensions and quality. `tests/hero-assets.test.mjs` verifies scene coverage, codec/rendition completeness and file budgets. `data/hero-prompts.json` preserves the prompt set; images were made with built-in image_gen.

## Re-encoding

`scripts/optimize-hero-images.py` takes a JSON source map stored **outside** the repository. Each entry has `scene`, `theme` and the absolute master `path`. Exactly nine light/dark pairs are required. Run it with a Python environment containing Pillow with AVIF/WebP support. It writes only the final small assets and measurement report. The temporary encoding environment is not a project dependency.

The budget applies to this new hero collection. Existing artwork elsewhere in the project was not bulk deleted or recompressed by this change.
