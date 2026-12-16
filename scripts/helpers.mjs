import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

const require = createRequire(import.meta.url)

export async function audit(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  const issues = await page.evaluate(async () =>
    (
      await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })
    ).violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)])
  )
  assert.deepEqual(issues, [], page.url() + ' ' + JSON.stringify(issues))
}

export async function fits(page, width) {
  await page.setViewport({ width, height: 830 })
  const pixels = await page.evaluate(() => document.documentElement.scrollWidth)
  assert.ok(pixels <= width, page.url() + ' overflow at ' + width + 'px (' + pixels + ')')
}

export async function verifyMotion(page, viewBox) {
  const art = '#animation svg'
  await page.waitForSelector(art, { visible: true, timeout: 6500 })
  assert.equal(await page.$eval(art, (e) => e.getAttribute('viewBox')), viewBox)
  const paths = () =>
    page.$$eval('#animation svg path', (els) => els.map((e) => e.getAttribute('d')).join(''))
  const first = await paths()
  await page.waitForFunction(
    (d) =>
      [...document.querySelectorAll('#animation svg path')]
        .map((e) => e.getAttribute('d'))
        .join('') !== d,
    { timeout: 3500 },
    first
  )
  await page.click('#motion')
  const frozen = await paths()
  await delay(260)
  assert.equal(await paths(), frozen)
  await page.click('#motion')
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await page.reload({ waitUntil: 'networkidle0' })
  assert.equal(await page.$eval('#motion', (b) => b.textContent), 'Play motion')
  const frame = await paths()
  await delay(260)
  assert.ok(frame.length > 100 && frame === (await paths()))
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])
}
