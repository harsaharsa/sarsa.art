import {serve} from './preview.mjs'
import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
const site = process.argv[2] ? {origin:process.argv[2]} : await serve('../dist')
const browser=await launch()
try {
  const page=await browser.newPage()
  const slugs=readdirSync('../src/poems/txt').filter(f=>f.endsWith('.txt')).map(f=>f.slice(0,-4))
  for(const [w,url] of [[390,'/#the-cloakroom'],[1440,'/on-autonomy/'],[1860,'/#mi-amore']]) {
    await page.setViewport({width:w,height:810})
    const response=await page.goto(site.origin+url,{waitUntil:'networkidle0'})
    assert.equal(response.status(),200)
    const result=await page.evaluate(slug=>{
      const el=document.querySelector('[data-poem-slug="'+slug+'"]')
      return {slug,anchor:location.hash,top:el?.getBoundingClientRect().top,slugs:[...document.querySelectorAll('article[data-poem-slug]')].map(e=>e.dataset.poemSlug).sort(),canonical:document.querySelector('link[rel=canonical]')?.href}
    },url.replace(/[\/#]/g,''))
    assert.deepEqual(result.slugs,slugs)
    console.log(w,result.slug,result.anchor,result.top,result.canonical)
    assert.equal(result.canonical,'https://poetry.sarsa.art/')
    assert.ok(result.top>=-2 && result.top<120)
  }
  await page.goto(site.origin+'/contact/',{waitUntil:'networkidle0'})
  assert.equal(await page.$eval('h1',e=>e.innerText),'Contact')
} finally {await browser.close();site.server?.close()}
