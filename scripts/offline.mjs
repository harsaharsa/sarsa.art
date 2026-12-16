// Bundle the homepage portfolio for presentations without network access.
// Only uses the published build in dist/, including the exact same PDF.
import { mkdirSync, readFileSync as read, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

function replaceExact(source, search, replacement, label) {
  assert.ok(source.includes(search), `Expected ${label} in built HTML`)
  return source.replace(search, () => replacement)
}

export function makeOffline() {
  const data = (file, type) =>
    `data:${type};base64,${read('dist/' + file).toString('base64')}`
  const text = (file) => read('dist/' + file, 'utf8')
  const pdf = 'Harri-Sakari-Sarsa-Portfolio.pdf'

  let html = text('index.html')

  // Inline the Astro-built stylesheet and embed personal.svg inside it.
  const cssMatch = html.match(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)"\s*\/?>/)
  assert.ok(cssMatch, 'Expected Astro stylesheet link in dist/index.html')
  const cssPath = cssMatch[1].slice(1)
  const css = text(cssPath).replaceAll(
    'url(/assets/personal.svg)',
    `url(${data('assets/personal.svg', 'image/svg+xml')})`
  )
  html = html.replace(cssMatch[0], () => `<style>${css}</style>`)

  // Remove preload for external SVG and duplicate WebP sources (offline embeds single JPEG/PNG copies).
  html = html.replace(/<link rel="preload" href="\/assets\/personal\.svg" as="image"\s*\/?>/, '')
  html = html.replace(/<source type="image\/webp"[^>]*\/?>/g, '')

  html = replaceExact(html, 'href="/favicon.svg"', `href="${data('favicon.svg', 'image/svg+xml')}"`, 'favicon')
  html = replaceExact(html, 'src="/assets/lottie_light.min.js"', `src="${data('assets/lottie_light.min.js', 'application/javascript')}"`, 'lottie script')
  html = replaceExact(html, 'src="/assets/logo.js"', `src="${data('assets/logo.js', 'application/javascript')}"`, 'logo script')

  const media = [
    ['assets/harri.jpg', 'image/jpeg'],
    ['assets/composer-pro-preview.jpg', 'image/jpeg'],
    ['assets/know-thyself.png', 'image/png'],
    ['assets/bioenergetics-berlin.jpg', 'image/jpeg'],
  ]
  for (const [file, mime] of media) {
    const uri = data(file, mime)
    html = html.replaceAll(`"/${file}"`, () => `"${uri}"`)
  }

  html = replaceExact(
    html,
    `href="/${pdf}" download`,
    `href="${data(pdf, 'application/pdf')}" download="${pdf}"`,
    'portfolio PDF download link'
  )

  html = html.replace(
    '</body>',
    () =>
      `<!-- ${text('assets/lottie-LICENSE.txt')}\n${text('assets/composer-pro-LICENSE.txt')} -->\n</body>`
  )

  assert.ok(html.includes('data:application/pdf;base64,JVBER'), 'Offline bundle must embed the PDF')
  mkdirSync('personal/offline', { recursive: true })
  writeFileSync('personal/offline/Harri-Sakari-Sarsa-Portfolio.html', html)
}
