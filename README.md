# SnoMaster — staging site (GitHub Pages)

Clickable prototype of the SnoMaster website redesign, for client review. Static site, no build step.

Staging URL: `https://conversionadvantage00.github.io/SnoMaster_staging/`
Client review hub: `https://conversionadvantage00.github.io/SnoMaster_staging/review.html`

## Publish on GitHub Pages
1. Create a public repository on the `conversionadvantage00` account named `SnoMaster_staging` (the staging URLs in the pages assume this name; see Staging settings if you use another).
2. Put everything in this folder in the repository root (`index.html`, `camping-fridges.html`, `smex-41s.html`, `review.html`, `m/`, `img/`, `js/`, `.nojekyll`, `robots.txt`, this README).
   The site has under 50 files, so the browser upload works ("uploading an existing file", drag the folder contents in). GitHub Desktop or git also work.
3. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
4. Live in a minute or two at `https://conversionadvantage00.github.io/SnoMaster_staging/`.

## Pages
| File | Screen |
| --- | --- |
| `index.html` | Desktop home |
| `camping-fridges.html` | Desktop camping fridges (filters, compare) |
| `lifestyle.html` | Desktop Lifestyle & Hospitality (range and price filters; `#beverage`, `#wine`, `#ice`, `#water` preselect a range) |
| `smex-41s.html` | Desktop SMEX-41S product page |
| `m/index.html`, `m/camping-fridges.html`, `m/lifestyle.html`, `m/smex-41s.html` | Mobile versions of the same four |
| `review.html` | Review hub linking every screen (send this to the client) |

Phones (under 768px) are sent to the `m/` pages and large screens to the desktop pages automatically. `?view=desktop` or `?view=mobile` on any link pins a layout for the visit; `?view=auto` resets it.

## Staging settings (change at go-live)
- `noindex` meta tag on every page, and `robots.txt` blocking crawlers: delete both for the live site.
- Canonical, social tags (`og:url`, `og:image`, `twitter:image`) and JSON-LD point at the GitHub Pages staging URL so link previews work on staging: replace with the real domain (snomaster.co.za).
- If the repository is not named `SnoMaster_staging`, replace `SnoMaster_staging` in those tags across all pages (find and replace).
- No cookie banner, tracking or forms are included yet, so there is no `privacy.html`. Add the consent banner, Google Tag Manager and Meta Pixel IDs at build, as on JAC.
- Products and pages outside the prototype (other product pages, cooler boxes, accessories, catalogue) link to snomaster.co.za.
- Placeholder: newsletter sign-up (needs a form service ID, as on JAC).

## Editing content
Each page's layout is in its `<template id="dc-tpl">` block, and its data (products, prices, retailers, specs) is in the `<script id="dc-logic">` block below it. `js/mini-dc.js` renders both; no build step.
Images are in `img/`: product photos at the top level, retailer logos in `img/retailers/`, icons and the social share image in `img/meta/`.
Product data, prices and retailer links are from snomaster.co.za (December 2026).
