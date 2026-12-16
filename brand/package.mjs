// Create print and presentation assets from the same artwork as the preview.
import {launch} from '../personal/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readFileSync,readdirSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('dist/png',{recursive:true})
const browser=await launch()
try {
 const page=await browser.newPage()
 await page.goto(new URL('guide.html',import.meta.url).href)
 await page.emulateMediaType('print')
 await page.evaluate(()=>document.fonts.ready)
 const check=await page.evaluate(()=>[...document.querySelectorAll('article')].map(e=>[e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth,[...e.querySelectorAll('img')].every(i=>i.naturalWidth>0),e.querySelector('footer').getBoundingClientRect().bottom-e.getBoundingClientRect().bottom]))
 console.log('Guide dimensions',check)
 assert.ok(check.every(([h,w,ok,f])=>h<=1&&w<=1&&ok&&f<=1))
 await page.pdf({path:'dist/Sarsa-Identity.pdf',format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true})
 await page.emulateMediaType('screen')
 await page.setViewport({width:1584,height:396})
 await page.setContent(`<!doctype html><style>
 body{margin:0;background:#a1a8ff;color:#111;display:flex;align-items:center;height:396px;justify-content:end;gap:62px;padding:0 85px 0 0}
 svg{width:462px;height:auto}
 p{font:84px/1 Georgia,serif;letter-spacing:-.048em;margin:0}
 span{font:27px/1.2 Arial,sans-serif;display:block;margin-top:33px}
 </style><div><p>Should this<br>be AI?</p><span>www.sarsa.art</span></div>${readFileSync('logos/personal.svg','utf8')}`)
 await page.screenshot({path:'dist/LinkedIn-cover.png'})
 await page.setViewport({width:600,height:600})
 await page.setContent(`<!doctype html><style>
 body{margin:0;height:600px;display:grid;place-items:center;background:#ffd700}
 svg{width:90%;height:auto}
 </style>`+readFileSync('logos/formation.svg','utf8'))
 await page.screenshot({path:'dist/Sarsa-Formation-LinkedIn.png'})
 for(const filename of readdirSync('logos').filter(n=>n.endsWith('.svg')&&!n.includes('-motion'))){
   const svg=readFileSync('logos/'+filename,'utf8')
   const [,w,h]=svg.match(/width="(\d+)" height="(\d+)"/)
   await page.setViewport({width:1800,height:Math.ceil(1800*h/w)})
   await page.setContent('<!doctype html><style>body{margin:0}svg{display:block;width:100%;height:auto}</style>'+svg)
   await page.screenshot({path:'dist/png/'+filename.replace('.svg','.png'),omitBackground:true})
 }
 copyFileSync('preview.html','dist/Preview.html')
 execFileSync('zip',['-q','-r','-FS','../Sarsa-Identity.zip','png','Sarsa-Identity.pdf','LinkedIn-cover.png','Sarsa-Formation-LinkedIn.png','Preview.html','Sarsa-motion.gif','Sarsa-Formation.gif','Harri-Sakari-Sarsa.gif'],{cwd:'dist'})
 execFileSync('zip',['-q','-r','Sarsa-Identity.zip','logos','-x','*/.DS_Store'])
} finally {await browser.close()}
