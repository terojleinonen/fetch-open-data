# Actual homepage — two original campaign worlds

The real `/` route now has the reference images’ theme-specific headline, description and navigation as HTML over text-free artwork. The existing header, theme switch, search, navigation, all sections below the hero and catalogue data remain. The hero has one shared visible h1. Only the active theme’s copy and calls to action are displayed, including to screen readers. Prior `/hero-lab` experiments remain separate.

Ivory uses a lavish, intentionally over-polished autumn Main Street tourism-campaign aesthetic. Noir uses an original concrete research campus, observation camera, fence and forest fog. The dark direction takes broad institutional-thriller mood cues from the user's reference; it does not reproduce a television set, actor, character, logo or named location. Neither image contains clowns, balloons, franchise emblems, book titles or visible lettering. The generic unlabeled water tank is retained as small-town architecture. These are creative avoidance choices, not legal clearance.

Both new images were generated using built-in image_gen. Full prompts and source locations: `home-campaign-prompts.json`. Final self-contained assets: `public/art/heroes/home-campaign-v2-*`. Prior hero image files were retained. `scripts/optimize-home-campaign.mjs` re-encodes from recorded source PNGs. Byte sizes: `home-campaign-assets.json`.

## Integration

- `components/redesign/CinematicHero.tsx`: accessible theme-specific hero copy, calls to action and six section links.
- `lib/hero-assets.ts`: only the home scene selects the new versioned assets.
- `app/home-campaign.css`: home-only layout, theme header styling and accessible mobile switch.
- `app/layout.tsx`: imports the home-only styling.

Desktop assets: 1920×1080, AVIF ~107–169 KiB, WebP fallback. Mobile: 900×1200, AVIF ~57–79 KiB. Light mobile crop favors the town; dark favors the research building and camera. Existing CSS image-set selects one active theme and viewport with AVIF/WebP format fallback. No extra image animation, libraries, remote image services or image JavaScript added.

## Verification

Inspected both artwork compositions. Checked actual homepage in Chrome at 1650 px desktop width and 390×844 mobile viewport; both themes switch correctly, with no horizontal overflow. Confirmed computed background selects desktop/mobile and light/dark assets correctly. Saved screenshots beside this document. The existing development server displays a development-only issue badge (CSP/eval); production security policy was left unchanged.

Production webpack build passed, including TypeScript and all 589 static pages. All three release checks passed. No deployment was performed; this is a local project experiment. Preview with the existing dev script and the homepage theme switch.

## Reference copy and working navigation

Light theme: “Explore · Discover · Connect”, “The Stephen King Universe”, “Stories that stay with you.”, and the full introductory paragraph from the reference. Explore the universe links to `/multiverse`; Watch the stories links to `/adaptations`.

Dark theme: “Two stories. One town. A deeper connection.”, the shared title, and the full Institute/Derry introductory paragraph from the reference. Explore the connections links to `/multiverse/graph`; Enter the universe links to `/multiverse`.

Six icon links under the copy route to `/works`, `/characters`, `/places`, `/adaptations`, `/timeline` and `/multiverse/graph`. Mobile uses a three-column, two-row menu with stacked calls to action. The decorative home backdrop now lives inside the hero so it follows the content height.

## Header revision

Shared navigation now places Browse on the left, a text-only Stephen King Universe wordmark in the center, and search/theme controls on the right. The central link row and star logo are removed; the footer logo is also text-only. `app/site-header.css` keeps the wordmark geometrically centered using symmetric columns. On the homepage the header overlays the hero with no fill or backdrop blur, and the artwork extends behind it. The existing Browse/search dialogs remain available.
