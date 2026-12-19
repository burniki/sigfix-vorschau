/* SIGFIX · Seiten-Verhalten (gemeinsam für alle Prototyp-Seiten) */
(function(){
const reduce=()=>document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const hdr=document.querySelector('header');
const nav=window.SFNav&&window.SFNav[0];

/* Einstieg: Bild wechselt mit Leistung */
const stage=document.getElementById('stage');
if(stage){
  const cap=document.getElementById('cap'),capt=document.getElementById('capt'),capi=document.getElementById('capi');let leaveT;
  document.querySelectorAll('#dir .row').forEach(r=>{
    r.addEventListener('mouseenter',()=>{clearTimeout(leaveT);
      stage.querySelectorAll('.layer[data-k]').forEach(l=>l.classList.toggle('on',l.dataset.k===r.dataset.k));
      stage.classList.add('hov');capt.textContent=r.dataset.c;const ip=r.querySelector('.tile svg path');if(ip)capi.replaceChildren(ip.cloneNode());
      cap.querySelector('.t').style.background=r.dataset.k==='E'?'var(--orange)':'var(--navy)';});
  });
  document.getElementById('dir').addEventListener('mouseleave',()=>{leaveT=setTimeout(()=>{stage.classList.remove('hov');stage.querySelectorAll('.layer.on').forEach(l=>l.classList.remove('on'))},600)});
}

/* Einblenden */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.05,rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.reveal,.miniflow').forEach(el=>io.observe(el));

/* Ablauf fließend */
const blks=[...document.querySelectorAll('.blk')],steps=[...document.querySelectorAll('.step')],fill=document.getElementById('fill');
const sections=[...document.querySelectorAll('[data-nav]')];
// Ablauf: Schritte in der Leiste sind anklickbar und springen weich zum Abschnitt
steps.forEach(s=>{if(s.tagName!=='A')return;s.addEventListener('click',e=>{const t=document.querySelector(s.getAttribute('href'));if(!t)return;e.preventDefault();
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const y=t.getBoundingClientRect().top+scrollY-120;scrollTo({top:y,behavior:rm?'auto':'smooth'});
  history.replaceState(null,'',s.getAttribute('href'));const h=t.querySelector('h3');h&&setTimeout(()=>h.focus({preventScroll:true}),rm?0:600)})});

function onScroll(){
  const vh=innerHeight;hdr&&hdr.classList.toggle('scrolled',scrollY>8);document.documentElement.classList.toggle('hscrolled',scrollY>8);
  document.querySelectorAll('.reveal:not(.seen),.miniflow:not(.seen)').forEach(el=>{if(el.getBoundingClientRect().top<vh*.92)el.classList.add('seen')});
  if(blks.length){
    let act=-1;blks.forEach((b,i)=>{if(b.getBoundingClientRect().top<vh*.55)act=i});
    steps.forEach((s,i)=>{s.classList.toggle('on',i===act);s.classList.toggle('done',i<act);if(i===act)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});
    fill&&(fill.style.height=act>=0?steps[act].offsetTop+'px':'0px');
    if(!reduce())blks.forEach(b=>{const pic=b.querySelector('.pic');if(!pic)return;const r=pic.getBoundingClientRect();const k=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/vh));
      pic.querySelector(':scope>img').style.transform=`scale(1.08) translateY(${(k*-18).toFixed(1)}px)`});
  }
  if(nav&&sections.length){
    let a=null;sections.forEach(el=>{const r=el.getBoundingClientRect();if(r.top<vh*.4&&r.bottom>vh*.4)a=nav.links[+el.dataset.nav]});
    nav.setActive(a);
  }
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* Formular: Anliegen vorauswählen (?anliegen=K) und nach dem Senden zur Danke-Seite */
const pre=new URLSearchParams(location.search).get('anliegen');
if(pre)document.querySelectorAll(`.chip[data-k="${pre}"]`).forEach(c=>c.setAttribute('aria-pressed','true'));
/* Handy: Anliegen als aufklappbare Mehrfachauswahl, mit den Chips synchron */
document.querySelectorAll('.form .anl').forEach(a=>{
  const box=a.closest('.form'),btn=a.querySelector('.anl-btn'),v=btn.querySelector('.v');
  const chips=[...box.querySelectorAll('.chips .chip')],opts=[...a.querySelectorAll('.opt')];
  const sync=()=>{const on=chips.filter(c=>c.getAttribute('aria-pressed')==='true');
    opts.forEach(o=>o.setAttribute('aria-selected',chips.find(c=>c.dataset.k===o.dataset.k).getAttribute('aria-pressed')));
    v.textContent=on.length?on.map(c=>a.querySelector(`.opt[data-k="${c.dataset.k}"] .ol`).textContent).join(', '):'Bitte auswählen';btn.classList.toggle('empty',!on.length)};
  const open=o=>{a.classList.toggle('open',o);btn.setAttribute('aria-expanded',o)};
  btn.addEventListener('click',()=>open(!a.classList.contains('open')));
  opts.forEach(o=>o.addEventListener('click',()=>{chips.find(c=>c.dataset.k===o.dataset.k).click()}));
  chips.forEach(c=>c.addEventListener('click',()=>setTimeout(sync,0)));
  document.addEventListener('click',e=>{if(e.isTrusted&&!a.contains(e.target))open(false)});
  sync();
});
/* Kontaktformular: Pflichtfelder, Telefon/E-Mail-Prüfung, Botschutz, Senden-Zustand */
document.querySelectorAll('form.form').forEach(f=>{
  const t0=Date.now();
  const tel=f.querySelector('input[name=telefon]'),mail=f.querySelector('input[name=email]'),btn=f.querySelector('.submit');
  // Telefon: nur Ziffern, ein + nur ganz vorne
  tel&&tel.addEventListener('input',()=>{const v=tel.value,p=tel.selectionStart;let c=v.replace(/[^\d+]/g,'');c=(c[0]==='+'?'+':'')+c.replace(/\+/g,'');if(c!==v){tel.value=c;try{tel.setSelectionRange(Math.max(0,p-(v.length-c.length)),Math.max(0,p-(v.length-c.length)))}catch(e){}}});
  let eid=0;const setErr=(box,msg)=>{if(!box)return;const s=box.querySelector(':scope>.ferr');box.classList.toggle('err',!!msg);if(s){s.textContent=msg||'';if(!s.id)s.id='ferr-'+(++eid)}const ctl=box.querySelector('input:not([type=hidden]),textarea')||box;if(ctl){if(msg){ctl.setAttribute('aria-invalid','true');ctl.setAttribute('aria-describedby',s.id)}else{ctl.removeAttribute('aria-invalid');ctl.removeAttribute('aria-describedby')}}};
  const picked=()=>f.querySelectorAll('.chips .chip[aria-pressed=true]').length>0;
  const checks=[
    [()=>f.querySelector('[data-need=anl]'),()=>picked()?'':'Bitte wählen Sie mindestens ein Thema aus.'],
    [()=>f.querySelector('#f-name').closest('.field'),()=>f.querySelector('#f-name').value.trim().length>=2?'':'Bitte geben Sie Ihren Namen an.'],
    [()=>f.querySelector('#f-firma').closest('.field'),()=>f.querySelector('#f-firma').value.trim()?'':'Bitte geben Sie Ihre Firma an.'],
    [()=>tel.closest('.field'),()=>{const v=tel.value.trim();if(!v)return 'Bitte geben Sie eine Telefonnummer an.';return /^\+?\d{6,15}$/.test(v)?'':'Bitte nur Ziffern eingeben, ein + am Anfang ist erlaubt.'}],
    [()=>mail.closest('.field'),()=>{const v=mail.value.trim();if(!v)return 'Bitte geben Sie eine E-Mail-Adresse an.';return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?'':'Bitte eine gültige E-Mail-Adresse mit @ eingeben.'}],
    [()=>f.querySelector('#f-msg').closest('.field'),()=>f.querySelector('#f-msg').value.trim().length>=5?'':'Bitte schreiben Sie kurz, worum es geht.'],
    [()=>f.querySelector('[data-need=consent]'),()=>f.querySelector('input[name=einwilligung]').checked?'':'Bitte stimmen Sie der Datenschutzerklärung zu.']
  ];
  let tried=false;
  const validate=()=>{let first=null;checks.forEach(([box,test])=>{const b=box(),m=test();setErr(b,m);if(m&&!first)first=b});return first};
  // nach dem ersten Absenden live nachprüfen
  f.addEventListener('input',()=>{tried&&validate()});f.addEventListener('change',()=>{tried&&validate()});
  f.addEventListener('click',e=>{if(tried&&e.target.closest('.chip,.opt'))setTimeout(validate,0)});
  f.addEventListener('submit',e=>{e.preventDefault();if(btn.classList.contains('busy')||btn.classList.contains('done'))return;
    tried=true;const first=validate();
    if(first){first.scrollIntoView({behavior:'smooth',block:'center'});const i=first.querySelector('input:not([type=checkbox]),textarea,.anl-btn,.chip');i&&setTimeout(()=>i.focus({preventScroll:true}),350);return}
    // Botschutz: verstecktes Feld ausgefüllt oder unter 3 Sekunden = Bot → still abbrechen
    const bot=(f.querySelector('input[name=webseite]').value!=='')||(Date.now()-t0<3000);
    const lab=btn.querySelector('.label'),errBox=f.querySelector('.fsend-err');
    const live=f.querySelector('[data-status]');const say=t=>{lab.style.opacity=0;setTimeout(()=>{lab.textContent=t;lab.style.opacity=1},160);if(live)live.textContent=t==='Erneut senden'?'Senden fehlgeschlagen.':t==='Anfrage absenden'?'':t+'.'};
    errBox&&(errBox.hidden=true);btn.classList.remove('fail');
    btn.style.width=btn.offsetWidth+'px';  // Breite bleibt während des ganzen Ablaufs gleich
    btn.classList.add('busy');say('Wird gesendet');
    // Prototyp: Versand wird nur simuliert. Mit ?fehler=1 in der Adresse lässt sich der Fehlerfall testen.
    // Live-Version (make_live.py setzt data-live): echter Versand über formular.php, Erfolg nur bei bestätigter Antwort.
    const real=()=>{const d=new FormData(f);d.set('themen',[...f.querySelectorAll('.chips .chip[aria-pressed=true]')].map(c=>c.dataset.k).join(','));
      const ab=new AbortController(),to=setTimeout(()=>ab.abort(),20000);
      return fetch(f.getAttribute('action'),{method:'POST',body:d,headers:{Accept:'application/json'},signal:ab.signal}).then(r=>r.json().then(j=>{if(!r.ok||!j.ok)throw 0})).finally(()=>clearTimeout(to))};
    const send=f.hasAttribute('data-live')&&!bot?real():new Promise((ok,no)=>setTimeout(()=>(/[?&]fehler=1/.test(location.search)?no():ok()),1400));
    send.then(()=>{btn.classList.remove('busy');if(bot){btn.style.width='';say('Anfrage absenden');return}
      btn.classList.add('done');say('Gesendet');setTimeout(()=>{location.href='danke.html'},1100)})
    .catch(()=>{btn.classList.remove('busy');btn.classList.add('fail');say('Erneut senden');
      if(errBox){errBox.hidden=false;errBox.scrollIntoView({behavior:'smooth',block:'nearest'})}
      /* Breite bleibt, damit nichts springt */});
  });
});

/* Galerie mit Vollbild-Ansicht */
const lb=document.getElementById('lb');
if(lb){
  const all=[...document.querySelectorAll('[data-lb]')].map(el=>({src:el.dataset.lb,cap:el.dataset.cap,cat:el.dataset.cat,vid:el.dataset.vid}));
  let list=all,i=0;
  const img=lb.querySelector('figure img'),vd=lb.querySelector('figure video'),fc=lb.querySelector('figcaption'),cnt=lb.querySelector('.cnt'),th=lb.querySelector('.thumbs');
  const renderThumbs=()=>{th.innerHTML=list.map((x,j)=>`<img src="${x.src}" data-j="${j}" alt=""${x.vid?' class="v"':''}>`).join('');th.querySelectorAll('img').forEach(t=>t.onclick=()=>show(+t.dataset.j))};
  const show=j=>{i=(j+list.length)%list.length;const it=list[i];if(vd){vd.pause();lb.classList.toggle('isv',!!it.vid)}img.classList.add('swap');setTimeout(()=>{fc.textContent=it.cap;if(it.vid&&vd){vd.poster=it.src;vd.src=it.vid;vd.muted=true;vd.play().catch(()=>{})}else{img.src=it.src}img.classList.remove('swap')},reduce()?0:180);
    cnt.textContent=`${i+1} / ${list.length}`;th.querySelectorAll('img').forEach((t,k)=>t.classList.toggle('on',k===i));const on=th.children[i];on&&on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})};
  let back=null;lb.setAttribute('aria-modal','true');lb.setAttribute('aria-hidden','true');lb.inert=true;
  const open=src=>{back=document.activeElement;list=all;renderThumbs();show(Math.max(0,list.findIndex(x=>x.src===src)));lb.inert=false;lb.removeAttribute('aria-hidden');lb.classList.add('open');document.body.style.overflow='hidden';setTimeout(()=>lb.querySelector('.close').focus(),60)};
  const close=()=>{lb.classList.remove('open');lb.inert=true;lb.setAttribute('aria-hidden','true');document.body.style.overflow='';if(vd)vd.pause();back&&back.focus&&back.focus({preventScroll:true})};
  lb.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...lb.querySelectorAll('button,a[href],video[controls],[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
  document.querySelectorAll('[data-lb]').forEach(el=>el.addEventListener('click',()=>open(el.dataset.lb)));
  document.querySelectorAll('[data-lb][role=button]').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}));
  document.getElementById('lb-all')?.addEventListener('click',()=>open(all[0].src));
  lb.querySelector('.close').onclick=close;lb.querySelector('.prev').onclick=()=>show(i-1);lb.querySelector('.next').onclick=()=>show(i+1);
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('main'))close()});
  addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});
  lb.querySelectorAll('.lbf .chip').forEach(c=>c.addEventListener('click',()=>{setTimeout(()=>{const k=c.dataset.f;lb.querySelectorAll('.lbf .chip').forEach(x=>x.setAttribute('aria-pressed',x===c?'true':'false'));list=k==='Alle'?all:all.filter(x=>x.cat===k);renderThumbs();show(0)},0)}));
}
})();

