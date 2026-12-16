import {launch} from '../personal/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('../personal/.tmp',{recursive:true})
const browser=await launch()
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 for(const file of readdirSync('logos').filter(f=>f.endsWith('-motion.svg'))){
   await page.goto(new URL('logos/'+file,import.meta.url).href)
   const gap=await page.evaluate(()=>{
     const svg=document.querySelector('svg'),box=svg.viewBox.baseVal
     svg.pauseAnimations()
     let min=Infinity
     for(let i=0;i<80;i++){
       svg.setCurrentTime(i*8.2/80)
       const g=svg.querySelector('g.motion').getBBox()
       min=Math.min(min,g.x-box.x,box.x+box.width-g.x-g.width,g.y-box.y,box.y+box.height-g.y-g.height)
     }
     return min
   })
   assert.ok(gap>=2,file+' leaves insufficient clearance for the stroke')
 }
 await page.goto(new URL('preview.html',import.meta.url).href)
 for(const width of [320,390,800,1360]){
  await page.setViewport({width,height:900})
  for (const id of ['company','collection','personal']){
   await page.click('header a[href="#'+id+'"]')
   await page.waitForSelector('#'+id+' h1 svg',{visible:true})
   const result=await page.evaluate(()=>{
     const svg=document.querySelector('[data-page]:not([hidden]) h1 svg')
     const paths=()=>[...svg.querySelectorAll('.motion path')].map(e=>e.getTotalLength()).join(',')
     svg.setCurrentTime(.1)
     const first=paths()
     svg.setCurrentTime(3.9)
     return {width:document.documentElement.scrollWidth,anim:first!==paths(),paused:svg.animationsPaused()}
   })
   console.log(id,width,result)
   assert.ok(result.width<=width&&result.anim&&!result.paused)
   if([390,1360].includes(width))await page.screenshot({path:'../personal/.tmp/'+id+width+'.png'})
  }
 }
 await page.click('#motion')
 assert.ok(await page.$eval('#personal h1 svg',e=>e.animationsPaused()))
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
 await page.reload()
 assert.ok(await page.$eval('#personal h1 svg',e=>e.animationsPaused()&&getComputedStyle(e.querySelector('.motion')).display==='none'))
 assert.ok(await page.$('#personal #know-thyself a[href="https://knowthyself.page/"]'))
 assert.ok(await page.$('#company a[href="https://knowthyself.page/"]'))
 assert.deepEqual(errors,[])
} finally{await browser.close()}
