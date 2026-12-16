import {launch} from './browser.mjs'
import {serve} from './preview.mjs'
import {readFileSync,readdirSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const live = process.argv[2]
const site = live ? {origin:live} : await serve('dist')
const browser=await launch()
try {
  const page=await browser.newPage()
  const dl=resolve(".tmp","downloads-"+Date.now())
  mkdirSync(dl,{recursive:true})
  const cdp=await page.createCDPSession()
  await cdp.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:dl})
  const webErrors=[]
  page.on('pageerror',e=>webErrors.push(e.message))
  const res=await page.goto(site.origin+'/',{waitUntil:'networkidle0'})
  assert.equal(res.status(),200)
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  for (const width of [320,390,740,768,940,1024,1440,1920]) {
    await page.setViewport({width,height:900})
    const data=await page.evaluate(()=>({
      overflow:document.documentElement.scrollWidth-innerWidth,
      upright:[...document.querySelectorAll("h1,h1 *")].every(e=>getComputedStyle(e).fontStyle==="normal"),
      name:document.querySelector('h1').textContent.trim(),image:document.images[0].naturalWidth,
      buttons:[...document.querySelectorAll('a[href^="mailto:"]')].map(e=>e.href),
      links:[...document.querySelectorAll('a[href^="#"]')].every(e=>document.getElementById(e.hash.slice(1)))
    }))
    assert.ok(data.overflow<=0&&data.links&&data.image===800&&data.upright&&data.name==='Harri Sakari Sarsa',JSON.stringify(data)+width)
    assert.ok(data.buttons.some(s=>s.includes('Speaking%20invitation'))&&data.buttons.some(s=>s.includes('product%20consulting')))
    if([390,768,1440].includes(width)){
      await page.screenshot({path:'.tmp/hero'+width+'.png'})
      if(width===1440)await page.screenshot({path:'.tmp/full.png',fullPage:true})
      const bad=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
      assert.deepEqual(bad,[])
    }
  }
  for(const anchor of ['work','consulting','speaking']){
    await page.click('nav a[href="#'+anchor+'"]')
    assert.ok(page.url().endsWith('#'+anchor))
  }
  await page.click('.example summary')
  assert.ok(await page.$eval('.example',e=>e.open))
  await page.click('#speaking details:nth-of-type(2) summary')
  assert.ok(await page.$eval('#speaking details:nth-of-type(2)',e=>e.open))
  const pdf='Harri-Sakari-Sarsa-Portfolio.pdf'
  const original=readFileSync('dist/'+pdf)
  const download=await page.$eval('.download',a=>a.getAttribute('href'))
  assert.equal(download,pdf)
  const data=await fetch(site.origin+'/'+pdf)
  assert.ok(data.ok && data.headers.get('content-type').includes('application/pdf'))
  assert.ok(original.equals(Buffer.from(await data.arrayBuffer())))
  await page.click('a[download]')
  const matching=()=>readdirSync(dl).filter(f=>f.endsWith('.pdf')).some(f=>readFileSync(join(dl,f)).equals(original))
  for(let n=0;n<40&&!matching();n++)await new Promise(r=>setTimeout(r,150))
  assert.ok(matching())
  assert.deepEqual(webErrors,[])
  console.log(site.origin,'8 widths, 3 axe scans, navigation, 2 disclosures, contact links and matching portfolio download passed')
} finally {await browser.close();site.server?.close()}
