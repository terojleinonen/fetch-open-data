# Hero-to-page crossfade

The decorative hero layer now fades to transparency over the real page background photograph. This replaces the old flat-color bottom gradients, which could leave a visible horizontal seam, particularly when the page background used a different material or shade.

Implementation: `app/hero-transition.css`, imported last by the root layout. It applies the same mask to all hero scene images, including the homepage’s nested background and the shared atlas background. Both standard and WebKit-prefixed mask properties are supplied.

Desktop transition depth: 280 px. At 700 px and below: 200 px. The mask is fully opaque above the transition and reaches zero opacity at the bottom, with intermediate stops for a gentle falloff. Dark retains its cold blue side scrim; light retains its cream illumination. The homepage keeps its centered readability treatment.

Only the decorative `sk-world-hero` element is masked. Headings, descriptions, controls and navigation remain fully opaque and unmasked. No content positioning, catalogue data, JavaScript, new image downloads or animation was added.

Validation: production build passed, including TypeScript and all 589 static pages. Browser checks cover all 11 hero scenes at desktop and mobile widths, with an additional dark mobile check. Computed masks apply to all tested image layers; headings remain at opacity 1 with no mask, and no horizontal overflow was introduced. Exact checks: `hero-fade-checks.json`. Desktop dark/light and light mobile transitions were visually reviewed. Screenshots: `hero-fade-dark-desktop.png`, `hero-fade-light-desktop.png`, `hero-fade-light-mobile.png`.
