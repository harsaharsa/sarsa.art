import {readdirSync,readFileSync} from 'node:fs'
import {rows} from './grid.mjs'

const dir='src/poems/txt'
const reserved=new Set(['contact','work','portfolio','consulting','speaking','top','main','poetry','formation','404','assets','index','home','images','know-thyself'])
/** Split a single line into plain text and emphasis. Astro escapes each part.
 * @param {string} line
 */
export function verseParts(line){
  return line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part,i)=>{
    if(i%2===0)return {kind:'text',text:part}
    if(part.startsWith('**'))return {kind:'strong',text:part.slice(2,-2)}
    return {kind:'em',text:part.slice(1,-1)}
  }).filter(part=>part.text.length)
}
export const plainLine=line=>verseParts(line).map(p=>p.text).join('')
export function parsePoem(slug,text){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||reserved.has(slug))throw Error('Invalid or reserved poem URL '+slug)
  const [first,...body]=text.replaceAll('\r','').split('\n')
  const title=first.trim()
  const stanzas=[]
  let lines=[]
  for(const line of [...body,'']){
    if(line.trim())lines.push(line==='<br>'||line==='<br/>'?'':line)
    else if(lines.length){stanzas.push(lines);lines=[]}
  }
  if(!title||!stanzas.length||!stanzas.flat().some(Boolean))throw Error('Missing title or verse in '+slug)
  return {slug,title,stanzas}
}
export function validate(grid,slugs){
  const unseen=new Set(slugs)
  for(const row of grid){
    if(row.reduce((n,c)=>n+c.span,0)!==4)throw Error('A row must span four columns')
    for(const cell of row)if(cell.kind==='poem'&&!unseen.delete(cell.slug))throw Error('Missing or repeated poem '+cell.slug)
  }
  if(unseen.size)throw Error('Missing from the grid '+[...unseen].join(', '))
}
const files=readdirSync(dir).filter(f=>f.endsWith('.txt')).map(f=>f.slice(0,-4))
validate(rows,files)
export const collection=rows.flat().filter(c=>c.kind==='poem').map(c=>({
  ...parsePoem(c.slug,readFileSync(dir+'/'+c.slug+'.txt','utf8')),bg:c.bg,lang:c.lang
}))
export const bySlug=new Map(collection.map(p=>[p.slug,p]))
