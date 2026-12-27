# Hero Lab

Local, isolated visual experiments for the existing Next.js application.

- `/hero-lab` — comparison gallery (labels outside the artwork)
- `/hero-lab/home` — warm pale lakeside landscape
- `/hero-lab/works` — brutalist concrete library
- `/hero-lab/adaptations` — underground screening room
- `/hero-lab/characters` — glass observation and research room

Individual routes render only artwork, with descriptive accessibility labels. Use browser Back to return. No production routes, catalogue data, existing hero assets, theme preference, shared navigation or root layout were edited. Lab-only CSS hides shared chrome. Lab routes request no search indexing.

## Assets

Generated with the built-in image_gen tool. Full prompts and original generation locations are in `hero-lab-prompts.json`. Final project assets live in `public/art/hero-lab/`; these are self-contained and require no external image services.

32 files: four concepts × two formats × four sizes. Desktop 960×540 and 1600×900; portrait crops 480×640 and 900×1200. `picture` sources select the portrait crop at 600px and below; AVIF is preferred with WebP fallback. Responsive `srcset` and `sizes` prevent fetching every variant. Fullscreen hero loads eagerly with high priority. Gallery images below the first card load lazily, links disable prefetch. Fixed image dimensions and aspect ratios reserve layout space. Scene height follows the dynamic viewport. No image animations or additional client JavaScript.

Re-encode from the recorded source files with `node scripts/optimize-hero-lab.mjs` (requires the original PNGs at their recorded locations). Exact output dimensions and byte sizes are recorded in `hero-lab-assets.json`.

## Validation

- Next production build using webpack: passed, including TypeScript and all 589 static pages.
- All four desktop compositions and portrait crops inspected visually: no visible lettering, logos, people or recognizable franchise props.
- Comparison page opened in Chrome. Browser automation subsequently disconnected; a complete browser viewport/overflow and network selection audit could not be completed. Responsive behavior is implemented but browser mobile verification remains outstanding.
- Initial standalone TypeScript check encountered old duplicate generated `.next/types/* 2.ts` files; production build regenerated its route types and passed TypeScript.