/* ===== Schöne Umbrüche: nie ein einzelnes Wort allein in der letzten Zeile ===== */
(function(){
const SKIP=/^(SCRIPT|STYLE|SVG|svg|TEXTAREA|INPUT|SELECT|OPTION|BUTTON|CODE|PRE)$/;
// k = wie viele Wörter am Ende zusammenbleiben (Regel: mindestens 3, bei sehr kurzen Texten 2)
const glue=(n,k)=>{const s=n.textContent.replace(/\s+$/,'');let out=s,c=0;for(let j=out.length-1;j>0&&c<k-1;j--){if(out[j]===' '){out=out.slice(0,j)+'\u00A0'+out.slice(j+1);c++}}if(c<k-1&&/^ /.test(out)&&n.previousSibling&&n.previousSibling.nodeType===1){out='\u00A0'+out.slice(1);c++;const pp=n.previousSibling.previousSibling;if(c<k-1&&pp&&pp.nodeType===3&&/\S +$/.test(pp.textContent))pp.textContent=pp.textContent.replace(/ +$/,'\u00A0')}if(c)n.textContent=out+n.textContent.slice(s.length)};
const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
document.querySelectorAll('body *').forEach(el=>{
  if(SKIP.test(el.tagName)||el.closest('svg,.proto-bar,.msr'))return;
  if(words(el.textContent)<3)return;
  let n=el.lastChild;while(n&&n.nodeType===3&&!n.textContent.trim())n=n.previousSibling;
  if(!n)return;
  // endet der Text mit einem kurzen Element (z. B. Hinweis, Badge): Leerzeichen davor schützen
  if(n.nodeType===1&&words(n.textContent)<=2){const pv=n.previousSibling;if(pv&&pv.nodeType===3&&/\S +$/.test(pv.textContent))pv.textContent=pv.textContent.replace(/ +$/,'\u00A0')}
  // letzte Textstelle (Icons und Anhängsel am Ende überspringen): letzte zwei Wörter verbinden
  while(n&&!(n.nodeType===3&&n.textContent.trim()))n=n.previousSibling;
  if(n)glue(n,words(el.textContent)>=5?3:2);
});
})();

