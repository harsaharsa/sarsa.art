import {defineConfig} from 'astro/config'
import {sites} from './scripts/sites.mjs'

const key=process.env.SARSA_SITE||'poetry'
const target=sites[key]
if(!target)throw Error('Unknown site')
export default defineConfig({
  site:'https://'+key+'.sarsa.art',
  output:'static',
  srcDir:'./'+target.source,
  outDir:'./'+target.output,
  publicDir:'./.generated/'+key,
  cacheDir:'./node_modules/.astro/'+key,
  compressHTML:false,
  build:{format:key==='formation'?'file':'directory'},
  devToolbar:{enabled:false}
})
