// Convert the poetry composition to reusable SVG outlines. Render the original
// curves once at build time, then interpolate paths in SVG without a player.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import {fileURLToPath} from 'node:url'
import {closeLoop} from './loop.mjs'
import {makePersonal} from './letters.mjs'
import {launch} from '../personal/browser.mjs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const source=closeLoop(JSON.parse(readFileSync('../src/animations/logo_outlined.json','utf8')))
const personal=makePersonal(source)
const company=makePersonal(source,true)
mkdirSync('logos',{recursive:true})
writeFileSync('logos/poetry.json',JSON.stringify(source))
writeFileSync('logos/personal.json',JSON.stringify(personal))
writeFileSync('logos/formation.json',JSON.stringify(company))
const browser=await launch()
async function extract(){
  const page=await browser.newPage()
  await page.setContent('<div id="art" style="width:1080px;height:700px"></div>')
  await page.addScriptTag({path:'../node_modules/lottie-web/build/player/lottie_light.min.js'})
  return page.evaluate((data,personal,company)=>{
    const ids=data.layers.map(l=>l.ind).reverse()
    const art=document.querySelector('#art')
    const player=lottie.loadAnimation({container:art,renderer:'svg',autoplay:false,loop:false,animationData:data})
    const frames=[]
    for(let i=0;i<data.op;i++){
      player.goToAndStop(i,true)
      const frame={}
      const root=art.querySelector('svg>g')
      for (const [j,g] of [...root.children].entries()){
        if(getComputedStyle(g).display==='none')continue
        const path=g.querySelector('path[stroke]')
        if(!path)continue
        const m=art.querySelector('svg').getScreenCTM().inverse().multiply(path.getScreenCTM())
        if(Math.abs(m.a-1)+Math.abs(m.d-1)+Math.abs(m.b)+Math.abs(m.c)>.0001)throw Error('Non-translation transform')
        const d=path.getAttribute('d').trim().replace(/(-?[\d.]+),(-?[\d.]+)/g,(_,x,y)=>Number((+x+m.e).toFixed(3))+','+Number((+y+m.f).toFixed(3)))
        frame[ids[j]===2?1:ids[j]]=d
      }
      frames.push(frame)
    }
    frames.push(frames[0])
    player.destroy()
    for(const [composition,count,offset] of [[personal,10,30],[company,9,40]]){
    const adapted=lottie.loadAnimation({container:art,renderer:'svg',autoplay:false,loop:false,animationData:composition})
    adapted.goToAndStop(0,true)
    const groups=[...art.querySelector('svg>g').children].slice(0,count)
    for(const [j,g] of groups.entries()){
      const path=g.querySelector('path[stroke]')
      const m=art.querySelector('svg').getScreenCTM().inverse().multiply(path.getScreenCTM())
      const d=path.getAttribute('d').trim().replace(/(-?[\d.]+),(-?[\d.]+)/g,(_,x,y)=>Number((+x*m.a+m.e).toFixed(4))+','+Number((+y*m.d+m.f).toFixed(4)))
      for(const frame of frames)frame[offset+j]=d
    }
    adapted.destroy()
    }
    return frames
  },source,personal,company)
}
const frames=await extract().finally(()=>browser.close())
const name=[16,5,15,10,12,17,7,18,6,14,11,9,8,13,4,1]
const surname=[9,8,13,4,1]
const arc=[19,20,21,22,23,24]
const product=Array.from({length:10},(_,i)=>30+i)
for(const id of [...name,...arc,...product]) {
  const values=frames.map(f=>f[id])
  assert.ok(values.every(Boolean),'missing layer '+id)
  assert.equal(new Set(values.map(v=>v.replace(/[-0-9., ]/g,''))).size,1,'incompatible curves '+id)
}
function path(id,animate=false,original=false){
  const values=frames.map(f=>f[id])
  const motion=animate&&new Set(values).size>1?`<animate attributeName="d" dur="${source.op/source.fr}s" repeatCount="indefinite" values="${values.join(';')}"/>`:''
  const stroke=original&&[1,5,6,7,8,13,14,15].includes(id)?' stroke-width="4" paint-order="stroke fill"':''
  return `<path${stroke} d="${values[0]}">${motion}</path>`
}
const formationArc='<g fill="white" fill-rule="nonzero" stroke="black" stroke-width="1.71" stroke-linejoin="miter">'+Array.from({length:9},(_,i)=>path(40+i)).join('')+'</g>'
function shapes(ids,animate,solid,extra){
  if(ids.length>=name.length)return `<g stroke="black" fill="white" stroke-width="2" stroke-linejoin="miter" stroke-miterlimit="4">${ids.map(id=>path(id,animate,true)).join('')}</g>`
  return `<g stroke="currentColor" fill="${solid?'currentColor':'none'}" stroke-linejoin="round" stroke-width="${solid?1:2.4}" fill-rule="evenodd">${ids.map(id=>path(id,animate)).join('')}${extra}</g>`
}
function logo(key,title,bounds,ids,extra,solid=false){
  const [x,y,w,h]=bounds
  const head=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${title}" color="#111"><title>${title}</title>`
  const still=shapes(ids,false,solid,extra)
  const moving=shapes(ids,true,solid,extra)
  writeFileSync('logos/'+key+'.svg',head+still+'</svg>')
  writeFileSync('logos/'+key+'-motion.svg',head+'<style>.rest{display:none}@media print,(prefers-reduced-motion:reduce){.rest{display:block}.motion{display:none}}</style><g class="rest">'+still+'</g><g class="motion">'+moving+'</g></svg>')
}
logo('poetry','Harri Sakari Sarsa · Poetry',[163,133,768,418],[...name,...arc],'')
logo('harri','Harri Sakari Sarsa',[163,133,590,418],name,'')
logo('personal','Harri Sakari Sarsa · AI + Product',[163,133,768,418],[...name,...product],'')
logo('formation','Sarsa Formation',[181,302,700,350],surname,formationArc,true)
logo('formation-outline','Sarsa Formation',[181,302,700,350],surname,formationArc)
logo('surname','Sarsa',[181,407,550,142],surname,'',true)