/* ===== Timeline (Entstörung): Linie füllt sich beim Scrollen, erreichte Punkte werden dunkelblau ===== */
(function(){const tl=document.querySelector('.tl');if(!tl)return;tl.classList.add('js');
 const fill=tl.querySelector('.tl-fill'),dots=[...tl.querySelectorAll('.tl-dot')];
 if(document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches){dots.forEach(d=>d.classList.add('on'));return}
 let raf=0;const upd=()=>{raf=0;const r=tl.getBoundingClientRect(),a=dots[0].getBoundingClientRect(),z=dots[dots.length-1].getBoundingClientRect();
  const top=a.top+a.height/2-r.top,end=z.top+z.height/2-r.top,mark=innerHeight*.6-r.top; // Markierung bei 60 % der Fensterhöhe
  tl.style.setProperty('--t',top+'px');tl.style.setProperty('--b',(r.height-end)+'px'); // graue Linie genau von Punkt 1 bis zum letzten Punkt
  fill.style.top=top+'px';fill.style.height=Math.max(0,Math.min(end,mark)-top)+'px';
  dots.forEach(d=>{const c=d.getBoundingClientRect(),on=c.top+c.height/2-r.top<=mark;if(on&&!d.classList.contains('on')){d.classList.add('on','hit');setTimeout(()=>d.classList.remove('hit'),950)}else if(!on)d.classList.remove('on')})};
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd();})();

