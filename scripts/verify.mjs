import { mkdirSync, mkdtempSync, readdirSync, readFileSync as read } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'
import { serve } from './preview.mjs'
import { audit, fits, verifyMotion } from './helpers.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
mkdirSync('.tmp', { recursive: true })

const arg = process.argv[2]
const live = arg === '--live' ? 'https://www.sarsa.art' : arg
const site = live ? { origin: live.replace(/\/$/, '') } : await serve('dist')
const browser = await launch()

try {
  const page = await browser.newPage()
  const webErrors = []
  page.on('pageerror', (e) => webErrors.push(e.message))

  // ---------------------------------------------------------------------------
  // 1. Personal homepage (/)
  // ---------------------------------------------------------------------------
  const dl = resolve('.tmp', 'downloads-' + Date.now())
  mkdirSync(dl, { recursive: true })
  const cdp = await page.createCDPSession()
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl })

  const res = await page.goto(site.origin + '/', { waitUntil: 'networkidle0' })
  assert.equal(res.status(), 200)
  assert.equal(await page.$eval('link[rel=canonical]', (el) => el.href), 'https://www.sarsa.art/')
  assert.deepEqual(
    await page.$$eval('#work h3', (els) => els.map((e) => e.textContent)),
    ['AppGyver', 'Know Thyself', 'Bioenergetics Berlin']
  )
  assert.deepEqual(
    await page.$$eval('#work .artwork img', (imgs) =>
      imgs.map((img) => [img.naturalWidth, img.naturalHeight, !!img.alt])
    ),
    [
      [1400, 905, true],
      [1200, 630, true],
      [1400, 938, true],
    ]
  )
  assert.ok(await page.$('#know-thyself a[href="https://knowthyself.page/"]'))

  const creditSizes = () =>
    page.$$eval('#appgyver figcaption > *', (els) =>
      els.map((e) => parseFloat(getComputedStyle(e).fontSize))
    )
  await page.emulateMediaType('print')
  assert.deepEqual(await creditSizes(), [16, 13])
  assert.ok(
    await page.$$eval('article .artwork img', (imgs) =>
      imgs.every((img) => img.getBoundingClientRect().width > 200 && img.getBoundingClientRect().height > 110)
    )
  )
  await page.emulateMediaType('screen')

  await verifyMotion(page, '163 133 768 418')

  for (const width of [320, 390, 740, 768, 940, 1024, 1440, 1920]) {
    await page.setViewport({ width, height: 900 })
    const [label, source] = await creditSizes()
    assert.ok(label >= 20 && source >= 16, 'Legible Composer Pro caption at ' + width)
    const data = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      upright: [...document.querySelectorAll('h1, h1 *')].every(
        (e) => getComputedStyle(e).fontStyle === 'normal'
      ),
      name: document.querySelector('h1').textContent.trim(),
      image: document.images[0].naturalWidth,
      buttons: [...document.querySelectorAll('a[href^="mailto:"]')].map((e) => e.href),
      links: [...document.querySelectorAll('a[href^="#"]')].every((e) =>
        document.getElementById(e.hash.slice(1))
      ),
    }))
    assert.ok(
      data.overflow <= 0 &&
        data.links &&
        data.image === 800 &&
        data.upright &&
        data.name === 'Harri Sakari Sarsa',
      JSON.stringify(data) + ' at ' + width
    )
    assert.ok(
      data.buttons.some((s) => s.includes('Speaking%20invitation')) &&
        data.buttons.some((s) => s.includes('product%20consulting'))
    )
    if ([390, 768, 1440].includes(width)) {
      await page.screenshot({ path: `.tmp/www-hero-${width}.png` })
      if (width === 1440) await page.screenshot({ path: '.tmp/www-full-1440.png', fullPage: true })
      await audit(page)
    }
  }

  for (const anchor of ['work', 'consulting', 'speaking']) {
    await page.click(`nav a[href="#${anchor}"]`)
    assert.ok(page.url().endsWith('#' + anchor))
  }
  await page.click('#speaking details:nth-of-type(3) summary')
  assert.ok(await page.$eval('#speaking details:nth-of-type(3)', (e) => e.open))
  await page.click('#speaking details:nth-of-type(2) summary')
  assert.ok(await page.$eval('#speaking details:nth-of-type(2)', (e) => e.open))

  const pdf = 'Harri-Sakari-Sarsa-Portfolio.pdf'
  const original = read('dist/' + pdf)
  assert.equal(await page.$eval('.download', (a) => a.getAttribute('href')), '/' + pdf)
  const pdfRes = await fetch(site.origin + '/' + pdf)
  assert.ok(pdfRes.ok && pdfRes.headers.get('content-type').includes('application/pdf'))
  assert.ok(original.equals(Buffer.from(await pdfRes.arrayBuffer())))
  await page.click('a[download]')
  const matching = () =>
    readdirSync(dl)
      .filter((f) => f.endsWith('.pdf'))
      .some((f) => read(join(dl, f)).equals(original))
  for (let n = 0; n < 40 && !matching(); n++) await new Promise((r) => setTimeout(r, 150))
  assert.ok(matching(), 'Downloaded PDF matches built PDF')

  await page.setJavaScriptEnabled(false)
  await page.reload({ waitUntil: 'networkidle0' })
  assert.ok(
    await page.$eval('#mark', (el) => getComputedStyle(el).backgroundImage.includes('personal.svg'))
  )
  await page.setJavaScriptEnabled(true)
  console.log('Personal (/) passed: 8 widths, 3 axe scans, motion, PDF download & no-JS fallback')

  // ---------------------------------------------------------------------------
  // 2. Formation (/formation/*)
  // ---------------------------------------------------------------------------
  for (const sub of ['', 'contact/', 'terms/', 'privacy/', 'refunds/']) {
    const path = '/formation/' + sub
    const r = await page.goto(site.origin + path, { waitUntil: 'networkidle0' })
    assert.equal(r.status(), 200, path)
    assert.equal(
      await page.$eval('link[rel=canonical]', (n) => n.href),
      'https://www.sarsa.art' + path
    )
    assert.equal((await page.$$('h1')).length, 1, path)
    const bodyText = await page.evaluate(() => document.body.innerText)
    assert.ok(!/\bChora\b/i.test(bodyText), `Stale Chora mention on ${path}`)
    assert.ok(!/Google Fonts/i.test(bodyText) || /no Google Fonts/i.test(bodyText), `Stale Google Fonts claim on ${path}`)
    assert.ok(!/GitHub Pages/i.test(bodyText), `Stale GitHub Pages claim on ${path}`)
    await audit(page)

    for (const w of [320, 390, 760, 820, 1024, 1440, 1920]) {
      await fits(page, w)
      if (w === 390) await audit(page)
      if ((sub === '' || sub === 'contact/') && [390, 1440].includes(w)) {
        const tag = sub === '' ? 'formation' : 'formation-contact'
        await page.screenshot({ path: `.tmp/${tag}-${w}.png`, fullPage: true })
      }
    }

    if (sub === '') {
      for (const id of ['company', 'work', 'know-thyself']) {
        assert.ok(await page.$('#' + id), 'Missing #' + id)
      }
      await verifyMotion(page, '181 302 700 350')
      await page.setJavaScriptEnabled(false)
      await page.reload({ waitUntil: 'networkidle0' })
      assert.ok(
        await page.$eval('#mark', (el) =>
          getComputedStyle(el).backgroundImage.includes('formation.svg')
        )
      )
      await page.setJavaScriptEnabled(true)
    }
  }
  console.log('Formation (/formation/*) passed: 5 pages, 7 widths, 10 axe scans, motion & no-JS fallback')

  // ---------------------------------------------------------------------------
  // 3. Poetry (/poetry/*)
  // ---------------------------------------------------------------------------
  const poemDir = 'src/poems/txt/'
  const expected = readdirSync(poemDir)
    .filter((n) => n.endsWith('.txt'))
    .sort()
    .map((f) => f.slice(0, -4))

  const go = async (path) => {
    const r = await page.goto(site.origin + path, { waitUntil: 'load' })
    assert.equal(r.status(), 200, path)
  }
  const canonical = async (path) =>
    assert.equal(
      await page.$eval('link[rel=canonical]', (link) => link.href),
      'https://www.sarsa.art' + path
    )
  const content = () =>
    page.$$eval('article', (as) =>
      as.map((a) => [
        a.id,
        a.querySelector('h2, h1').textContent,
        [...a.querySelectorAll('.stanza')].map((d) => [...d.children].map((p) => p.textContent)),
      ])
    )
  const anchor = async (slug) => {
    await page
      .waitForFunction(
        (s) => Math.abs(document.getElementById(s)?.getBoundingClientRect().top - 48) < 3,
        { timeout: 4000 },
        slug
      )
      .catch(async () => {
        throw Error(
          slug +
            ' reached ' +
            page.url() +
            ' at ' +
            (await page.$eval('#' + slug, (e) => e.getBoundingClientRect().top))
        )
      })
  }

  await page.setJavaScriptEnabled(false)
  await go('/poetry/')
  await canonical('/poetry/')
  const poems = await content()
  assert.deepEqual(
    poems.map((p) => p[0]).sort(),
    expected
  )
  for (const [slug, title, stanzas] of poems) {
    const lines = read(poemDir + slug + '.txt', 'utf8')
      .replaceAll('\r', '')
      .trimEnd()
      .split('\n')
    assert.equal(title, lines.shift().trim())
    assert.deepEqual(
      stanzas,
      lines
        .join('\n')
        .replace(/^\n+/, '')
        .split(/\n(?:[ \t]*\n)+/)
        .map((s) =>
          s.split('\n').map((l) => (/^<br\/?>$/.test(l) ? '' : l.replace(/(\*\*|\*)([^*]+)\1/g, '$2')))
        ),
      slug
    )
  }
  await page.goto(site.origin + '/poetry/#the-cloakroom')
  await anchor('the-cloakroom')
  for (const [i, poem] of poems.entries()) {
    const slug = poem[0]
    await go(`/poetry/${slug}/`)
    await canonical(`/poetry/${slug}/`)
    assert.deepEqual(await content(), [poem])
    assert.equal(
      await page.$eval('a[rel=prev]', (a) => a.pathname),
      `/poetry/${poems.at(i - 1)[0]}/`
    )
    assert.equal(
      await page.$eval('a[rel=next]', (a) => a.pathname),
      `/poetry/${poems[(i + 1) % poems.length][0]}/`
    )
    assert.equal(await page.$('script[src*="lottie"]'), null)
    await fits(page, 320)
  }

  await page.setJavaScriptEnabled(true)
  await go('/poetry/')
  await verifyMotion(page, '0 0 1080 700')

  for (const w of [320, 390, 768, 839, 840, 1280, 1679, 1680, 1860]) {
    await fits(page, w)
    if (w === 1280) {
      // Verify the fixed masthead stays aligned with the right-hand 840px grid (no sliced bleed on left).
      const mastRect = await page.$eval('.masthead', (el) => el.getBoundingClientRect().toJSON())
      const gridRect = await page.$eval('.grid', (el) => el.getBoundingClientRect().toJSON())
      assert.ok(
        mastRect.left >= gridRect.right - 841,
        `Masthead (${mastRect.left}) should stay within the 840px grid column at 1280px`
      )
    }
    if ([390, 1280, 1860].includes(w)) {
      await audit(page)
      await page.screenshot({ path: `.tmp/poetry-${w}.png` })
      if (w === 1280) {
        await page.evaluate(() => (location.hash = 'the-cloakroom'))
        await anchor('the-cloakroom')
        await page.screenshot({ path: '.tmp/poetry-mid-1280.png' })
      }
      for (const [slug] of poems) {
        await page.evaluate((s) => (location.hash = s), slug)
        await anchor(slug)
        assert.equal(new URL(page.url()).hash, '#' + slug)
      }
      await page.goto(site.origin + '/poetry/', { waitUntil: 'domcontentloaded' })
    }
  }

  await fits(page, 390)
  await page.click('summary')
  await page.keyboard.press('Escape')
  assert.ok(!(await page.$eval('#contents', (n) => n.open)))
  await page.click('summary')
  await page.click('a[href="#the-cloakroom"]')
  await anchor('the-cloakroom')
  assert.ok(!(await page.$eval('#contents', (n) => n.open)))
  await page.waitForSelector('.position[href="/poetry/the-cloakroom/"]', { visible: true })
  assert.equal(await page.$eval('header', (h) => h.getBoundingClientRect().top), 0)
  await page.click('.turn .next')
  await anchor('new-apartment-smell')
  await page.click('.turn .prev')
  await anchor('the-cloakroom')
  await page.click('summary')
  await page.type('#contents input', 'one toilet')
  assert.deepEqual(
    await page.$$eval('#contents li:not([hidden]) a', (as) => as.map((a) => a.hash)),
    ['#sweet-was-yesterday']
  )
  await audit(page)
  await page.keyboard.press('Enter')
  await anchor('sweet-was-yesterday')
  await page.click('.turn .next')
  await anchor(poems[0][0])
  await page.click('#the-cloakroom h2 a')
  await page.waitForSelector('article h1')
  assert.equal(await page.$eval('.turn .next', (a) => a.pathname), '/poetry/new-apartment-smell/')
  assert.equal(await page.$eval('.position', (a) => a.pathname + a.hash), '/poetry/#the-cloakroom')
  await audit(page)
  await page.click('.position')
  await page.waitForSelector('.grid')
  await anchor('the-cloakroom')

  await go('/poetry/contact/')
  assert.equal(await page.$eval('a[href^="mailto:"]', (a) => a.getAttribute('href')), 'mailto:harri@sarsa.art')
  await audit(page)
  console.log(`Poetry (/poetry/*) passed: ${poems.length} standalone no-JS pages, 9 widths, search, nav & axe scans`)

  // ---------------------------------------------------------------------------
  // 4. Legacy redirects & 404
  // ---------------------------------------------------------------------------
  for (const slug of expected) {
    const r = await fetch(`${site.origin}/${slug}/`, { redirect: 'manual' })
    assert.equal(r.status, 301, `Expected 301 for /${slug}/`)
    assert.equal(r.headers.get('location'), `/poetry/${slug}/`)
  }
  const contactRedir = await fetch(`${site.origin}/contact/`, { redirect: 'manual' })
  assert.equal(contactRedir.status, 301)
  assert.equal(contactRedir.headers.get('location'), '/formation/contact/')

  await page.goto(site.origin + '/#the-cloakroom', { waitUntil: 'load' })
  await page.waitForFunction(() => location.pathname === '/poetry/' && location.hash === '#the-cloakroom', {
    timeout: 5000,
  })
  await anchor('the-cloakroom')

  const r404 = await page.goto(site.origin + '/does-not-exist-xyz', { waitUntil: 'networkidle0' })
  assert.equal(r404.status(), 404)
  await audit(page)
  console.log(`Redirects (${expected.length} poem slugs, /contact/, /#slug) and 404 page passed`)

  // ---------------------------------------------------------------------------
  // 5. Offline bundle (local builds only)
  // ---------------------------------------------------------------------------
  if (!live) {
    const offPage = await browser.newPage()
    const offFile = resolve('personal/offline/Harri-Sakari-Sarsa-Portfolio.html')
    const offDl = mkdtempSync(resolve('.tmp/offline-'))
    await (await offPage.createCDPSession()).send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: offDl,
    })
    await offPage.setOfflineMode(true)
    const offErrors = []
    offPage.on('pageerror', (err) => offErrors.push(err.message))
    offPage.on('requestfailed', (req) => offErrors.push(req.url().slice(0, 60)))
    await offPage.goto(pathToFileURL(offFile).href, { waitUntil: 'networkidle0' })
    await offPage.waitForSelector('#animation svg', { visible: true, timeout: 5000 })
    await offPage.click('#motion')
    assert.equal(await offPage.$eval('#motion', (b) => b.textContent), 'Play motion')
    await offPage.click('nav a[href="#work"]')
    await offPage.waitForFunction(() => [...document.images].every((i) => i.naturalWidth > 0), {
      timeout: 5000,
    })
    await offPage.click('a[download]')
    for (let i = 0; i < 40 && !readdirSync(offDl).includes(pdf); i++) {
      await new Promise((r) => setTimeout(r, 150))
    }
    assert.ok(read(resolve(offDl, pdf)).equals(original))
    assert.deepEqual(offErrors, [])
    await offPage.close()
    console.log('Offline bundle passed: zero network requests, animation, images & byte-identical PDF')
  }

  assert.deepEqual(webErrors, [], 'No uncaught page errors')
} finally {
  await browser.close()
  site.server?.close()
}
