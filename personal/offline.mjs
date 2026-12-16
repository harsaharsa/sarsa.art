// Bundle the regular portfolio for presentations without network access.
// Only use the published build, including the very same PDF.
import {readFileSync as read, writeFileSync, mkdirSync} from 'node:fs'
import {stylesheet} from './stylesheet.mjs'
import assert from 'node:assert/strict'
export function makeOffline(){
  const data=(file,type)=>'data:'+type+';base64,'+read('dist/'+file).toString('base64')
  const text=file=>read('dist/'+file,'utf8')
  const pdf='Harri-Sakari-Sarsa-Portfolio.pdf'
  const css=text('style.css').replaceAll('url(assets/personal.svg)','url('+data('assets/personal.svg','image/svg+xml')+')')
  const html=text('index.html')
    .replace('<link rel="preload" href="assets/personal.svg" as="image">','')
    .replace('<link rel="stylesheet" href="'+stylesheet('dist/style.css')+'">',()=>'<style>'+css+'</style>')
    .replace('href="assets/favicon.svg"',()=> 'href="'+data('assets/favicon.svg','image/svg+xml')+'"')
    .replace('<script src="poem-links.js"></script>','')
    .replace('src="assets/lottie_light.min.js"',()=> 'src="'+data('assets/lottie_light.min.js','application/javascript')+'"')
    .replace('src="logo.js"',()=> 'src="'+data('logo.js','application/javascript')+'"')
    .replace('src="assets/composer-pro.png"',()=> 'src="'+data('assets/composer-pro.png','image/png')+'"')
    .replace('src="assets/bioenergetics-berlin.jpg"',()=> 'src="'+data('assets/bioenergetics-berlin.jpg','image/jpeg')+'"')
    .replace('src="assets/harri.jpg"',()=> 'src="'+data('assets/harri.jpg','image/jpeg')+'"')
    .replace('src="assets/know-thyself.png"',()=> 'src="'+data('assets/know-thyself.png','image/png')+'"')
    .replace('href="'+pdf+'" download',()=> 'href="'+data(pdf,'application/pdf')+'" download="'+pdf+'"')
    .replace('</body>',()=> '<!-- '+text('assets/lottie-LICENSE.txt')+'\n'+text('assets/composer-pro-LICENSE.txt')+' -->\n</body>')
  assert.ok(html.includes('data:application/pdf;base64,JVBER'))
  mkdirSync('offline',{recursive:true})
  writeFileSync('offline/Harri-Sakari-Sarsa-Portfolio.html',html)
}
