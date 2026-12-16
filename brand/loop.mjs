// The AE export mixes 205-frame main paths and 208⅓-frame letter cycles.
// The lightweight player ignores loopOut(), so the offset letters freeze at
// the end of their first cycle. Give each a full second cycle on the timeline.
export function closeLoop(original){
 const logo=structuredClone(original)
 const period=logo.assets[0].layers[0].op
 const speed=logo.op/period
 for(const asset of logo.assets)for(const layer of asset.layers){
  layer.op=2*period
  for(const item of layer.shapes.flatMap(g=>g.it??[g])){
   if(item.ty!=='sh'||!item.ks.a)continue
   const keys=item.ks.k
   const repeat=structuredClone(keys)
   for(const k of repeat)k.t+=period
   // Some contours of R deliberately rest before or after their last key.
   if(keys.at(-1).t===repeat[0].t)keys.pop()
   else keys.at(-1).h=1
   keys.push(...repeat)
  }
 }
 for(const layer of logo.layers){
  if(layer.refId){
   delete layer.tm
   layer.sr*=speed
   layer.st*=speed
   layer.ip*=speed
   layer.op*=speed
  }else{
   for(const item of layer.shapes.flatMap(g=>g.it??[g])){
    if(item.ty!=='sh'||!item.ks.a)continue
    const keys=item.ks.k
    const end=keys.at(-1).t
    if(end!==logo.op)for(const k of keys)k.t=k.t*logo.op/end
   }
  }
 }
 return logo
}
