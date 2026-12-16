import {launch} from '../personal/browser.mjs'
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const original=JSON.parse(read('../src/animations/logo_outlined.json'))
const personal=JSON.parse(read('logos/personal.json'))
assert.deepEqual(original.assets,personal.assets)
assert.deepEqual(original.layers.filter(l=>l.ind<19),personal.layers.filter(l=>l.ind<19))
assert.equal(personal.layers.slice(17).map(l=>l.nm).join(''),'AI+PRODUCT')
for(const layer of personal.layers.slice(17)){
 const items=layer.shapes[0].it
 assert.ok(items.filter(i=>i.ty==='sh').every(i=>i.ks.k.c))
 assert.deepEqual(items.slice(-3),original.layers.at(-1).shapes[0].it.slice(-3))
}
const b=await launch()
try{
 const page=await b.newPage()
 await page.setContent('<style>body{margin:0}div{width:1080px;height:700px}</style><div></div><div></div>')
 await page.addScriptTag({path:'../node_modules/lottie-web/build/player/lottie_light.min.js'})
 const result=await page.evaluate(async (data)=>{
  const divs=[...document.querySelectorAll('div')]
  const players=data.map((animationData,i)=>lottie.loadAnimation({container:divs[i],renderer:'svg',animationData,loop:false,autoplay:false}))
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=700
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const render=async (div,n)=>{
    const svg=div.querySelector('svg').cloneNode(true)
    svg.style.cssText='';svg.setAttribute('width','1080');svg.setAttribute('height','700')
    const layers=[...svg.querySelector('svg > g').children]
    for(const child of layers.slice(0,n))child.remove()
    const img=new Image()
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}))
    img.src=url
    await img.decode()
    ctx.clearRect(0,0,1080,700)
    ctx.drawImage(img,0,0)
    URL.revokeObjectURL(url)
    return new Uint32Array(ctx.getImageData(0,0,1080,700).data.buffer)
  }
  let changed=0,painted=0
  for(let f=0;f<data[0].op;f++){
   for(const p of players)p.goToAndStop(f,true)
   const left=await render(divs[0],6),right=await render(divs[1],10)
   for(let i=0;i<left.length;i++){if(left[i]!==right[i])changed++;if(left[i])painted++}
  }
  return {frames:data[0].op,changed,painted}
 },[original,personal])
 console.log('Original vs personal, all name layers at 1080 × 700',result)
 assert.equal(result.changed,0)
 assert.ok(result.painted>10000*original.op)
}finally{await b.close()}
