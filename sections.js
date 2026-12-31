
/* Independent interactive simulation of the three documented functions. */
(() => {
  const scene=document.getElementById('demo-scene');
  if(!scene)return;
  const shutters=scene.querySelector('.shutter-layer'),gateLayer=scene.querySelector('.gate-layer');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s={shutter:.52,gate:1,light:true};
  const jobs={shutter:null,gate:null};
  const target={shutter:null,gate:null};
  const states=(key,value)=>document.querySelectorAll('[data-state="'+key+'"]').forEach(el=>{el.textContent=value});
  function paint(key){
    if(key==='shutter'){
      const left=19.53+(37.70-19.53)*s.shutter,right=16.30+(37.50-16.30)*s.shutter;
      shutters.style.transform='none';
      shutters.style.clipPath='polygon(26.45% 19.53%,46.93% 16.30%,46.93% '+right+'%,26.45% '+left+'%)';
      const lower=scene.querySelector('.shutter-lower-layer');if(lower)lower.style.clipPath='inset(0 0 '+(100*(1-s.shutter))+'% 0)';
    }
    if(key==='gate')gateLayer.style.transform='translateX('+(51*(1-s.gate))+'%)';
    if(key==='light')scene.classList.toggle('light-active',s.light);
  }
  function label(key){
    if(key==='shutter')return jobs.shutter?'En mouvement':s.shutter<.012?'Ouvert':s.shutter>.988?'Fermé':'Arrêté';
    if(key==='gate')return jobs.gate?'En mouvement':s.gate<.012?'Ouvert':s.gate>.988?'Fermé':'Arrêté';
    return s.light?'Allumé':'Éteint';
  }
  function refresh(){
    ['shutter','gate','light'].forEach(k=>states(k,label(k)));
    const on={
      'shutter-open':jobs.shutter?target.shutter===0:s.shutter<.012,
      'shutter-close':jobs.shutter?target.shutter===1:s.shutter>.988,
      'shutter-stop':!jobs.shutter&&s.shutter>=.012&&s.shutter<=.988,
      'gate-open':jobs.gate?target.gate===0:s.gate<.012,
      'gate-close':jobs.gate?target.gate===1:s.gate>.988,
      'light-on':s.light,'light-off':!s.light
    };
    document.querySelectorAll('.command-buttons button, .phone-buttons button').forEach(btn=>{
      const selected=!!on[btn.dataset.action];btn.classList.toggle('is-active',selected);btn.setAttribute('aria-pressed',String(selected));
    });
  }
  function cancel(k){if(jobs[k])cancelAnimationFrame(jobs[k]);jobs[k]=null;target[k]=null}
  function move(k,to){
    cancel(k);const from=s[k];target[k]=to;
    if(reduced||Math.abs(to-from)<.003){s[k]=to;target[k]=null;paint(k);refresh();return}
    const started=performance.now(),duration=(k==='gate'?4800:3600)*Math.max(.35,Math.abs(to-from));
    const tick=now=>{
      const p=Math.min(1,(now-started)/duration),e=p*p*(3-2*p);
      s[k]=from+(to-from)*e;paint(k);
      if(p<1)jobs[k]=requestAnimationFrame(tick);
      else{jobs[k]=null;target[k]=null;s[k]=to;paint(k);refresh()}
    };
    jobs[k]=requestAnimationFrame(tick);refresh();
  }
  function execute(a){
    switch(a){
      case 'shutter-open':move('shutter',0);break;
      case 'shutter-close':move('shutter',1);break;
      case 'shutter-stop':cancel('shutter');refresh();break;
      case 'shutter-toggle':move('shutter',target.shutter===1||s.shutter>.51?0:1);break;
      case 'gate-open':move('gate',0);break;
      case 'gate-close':move('gate',1);break;
      case 'gate-toggle':move('gate',target.gate===1||s.gate>.51?0:1);break;
      case 'light-on':s.light=true;paint('light');refresh();break;
      case 'light-off':s.light=false;paint('light');refresh();break;
      case 'light-toggle':s.light=!s.light;paint('light');refresh();break;
    }
  }
  document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>execute(btn.dataset.action)));
  const menu=document.querySelector('.mobile-nav');
  if(menu){menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.open=false}));document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false})}
  ['shutter','gate','light'].forEach(paint);refresh();

  // A film never keeps playing in the background when browsing other sections.
  let leftHero=false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      const item=entries[0];if(!item)return;
      if(!item.isIntersecting){
        leftHero=true;clearTimeout(introTimer);v.pause();
      }else if(leftHero){
        leftHero=false;if(auto&&!dialog.open){if(mode==='film')startFilm();else poster()}
      }
    },{threshold:0.15}).observe(document.querySelector('.hero'));
  }
})();