/* ===== Einblend-Animationen ===== */
(function(){
const RM=document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const notIn=el=>!el.closest('.lb')&&!el.closest('.proto-bar')&&!el.closest('.mnav');
// alte Einblend-Klasse entfernen (sonst blockiert sie die neuen Animationen)
$$('.reveal').forEach(e=>e.classList.remove('reveal'));
// 1) Gruppen (horizontal = Reihen, list = senkrechte Listen)
const ROWS='.ways2,.egrid,.fpills,.facts,.proof,.outs,.terms,.scope,.values,.next3,.ways,.grid6,.row4,.data,.gcols,.scope5 .r2,.form .chips,.actions';
const LISTS='.hchk,.pairs,.p2,#dir,.when>div:first-child,.prep,.direct,.legal nav,.rail .steps,.iplain,footer .cols>div,.w2-c';
$$(ROWS).filter(notIn).forEach(g=>g.classList.add('rv-stagger'));
$$(LISTS).filter(notIn).forEach(g=>g.classList.add('rv-stagger','list'));
$$('.scope5').forEach(g=>{g.classList.add('rv-stagger')});
$$('.rv-stagger').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i)));
// 2) Titel zeilenweise maskiert
const TITLES='h1,.sec-head h2,.story h2,.about h2,.panel h2,.cta h2,.svc h2,.blk h3,.rail h2,.person h2,.more h2,.when h2,.miniflow h2,.intro2 .stmt,.thanks h1,.legal h2,.prep h3,.values b,.next3 b,.scope b,.ecard b';
$$(TITLES).filter(notIn).filter(t=>!t.querySelector('.tile,.msr')).forEach(t=>{
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/([ \t\n\r]+)/);const f=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^[ \t\n\r]+$/.test(p)){f.append(' ');return}const w=document.createElement('span');w.className='w';const wi=document.createElement('span');wi.className='wi';wi.textContent=p;w.append(wi);f.append(w)});c.replaceWith(f)}
    else if(c.nodeType===1&&c.tagName!=='BR'){const w=document.createElement('span');w.className='w';const wi=document.createElement('span');wi.className='wi';c.replaceWith(w);wi.append(c);w.append(wi)}})};
  walk(t);t.classList.add('rv-title');
  requestAnimationFrame(()=>{let top=null,l=-1;$$('.w',t).forEach(w=>{const y=w.offsetTop;if(top===null||Math.abs(y-top)>4){l++;top=y}w.querySelector('.wi').style.setProperty('--l',l)})});
});
// 3) Text & Kleinteile weich
// 3a) Absätze: Zeile für Zeile einblenden
const splitWords=(el,cls)=>{const walk=n=>{[...n.childNodes].forEach(c=>{
  if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/([ \t\n\r]+)/).forEach(p=>{if(!p)return;if(/^[ \t\n\r]+$/.test(p)){f.append(' ');return}const w=document.createElement('span');w.className=cls;const i=document.createElement('span');i.className='pi';i.textContent=p;w.append(i);f.append(w)});c.replaceWith(f)}
  else if(c.nodeType===1&&c.tagName!=='BR'){const w=document.createElement('span');w.className=cls;const i=document.createElement('span');i.className='pi';c.replaceWith(w);i.append(c);w.append(i)}})};walk(el)};
