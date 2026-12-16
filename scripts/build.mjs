import { execFileSync } from 'node:child_process'
import { copyFileSync as copy, mkdirSync, writeFileSync as write } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { collection } from '../src/poems/collection.mjs'
import { serve } from './preview.mjs'
import { launch } from './browser.mjs'
import { makeOffline } from './offline.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))

// Keep generated/shared public assets in sync with dependencies and brand logos.
mkdirSync('public/assets', { recursive: true })
copy('node_modules/lottie-web/build/player/lottie_light.min.js', 'public/assets/lottie_light.min.js')
copy('node_modules/lottie-web/LICENSE.md', 'public/assets/lottie-LICENSE.txt')
for (const name of ['personal', 'formation', 'poetry']) {
  copy(`brand/logos/${name}.svg`, `public/assets/${name}.svg`)
}

// Build the single consolidated Astro site into dist/.
execFileSync('node_modules/.bin/astro', ['build'], { stdio: 'inherit' })

// Generate robots.txt, sitemap.xml, and Cloudflare Pages _redirects.
const base = 'https://www.sarsa.art'
const urls = [
  '/',
  '/poetry/',
  '/poetry/contact/',
  ...collection.map((p) => `/poetry/${p.slug}/`),
  '/formation/',
  '/formation/contact/',
  '/formation/terms/',
  '/formation/privacy/',
  '/formation/refunds/',
]

write(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`
)

write(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n') +
    '\n</urlset>\n'
)

const redirectLines = [
  '# Legacy poetry paths (formerly at root on www.sarsa.art)',
  ...collection.flatMap((p) => [
    `/${p.slug} /poetry/${p.slug}/ 301`,
    `/${p.slug}/ /poetry/${p.slug}/ 301`,
  ]),
  '',
  '# Convenience and legacy section paths',
  '/work /#work 301',
  '/work/ /#work 301',
  '/portfolio /#work 301',
  '/portfolio/ /#work 301',
  '/consulting /#consulting 301',
  '/consulting/ /#consulting 301',
  '/speaking /#speaking 301',
  '/speaking/ /#speaking 301',
  '/contact /formation/contact/ 301',
  '/contact/ /formation/contact/ 301',
  '/formation/contact.html /formation/contact/ 301',
  '/formation/terms.html /formation/terms/ 301',
  '/formation/privacy.html /formation/privacy/ 301',
  '/formation/refunds.html /formation/refunds/ 301',
  '',
]
write('dist/_redirects', redirectLines.join('\n'))

// Render the tagged single-page A4 portfolio PDF directly from dist/.
const { server, origin } = await serve('dist')
const browser = await launch()
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 794, height: 1123 })
  await page.emulateMediaType('print')
  await page.goto(origin, { waitUntil: 'networkidle0' })
  // Use JPEG/PNG fallbacks for PDF so Chrome passes compressed streams through instead of re-encoding WebP bitmaps.
  await page.evaluate(async () => {
    document.querySelectorAll('source[type="image/webp"]').forEach((s) => s.remove())
    await Promise.all(
      [...document.images].map((img) =>
        img.complete ? img.decode().catch(() => {}) : new Promise((r) => { img.onload = img.onerror = r })
      )
    )
    await document.fonts.ready
  })
  const metrics = await page.evaluate(() => [
    document.body.offsetHeight,
    document.body.scrollWidth,
  ])
  console.log('Print dimensions', metrics)
  assert.ok(
    metrics[0] <= 1123 && metrics[1] <= 794,
    `Portfolio must fit on one A4 page (got ${metrics[0]}x${metrics[1]})`
  )
  await page.pdf({
    path: 'dist/Harri-Sakari-Sarsa-Portfolio.pdf',
    format: 'A4',
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  })
} finally {
  await browser.close()
  server.close()
}

// Create the self-contained offline presentation copy with embedded PDF.
makeOffline()
