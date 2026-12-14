# A Cut Above — website revamp

A responsive, editorial redesign of https://www.acabutchershop.com/ built with Vite, GSAP, ScrollTrigger, and Three.js.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

Build with `npm.cmd run build`. Serve the production build with `npm.cmd run preview`.

## Included

- Original crossed-cleaver logo, both Eddy Shin photographs, and all 40 unique photographs from the original gallery. Local assets and source URLs are recorded in `public/assets/manifest.json`.
- Shop address, telephone, email, both sets of hours, first-Tuesday closure, parking directions, social links, original newsletter destination, and Eddy’s biography.
- Full-bleed hero using the supplied Rustic Aged Ribeye with Rosemary image, with GSAP entrance and gentle scroll parallax.
- GSAP ScrollTrigger scrub animations, desktop pinned horizontal product showcase, photo parallax, scroll reveals, and animated marquee.
- Mobile swipeable showcase, expandable full gallery, keyboard-accessible lightbox and dialogs, mobile menu, and reduced-motion behavior.

## Content and operational notes

Business content was checked against the original home, butcher, menu, gallery, and contact pages on December 7, 2026 (Asia/Singapore). New editorial headings and connecting copy support the redesign.

The original menu page now links to Toast pickup ordering. The menu dialog contains 43 listed items across sandwiches, specials, sides/broth, and drinks/chips, with prices checked against the linked Toast menu. The original two-page printed menu embedded on the official site is also saved locally at public/assets/original-sandwich-menu.pdf and linked from the dialog. Prices are a dated snapshot; availability and allergen details should be confirmed with the shop or Toast. No checkout is simulated locally.

The original brand's charcoal, light neutrals, warm photographic browns, and red accents inform the updated palette. The main red is deepened to burgundy for the redesign. The original logo is preserved.

## Validation

`node research/qa.mjs` runs browser checks against the local server on port 5173: desktop/mobile overflow, runtime errors, Three.js canvas, horizontal scroll transform, full-gallery expansion, lightbox navigation and Escape dismissal, ordering dialog, mobile menu, and reduced motion. The source extraction scripts are kept in `research/` for asset provenance.

This is an independent preview; the original business domain is unchanged.

## Interactive 3D additions

- src/models.js contains reusable procedural Three.js models: marbled ribeye, sausage links, baguette sandwich, steel cleaver, wooden board, rosemary, and stocked glass display counters.
- The home cutting scene and default expanded view show a scroll-driven ribeye cutting sequence. The original block inspector remains at `/expandedview/?mode=inspect&cut=ribeye`.
- The shop guide is a cutaway miniature with four selectable hotspots, drag rotation, a top camera, and reset. It includes the original logo, counters, workbench, shelves, pendant lamps, street, and rear parking.
- The interior layout is illustrative and explicitly labeled approximate. The original website supplies photographs and access information, but no measured floor plan. Address, front street, rear parking, and alley access from Chelsea Ave are sourced facts.
- Both scenes load near the viewport, cap pixel density, pause offscreen, and release GPU resources. Reduced-motion visitors retain manual 3D controls without automatic GSAP scene movement. The shop guide and menu remain usable without WebGL.
- Menu search, category filters, external Toast ordering, accessible dialog focus handling, and the original PDF are implemented in src/menu.js and src/menu-data.js.
- Run node research/experiences-qa.mjs against the local development server to exercise 3D scenes, asset switching, map hotspots and cameras, the menu, mobile layouts, reduced motion, and the PDF.

## Cutting experience and expanded viewer

The home cutting section and `/expandedview/` share a live Three.js/WebGL scene. GSAP ScrollTrigger scrubs a reversible timeline: lift the butcher cleaver from the board, press through the loin with a short forward draw, open the cut behind the blade, release three portions, lift clear of the remaining loin, and settle the cleaver back onto the board. The edge reaches the board before a portion separates. Chapter buttons, a keyboard-accessible range control, and replay provide manual navigation. Reduced-motion visitors use those controls without scroll animation; unavailable WebGL falls back to a photograph and readable chapter content.

`src/cutting-models.js` builds an irregular subdivided loin, a fat cap, original gallery photography on cut faces, exterior detail sampled from the supplied image, GLSL tissue shading, PBR materials, local compression, and a kerf that opens above the blade. The board includes worn grain, rosemary, salt, and pepper. `src/cutting-scene.js` manages the cleaver motion, settling portions, environment lighting, contact shadows, and timeline. The geometry is an artistic food visualization.

`src/cleaver-model.js` builds a broad butcher cleaver inspired by the supplied reference: an extruded blade with a real hanging hole, a thick spine, a ground edge tapering to a thin apex, an exposed steel tang, two sculpted black handle scales, elongated pins, a polished bolster, and an etched maker mark. PBR steel uses fine brushing and a dedicated studio environment for changing metal reflections. The cleaver rests at a slight angle to account for the handle thickness. Its environment render target is disposed when leaving the page.