const lineIndex=(el,sel,apply)=>{let top=null,l=-1;$$(sel,el).forEach(w=>{const y=w.offsetTop;if(top===null||Math.abs(y-top)>4){l++;top=y}apply(w,l)})};
const PARAS=$$('p').filter(notIn).filter(e=>!e.closest('.rv-stagger,.rv-title,.rv-fade')&&e.textContent.trim().length>0);
PARAS.forEach(p=>{splitWords(p,'pw');p.classList.add('rv-lines')});
// Aufeinanderfolgende Absätze im selben Block laufen als ein Text: Zeilen werden über die Absätze hinweg durchgezählt
const GROUPS=[];PARAS.forEach(p=>{const prev=p.previousElementSibling;const g=prev&&GROUPS.find(g=>g[g.length-1]===prev);g?g.push(p):GROUPS.push([p])});
const grpOf=new Map();GROUPS.forEach(g=>g.forEach(p=>grpOf.set(p,g)));
const measureLines=()=>GROUPS.forEach(g=>{let off=0;g.forEach(p=>{let m=-1;lineIndex(p,'.pw',(w,l)=>{w.style.setProperty('--l',l+off);m=l});off+=m+2})});
requestAnimationFrame(measureLines);document.fonts&&document.fonts.ready.then(measureLines);
let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(measureLines,150)});
const FADES='.tl>li,.w2-cta,.dbflat,.urg,.lbl,.crumb,.counter,.outs-lbl,.who,.bignum,.status,.q,.field,.send,.dir .label,.capx,.hint,.gmore,.filters,.consent,.sec-head .tlink,.notch .proof,.tile,.tlink,.banner h2,.rail>.btn,.ft img,.ft .slogan,.fb,.person img,.legal h2,.miniflow .sec-head>.tlink,.det';
$$(FADES).filter(notIn).filter(e=>!e.closest('.rv-stagger,.rv-title,.rv-fade')).forEach(e=>e.classList.add('rv-fade'));
// 4) Bilder
const IMGS='.suatc,.stage,.dhero .photo,.pic,.svc .ph,.banner,.ehero .bi,.thanks .bi,.portrait,.teamfoto,.nf,.scope .im,.ecard .im';
$$(IMGS).filter(notIn).filter(e=>!e.closest('.rv-stagger')||e.matches('.scope .im,.ecard .im')).forEach(e=>{e.classList.add('rv-img');const r=getComputedStyle(e).borderTopLeftRadius;e.style.setProperty('--r',r)});
// Reihenfolge: Was gleichzeitig ins Bild kommt, erscheint nacheinander in Lesereihenfolge
const PRIO=['.stage','.stage h1','.notch .dbflat','.notch .proof','.notch p','.notch .actions','#dir'];
const prio=e=>{const i=PRIO.findIndex(s=>e.matches(s));return i<0?99:i};
const items=$$('.rv-title,.rv-fade,.rv-stagger,.rv-img,.rv-lines');
if(RM){items.forEach(e=>e.classList.add('is-in'));return}
let pending=new Set(),first=true,raf=0,busy=0,lastStart=-1e9;
const flush=()=>{raf=0;const list=[...pending].filter(e=>!e.classList.contains('is-in'));pending.clear();if(!list.length)return;
  list.sort((a,b)=>prio(a)-prio(b)||(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1));
  // Zeitleiste: jedes Element startet, sobald das vorige „unterwegs“ ist – große Elemente brauchen mehr Vorlauf
  const lines=(e,sel)=>{let m=0;e.querySelectorAll(sel).forEach(x=>{m=Math.max(m,+(x.style.getPropertyValue('--l')||0))});return m+1};
  // Startseite: Siegel, Pille, Text und Button kommen als ein Block, kurz versetzt von oben nach unten
  const lead=e=>e.closest('.notch')?70:e.classList.contains('rv-title')?100+lines(e,'.wi')*85:e.classList.contains('rv-lines')?80+(grpOf.has(e)?Math.max(...grpOf.get(e).map(p=>lines(p,'.pw'))):lines(e,'.pw'))*55:
    e.classList.contains('rv-stagger')?60+Math.min(e.children.length,6)*(e.classList.contains('list')?90:45):e.classList.contains('rv-img')?140:70;
  // nur was gerade sichtbar ist, bekommt einen Platz in der Abfolge; Übersprungenes (z. B. nach Sprunglink) erscheint sofort
  const vh=innerHeight,vis=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<vh};
  // Warteschlange über alle Durchgänge hinweg: Neues wartet höchstens kurz (WAIT) auf das Vorige,
  // hält aber immer einen Mindestabstand (GAP) zum zuletzt gestarteten Element, so starten nie zwei gleichzeitig.
  const WAIT=250,GAP=80,now=performance.now();let at=first?now+160:Math.max(now,Math.min(Math.max(busy,lastStart+GAP),now+WAIT));if(!first&&at<lastStart+40)at=Math.min(lastStart+40,now+WAIT+120);const leaderOf=e=>{const g=grpOf.get(e);return g&&g[0]!==e&&list.includes(g[0])?g[0]:null};
  const starts=list.map(e=>{if(leaderOf(e))return null;const g=grpOf.get(e);if(!(g?g.some(vis):vis(e)))return -1;
    const back=at-now,f=first?(back>900?.4:back>500?.65:1):(back>450?.45:back>250?.7:1);const s=at-now;lastStart=at;at+=(first?lead(e):Math.min(lead(e),150))*f;return s});first=false; // beim Scrollen: fester, kurzer Takt statt auf das ganze Vorige zu warten
  list.forEach((e,i)=>{const L=leaderOf(e);if(L)starts[i]=starts[list.indexOf(L)]}); // Absätze einer Gruppe starten gemeinsam, die Zeilen-Nummer staffelt sie
  busy=at; // was als Nächstes ins Bild kommt, reiht sich dahinter ein (Lesereihenfolge bleibt)
  list.forEach((e,i)=>{e.style.setProperty('--d',(starts[i]<0?0:Math.round(starts[i]))+'ms');e.classList.add('is-in')});};
