# UX audit implementation

Implemented against the supplied 30-point review. The existing Vite project, brand assets and cutting/inspection experiences are retained.

| Audit items | Resolution |
| --- | --- |
| 1–2, 19 | Task navigation: Browse cuts, View menu, Meet the butcher, Visit & hours. Direct Toast pickup and phone links in the header/mobile menu. |
| 3 | Dedicated 32px PNG favicon and 180px touch icon derived from the actual shop logo. |
| 4–6 | Pickup is the primary hero action; menu is a full-size secondary button. Address and a regular-hours/status strip appear at the top. The headline reads “A cut above the ordinary.” without the intervening period. |
| 7 | Every meat card offers “Call for pricing & reserve.” The section explains that selection and prices change daily. No unverified meat prices or stock claims are invented. |
| 8 | Homepage cutting scroll shortened to 1,000px desktop / 650px mobile. A visible skip link moves scrolling and keyboard focus to lunch. The expanded experience also has a skip link. |
| 9–10, 27 | Dedicated pickup and menu buttons; real sandwich photographs from the shop’s Toast menu replace the obscured deli background. Hours stay together on one line. |
| 11–12 | Direct pickup links throughout the page and at the top of the dialog. Old-site/PDF menu links removed from the customer journey; Toast is the current ordering destination. Prices rechecked and dated. |
| 13 | Miniature shop section removed from the homepage and its lazy scene import removed from the application entry point. |
| 14–15, 30 | Embedded location map with a direct directions link. Parking and visit tips are always visible. Tablet Visit layout stacks the major blocks instead of squeezing the details into a narrow right column. |
| 16 | Newsletter describes shop news, seasonal offerings and updates, with the existing Toast signup destination. |
| 17–18 | Descriptive section headings and larger, mostly sentence-case navigation, labels, links and supporting text. |
| 20, 25 | Meat grid on desktop/tablet, padded snap carousel with visible previous/next controls on mobile. The vertical-scroll-driven horizontal pin is removed. |
| 21 | Larger two-column gallery with consistent image sizes and less decorative empty space. |
| 22, 26 | Menu has one large scrolling content area, a compact fixed close/header area, compact category controls, and no nested item-list scrollbar. |
| 23, 28 | Footer repeats address, phone, email and both sets of hours. Contact/footer/mobile action targets are at least 44px tall. |
| 24 | Persistent mobile Call / Order pickup / Directions actions with safe-area padding. Redundant intro and miniature shop sections removed; the cutting scroll is shorter. |
| 29 | Cutting captions and the canvas occupy separate areas on tablet, with stacked areas on mobile. |

## Operational sources

- [Shop hours and phone](https://www.acabutchershop.com/), checked December 14, 2026.
- [Address and parking](https://www.acabutchershop.com/contact-us), checked December 14, 2026.
- [Current Toast menu](https://order.toasttab.com/online/a-cut-above-butcher-shop-2453-santa-monica-blvd), checked December 14, 2026. Sandwich image provenance is recorded in `public/assets/sandwich-sources.json`.

Opening indicators use `America/Los_Angeles`, including daylight saving time, Monday closure and first-Tuesday closure. They describe regular hours, not a live operational feed. The nearby notice explains holiday hours may vary. Toast remains authoritative for current pickup slots, availability and checkout. The local menu is a dated price snapshot.

## Checks

`node research/ux-audit-qa.mjs` covers the audit’s primary flows, hours boundaries, 320–1920px viewport geometry, meat browsing, single-scroll menu behavior, contact targets, scene/text separation, skip focus, mobile page length and animation controls. `research/typography-qa.mjs` additionally covers 200% text and the expanded inspector. `research/cutting-qa.mjs` and `research/motion-integration-qa.mjs` cover scrub progression, texture failures, context recovery and motion preferences.

Set `QA_URL` to test a production preview or the deployed Vercel URL. Screenshots and reports are generated locally under `research/` and excluded from deployment.
