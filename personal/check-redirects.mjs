import {launch} from './browser.mjs'
import {readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await launch()
try {
 const page=await browser.newPage()
 const names=readdirSync('../src/poems/txt').filter(f=>f.endsWith('.txt')).map(f=>f.slice(0,-4))
 const site='https://www.sarsa.art/'
 const res=await page.goto(site,{waitUntil:'networkidle0'})
 assert.equal(res.status(),200)
 for(const name of names){
   const code=await page.evaluate(async s=>{
     const response=await fetch('/'+s+'/')
     return response.ok && (await response.text()).includes('https://poetry.sarsa.art/#'+s)
   },name)
   assert.ok(code,name)
 }
 console.log('All',names.length,'legacy paths include the expected destination')
 for(const name of ['#the-cloakroom','on-autonomy/','contact/']){
   await page.goto(site+name,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>location.hostname==='poetry.sarsa.art',{timeout:12000})
   if(name==='contact/'){await page.waitForSelector('a[href^="mailto:"]');continue}
   await page.waitForFunction(slug=>Math.abs(document.querySelector('[data-poem-slug="'+slug+'"]')?.getBoundingClientRect().top-47)<5,{timeout:8000},name.replace(/[#/]/g,''))
   console.log(name,page.url())
 }
}finally{await browser.close()}