const queue=e=>{if(e.classList.contains('is-in'))return;(grpOf.get(e)||[e]).forEach(x=>{if(!x.classList.contains('is-in'))pending.add(x)});if(!raf)raf=requestAnimationFrame(flush)};
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){queue(x.target);io.unobserve(x.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
const start=()=>{items.forEach(e=>io.observe(e));const vh=innerHeight;items.forEach(e=>{if(e.getBoundingClientRect().top<vh*.9)queue(e)})};
addEventListener('scroll',()=>{const vh=innerHeight;items.forEach(e=>{if(!e.classList.contains('is-in')&&e.getBoundingClientRect().top<vh*.9)queue(e)})},{passive:true});
// Tastatur: was den Fokus bekommt, wird sofort sichtbar (nie unsichtbar fokussiert)
document.addEventListener('focusin',e=>{let x=e.target;while(x&&x!==document.body){if(items.includes(x)&&!x.classList.contains('is-in')){x.style.setProperty('--d','0ms');x.classList.add('is-in')}x=x.parentElement}});
// erst starten, wenn Schriften geladen sind – sonst springen Zeilen und Icons
const gate=document.documentElement.classList.contains('sx-in')?new Promise(r=>{addEventListener('sxreveal',r,{once:true});setTimeout(r,2500)}):Promise.resolve();
Promise.all([document.fonts?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]):Promise.resolve(),gate]).then(()=>{measureLines();requestAnimationFrame(start)});
})();

