import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,existsSync} from 'node:fs'
import {collection,parsePoem,validate,verseParts,plainLine} from '../src/poems/collection.mjs'
import {closeLoop} from '../brand/loop.mjs'
import {rows} from '../src/poems/grid.mjs'

test('Stanzas, line breaks, Unicode and literal text are preserved',()=>{
 const verse=parsePoem('poem','Taivas\r\n\r\nOne\r\n<br>\r\n  Two\r\n\r\nThree & ä\n<br/>\n<em>Four</em>')
 assert.deepEqual(verse.stanzas,[['One','','  Two'],['Three & ä','','<em>Four</em>']])
})
test('Emphasis stays within a line and metadata gets plain text',()=>{
 assert.deepEqual(verseParts('You **are** *here*'),[
   {kind:'text',text:'You '},{kind:'strong',text:'are'},{kind:'text',text:' '},{kind:'em',text:'here'}
 ])
 assert.equal(plainLine('You **are** *here*'),'You are here')
 assert.equal(plainLine('<b>literal</b> *unfinished'),'<b>literal</b> *unfinished')
})
test('Reject empty content and collisions with routes',()=>{
 for(const [key,value] of [['a','Title\n<br>'],['b','\nBody'],['contact','Title\nBody'],['a b','Title\nBody']])
  assert.throws(()=>parsePoem(key,value))
})
test('A grid row spans four columns and each poem must appear once',()=>{
 const item={kind:'poem',span:4,slug:'a'}
 assert.throws(()=>validate([[item],[item]],['a']))
 assert.throws(()=>validate([[item]],['a','b']))
 assert.throws(()=>validate([[{...item,span:3}]],['a']))
 assert.throws(()=>validate([[item]],[]))
 validate(rows,collection.map(p=>p.slug))
})
test('Every placed photo has a JPEG and WebP',()=>{
 for(const item of rows.flat().filter(c=>c.kind==='photo')){
  for(const ext of ['webp','jpg'])assert.ok(existsSync('public/images/'+item.asset+'.'+ext))
 }
})
test('Shared animation timing, native contours and letter order',()=>{
 const json=path=>JSON.parse(read(path,'utf8'))
 const source=json('brand/logos/poetry.json')
 assert.deepEqual(source,closeLoop(json('src/animations/logo_outlined.json')))
 for(const [name,word] of [['personal','AI+PRODUCT'],['formation','FORMATION']]){
  const art=json('brand/logos/'+name+'.json')
  assert.equal(art.fr,source.fr)
  assert.equal(art.op,source.op)
  const arc=art.layers.filter(l=>l.ind>=19)
  assert.equal(arc.map(l=>l.nm).join(''),word)
  for(const layer of arc){
   const paths=layer.shapes[0].it
   assert.deepEqual(paths.slice(-3),source.layers.at(-1).shapes[0].it.slice(-3))
   assert.ok(paths.filter(p=>p.ty==='sh').every(p=>p.ks.k.c))
  }
 }
})
