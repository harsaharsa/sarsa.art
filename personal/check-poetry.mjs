import {serve} from './preview.mjs'
import {launch} from './browser.mjs'
import {audit,fits,verifyMotion} from './helpers.mjs'
import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync} from 'node:fs'
const site=process.argv[2]?{origin:process.argv[2]}:await serve('../dist/poetry')
const browser=await launch()
try {
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const directory='../src/poems/txt/'
 const expected=readdirSync(directory).filter(n=>n.endsWith('.txt')).sort().map(file=>file.slice(0,-4))
 const go=async path=>{
   // With JavaScript disabled, DOMContentLoaded can precede the reader stylesheet.
   const response=await page.goto(site.origin+path,{waitUntil:'load'})
   assert.equal(response.status(),200,path)
 }
 const canonical=async path=>assert.equal(await page.$eval('link[rel=canonical]',link=>link.href),'https://poetry.sarsa.art'+path)
 const content=()=>page.$$eval('article',as=>as.map(a=>[a.id,a.querySelector('h2,h1').textContent,[...a.querySelectorAll('.stanza')].map(d=>[...d.children].map(p=>p.textContent))]))
 const anchor=async slug=>{
   await page.waitForFunction(s=>Math.abs(document.getElementById(s)?.getBoundingClientRect().top-48)<3,{timeout:4000},slug).catch(async()=>{
     throw Error(slug+' reached '+page.url()+' at '+await page.$eval('#'+slug,e=>e.getBoundingClientRect().top))
   })
 }
 await page.setJavaScriptEnabled(false)
 await go('/')
 await canonical('/')
 const poems=await content()
 assert.deepEqual(poems.map(p=>p[0]).sort(),expected)
 for(const [slug,title,stanzas] of poems){
   const lines=read(directory+slug+'.txt','utf8').replaceAll('\r','').trimEnd().split('\n')
   assert.equal(title,lines.shift().trim())
   assert.deepEqual(stanzas,lines.join('\n').replace(/^\n+/,'').split(/\n(?:[ \t]*\n)+/).map(s=>s.split('\n').map(l=>/^<br\/?>$/.test(l)?'':l.replace(/(\*\*|\*)([^*]+)\1/g,'$2'))),slug)
 }
 await page.goto(site.origin+'/#the-cloakroom')
 await anchor('the-cloakroom')
 for(const [i,poem] of poems.entries()){
   const slug=poem[0]
   await go('/'+slug+'/')
   await canonical('/'+slug+'/')
   assert.deepEqual(await content(),[poem])
   assert.equal(await page.$eval('a[rel=prev]',a=>a.pathname),'/'+poems.at(i-1)[0]+'/')
   assert.equal(await page.$eval('a[rel=next]',a=>a.pathname),'/'+poems[(i+1)%poems.length][0]+'/')
   assert.equal(await page.$('script[src*="lottie"]'),null)
   await fits(page,320)
 }
 console.log(site.origin,poems.length,'standalone pages match the poems, including stanzas and print order, without JavaScript')
 await page.setJavaScriptEnabled(true)
 await go('/')
 await verifyMotion(page,'0 0 1080 700')
 for(const w of [320,390,768,839,840,1280,1679,1680,1860]){
  await fits(page,w)
  if([390,1280,1860].includes(w)){
    await audit(page)
    await page.screenshot({path:'.tmp/poetry-'+w+'.png'})
    for(const [slug] of poems){
     await page.evaluate(s=>location.hash=s,slug)
     await anchor(slug)
     assert.equal(new URL(page.url()).hash,'#'+slug)
    }
    await page.goto(site.origin+'/',{waitUntil:'domcontentloaded'})
  }
 }
 await fits(page,390)
 await page.click('summary')
 await page.keyboard.press('Escape')
 assert.ok(!await page.$eval('#contents',n=>n.open))
 await page.click('summary')
 await page.click('a[href="#the-cloakroom"]')
 await anchor('the-cloakroom')
 assert.ok(!await page.$eval('#contents',n=>n.open))
 await page.waitForSelector('.position[href="/the-cloakroom/"]',{visible:true})
 assert.equal(await page.$eval('header',h=>h.getBoundingClientRect().top),0)
 await page.click('.turn .next')
 await anchor('new-apartment-smell')
 await page.click('.turn .prev')
 await anchor('the-cloakroom')
 await page.click('summary')
 await page.type('#contents input','one toilet')
 assert.deepEqual(await page.$$eval('#contents li:not([hidden]) a',as=>as.map(a=>a.hash)),['#sweet-was-yesterday'])
 await audit(page)
 await page.keyboard.press('Enter')
 await anchor('sweet-was-yesterday')
 await page.click('.turn .next')
 await anchor(poems[0][0])
 await page.click('summary')
 await page.type('#contents input','the cloakroom')
 await page.keyboard.press('Enter')
 await anchor('the-cloakroom')
 await page.click('#the-cloakroom h2 a')
 await page.waitForSelector('article h1')
 assert.equal(await page.$eval('.turn .next',a=>a.pathname),'/new-apartment-smell/')
 assert.equal(await page.$eval('.position',a=>a.hash),'#the-cloakroom')
 await audit(page)
 await page.click('.position')
 await page.waitForSelector('.grid')
 await anchor('the-cloakroom')
 await fits(page,1860)
 await page.click('summary')
 await page.waitForSelector('#contents[open] .directory',{visible:true})
 await page.click('#contents a[href="#on-the-divine-feminine"]')
 await anchor('on-the-divine-feminine')
 await page.click('.turn .next')
 await page.waitForSelector('#contents [href="#on-the-divine-masculine"][aria-current]')
 assert.equal(new URL(page.url()).hash,'#on-the-divine-masculine')
 await go('/contact/')
 assert.ok(await page.$('a[href^="mailto:"]'))
 await audit(page)
 assert.deepEqual(errors,[])
 console.log('Poetry passed responsive layout, motion and keyboard checks, all hash links at three widths and 6 axe scans, search and previous/next navigation')
} finally {await browser.close();site.server?.close()}
