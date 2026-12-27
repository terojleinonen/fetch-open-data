# The Road to Derry — local experiment

The existing home page now opens with an eight-second layered scene. The collection data and remaining home sections are retained. The illustration is derived from the existing `public/art/places/derry-v1.jpeg`, compressed to a 1600 × 900 WebP (140,306 bytes). This is an atmospheric illustration with a simulated camera move, not generated live-action footage or a true 3D reconstruction.

The camera gently pushes towards the street. Independent near/far mist, a warm light wash, and a foreground vignette move at different rates. CSS transforms and opacity run once and hold the final frame; there is no continuous JavaScript rendering or animated image download. The initial image is preloaded through Next Image with responsive sizes. No video, third-party service, added dependency, audio, or data fetch is required.

Noir is the truth: cold grade, more mist, “The town looks quiet. You know better.” Ivory is the lie: warm light, lifted exposure, reduced mist, “A beautiful morning. Nothing to see here.” The header theme switch also remains available on phones. Hero copy retains a dark scrim in both themes for contrast.

## Try it

Run the existing development script in `library-experiment`, open the local URL and compare the header theme switch. Play scene starts a new eight-second take; Pause freezes all layers. The take stops automatically. Scrolling away or hiding the tab also stops it, without automatically resuming. Reduced-motion preference disables animation and shows “Motion reduced”; data saver prevents automatic playback but permits explicit playback. With JavaScript disabled, the image and links remain available and the control stays disabled.

Check at desktop and phone widths, navigate the actions with Tab, and enable the operating system's reduced-motion setting before reloading. Verify that only the active theme's copy appears in the accessibility tree. The scene is decorative, and the page title and links carry the content independently.

To restore the previous entrance, replace `<CinematicHero/>` in `components/redesign/LibraryHome.tsx` with the former static hero. Styling is isolated in `app/cinematic-hero.css`. A future filmed/generated video can replace the decorative scene while retaining the semantic copy, controls and preference handling.

## Photographic v2

The current hero uses `public/art/road-to-derry-photographic-v2.webp`, generated with built-in imagegen. The full-resolution source PNG is retained beside it. This replaces the illustrated city with a photographic forest-road plate; motion remains CSS-based. Actual video generation was blocked by Canva account feature availability. See `docs/video/road-to-derry-production.md` for the full image prompt and video production brief.
