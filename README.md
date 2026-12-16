# sarsa.art

One source repository for Harri Sakari Sarsa’s sites. The hostnames have separate build outputs. Publishing one does not replace the others.

| Address | Files to edit | Publication target |
| --- | --- | --- |
| [www.sarsa.art](https://www.sarsa.art/) | `personal/index.html`, `personal/style.css`, `personal/assets/` | GitHub Pages from this repo’s `gh-pages` branch |
| [poetry.sarsa.art](https://poetry.sarsa.art/) | `src/`, `public/`, `index.html` at the repository root | Cloudflare Pages project `sarsa-art-poetry` |
| [formation.sarsa.art](https://formation.sarsa.art/) | `formation/` | Cloudflare Pages project `sarsa-art-formation` |

The apex points to GitHub Pages with `www.sarsa.art` as the primary domain. Keep the two Cloudflare subdomain CNAMEs pointing to their corresponding `.pages.dev` hosts. The former standalone repositories are historical copies.

## Develop and check

Use Node 24, Bun and Chrome. Set `CHROME_PATH` outside a standard macOS installation. From the repository root, install once.

```sh
bun install --frozen-lockfile
npm ci --prefix personal
```

- **Personal site** — `npm run build --prefix personal` writes the site and one-page portfolio to `personal/dist/`. It prints the same HTML with a print stylesheet and checks its height. Run `npm test --prefix personal` for responsive layouts, accessibility, links and a real PDF download. Run `npm run preview --prefix personal` for a local server. The same build produces a self-contained presentation in `personal/offline` with an embedded copy of the public PDF. Check it with `node personal/check-offline.mjs`.
- **Poetry** — `bun run dev` starts Vite. Add a poem in `src/poems/txt/<slug>.txt` with its title first, blank lines between stanzas and a literal `<br>` on a line for an internal break. Place its slug in `src/poetryGridStructure.ts`. The generated `src/poems/poems.ts` stays out of Git. Run `bun run test`, `bun run lint`, `bun run build` and `(cd personal && node check-poems.mjs)`. The build emits direct routes as well as the hash-based reader. Rebuild the personal site when changing slugs so its old links stay valid.
- **Company** — static HTML and CSS. Edit only public files in `formation/`. Preview via `python3 -m http.server 4180 --bind 127.0.0.1 --directory formation`.

## Release a site

Push reviewed source to this repository. Releases are explicit. Run the matching command from the root with an authenticated GitHub or Cloudflare CLI. The Cloudflare commands use Wrangler 4.145.0 in Pages mode. The `--force` option keeps that version on Pages instead of delegating the upload to Workers.

```sh
npm run deploy:www
npm run deploy:poetry
npm run deploy:formation
```

Verify after publication with `(cd personal && node verify.mjs https://www.sarsa.art && node check-poems.mjs https://poetry.sarsa.art)` and compare the five company pages and stylesheet with the files in `formation/`. Never upload the repository root, private proposals or environment files. For a rollback, republish the relevant folder from a known good revision or select its previous deployment on the host.

The [brand directory](brand/) contains the original motion adaptation, the shared styles and identity exports. The personal site uses the checked-in Lottie composition and still, with a local copy of the SVG player bundled during the build. The website code retains its MIT license. Photographs, poems, personal marks and trademarks are separate from that license.

## Domain migration

Both [formation.sarsa.art](https://github.com/harsaharsa/formation.sarsa.art) and [poetry.sarsa.art](https://github.com/harsaharsa/poetry.sarsa.art) are archived repositories. Their former GitHub Pages deployments are disabled. The two Cloudflare projects above serve the subdomains from this source tree. The personal site handles old poem paths and hash links. After publishing, run `(cd personal && node check-redirects.mjs)` to check the generated paths and follow sample links through to the poems and contact page.
