import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const mark=(id)=>read('logos/'+id+'-motion.svg','utf8')
const url='https://www.sarsa.art/'
const photo=read('../public/assets/harri.jpg').toString('base64')
const project=read('../public/assets/know-thyself.png').toString('base64')
const appgyver=read('../public/assets/composer-pro.png').toString('base64')
const berlin=read('../public/assets/bioenergetics-berlin.jpg').toString('base64')
const style=read('identity.css','utf8')
const person=read('../src/pages/index.astro','utf8')
const text=(a,b)=>person.slice(person.indexOf(a),person.indexOf(b,person.indexOf(a)))
const sections=text('    <section class="work"','    <section class="print-only"')
  .replace(/<source type="image\/webp"[^>]*\/?>/g,'')
  .replace('href="/Harri-Sakari-Sarsa-Portfolio.pdf"','href="'+url+'Harri-Sakari-Sarsa-Portfolio.pdf"')
  .replace('href="/assets/composer-pro.png"','href="'+url+'assets/composer-pro.png"')
  .replace('href="/poetry/#the-cloakroom"','href="'+url+'poetry/#the-cloakroom"')
const footer=text('  <footer','  <Player').replace('href="/formation/"','href="'+url+'formation/"')
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Sarsa · Identity studies</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><style>${style}</style></head>
<body>
<header><nav aria-label="Identity studies">
<a href="#personal" aria-current="page">Harri</a>
<a href="#company">Formation</a>
<a href="#collection">Poetry</a>
</nav><button id="motion" type="button">Pause motion</button></header>
<main>
<div id="personal" data-page>
  <div class="topline"><span>Harri Sakari Sarsa</span><div><a href="#work">Work</a><a href="#consulting">Consulting</a><a href="#speaking">Speaking</a></div></div>
  <section class="hero">
    <div class="panel iris">
      <h1>${mark('personal')}</h1>
      <div><p>I solve the problem your team is stuck with, and leave a system they can run.</p></div>
    </div>
    <img class="portrait" src="data:image/jpeg;base64,${photo}" alt="Harri Sakari Sarsa">
  </section>
  <div class="persona"><p>AI product consultant. Speaker. Based in Berlin.<br>Former CPO at AppGyver and ASILAB.</p><div><a href="#consulting">Work with me ↓</a><a href="#speaking">Invite me to speak ↓</a></div></div>
  ${sections.replace('src="/assets/composer-pro-preview.jpg"','src="data:image/png;base64,'+appgyver+'"').replace('src="/assets/know-thyself.png"','src="data:image/png;base64,'+project+'"').replace('src="/assets/bioenergetics-berlin.jpg"','src="data:image/jpeg;base64,'+berlin+'"')}
  ${footer}
</div>
<div id="company" data-page hidden>
  <div class="topline"><span>Sarsa Formation OÜ</span><a href="mailto:harri@sarsa.art">Contact ↗</a></div>
  <section class="hero compact">
    <div class="panel sun"><h1>${mark('formation')}</h1><p class="tiny">Tallinn, Estonia &nbsp; / &nbsp; 17290516</p></div>
    <section class="panel"><div class="tiny">The company</div><h2>Sarsa Formation OÜ</h2><p>Harri Sakari Sarsa’s company for software, product consulting and speaking.</p><a href="https://www.sarsa.art/formation/contact/">Company details ↗</a></section>
  </section>
  <section class="hero compact">
    <div class="panel"><h2>Work with Harri</h2><p>Bring an AI or product question. Or invite Harri to speak to your team.</p><a href="#personal">Consulting and talks →</a></div>
    <div class="panel black"><h2>Know Thyself</h2><p>Over 1,000 hours of engineering and philosophy went into SANA. What makes an AI feel present in conversation?</p><a href="https://knowthyself.page/">Try Know Thyself ↗</a></div>
  </section>
  <footer><span>Sarsa Formation OÜ</span><a href="https://www.sarsa.art/formation/terms/">Terms</a><a href="https://www.sarsa.art/formation/privacy/">Privacy</a><a href="https://www.sarsa.art/formation/refunds/">Refunds</a></footer>
</div>
<div id="collection" data-page hidden>
  <div class="topline"><a href="https://www.sarsa.art/poetry/">Poems ↗</a><a href="https://www.sarsa.art/poetry/contact/">Contact ↗</a></div>
  <section class="hero">
    <div class="panel"><h1>${mark('poetry')}</h1></div>
    <div class="panel iris"><h2>The Cloakroom</h2><p>The cloakroom is empty<br>The dance, for now, is done<br>The masquerade came calling<br>And all rushed out as one</p><a href="https://www.sarsa.art/poetry/#the-cloakroom">Read the poem ↗</a></div>
  </section>
</div>
</main>
<script>
const pages = [...document.querySelectorAll('[data-page]')];
const marks = [...document.querySelectorAll('h1 svg')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
const motion = document.querySelector('#motion');
function showMotion(){
  motion.textContent=paused?'Play motion':'Pause motion';
  for (const mark of marks) {
    if (paused || mark.closest('[hidden]') || document.hidden) mark.pauseAnimations();
    else mark.unpauseAnimations();
  }
}
function select(){
  const target=document.getElementById(location.hash.slice(1));
  const active=target?.closest('[data-page]')||pages[0];
  for (const page of pages) page.hidden=page!==active;
  for (const link of document.querySelectorAll('header a')) {
    if(link.hash==='#'+active.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  showMotion();
  if (!target || target===active) scrollTo(0,0);else target.scrollIntoView();
}
motion.onclick=()=>{paused=!paused;document.body.classList.toggle('play',!paused);showMotion()};
reduced.onchange=()=>{paused=reduced.matches;document.body.classList.remove('play');showMotion()};
document.addEventListener('visibilitychange',showMotion);
window.addEventListener('hashchange',select);
select();
</script>
<!-- ${read('../public/assets/composer-pro-LICENSE.txt','utf8')} -->
</body></html>`
write('preview.html',html)
