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
- Three.js shader-based photographic hero with pointer parallax and scroll-controlled zoom and depth.
- GSAP ScrollTrigger scrub animations, desktop pinned horizontal product showcase, photo parallax, scroll reveals, and animated marquee.
- Mobile swipeable showcase, expandable full gallery, keyboard-accessible lightbox and dialogs, mobile menu, and reduced-motion behavior.

## Content and operational notes

Business content was checked against the original home, butcher, menu, gallery, and contact pages on December 7, 2026 (Asia/Singapore). New editorial headings and connecting copy support the redesign.

The original site currently reports an internet outage affecting telephone service and online ordering. This design preserves that information in the ordering dialog and visit section and links to the original notice. It does not invent a menu, prices, checkout, or an ordering integration. Review this temporary notice when the business restores service.

The original brand's charcoal, light neutrals, warm photographic browns, and red accents inform the updated palette. The main red is deepened to burgundy for the redesign. The original logo is preserved.

## Validation

`node research/qa.mjs` runs browser checks against the local server on port 5173: desktop/mobile overflow, runtime errors, Three.js canvas, horizontal scroll transform, full-gallery expansion, lightbox navigation and Escape dismissal, ordering dialog, mobile menu, and reduced motion. The source extraction scripts are kept in `research/` for asset provenance.

This is an independent preview; the original business domain is unchanged.
