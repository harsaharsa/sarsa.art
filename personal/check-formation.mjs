import {serve} from './preview.mjs'
import {launch} from './browser.mjs'
import {audit,fits,verifyMotion} from './helpers.mjs'
import assert from 'node:assert/strict'
const site=process.argv[2]?{origin:process.argv[2]}:await serve('../dist/formation')
const browser=await launch()
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 for(const path of ['','terms','privacy','refunds','contact']){
  const url=site.origin+'/'+path+(path?'.html':'')
  const response=await page.goto(url,{waitUntil:'networkidle0'})
  assert.equal(response.status(),200)
  assert.equal(await page.$eval('link[rel=canonical]',n=>n.href),'https://formation.sarsa.art/'+path)
  assert.equal((await page.$$('h1')).length,1)
  await audit(page)
  for(const w of [320,390,760,820,1024,1440,1920]){
   await fits(page,w)
   if(w===390)await audit(page)
   if(!path&&[390,1440].includes(w))await page.screenshot({path:'.tmp/formation-'+w+'.png',fullPage:true})
  }
  if(!path){
   for(const id of ['company','work','chora','why','claude','access'])assert.ok(await page.$('#'+id))
   for(const url of ['https://knowthyself.page/','https://poetry.sarsa.art/','https://www.sarsa.art/#work','mailto:harri@sarsa.art?subject=Chora%20early%20access'])assert.ok(await page.$('a[href="'+url+'"]'))
   await verifyMotion(page,'181 302 700 350')
  }
 }
 await page.setJavaScriptEnabled(false)
 await page.goto(site.origin)
 assert.ok(await page.$eval('#mark',el=>getComputedStyle(el).backgroundImage.includes('formation.svg')))
 assert.deepEqual(errors,[])
 console.log(site.origin,'5 pages, 7 widths, 10 axe scans, animation, reduced motion and static fallback passed')
}finally{await browser.close();site.server?.close()}
