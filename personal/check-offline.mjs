import {launch} from './browser.mjs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync as read, mkdtempSync, readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await launch()
try {
 const p=await browser.newPage()
 const file=resolve(process.argv[2]||'offline/Harri-Sakari-Sarsa-Portfolio.html')
 const dl=mkdtempSync(resolve('.tmp/offline-'))
 await (await p.createCDPSession()).send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:dl})
 await p.setOfflineMode(true)
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('requestfailed',req=>errors.push(req.url().slice(0,40)))
 await p.goto(pathToFileURL(file).href,{waitUntil:'networkidle0'})
 await p.waitForSelector('#animation svg',{visible:true,timeout:5000})
 await p.click('#motion')
 assert.equal(await p.$eval('#motion',b=>b.textContent),'Play motion')
 await p.click('nav a[href="#work"]')
 await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth>0),{timeout:5000})
 const pdf='Harri-Sakari-Sarsa-Portfolio.pdf'
 await p.click('a[download]')
 for(let i=0;i<40&&!readdirSync(dl).includes(pdf);i++)await new Promise(r=>setTimeout(r,150))
 assert.ok(read(resolve(dl,pdf)).equals(read(resolve('dist',pdf))))
 assert.deepEqual(errors,[])
 console.log('Offline artwork, animation, links and byte-identical download passed')
}finally{await browser.close()}
