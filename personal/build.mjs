import { readFileSync, copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { serve } from './preview.mjs'
import { launch } from './browser.mjs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const slugs = readdirSync('../src/poems/txt').filter(f=>f.endsWith('.txt')).map(f=>f.slice(0,-4))
assert.ok(slugs.length && slugs.every(s=>/^[a-z0-9-]+$/.test(s)))
const reserved = ['contact','work','portfolio','consulting','speaking','top','main']
assert.ok(!slugs.some(s=>reserved.includes(s)))
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
mkdirSync('dist/assets')
for(const name of ['harri.jpg','know-thyself.png','favicon.svg']) copyFileSync('assets/'+name,'dist/assets/'+name)
const read=path=>readFileSync(path,'utf8')
const data=read('../brand/logos/personal.json')
assert.ok(!data.includes('</script'))
writeFileSync('dist/index.html',read('index.html').replace('<!-- personal.json -->',()=>data))
writeFileSync('dist/style.css',read('../brand/identity.css')+'\n'+read('style.css'))
copyFileSync('logo.js','dist/logo.js')
copyFileSync('../brand/logos/personal.svg','dist/assets/personal.svg')
copyFileSync('../node_modules/lottie-web/build/player/lottie_light.min.js','dist/assets/lottie_light.min.js')
copyFileSync('../node_modules/lottie-web/LICENSE.md','dist/assets/lottie-LICENSE.txt')
writeFileSync('dist/.nojekyll','')
writeFileSync('dist/CNAME','www.sarsa.art\n')
writeFileSync('dist/poem-links.js',`// Forward only known poem titles. The new navigation uses ordinary fragment links.
function followPoem() {
  const title = location.hash.slice(1)
  if (${JSON.stringify(slugs)}.includes(title)) location.replace('https://poetry.sarsa.art/#' + title)
}
followPoem()
window.addEventListener('hashchange', followPoem)
`)
const redirects = Object.fromEntries(slugs.map(s=>[s,'https://poetry.sarsa.art/#'+s]))
Object.assign(redirects, {contact:'https://poetry.sarsa.art/contact/', poetry:'https://poetry.sarsa.art/', work:'/#work',portfolio:'/#work',speaking:'/#speaking',consulting:'/#consulting'})
for (const [slug,url] of Object.entries(redirects)) {
  mkdirSync('dist/'+slug)
  writeFileSync('dist/'+slug+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>Harri Sakari Sarsa</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0;url=${url}"><a href="${url}">Continue to ${slug.replaceAll('-',' ')}</a></html>`)
}
writeFileSync('dist/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h2>Page not found</h2><p><a href="/">Harri Sakari Sarsa</a> · <a href="https://poetry.sarsa.art/">Poetry</a></p></main></html>')
const {server,origin}=await serve('dist')
const browser=await launch()
try {
  const page=await browser.newPage()
  await page.setViewport({width:794,height:1123})
  await page.emulateMediaType('print')
  await page.goto(origin,{waitUntil:'networkidle0'})
  await page.evaluate(()=>document.fonts.ready)
  const metrics=await page.evaluate(()=>[document.body.offsetHeight,document.body.scrollWidth])
  console.log('Print dimensions',metrics)
  assert.ok(metrics[0]<=1123 && metrics[1]<=794,'Portfolio must fit on one A4 page')
  await page.pdf({path:'dist/Harri-Sakari-Sarsa-Portfolio.pdf',format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true})
} finally {await browser.close();server.close()}

const {makeOffline} = await import('./offline.mjs')
makeOffline()
