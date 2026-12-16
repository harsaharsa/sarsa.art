// The original composition is in After Effects / Bodymovin (Lottie) coordinates.
// Retain the name, its nested compositions, time remapping and paint order.
import assert from 'node:assert/strict'
const rad=a=>a*Math.PI/180
const rotate=(angle,[x,y])=>[x*Math.cos(rad(angle))-y*Math.sin(rad(angle)),x*Math.sin(rad(angle))+y*Math.cos(rad(angle))]
const point=(x,y)=>[x,y]
const round=a=>a.map(v=>+v.toFixed(5))
function contour(v,handles={}){
  return {v,i:v.map((_,j)=>handles[j]?.[0]??[0,0]),o:v.map((_,j)=>handles[j]?.[1]??[0,0]),c:true}
}
const rect=(w,h)=>contour([[-w,-h],[-w,h],[w,h],[w,-h]])
// Cap height 42.28, stem 8.94, crossbar 7.58 and optical overshoot 0.74,
// measured on the P, R, T and O in the curved POETRY artwork.
const added={
 F:[contour([[-16,-21.14],[-16,21.14],[-7.06,21.14],[-7.06,4.4],[12.35,4.4],[12.35,-3.18],[-7.06,-3.18],[-7.06,-13.56],[16,-13.56],[16,-21.14]])],
 M:[contour([[-23,21.14],[-14.5,21.14],[-14.5,-7.7],[-4.8,21.14],[4.4,21.14],[14.5,-7.7],[14.5,21.14],[23,21.14],[23,-21.14],[9.85,-21.14],[0,8.7],[-9.8,-21.14],[-23,-21.14]])],
 N:[contour([[-18.9,21.14],[-10.3,21.14],[-10.3,-7.1],[9.5,21.14],[18.9,21.14],[18.9,-21.14],[10.3,-21.14],[10.3,7.1],[-9.6,-21.14],[-18.9,-21.14]])],
 A:[contour([[-4.5,4.4],[0,-10.7],[4.5,4.4]]),contour([[-20.25,21.14],[-10.9,21.14],[-7.68,11.93],[7.68,11.93],[10.9,21.14],[20.6,21.14],[5.3,-21.14],[-5.15,-21.14]])],
 I:[rect(4.47,21.14)],
 '+':[contour([[-15.6,-3.9],[-15.6,3.9],[-3.9,3.9],[-3.9,15.6],[3.9,15.6],[3.9,3.9],[15.6,3.9],[15.6,-3.9],[3.9,-3.9],[3.9,-15.6],[-3.9,-15.6],[-3.9,-3.9]])],
 D:[contour([[-10.06,-13.56],[-.65,-13.56],[9.85,-.85],[9.85,.85],[-.65,13.56],[-10.06,13.56]],{1:[null,[7.1,0]],2:[[0,-8]],3:[null,[0,8]],4:[[7.1,0]]}),
    contour([[-19,21.14],[-.42,21.14],[19,0],[-.42,-21.14],[-19,-21.14]],{1:[null,[12.63,0]],2:[[0,13.9],[0,-13.9]],3:[[12.63,0]]})],
 U:[contour([[-18.85,-21.14],[-18.85,4.4],[0,21.88],[18.85,4.4],[18.85,-21.14],[9.91,-21.14],[9.91,4],[0,14.3],[-9.91,4],[-9.91,-21.14]],{1:[null,[0,11.94]],2:[[-12.1,0],[12.1,0]],3:[[0,11.94]],6:[null,[0,6.85]],7:[[6.74,0],[-6.74,0]],8:[[0,6.85]]})],
 C:[contour([[19,-6.3],[.3,-21.88],[-20,0],[.3,21.88],[19,6],[9.94,6],[.3,14.3],[-10.82,.92],[-10.82,-.92],[.3,-14.3],[9.94,-6.3]],{0:[null,[-.28,-10.25]],1:[[11.19,0],[-13.24,0]],2:[[0,-14.48],[0,14.48]],3:[[-13.24,0],[11.68,0]],4:[[-.74,10.55]],5:[null,[-.29,5.24]],6:[[6.53,0],[-7.54,0]],7:[[0,9.12]],8:[null,[0,-9.12]],9:[[-7.54,0],[6.38,0]],10:[[-.29,-5.24]]})]
}
export function makePersonal(source,formation=false){
 const data=structuredClone(source)
 const src=n=>source.layers.find(l=>l.ind===n)
 const glyphs={...added}
 // Undo the orientation and position of individual Illustrator paths. Keep
 // both Bézier handles, the hole winding and the original optical proportions.
 for(const [letter,ind,angle] of [['P',24,8.648],['R',20,132.353],['O',23,40.5],['T',21,101.99]]){
   const paths=src(ind).shapes[0].it.filter(i=>i.ty==='sh').map(i=>structuredClone(i.ks.k))
   for(const path of paths)for(const k of ['i','o','v'])path[k]=path[k].map(p=>rotate(-angle,p))
   const pts=paths.flatMap(p=>p.v)
   const center=[0,1].map(i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2)
   for(const path of paths)path.v=path.v.map(([x,y])=>[x-center[0],y-center[1]])
   glyphs[letter]=paths
 }
 const text=formation?'FORMATION':'AI+PRODUCT'
 const widths=formation?[32,42.84,37.9,46,40.85,35.08,8.94,42.84,37.8]:[40.85,8.94,31.2,34.4,37.9,42.84,38,37.7,39,35.08]
 const gaps=formation?[14,14,17,14,10,14,15,14]:[14,26,26,13,12,12,14,13,12]
 const length=widths.reduce((x,y)=>x+y)+gaps.reduce((x,y)=>x+y)
 const radius=formation?150:181
 const scale=formation?.855:1
 let cursor=-length/2
 data.nm='Harri Sakari Sarsa · AI + Product'
 data.layers=data.layers.filter(l=>l.ind<19)
 if(formation){
   data.nm='Sarsa Formation'
   data.layers=data.layers.filter(l=>[9,8,13,4,1,2].includes(l.ind))
   data.assets=data.assets.filter(a=>data.layers.some(l=>l.refId===a.id))
   const fill=item=>{
     if(item.ty==='fl')item.c.k=[0,0,0,1]
     if(item.ty==='st')item.w.k=1
     item.it?.forEach(fill)
   }
   for(const comp of [data,...data.assets])for(const l of comp.layers)l.shapes?.forEach(fill)
 }
 for(const [j,letter] of [...text].entries()){
   const angle=(cursor+widths[j]/2)*scale/radius*180/Math.PI
   const layer=structuredClone(src(24))
   layer.ind=19+j
   layer.nm=letter
   layer.ks.p.k=[...round(point((formation?682:715)+radius*Math.cos(rad(angle)),(formation?477:342)+radius*Math.sin(rad(angle)))),0]
   layer.ks.s.k=[100*scale,100*scale,100]
   const items=layer.shapes[0].it
   const paths=glyphs[letter].map((path,i)=>{
     const shape=structuredClone(items[i])
     assert.equal(shape.ty,'sh')
     shape.ks.k={c:true}
     for(const k of ['i','o','v'])shape.ks.k[k]=path[k].map(p=>round(rotate(angle+90,p)))
     return shape
   })
   layer.shapes[0].it=[...paths,...items.slice(2)]
   data.layers.push(layer)
   cursor+=widths[j]+(gaps[j]||0)
 }
 if(!formation)assert.deepEqual(data.layers.slice(0,17),source.layers.slice(0,17))
 return data
}
