// The reference image is the opening composition. The original film takes
// over the entire scene, then the opening composition returns. No double image.
const hero=document.querySelector('.hero'),v=document.querySelector('#hero-video'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),sound=document.querySelector('#sound'),full=document.querySelector('#fullscreen'),dialog=document.querySelector('#video-dialog'),fullVideo=document.querySelector('#full-video'),close=document.querySelector('#close');
const pauseIcon='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5h3v14H8zm5 0h3v14h-3z"/></svg>',playIcon='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg>';
const muteIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM17 9l5 6m0-6-5 6"/></svg>',soundIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM15 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/></svg>';
const mobileLayout=matchMedia('(max-width:760px), (max-width:1020px) and (orientation:portrait) and (pointer:coarse), (max-width:1020px) and (max-height:600px) and (pointer:coarse)');
let introTimer=null,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,mode='poster',resume=false;
function controls(){const playing=auto&&(!mobileLayout.matches||mode==='poster'||!v.paused);play.innerHTML=playing?pauseIcon:playIcon;play.title=playing?'Pause':'Lire la vidéo';play.setAttribute('aria-label',play.title);sound.innerHTML=v.muted?muteIcon:soundIcon;sound.title=v.muted?'Activer le son':'Couper le son';sound.setAttribute('aria-label',sound.title)}
function progress(){let a=Number.isFinite(v.duration)&&v.duration>0?v.currentTime/v.duration:0;seek.value=Math.round(a*1000);seek.style.setProperty('--progress',(a*100)+'%')}
function poster(){clearTimeout(introTimer);v.pause();hero.classList.remove('is-film');mode='poster';v.currentTime=0;progress();if(auto)introTimer=setTimeout(()=>startFilm(),6500)}
function startFilm(){
 clearTimeout(introTimer);auto=true;
 if(mobileLayout.matches){
   // Safari will not autoplay an invisible element. Reveal the film first,
   // allow inline playback and loop the original media without a poster gap.
   v.loop=true;mode='film';hero.classList.add('is-film');
 }
 const reveal=()=>{mode='film';hero.classList.add('is-film');controls()};
 v.play().then(reveal).catch(()=>{
   // A browser can disallow audible autoplay. Keep the same automatic
   // film workflow without banners: retry muted, then use the existing audio icon.
   v.muted=true;
   v.play().then(reveal).catch(()=>{
     if(mobileLayout.matches){controls();return}
     auto=false;mode='poster';hero.classList.remove('is-film');controls();
   });
 });
 controls();
}v.addEventListener('timeupdate',progress);v.addEventListener('loadedmetadata',progress);v.addEventListener('ended',()=>{if(mobileLayout.matches&&auto){v.currentTime=0;startFilm()}else poster()});v.addEventListener('volumechange',controls);if(mobileLayout.matches){v.addEventListener('play',controls);v.addEventListener('pause',controls)}
play.addEventListener('click',()=>{if(auto&&(!mobileLayout.matches||!v.paused||mode==='poster')){auto=false;clearTimeout(introTimer);if(mobileLayout.matches)v.autoplay=false;v.pause()}else{startFilm()}controls()});
seek.addEventListener('input',()=>{if(!Number.isFinite(v.duration))return;clearTimeout(introTimer);mode='film';hero.classList.add('is-film');v.currentTime=Number(seek.value)/1000*v.duration;if(auto)v.play().catch(()=>{});progress()});
sound.addEventListener('click',()=>{v.muted=!v.muted;controls()});
full.addEventListener('click',()=>{resume=auto;clearTimeout(introTimer);v.pause();dialog.showModal();fullVideo.currentTime=v.currentTime||0;fullVideo.muted=v.muted;fullVideo.play().catch(()=>{});close.focus()});
function closeFull(){fullVideo.pause();dialog.close();full.focus()}
close.addEventListener('click',closeFull);dialog.addEventListener('cancel',e=>{e.preventDefault();closeFull()});dialog.addEventListener('click',e=>{if(e.target===dialog)closeFull()});dialog.addEventListener('close',()=>{fullVideo.pause();if(resume){if(mode==='film')startFilm();else poster()}});
v.muted=false;controls();
if(mobileLayout.matches&&auto){
  // Muted inline autoplay is the reliable path on iOS; the sound control
  // still enables the identical original audio with one tap.
  v.defaultMuted=true;v.muted=true;v.loop=true;v.playsInline=true;
  mode='film';hero.classList.add('is-film');
  v.autoplay=true;
  startFilm();
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    if(mobileLayout.matches&&auto&&entries[0].isIntersecting&&v.paused&&!dialog.open)startFilm();
  },{threshold:.05}).observe(v);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&mobileLayout.matches&&auto&&v.paused&&!dialog.open)startFilm();
  });
}else poster();
mobileLayout.addEventListener('change',()=>{
  v.loop=mobileLayout.matches;
  if(!mobileLayout.matches){v.autoplay=false;v.defaultMuted=false}
});
// The first original shot has its product on the left. Reframe that shot to
// keep the box out of the typography; later shots already feature the phone at right.
function reframe(){const stage=document.querySelector('.movie');stage.classList.toggle('first-shot',v.currentTime<3.6);stage.classList.toggle('second-shot',v.currentTime>=3.6)}
v.addEventListener('timeupdate',reframe);v.addEventListener('seeking',reframe);reframe();