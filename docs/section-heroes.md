# Section heroes — cold reality, warm campaign

The existing site now has 20 new original image plates (10 dark/light pairs) and theme-specific hero copy on 17 routes. No catalogue data, source confidence, saved-record functionality or story relationships were changed. Existing image files and the separate `/hero-lab` remain available.

## Coverage

| Routes | Image scene |
| --- | --- |
| `/works` | Concrete archive / sunlit literary library |
| `/adaptations` | Underground screening room / luxurious private cinema |
| `/characters`, `/characters/it`, `/characters/the-stand`, `/characters/the-institute` | Observation room / welcoming conversation room |
| `/places` | Secluded research annex / polished autumn town |
| `/timeline` | Institutional file corridor / heritage gallery |
| `/antagonists` | Observation garage / automotive pavilion, with a generic red 1950s coupe |
| `/library` | Research workstation / welcoming librarian desk |
| `/library/trails` | Branching institutional corridors / conservatory reading rooms |
| `/multiverse`, `/multiverse/graph`, `/multiverse/timeline`, `/multiverse/sources` | Circular research observatory / golden literary observatory |
| `/sources`, `/sources/catalogue` | Verification laboratory / sunlit conservation studio |

The atlas subviews and character rooms have their own text, even where the atmospheric image pair is shared. Individual catalogue records retain their record-specific presentation and factual content.

## Direction and copy

Dark imagery uses cold steel-blue, petrol and slate tones, original institutional spaces, glass, isolation and observation. It draws on general psychological-thriller mood without copying a television set or actor. Dark copy ranges across Carrie, Misery, The Shining, The Stand, Christine, Insomnia, The Talisman, Black House and the Dark Tower. The Institute is named only in its dedicated character-room hero. The homepage dark description was also adjusted to mention The Shining and The Stand instead of repeatedly foregrounding the same series.

Light imagery deliberately exaggerates premium PR hospitality: golden light, oak, cream, flowers, autumn gardens, tactile fabrics and pristine staging. Copy uses warm, polished invitations that approach self-conscious advertising sweetness. Editorial source distinctions remain explicit even in the warm copy.

New image plates contain no lettering, logos, people, clowns, balloons or yellow raincoats. No new hero text contains the avoided town name. The red car is a generic late-1950s American coupe in original architectural settings. These are creative avoidance choices, not a legal clearance assessment.

## Files and reproduction

- Final images: `public/art/heroes/section-v2-*` — 80 files.
- Full built-in image_gen prompts and original generation paths: `section-hero-prompts.json`.
- Image dimensions and exact byte sizes: `section-hero-assets.json`.
- Re-encoding: `node scripts/optimize-section-heroes.mjs` (requires source PNGs at the recorded locations).
- Copy: `lib/section-heroes.ts`.
- Theme-aware accessible copy: `components/redesign/SectionHeroCopy.tsx`.
- Theme scene mapping: `lib/hero-assets.ts`.
- Presentation: `app/section-heroes.css`.
- Desktop composition review: `section-heroes-review-1.png` and `section-heroes-review-2.png`.

## Loading and checks

Each image has a 1920×1080 desktop export and a separate 900×1200 portrait crop, in AVIF and WebP. Existing CSS image-set selects the active theme, supported format and viewport, so hidden alternatives do not all load. No external image service, animation library or added dependency is required. Largest AVIF export: approximately 214 KiB.

All 20 desktop compositions were inspected. Browser checks covered all 17 routes: light desktop at 1650 px, dark mobile at 390 px, and light mobile at 320 px, including no horizontal overflow, correct headings, scene mapping and mobile source selection. All hero-local hash links were checked for an existing destination. Only active theme copy appears in the accessibility tree. Representative desktop and mobile screenshots are saved beside this document.

Next production build passed, including TypeScript and all 589 static pages. All three release checks passed. Source catalogue data was preserved. This is a local project change, not a deployment.

## Visibility correction — 13 November 2026

The earlier route/layout check did not verify that every computed CSS image URL was actually being served. The production preview was started while image encoding was still running. Next had registered only the public assets present at startup; 43 of the 80 section exports returned HTTP 404 despite existing on disk later.

The preview was restarted after all encoders finished. `node scripts/check-hero-images.mjs http://127.0.0.1:3000` then verified all 88 home/section exports: each local image matches its size/dimensions manifest, each server response is HTTP 200 with an image Content-Type, and each served response body exactly matches the final image bytes. Result: 88 passed, 0 failed. Exact results: `hero-image-verification.json`.

All 11 distinct hero scenes were then captured from the actual site in both themes at desktop and 390 px mobile widths (44 screenshots). These screenshots were visually inspected, rather than only inspecting their computed background paths. Evidence and contact sheets are in `hero-visibility/`.

For future image batches, finish optimization before starting/restarting production preview, then run the live image verification command before reporting the site ready. Merely verifying the CSS URL, the source file or a successful build does not establish image visibility.
