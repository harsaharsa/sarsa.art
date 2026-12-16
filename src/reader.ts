// The index and every poem are plain links. This enhancement closes the
// contents on selection, keeps the current verse shareable and handles Escape.
const contents=document.querySelector<HTMLDetailsElement>('#contents')!
const summary=contents.querySelector('summary')!
const links=Array.from(contents.querySelectorAll('a[href^="#"]'))
const poems=Array.from(document.querySelectorAll<HTMLElement>('.grid article'))
const closeContents=()=>{contents.open=false}
contents.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeContents();summary.focus()}
})
contents.addEventListener('click',e=>{
  if(e.target instanceof Element && e.target.closest('a')) closeContents()
})
document.addEventListener('pointerdown',e=>{
  if(e.target instanceof Node && !contents.contains(e.target))closeContents()
})
document.addEventListener('focusin',e=>{
  if(e.target instanceof Node && !contents.contains(e.target))closeContents()
})
if(poems.length){
  let pending=false
  const mark=()=>{
    pending=false
    const y=document.querySelector('header')!.getBoundingClientRect().bottom
    const current=poems.findIndex(el=>el.id===location.hash.slice(1))
    let selected=-1
    let best=Infinity
    for(const [i,el] of poems.entries()){
      const {top,bottom}=el.getBoundingClientRect()
      if(top>innerHeight*.6||bottom<=y)continue
      const gap=Math.abs(top-y)
      if(gap<best||gap===best&&i===current){best=gap;selected=i}
    }
    links.forEach((a,i)=>{
      if(i===selected)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    if(selected>=0 && selected!==current)history.replaceState(null,'','#'+poems[selected].id)
    else if(scrollY<8&&current>=0)history.replaceState(null,'',location.pathname)
  }
  const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(mark)}}
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('hashchange',schedule)
  window.addEventListener('pageshow',schedule)
}
