import {launch} from '../personal/browser.mjs'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'

// Sample the actual SVG geometry, including the staggered letters and the final A
// which switches layers mid-cycle. No frame or subframe should contain a reset.
const browser=await launch()
try{
 const page=await browser.newPage()
 await page.setContent('<div id="art"></div>')
 await page.addScriptTag({path:'node_modules/lottie-web/build/player/lottie_light.min.js'})
 for (const path of ['brand/logos/personal.json','brand/logos/formation.json','brand/logos/poetry.json']){
  const data=JSON.parse(read(path,'utf8'))
  const result=await page.evaluate(data=>{
   const box=document.querySelector('#art')
   const player=lottie.loadAnimation({container:box,renderer:'svg',autoplay:false,loop:true,animationData:data})
   const groups=[...box.querySelector('svg>g').children]
   const frame=n=>{
     player.goToAndStop(n,true)
     return groups.filter(g=>g.style.display!=='none').flatMap(g=>{
       const d=g.querySelector('path[stroke]').getAttribute('d')
       return d.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number)
     })
   }
   const first=frame(0)
   const gap=(a,b)=>a.length===b.length?Math.max(...a.map((v,i)=>Math.abs(v-b[i]))):Infinity
   let prior=first,peak=0,when=0
   for(let f=.5;f<data.op;f+=.5){
     const current=frame(f)
     const step=gap(prior,current)
     if(step>peak){peak=step;when=f}
     prior=current
   }
   const wrap=gap(prior,first)
   const seam=gap(frame(data.op-.001),first)
   player.destroy()
   return {peak,when,wrap,seam}
  },data)
  console.log(path,result)
  assert.ok(result.peak>0&&result.peak<2&&result.wrap<=result.peak+.01&&result.seam<.01,'Discontinuous logo motion in '+path)
 }
}finally{await browser.close()}
