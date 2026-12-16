# Sarsa sites

One Astro project builds three static sites from this repository. The shared animation components are in `src/shared/`. Each host has its own pages and output. A release only uploads that host’s output.

| Host | Edit | Output | Deployment |
| --- | --- | --- | --- |
| [poetry.sarsa.art](https://poetry.sarsa.art/) | `src/pages/`, `src/poems/`, `src/reader.css`, `public/` | `dist/poetry/` | Cloudflare Pages · sarsa-art-poetry |
| [formation.sarsa.art](https://formation.sarsa.art/) | `formation/pages/`, `formation/Layout.astro`, `formation/formation.css` | `dist/formation/` | Cloudflare Pages · sarsa-art-formation |
| [www.sarsa.art](https://www.sarsa.art/) | `personal/pages/`, `personal/style.css`, `personal/assets/`, `brand/identity.css` | `personal/dist/` | GitHub Pages · gh-pages branch |

## Run and verify

Use Node 24, npm and Chrome. Set `CHROME_PATH` to the browser executable outside a standard macOS installation. Run these commands from the repository root.

```sh
npm ci
npm run dev -- poetry
npm run dev -- formation
npm run dev -- www
```

Choose one dev command at a time. Use `npm run build` for all three sites, or add `-- formation` or another site name to build just one. After building, `npm run preview -- formation` serves the local output. Files under `.generated/` are disposable build inputs.

`npm run verify` runs Astro checks, builds every site, runs collection and letterform tests, then checks the rendered sites in Chrome. It covers the static poem pages without JavaScript, links, keyboard controls, responsive layouts, automated accessibility checks, motion preferences and the portfolio PDF download. The GitHub workflow runs these checks without publishing.

## Editing

- **Poetry.** Write `src/poems/txt/<slug>.txt` with its title first, blank lines separating stanzas, and a literal `<br>` line for an internal break. Use `*emphasis*` or `**strong emphasis**` within one line. Place its slug once in `src/poems/grid.mjs`, passing a language code as the fourth argument for languages other than English. Each wide row spans four columns. The reader, index, individual pages and sitemap use the same source. Keep existing slugs stable. Rebuild and publish www when you change the list so legacy paths and hashes follow the collection.
- **Formation.** The home page preserves links to Chora, access and company information. Contact, privacy, terms and refunds have separate sources. Their HTML paths also work through Cloudflare Pages. The organisation data lives in `formation/company.json`.
- **Portfolio.** One Astro page is also the print source for `personal/dist/Harri-Sakari-Sarsa-Portfolio.pdf`. The build writes a self-contained HTML copy with that PDF embedded to `personal/offline/`. Keep client-specific proposals outside these outputs.
- **Logos.** The poetry composition is `src/animations/logo_outlined.json`. Refer to the [brand instructions](brand/) to regenerate the two related Lottie files, stills, motion SVGs and presentation kit.

## Publish and check

Push reviewed source first. Select the corresponding command below with an authenticated GitHub or Cloudflare CLI. Each command rebuilds and tests just its site before uploading it. Keep the two Cloudflare CNAMEs and the apex redirect to www. The original standalone poetry and company repositories are archived with Pages disabled.

```sh
npm run deploy:formation
npm run deploy:poetry
npm run deploy:www
```

After the releases finish, run the matching check on the same machine and build. The www check compares the PDF bytes and follows legacy links to the live reader.

```sh
node scripts/check-sites.mjs formation --live
node scripts/check-sites.mjs poetry --live
node scripts/check-sites.mjs www --live
```

For a rollback, promote the previous deployment on the host or publish the appropriate build from a known good commit. Never deploy the repository root. Photography, poems and visual marks remain separate from the website code license.
