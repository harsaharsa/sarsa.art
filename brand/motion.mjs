import {launch} from '../personal/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('dist/frames',{recursive:true})
const browser=await launch()
try {
 const page=await browser.newPage()
 await page.setViewport({width:1024,height:560,deviceScaleFactor:1})
 await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
 await page.setContent(`<!doctype html><style>
 body{margin:0;display:grid;grid-template-columns:1fr 1fr}
 div{height:280px;display:grid;place-items:center}
 div:nth-child(1){background:#a1a8ff}
 div:nth-child(2){background:#ffd700}
 div:nth-child(3){background:#100e0d}img{width:100%;height:auto}
 svg{width:80%;height:auto}
 </style>`+['personal','formation','project','poetry'].map(n=>n==='project'?'<div><img src="data:image/png;base64,'+readFileSync('../personal/assets/know-thyself.png').toString('base64')+'"></div>':'<div>'+readFileSync('logos/'+n+'-motion.svg','utf8')+'</div>').join(''))
 await page.evaluate(()=>document.querySelectorAll('svg').forEach(e=>e.pauseAnimations()))
 for(let i=0;i<164;i++){
   await page.evaluate(t=>document.querySelectorAll('svg').forEach(e=>e.setCurrentTime(t)),i/20)
   await page.screenshot({path:'dist/frames/'+String(i).padStart(3,'0')+'.png'})
 }

 // Sample both individual marks at the composition's native rate.
 mkdirSync('dist/animation',{recursive:true})
 await page.setViewport({width:672,height:722})
 await page.setContent(`<!doctype html><style>
 body{margin:0}div{display:grid;place-items:center}
 div:first-child{width:672px;height:392px;background:#a1a8ff}
 div:last-child{width:630px;height:330px;background:#ffd700}
 svg{width:90%;height:auto}
 </style>`+['personal','formation'].map(n=>'<div>'+readFileSync('logos/'+n+'-motion.svg','utf8')+'</div>').join(''))
 await page.evaluate(()=>document.querySelectorAll('svg').forEach(e=>e.pauseAnimations()))
 for(let i=0;i<205;i++){
   await page.evaluate(t=>document.querySelectorAll('svg').forEach(e=>e.setCurrentTime(t)),i/25)
   await page.screenshot({path:'dist/animation/'+String(i).padStart(3,'0')+'.png'})
 }
 for(const [name,crop] of [['Harri-Sakari-Sarsa','672:392:0:0'],['Sarsa-Formation','630:330:0:392']]){
   const filter='[0:v]crop='+crop+',split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
   execFileSync('ffmpeg',['-v','error','-y','-framerate','25','-i','dist/animation/%03d.png','-filter_complex',filter,'-loop','0','dist/'+name+'.gif'])
 }
} finally {await browser.close()}
execFileSync('ffmpeg',['-v','error','-y','-framerate','20','-i','dist/frames/%03d.png','-filter_complex','[0:v]split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0','dist/Sarsa-motion.gif'])
