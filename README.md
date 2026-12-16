# sarsa.art

One static Astro site deployed to Cloudflare Pages at [www.sarsa.art](https://www.sarsa.art/).

| Section | Routes | Source |
| --- | --- | --- |
| Personal & portfolio | `/`, `/Harri-Sakari-Sarsa-Portfolio.pdf`, `/404.html` | `src/pages/index.astro`, `src/styles/personal.css` |
| Poetry | `/poetry/`, `/poetry/<slug>/`, `/poetry/contact/` | `src/pages/poetry/`, `src/poems/`, `src/reader.css` |
| Sarsa Formation OÜ | `/formation/`, `/formation/{contact,terms,privacy,refunds}/` | `src/pages/formation/`, `src/styles/formation.css`, `src/data/company.json` |

Shared animation components live in `src/shared/`, shared tokens in `src/styles/tokens.css`, and static assets in `public/`.

## Run and verify

Use Node 24, npm and Chrome. Set `CHROME_PATH` to the browser executable outside a standard macOS installation.

```sh
npm ci
npm run dev
npm run build
npm run preview
npm run verify
```

`npm run build` builds `dist/`, generates `robots.txt`, `sitemap.xml`, and Cloudflare Pages `_redirects`, prints the single-page A4 portfolio PDF (`dist/Harri-Sakari-Sarsa-Portfolio.pdf`), and bundles a self-contained offline HTML copy (`personal/offline/Harri-Sakari-Sarsa-Portfolio.html`).

`npm run verify` runs `astro check`, builds the site, runs poem collection and Lottie loop seam tests, then tests the rendered site in Chrome across desktop/mobile viewports, static no-JS poem pages, keyboard navigation, legacy redirects, `axe-core` accessibility checks, reduced-motion preferences, PDF byte parity, and the offline bundle.

## Editing

- **Poetry.** Write `src/poems/txt/<slug>.txt` with its title first, blank lines separating stanzas, and a literal `<br>` line for an internal break. Use `*emphasis*` or `**strong emphasis**` within one line. Place its slug once in `src/poems/grid.mjs`, passing a language code as the fourth argument for languages other than English. Each wide row spans four columns. Keep existing slugs stable; `_redirects` and the homepage hash script keep legacy `/<slug>/` and `/#<slug>` links pointing to `/poetry/`.
- **Formation.** Company details live in `src/data/company.json` and `src/pages/formation/`.
- **Portfolio.** `src/pages/index.astro` is also the print source for `dist/Harri-Sakari-Sarsa-Portfolio.pdf` and the offline bundle.
- **Images.** Run `npm run images` (requires ImageMagick `magick` and `cwebp`) after updating source photos in `public/images/` or `public/assets/`.
- **Logos.** The original composition is `src/animations/logo_outlined.json`. Refer to [brand/README.md](brand/README.md) to regenerate the Lottie files, stills, motion SVGs and presentation kit.

## Deploy

Push reviewed source first, then deploy `dist/` to Cloudflare Pages (override the project name with `CF_PAGES_PROJECT` if needed):

```sh
npm run deploy
```

To verify the live site after deploying:

```sh
node scripts/verify.mjs --live
```

DNS for `sarsa.art` is managed on Porkbun:
- Point `www.sarsa.art` (`CNAME`) to `sarsa-art.pages.dev` (and add `www.sarsa.art` as a custom domain on the Cloudflare Pages project).
- Forward apex `sarsa.art` → `https://www.sarsa.art` (301, include path).
- Retire the old subdomains by removing the `poetry` and `formation` CNAMEs and adding Porkbun URL Forwarding (301, include path): `poetry.sarsa.art` → `https://www.sarsa.art/poetry` and `formation.sarsa.art` → `https://www.sarsa.art/formation`.

Photography, poems and visual marks remain separate from the website code license.