/* ===== Seitenwechsel mit S-Kante: Kopf bleibt stehen, nur der Inhalt wird verdeckt und freigegeben ===== */
(function(){
const nav=window.SFNav&&window.SFNav[0],root=document.documentElement;
const L=document.querySelector('.sxl'),P=L&&L.querySelector('path');
const RM=()=>document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=root.dataset.sx||'welle'; // 'welle' | 'kante' | 'hoch'
// Fläche zwischen zwei gleichen S-Kanten (oben konvex, unten konkav – wie die Banner-Naht)
function geo(){const W=L.clientWidth,H=L.clientHeight,vert=V==='hoch',U=vert?H:W,Q=vert?W:H;
  const R=V==='welle'?Math.min(Q/2,U*.45):V==='kante'?Math.min(Q*.16,140):Math.min(Q*.12,120),B=U+2*R;
  const pts=[['M',-R,0],['L',B-R,0],['A',B,R,1],['L',B,Q-R],['A',B+R,Q,0],['L',R,Q],['A',0,Q-R,1],['L',0,R],['A',-R,0,0]];
  const map=(u,v)=>vert?[v,H-u]:[u,v];
  P.setAttribute('d',pts.map(([c,u,v,f])=>{const [x,y]=map(u,v);return c==='A'?`A${R} ${R} 0 0 ${f} ${x} ${y}`:`${c}${x} ${y}`}).join('')+'Z');
  return {vert,start:-(B+R),cover:-R,end:U+R}}
const put=(g,t)=>P.setAttribute('transform',g.vert?`translate(0 ${-t})`:`translate(${t} 0)`); // der Clip-Pfad (use) übernimmt die Verschiebung automatisch
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const anim=(g,a,b,ms)=>new Promise(r=>{const t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/ms);put(g,a+(b-a)*ease(k));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
let busy=false;
function go(url){if(busy)return;busy=true;
  if(RM()||!L){location.href=url;return}
  const g=geo();put(g,g.start);L.classList.add('on');root.classList.add('sx-run');
  anim(g,g.start,g.cover,560).then(()=>{location.href=url})}
window.sfGo=go;
// Ankommen: Seite startet verdeckt (Klasse sx-in aus dem Kopf der Seite), dann gibt die S-Kante sie frei
if(L&&root.classList.contains('sx-in')){
  const g=geo();put(g,g.cover);L.classList.add('on');root.classList.add('sx-run');root.classList.remove('sx-in');
  const ready=document.fonts?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,900))]):Promise.resolve();
  ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))).then(()=>{
    anim(g,g.cover,g.end,720).then(()=>{L.classList.remove('on');root.classList.remove('sx-run');put(g,1e6)});
    setTimeout(()=>dispatchEvent(new Event('sxreveal')),160)});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;
  const href=a.getAttribute('href');if(!/\.html(#.*)?$/.test(href))return;
  const url=new URL(href,location.href);
  if(url.pathname===location.pathname&&url.hash)return; // gleiche Seite: nur scrollen
  e.preventDefault();
  // Aktiv-Markierung im Kopf gleitet schon zum Ziel
  const t=nav&&nav.links.find(l=>{const u=new URL(l.href);return u.pathname===url.pathname&&!u.hash});
  if(t)nav.setActive(t);
  setTimeout(()=>go(url.href),t?140:0);
});
addEventListener('pageshow',ev=>{if(ev.persisted&&L){L.classList.remove('on');root.classList.remove('sx-in','sx-run');busy=false}});
})();

/* ===== Prototyp-Leiste: Seitenmenü ===== */
(function(){
const pj=document.querySelector('.pj');if(!pj)return;const b=pj.querySelector('.pj-btn');
const set=o=>{pj.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
b.addEventListener('click',()=>set(!pj.classList.contains('open')));
document.addEventListener('click',e=>{if(!pj.contains(e.target))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
})();

/* ===== Mobiles Menü: wächst aus dem Kopf, S-Rundung wandert an der Unterkante mit ===== */
(function(){
const btn=document.querySelector('.menu-btn'),panel=document.getElementById('mnav');if(!btn||!panel)return;
const root=document.documentElement,inner=panel.querySelector('.mnav-in');
const RM=()=>document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let anim=null;
const grow=open=>{const from=inner.getBoundingClientRect().height;
  inner.style.height='auto';const full=Math.min(inner.getBoundingClientRect().height,innerHeight-panel.getBoundingClientRect().top); /* Layout-Höhe, unabhängig von einfliegenden Links */const to=open?full:0;
  anim&&anim.cancel();root.classList.add('menu-anim');
  if(RM()){inner.style.height=open?'auto':'0px';if(!open)root.classList.remove('menu-anim');return}
  anim=inner.animate([{height:from+'px'},{height:to+'px'}],{duration:open?620:460,easing:open?'cubic-bezier(.25,1,.5,1)':'cubic-bezier(.5,0,.75,0)'});
  inner.style.height=to+'px';
  anim.onfinish=()=>{anim=null;if(open)inner.style.height='auto';else root.classList.remove('menu-anim')}};
const set=open=>{if(open===root.classList.contains('menu-open'))return;
  root.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',open);btn.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
  panel.inert=!open;grow(open);if(open)panel.querySelector('a')?.focus({preventScroll:true})};
panel.inert=true;inner.style.height='0px';
btn.addEventListener('click',()=>set(!root.classList.contains('menu-open')));
panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('menu-open')){set(false);btn.focus()}});
document.addEventListener('click',e=>{if(root.classList.contains('menu-open')&&!e.target.closest('header'))set(false)});
matchMedia('(min-width:1024px)').addEventListener('change',e=>{if(e.matches)set(false)});
})();