The earlier inspector remains at `/expandedview/?mode=inspect&cut=ribeye`, with asset selection, rotation, zoom, cameras, hotspots, optional auto spin, reset, and fullscreen where supported. Automatic movement respects reduced motion. Vite builds separate home and expanded HTML entries; `/expandedview` redirects to the slash URL while retaining queries.

## Hero

The hero uses the supplied image at `public/assets/rustic-aged-ribeye-rosemary.png`. It preserves the original logo, palette, oversized heading, menu button, and cutting-experience link. Typography is bounded by viewport width and height to keep the actions clear. `src/hero.js` manages entrance and photograph parallax. The floating knife module and scroll layer have been removed; the animated knife appears within the cutting scene.

## Current browser checks

Typography and responsive layout are coordinated in `src/typography.css` and `src/hero.css`. Both pages load `src/styles.css` to preserve the same stylesheet order in development and production. Body copy uses a 16px baseline, section headings scale with the viewport, and the hero keeps its headline, supporting copy, and actions in grid flow.

Run `node research/typography-qa.mjs` for responsive geometry, menu search and keyboard navigation, cutting captions, 200% text sizing, and the animated hero. Set `QA_URL` to a production preview URL to check the built site. Screenshots and the JSON report are saved under `research/`.

Run `node research/hero-qa.mjs`, `node research/cutting-qa.mjs`, and `node research/hero-fallback-qa.mjs` against port 5173. These check the supplied image, eight responsive hero layouts, menu and cutting links, blade contact before separation, three cuts, reverse scrolling, keyboard and chapter controls, mobile layout, reduced motion, and WebGL fallback. `node research/cleaver-qa.mjs` checks the cleaver render, blade dimensions, and raycasts through the hanging hole and adjacent steel. Runtime and shader errors fail the main checks.


## Motion and rendering performance

Three.js scenes load near the viewport and render on demand. IntersectionObserver and document visibility suspend rendering offscreen and in hidden tabs; OrbitControls keeps frames running only while dragging, damping or auto spin requires them. Pixel density is capped at 1.25 on narrow canvases, 1.5 elsewhere, with a 1.8-million-pixel drawing budget. Shop floor tiles use two instanced meshes instead of 120 meshes, and its static shadow map is reused. Cutting meshes use fewer segments on mobile and precomputed deformation weights; tiny salt details no longer require a transmission pass.

The cutting ScrollTrigger is established before the lazy scene import or textures finish. Scroll, keyboard range and chapter controls share one progress value. Geometry work is coalesced into visible render frames. Sticky offsets follow the actual header, and the scroll distance adapts to screen width. GSAP matchMedia reverts animations and pinning when reduced motion changes; chapter controls remain available. WebGL context restoration rebuilds environment maps, and persisted page transitions retain scene resources.

The hero uses responsive WebP derivatives (216,922 bytes desktop; 79,122 bytes mobile) of the preserved 2,226,207-byte PNG. Cutting textures are resized WebP assets. Run node research/optimize-images.mjs with the dev server running to regenerate these derivatives. Full-gallery elements are created when opened, and photography loading no longer blocks the menu or navigation.

Run node research/motion-performance-qa.mjs against the development server for the named render-callback audit. In the same 1440×900 Chrome test, the original stage scheduled 61 callbacks per one-second idle/offscreen sample; the optimized stage scheduled zero in both. This measures eliminated idle work, not active-scene FPS. Run node research/motion-integration-qa.mjs for delayed textures, live motion preferences, context recovery, persisted-page lifecycle, map drag/cameras, inspector controls, and unavailable-resource fallbacks. Set QA_URL for a built preview or deployed site. The existing cutting, hero and typography checks also accept QA_URL.


## December 14 UX audit

The customer journey now prioritizes pickup ordering, calls and visits. See [the 30-point audit checklist](research/UX-AUDIT.md) for the full implementation and operational sources. The homepage has direct Toast links, local-time regular-hours indicators, a desktop meat grid with mobile carousel controls, a shorter skippable cutting sequence, real Toast sandwich photography, a larger gallery, a location map, visible visit tips and persistent mobile actions. The menu uses a single large scrolling area, and historical website/PDF links are no longer part of the ordering journey.

Run node research/ux-audit-qa.mjs for the current audit checks; node research/typography-qa.mjs checks responsive typography, expanded scenes and enlarged text. research/cutting-qa.mjs and research/motion-integration-qa.mjs cover cutting/recovery behavior. Set QA_URL to test a built preview or production. Older scripts referring to the miniature shop are historical checks for the previous design.

The pure regularShopStatus() function in src/shop-info.js uses America/Los_Angeles, not the visitor's timezone. Published regular hours and first-Tuesday closure are respected; holiday exceptions are not a live data feed. Menu prices were checked against Toast on December 14, 2026. Current inventory and pickup slots remain on Toast; meat pricing and reservations are handled by phone.
