import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {sites} from './sites.mjs'

mkdirSync('personal/.tmp',{recursive:true})
const [key,mode]=process.argv.slice(2)
if(key&&!Object.hasOwn(sites,key))throw Error('Unknown site')
for(const name of key?[key]:Object.keys(sites)){
 const origin=mode==='--live'?['https://'+name+'.sarsa.art']:[]
 const run=(file,...args)=>execFileSync(process.execPath,[file,...args],{cwd:'personal',stdio:'inherit'})
 if(name==='www'){
  run('verify.mjs',...origin)
  run('check-offline.mjs')
  if(origin.length)run('check-redirects.mjs')
 }else run('check-'+name+'.mjs',...origin)
}