/* Smooth screen-to-screen wheel movement on desktop, preserving natural
   scrolling for tall content, mobile, accessibility and expanded FAQ. */
(() => {
 const enabled=matchMedia('(min-width:1050px) and (min-height:650px) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 let lockUntil=0,acc=0,last=0;
 addEventListener('wheel',e=>{
   if(!enabled.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.target.closest('input,textarea,select,[contenteditable],dialog[open]'))return;
   if(performance.now()<lockUntil){e.preventDefault();return}
   const dy=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
   if(!dy)return;
   const panels=[...document.querySelectorAll('.hero,.site-content section[id]')];
   const items=panels.map(el=>({top:el.getBoundingClientRect().top+scrollY,height:el.getBoundingClientRect().height}));
   const y=scrollY,hh=innerHeight;
   let i=0;for(let k=0;k<items.length;k++){if(items[k].top<=y+45)i=k;else break}
   const current=items[i];if(!current)return;
   let next=null;
   if(dy>0&&i<items.length-1&&y>=current.top+Math.max(0,current.height-hh)-55)next=items[i+1].top;
   if(dy<0&&i>0&&y<=current.top+50)next=items[i-1].top+Math.max(0,items[i-1].height-hh);
   // Non-fitting panels and the footer remain freely scrollable.
   if(next===null||Math.abs(next-y)<5)return;
   e.preventDefault();
   const now=performance.now();if(now-last>160||Math.sign(acc)!==Math.sign(dy))acc=0;
   last=now;acc+=dy;
   if(Math.abs(acc)<32)return;
   acc=0;lockUntil=now+850;window.scrollTo({top:next,behavior:'smooth'});
 },{passive:false});
})();


// Play explanatory animations only while the compatibility scene is on screen.
(() => {
  const section=document.querySelector('.protocol-demos');
  if(!section)return;
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>section.classList.toggle('is-visible',entries[0].isIntersecting),{threshold:.2}).observe(section);
  } else section.classList.add('is-visible');
})();


