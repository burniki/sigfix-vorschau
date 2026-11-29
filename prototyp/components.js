/* SIGFIX · Komponenten-Verhalten (gemeinsam) */
(function(){
const SPRITE=`<svg width="0" height="0" style="position:absolute">
  <symbol id="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="phone" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></symbol>
  <symbol id="cable" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1M19 15V6.5a3.5 3.5 0 0 0-7 0v11a3.5 3.5 0 0 1-7 0V9M5 9a1 1 0 0 1-1-1V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1M7 3v2"/></symbol>
  <symbol id="check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="linkedin" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.064 2.064 0 1 1 0-4.128 2.064 2.064 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></symbol><symbol id="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></symbol><symbol id="zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></symbol>
</svg>`;
document.body.insertAdjacentHTML('afterbegin',SPRITE.replace('<svg width="0" height="0"','<svg aria-hidden="true" width="0" height="0"').replace('<symbol id="zoom"','<symbol id="check2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol><symbol id="zoom"'));
// Chips
document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',e=>{
  const r=c.getBoundingClientRect();
  c.style.setProperty('--x',(e.clientX?e.clientX-r.left:r.width/2)+'px');
  c.style.setProperty('--y',(e.clientY?e.clientY-r.top:r.height/2)+'px');
  if(c.dataset.single!==undefined){c.parentElement.querySelectorAll('.chip').forEach(x=>x!==c&&x.setAttribute('aria-pressed','false'))}
  c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true');
}));
// Navigation mit gleitender Pille
window.SFNav=[];
document.querySelectorAll('.nav').forEach(nav=>{
  const ghost=nav.querySelector('.ghost'),pill=nav.querySelector('.pill'),white=nav.querySelector('.white'),links=[...nav.querySelectorAll(':scope > a')];
  const place=a=>{if(!a){pill.style.opacity=0;return}pill.style.opacity=1;const L=a.offsetLeft,R=nav.clientWidth-(a.offsetLeft+a.offsetWidth);pill.style.left=L+'px';pill.style.right=R+'px';white.style.left=(-L)+'px'};
  const setActive=(a,animate=true)=>{const cur=links.find(x=>x.classList.contains('on'));if(cur===a)return;
    if(cur&&a&&animate){nav.classList.toggle('back',a.offsetLeft<cur.offsetLeft);nav.classList.add('moving');setTimeout(()=>nav.classList.remove('moving'),240)}
    if(!cur&&a){nav.classList.add('init');place(a);requestAnimationFrame(()=>requestAnimationFrame(()=>nav.classList.remove('init')))}
    cur&&cur.classList.remove('on');a&&a.classList.add('on');place(a)};
  nav.classList.add('init');place(links.find(x=>x.classList.contains('on')));requestAnimationFrame(()=>requestAnimationFrame(()=>nav.classList.remove('init')));
  links.forEach(a=>{
    a.addEventListener('mouseenter',()=>{ghost.style.left=a.offsetLeft+'px';ghost.style.width=a.offsetWidth+'px'});
    if(nav.dataset.demo!==undefined)a.addEventListener('click',e=>{e.preventDefault();setActive(a)});
  });
  // Größe ändert sich (z. B. Menü ein-/ausgeblendet): Pille ohne Animation neu ausrichten
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{nav.classList.add('init');place(links.find(x=>x.classList.contains('on')));requestAnimationFrame(()=>requestAnimationFrame(()=>nav.classList.remove('init')))},120)});
  window.SFNav.push({nav,links,setActive});
});
// Absenden
document.querySelectorAll('.submit').forEach(s=>{let busy=false;const lab=s.querySelector('.label'),orig=lab.textContent;
  s.addEventListener('click',e=>{e.preventDefault();if(busy)return;busy=true;s.style.width=s.offsetWidth+'px';
    requestAnimationFrame(()=>{s.classList.add('busy');s.style.width='58px'});
    setTimeout(()=>{s.classList.remove('busy');s.classList.add('done');lab.textContent='Gesendet';s.style.width='';s.style.width=s.scrollWidth+'px'},1700);
    setTimeout(()=>{s.classList.remove('done');lab.textContent=orig;s.style.width='';busy=false},4200);
  })});
// Bewegung reduzieren (Schalter, falls vorhanden)
const rm=document.getElementById('rm');rm&&rm.addEventListener('change',e=>document.body.classList.toggle('reduce',e.target.checked));
})();
