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
  assert.deepEqual(await page.$$eval('#work h3',els=>els.map(e=>e.textContent)),['AppGyver','Know Thyself','Bioenergetics Berlin'])
  assert.deepEqual(await page.$$eval('#work .artwork img',imgs=>imgs.map(img=>[img.naturalWidth,img.naturalHeight,!!img.alt])),[[2850,1842,true],[1200,630,true],[2013,1348,true]])
  assert.ok(await page.$('#know-thyself a[href="https://knowthyself.page/"]'))
  const creditSizes=()=>page.$$eval('#appgyver figcaption > *',els=>els.map(e=>parseFloat(getComputedStyle(e).fontSize)))
  await page.emulateMediaType('print')
  assert.deepEqual(await creditSizes(),[16,13])
  assert.ok(await page.$$eval('article .artwork img',images=>images.every(img=>img.getBoundingClientRect().width>200&&img.getBoundingClientRect().height>110)))
  await page.emulateMediaType('screen')
  const paths=()=>page.$$eval('#animation svg path',els=>els.map(e=>e.getAttribute('d')).join(''))
  await page.waitForSelector('#animation svg',{visible:true})
  assert.equal(await page.$eval('#animation svg',e=>e.getAttribute('viewBox')),'163 133 768 418')
  const initial=await paths()
  await page.waitForFunction(d=>[...document.querySelectorAll('#animation svg path')].map(e=>e.getAttribute('d')).join('')!==d,{timeout:3500},initial)
  await page.click('#motion')
  const frozen=await paths()
  await new Promise(r=>setTimeout(r,300))
  assert.equal(await paths(),frozen)
  await page.click('#motion')
  for (const width of [320,390,740,768,940,1024,1440,1920]) {
    await page.setViewport({width,height:900})
    const [label,source]=await creditSizes()
    assert.ok(label>=20&&source>=16,'Legible Composer Pro caption at '+width)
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
  await page.click('#speaking details:nth-of-type(3) summary')
  assert.ok(await page.$eval('#speaking details:nth-of-type(3)',e=>e.open))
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
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.goto(site.origin+'/',{waitUntil:'networkidle0'})
  assert.equal(await page.$eval('#motion',b=>b.textContent),'Play motion')
  const frame=await paths()
  await new Promise(r=>setTimeout(r,300))
  assert.ok(frame.length>100&&frame===await paths())
  await page.setJavaScriptEnabled(false)
  await page.reload({waitUntil:'networkidle0'})
  assert.ok(await page.$eval('#mark',el=>getComputedStyle(el).backgroundImage.includes('personal.svg')))
  assert.deepEqual(webErrors,[])
  console.log(site.origin,'8 widths, 3 axe scans, motion, pause, reduced motion, static fallback, navigation, 2 disclosures, contact links and matching portfolio download passed')
} finally {await browser.close();site.server?.close()}