// Persistent navigation after the approved hero; keep the original header intact.
(() => {
  const source=document.querySelector('.hero > .header');
  const hero=document.querySelector('.hero');
  if(!source||!hero)return;
  const nav=source.cloneNode(true);
  nav.classList.add('sticky-site-header');
  nav.setAttribute('aria-label','Navigation permanente');
  nav.querySelector('nav')?.setAttribute('aria-label','Navigation secondaire');
  document.body.append(nav);
  const top=document.createElement('a');
  top.className='back-to-top';
  top.href='#accueil';
  top.setAttribute('aria-label','Retour en haut de la page');
  top.title='Retour en haut';
  top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>';
  document.body.append(top);
  const menu=nav.querySelector('.mobile-nav');
  const anchors=[...nav.querySelectorAll('a[href^="#"]')];
  const sections=[...document.querySelectorAll('.site-content section[id]')];
  let pending=false;
  function update(){
    pending=false;
    const visible=scrollY>Math.max(65,source.offsetHeight-20);
    nav.classList.toggle('is-visible',visible);
    top.classList.toggle('is-visible',visible);
    nav.inert=!visible;top.inert=!visible;
    nav.setAttribute('aria-hidden',String(!visible));top.setAttribute('aria-hidden',String(!visible));
    if(!visible&&menu)menu.open=false;
    let active='';
    for(const section of sections){if(section.getBoundingClientRect().top<innerHeight*.46)active=section.id;}
    anchors.forEach(a=>{if(active&&a.getAttribute('href')==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
  nav.addEventListener('click',e=>{if(e.target.closest('a')&&menu)menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu)menu.open=false});
  top.addEventListener('click',e=>{e.preventDefault();if(location.hash!=='#accueil')history.replaceState(null,'','#accueil');window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})});
})();

/* Only one question open; persistent response panel on desktop. */
(()=>{const s=document.querySelector('.faq-section-v7');if(!s)return;const rows=[...s.querySelectorAll('.faq-question')],p=s.querySelector('.faq-answer-card'),desktop=matchMedia('(min-width:901px)'),counter=p.querySelector('[data-faq-counter]'),progress=p.querySelector('[data-faq-progress]'),theme=p.querySelector('[data-faq-theme]'),question=p.querySelector('[data-faq-question]'),answer=p.querySelector('[data-faq-answer]'),content=p.querySelector('[data-faq-content]'),icon=p.querySelector('[data-faq-icon]');function render(row,animate=true){const n=Number(row.dataset.index);counter.textContent=String(n).padStart(2,'0')+' / '+String(rows.length).padStart(2,'0');progress.textContent=n+' / '+rows.length;theme.textContent=row.dataset.theme;question.textContent=row.querySelector('.faq-question-text').textContent;answer.textContent=row.querySelector('p').textContent;icon.setAttribute('href','#'+row.dataset.icon);if(animate){content.classList.remove('is-fresh');void content.offsetWidth;content.classList.add('is-fresh')}}for(const row of rows){row.addEventListener('toggle',()=>{if(row.open){for(const other of rows)if(other!==row)other.open=false;render(row)}else if(desktop.matches&&!rows.some(x=>x.open)){row.open=true}});row.querySelector('summary').addEventListener('click',e=>{if(desktop.matches&&row.open)e.preventDefault()})}desktop.addEventListener('change',()=>{if(desktop.matches&&!rows.some(x=>x.open))rows[0].open=true});render(rows.find(x=>x.open)||rows[0],false)})();
/* Stable FAQ: measure every answer in its actual desktop typography. */
(()=> {
 const section=document.querySelector('.faq-section-v7');
 if(!section)return;
 const card=section.querySelector('.faq-answer-card'),content=section.querySelector('[data-faq-content]');
 const rows=[...section.querySelectorAll('.faq-question')];
 const desktop=matchMedia('(min-width:901px)');
 let frame=0,lastWidth=0;
 function fit(){
  frame=0;
  if(!desktop.matches){content.style.minHeight='';lastWidth=0;return}
  const width=content.getBoundingClientRect().width;
  if(!width)return;
  const probe=content.cloneNode(true);
  probe.classList.remove('is-fresh');
  probe.setAttribute('aria-hidden','true');
  Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',width:width+'px',height:'auto',minHeight:'0',flex:'none',animation:'none'});
  card.appendChild(probe);
  let tallest=0;
  for(const row of rows){
   probe.querySelector('[data-faq-theme]').textContent=row.dataset.theme;
   probe.querySelector('[data-faq-question]').textContent=row.querySelector('.faq-question-text').textContent;
   probe.querySelector('[data-faq-answer]').textContent=row.querySelector('p').textContent;
   tallest=Math.max(tallest,probe.getBoundingClientRect().height);
  }
  probe.remove();
  content.style.minHeight=Math.ceil(tallest)+'px';
  lastWidth=width;
 }
 const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)};
 schedule();
 document.fonts?.ready.then(schedule);
 window.addEventListener('resize',schedule,{passive:true});
 desktop.addEventListener('change',schedule);
 if('ResizeObserver' in window)new ResizeObserver(()=>{if(Math.abs(content.getBoundingClientRect().width-lastWidth)>1)schedule()}).observe(card);
})();

/* Follow the approved FAQ heading's actual top coordinate on each viewport. */
(()=> {
 const faq=document.querySelector('#questions'),intro=faq?.querySelector('.faq-intro');
 if(!intro)return;
 let pending=0;
 const update=()=>{pending=0;const y=intro.getBoundingClientRect().top-faq.getBoundingClientRect().top-1;document.querySelector('.site-content').style.setProperty('--faq-heading-top',Math.max(0,y)+'px')};
 const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(update)};
 schedule();document.fonts?.ready.then(schedule);window.addEventListener('resize',schedule,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(schedule).observe(faq);
})();
