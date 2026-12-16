import {execFileSync} from 'node:child_process'
import {copyFileSync as copy,cpSync,mkdirSync,readFileSync as read,rmSync,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {sites} from './sites.mjs'
import {collection} from '../src/poems/collection.mjs'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [action,site,...args]=process.argv.slice(2)
const run=(bin,argv,env={})=>execFileSync(bin,argv,{stdio:'inherit',env:{...process.env,...env}})
const node=(...argv)=>run(process.execPath,argv)
if (!['build','dev','preview','deploy'].includes(action) || site&&!Object.hasOwn(sites,site) || action==='deploy'&&!site) throw Error('Expected build, dev, preview or deploy followed by poetry, formation or www')

function assets(key){
 const {logo}=sites[key]
 const dest='.generated/'+key
 rmSync(dest,{recursive:true,force:true})
 mkdirSync(dest+'/assets',{recursive:true})
 copy('src/shared/logo.js',dest+'/logo.js')
 copy('node_modules/lottie-web/build/player/lottie_light.min.js',dest+'/assets/lottie_light.min.js')
 copy('node_modules/lottie-web/LICENSE.md',dest+'/assets/lottie-LICENSE.txt')
 copy('brand/logos/'+logo+'.svg',dest+'/assets/'+logo+'.svg')
 const base='https://'+key+'.sarsa.art'
 const urls=['/']
 if(key==='poetry'){
   cpSync('public',dest,{recursive:true})
   urls.push('/contact/',...collection.map(p=>'/'+p.slug+'/'))
 } else if(key==='formation'){
   copy('personal/assets/know-thyself.png',dest+'/assets/know-thyself.png')
   copy('personal/assets/harri.jpg',dest+'/assets/harri.jpg')
   write(dest+'/favicon.svg',read('personal/assets/favicon.svg','utf8').replace('#a1a8ff','#ffd700'))
   urls.push('/contact','/terms','/privacy','/refunds')
 } else {
   for(const name of ['harri.jpg','composer-pro.png','composer-pro-LICENSE.txt','bioenergetics-berlin.jpg','know-thyself.png','favicon.svg'])copy('personal/assets/'+name,dest+'/assets/'+name)
   write(dest+'/style.css',read('brand/identity.css','utf8')+'\n'+read('personal/style.css','utf8'))
   const slugs=collection.map(p=>p.slug)
   write(dest+'/poem-links.js',`function followPoem(){
  const slug=location.hash.slice(1)
  if(${JSON.stringify(slugs)}.includes(slug))location.replace('https://poetry.sarsa.art/#'+slug)
}
followPoem()
window.addEventListener('hashchange',followPoem)
`)
 }
 write(dest+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
 write(dest+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+base+url+'</loc></url>').join('\n')+'</urlset>\n')
}

for(const key of site?[site]:action==='build'?Object.keys(sites):['poetry']){
 const target=sites[key]
 if(action!=='preview')assets(key)
 run('node_modules/.bin/astro',[action==='deploy'?'build':action,...args],{SARSA_SITE:key})
 if(action==='preview'||action==='dev')continue
 if(key==='www')node('personal/build.mjs')
 if(action==='deploy'){
   node('scripts/check-sites.mjs',key)
   if(key==='www')run('node_modules/.bin/gh-pages',['-d',target.output,'--dotfiles','--cname','www.sarsa.art'])
   else run('npx',['--yes','wrangler@4.145.0','pages','deploy',target.output,'--project-name','sarsa-art-'+key,'--branch','main','--force'])
 }
}
