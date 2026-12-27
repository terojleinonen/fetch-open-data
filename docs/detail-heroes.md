# Detail heroes

The detail pages use nine shared scene types, each with a cold dark and warm light environment: book, manuscript, collection, film, television, character, place, world and reading route. Record names, factual descriptions, source links, save controls and existing artwork credits are retained.

Work format selects the book/manuscript/collection stage. Adaptation format selects a projection screen for films and a television bezel for series. Character portraits use a dossier mount; place artwork sits in a window frame. Worlds have a terrain-model environment and reading routes a planning table. Reading-room spoiler concealment still hides protected record names and artwork.

The 18 generic environment images contain no added titles, logos or franchise props. Film and television environments omit screens so the actual attributed artwork appears in one separate screen element. Generation prompts and original image locations are recorded in `detail-hero-prompts.json`.

## Typography and transitions

Bodoni Moda at weight 500 is shared across hero titles. Detail headings scale from 48–64 px on desktop and 34–42 px on mobile; long record names use 34–50 px and 32–38 px respectively, without truncation. Main section and homepage headings have larger scales. Dark titles use #EDF3F5 with #B7DAE8 supporting lines. Light titles use #30261E with italic #80362B supporting lines. Actual headings remain plain HTML text.

Only the decorative backdrop receives the shared mask in `app/hero-transition.css`: a 280 px desktop / 200 px mobile fade into the real page background. Text, controls and source artwork are outside the masked layer. Opaque controls, attribution panels and content surfaces retain the reading palette.

## Image delivery

Each scene/theme has a 1920×1080 desktop and 900×1200 mobile crop in AVIF and WebP: 72 exports in total. CSS selects only the current theme and breakpoint through `image-set`; the existing source artwork retains its loading and attribution behavior. The largest new AVIF is approximately 137 KiB. Export dimensions and byte counts are in `detail-hero-assets.json`.

`node scripts/optimize-detail-heroes.mjs` regenerates all exports; optional scene arguments regenerate selected scenes. Finish encoding before restarting the preview server. `node scripts/check-hero-images.mjs http://127.0.0.1:3000` verifies all 164 hero/background exports against their actual HTTP response bodies, dimensions and byte counts.

## Verification

The production build passed (589 static pages), followed by all 31 selected image, reading-journey, catalogue, multiverse and release checks. The image response check passed 164/164 files with matching bytes and dimensions. Browser inspection covered all nine scene types, a long work title, the 390 px light and 320 px dark layouts, and the decorative-layer fade. None of those responsive samples had horizontal overflow. The covered reading-room card remained concealed. Results are in `detail-browser-verification.json` and `hero-image-verification.json`; screenshots include `detail-tv-dark.png`, `detail-tv-light.png`, `detail-fade-dark.png` and `detail-fade-light.png`. This is targeted visual and functional verification, not a complete WCAG audit.