/* ===== Detailfotos vergrößern: wächst aus der Karte, schrumpft zurück ===== */
(function(){
const items=[...document.querySelectorAll('[data-zoom]')];if(!items.length)return;
const RM=()=>document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const ov=document.createElement('div');ov.className='zoomlb';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Bild vergrößert');
ov.innerHTML='<button class="zclose" type="button">Schließen<i>✕</i></button><figure><img alt=""><video controls playsinline preload="auto"></video><figcaption></figcaption></figure>';
document.body.append(ov);
const im=ov.querySelector('img'),vd=ov.querySelector('video'),fc=ov.querySelector('figcaption'),cl=ov.querySelector('.zclose');let from=null,busy=false,md=null;
const EASE='cubic-bezier(.22,1,.36,1)';
// Transformation, die das große Bild genau auf die kleine Karte legt
// gleichmäßig skaliert (keine Verzerrung) und auf den Ausschnitt der Karte zugeschnitten
const flip=thumb=>{const a=thumb.getBoundingClientRect(),b=md.getBoundingClientRect();
  const s=Math.max(a.width/b.width,a.height/b.height),ix=(b.width-a.width/s)/2,iy=(b.height-a.height/s)/2;
  const tx=a.left+a.width/2-b.left-s*b.width/2,ty=a.top+a.height/2-b.top-s*b.height/2;
  return {t:`translate(${tx}px,${ty}px) scale(${s})`,c:`inset(${iy}px ${ix}px round ${12/s}px)`}};
async function open(btn){if(busy)return;busy=true;from=btn;const th=btn.querySelector('img,video'),isV=th.tagName==='VIDEO';
  ov.classList.toggle('isv',isV);md=isV?vd:im;fc.textContent=btn.dataset.cap||'';
  if(isV){vd.poster=th.poster;vd.preload='auto';vd.setAttribute('aria-label',btn.dataset.cap||'');
    const src=th.currentSrc||th.src;if(vd.getAttribute('src')!==src){vd.src=src;vd.load()}
    if(vd.readyState<2)await Promise.race([new Promise(r=>{vd.onloadeddata=r;vd.onerror=r}),new Promise(r=>setTimeout(r,1500))]);
    vd.muted=true;vd.loop=false;try{vd.currentTime=0}catch(e){}vd.play().catch(()=>{})}
  else{im.src=th.currentSrc||th.src;im.alt=btn.dataset.cap||'';
    if(!im.complete)await new Promise(r=>{im.onload=r;im.onerror=r})}
  ov.classList.add('open');document.documentElement.style.overflow='hidden';
  if(!RM()){const f=flip(th);th.style.visibility='hidden';
    const R=parseFloat(getComputedStyle(md).borderTopLeftRadius)||0;
    await md.animate([{transform:f.t,clipPath:f.c},{transform:'none',clipPath:`inset(0px 0px round ${R}px)`}],{duration:620,easing:EASE}).finished;
    th.style.visibility=''}
  ov.classList.add('done');cl.focus({preventScroll:true});busy=false}
async function close(){if(busy||!from)return;busy=true;const th=from.querySelector('img,video');ov.classList.remove('done');
  if(!RM()){const f=flip(th);th.style.visibility='hidden';ov.classList.remove('open');ov.style.visibility='visible';
    const R=parseFloat(getComputedStyle(md).borderTopLeftRadius)||0;
    await md.animate([{transform:'none',clipPath:`inset(0px 0px round ${R}px)`},{transform:f.t,clipPath:f.c}],{duration:520,easing:EASE}).finished;
    ov.style.visibility='';th.style.visibility=''}
  else ov.classList.remove('open');
  vd.pause();document.documentElement.style.overflow='';from.focus({preventScroll:true});from=null;busy=false}
items.forEach(b=>b.addEventListener('click',()=>open(b)));
cl.addEventListener('click',close);im.addEventListener('click',close);
ov.addEventListener('click',e=>{if(e.target===ov||e.target.tagName==='FIGURE')close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('open'))close()});
ov.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...ov.querySelectorAll('button,video[controls]')].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
})();

/* Bildreihe: kurze Einsatz-Videos laufen stumm in Schleife, nur solange sichtbar */
(function(){
const vids=[...document.querySelectorAll('.eg.vid video')];if(!vids.length)return;
const RM=()=>document.body.classList.contains('reduce')||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(RM())return;
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(v.dataset.done)return;if(e.isIntersecting){v.preload='auto';v.loop=false;v.play().catch(()=>{});clearTimeout(v._t);v._t=setTimeout(()=>{v.pause();v.dataset.done='1'},5000)}else{v.pause();clearTimeout(v._t)}}),{threshold:.25});
vids.forEach(v=>io.observe(v));
})();
