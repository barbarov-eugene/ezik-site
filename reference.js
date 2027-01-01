const tag = document.querySelector('.hero-tag');
document.querySelector('h1').after(tag);
const sections = document.createElement('div');
sections.className = 'section-grid';
document.querySelector('main').append(sections);
['about','rules','join'].forEach(id => sections.append(document.getElementById(id)));
sections.after(document.querySelector('.comms-dock'));
const paths = {
team:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5M4 4a3 3 0 0 0 0 6M20 4a3 3 0 0 1 0 6M2 20v-4a4 4 0 0 1 2-3M22 20v-4a4 4 0 0 0-2-3"/>',
chat:'<path d="M21 11a9 9 0 0 1-9 9H3l2-4a9 9 0 1 1 16-5Z M8 9h8M8 13h5"/>',
growth:'<path d="M3 21v-5h3v5M10 21V11h3v10M17 21V6h3v15M3 11l7-6 4 2 6-5M15 2h5v5"/>',
shield:'<path d="M12 2 3 5v6c0 5 5 9 9 11 4-2 9-6 9-11V5Z"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h5"/>',
headset:'<path d="M3 13v-2a9 9 0 0 1 18 0v6c0 4-4 5-9 5M3 11h3v9H3zM18 11h3v9h-3z"/>'};
function icon(name){const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','0 0 24 24');e.setAttribute('class','feature-icon');e.setAttribute('aria-hidden','true');e.innerHTML=paths[name];return e;}
document.querySelectorAll('.card').forEach((card,i)=>card.prepend(icon(['team','chat','growth'][i])));
document.querySelectorAll('.check').forEach((check,i)=>check.replaceWith(icon(['shield','clock','headset','team'][i])));
const joinTitle=document.createElement('p');joinTitle.className='join-heading';joinTitle.innerHTML='<span>03 /</span> Вступление';document.querySelector('#join .wrap').prepend(joinTitle);

document.querySelector('link[rel="icon"]').href='clan-logo.webp';
const menu=document.querySelector('.mobile-menu');
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.open=false;}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
const backToTop=document.querySelector('.back-to-top');
let scrollUpdatePending=false;
function updateScrollControl(){
  const range=document.documentElement.scrollHeight-window.innerHeight;
  const position=window.scrollY;
  backToTop.hidden=range<=0||position<240;
  backToTop.style.setProperty('--scroll-progress',range>0?Math.min(1,Math.max(0,position/range)):0);
  scrollUpdatePending=false;
}
function scheduleScrollUpdate(){if(!scrollUpdatePending){scrollUpdatePending=true;requestAnimationFrame(updateScrollControl);}}
window.addEventListener('scroll',scheduleScrollUpdate,{passive:true});
window.addEventListener('resize',scheduleScrollUpdate);
window.addEventListener('load',scheduleScrollUpdate);
backToTop.addEventListener('click',event=>{
  event.preventDefault();
  const top=document.getElementById('top');
  top.setAttribute('tabindex','-1');
  top.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateScrollControl();
const sceneDetails=document.querySelector('.scene-details');
function alignSceneDetails(){
  const w=heroArtwork.clientWidth,h=heroArtwork.clientHeight;
  const iw=heroArtwork.naturalWidth||1672,ih=heroArtwork.naturalHeight||941;
  const fit=Math.min(w/iw,h/ih);
  const imageRect=heroArtwork.getBoundingClientRect(),sceneRect=heroScene.getBoundingClientRect();
  sceneDetails.style.width=`${iw*fit}px`;
  sceneDetails.style.height=`${ih*fit}px`;
  sceneDetails.style.left=`${imageRect.left-sceneRect.left+(w-iw*fit)/2}px`;
  sceneDetails.style.top=`${imageRect.top-sceneRect.top+(h-ih*fit)/2}px`;
}
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopScene=window.matchMedia('(min-width: 821px)');
const heroScene=document.querySelector('.hero-scene');
const heroArtwork=document.querySelector('.hero-art');
let revealObserver;
let sceneFrame=0;
function updateHeroScene(){
  sceneFrame=0;
  if(motionPreference.matches||!desktopScene.matches)return;
  alignSceneDetails();
}
function scheduleHeroScene(){if(!motionPreference.matches&&desktopScene.matches&&!sceneFrame)sceneFrame=requestAnimationFrame(updateHeroScene);}
function configureMotion(){
  if(revealObserver)revealObserver.disconnect();
  document.querySelectorAll('.section-enter').forEach(section=>section.classList.remove('section-enter'));
  updateHeroScene();
  if(motionPreference.matches||!('IntersectionObserver' in window))return;
  revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const section=entry.target;
      if(section.dataset.revealPlayed!=='true'&&!section.contains(document.activeElement)&&window.location.hash!==`#${section.id}`)section.classList.add('section-enter');
      section.dataset.revealPlayed='true';
      revealObserver.unobserve(section);
    });
  },{threshold:0,rootMargin:'0px 0px -24px 0px'});
  document.querySelectorAll('.section-grid section').forEach(section=>{
    const rect=section.getBoundingClientRect();
    if(rect.top<window.innerHeight&&rect.bottom>0)section.dataset.revealPlayed='true';
    if(section.dataset.revealPlayed!=='true')revealObserver.observe(section);
  });
}
window.addEventListener('resize',scheduleHeroScene);
window.addEventListener('load',scheduleHeroScene);
heroArtwork.addEventListener('load',scheduleHeroScene);
motionPreference.addEventListener('change',configureMotion);
desktopScene.addEventListener('change',updateHeroScene);
configureMotion();
const copyTagButton=document.querySelector('.copy-tag');
const atmosphereMedia=window.matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const atmosphereToggle=document.querySelector('.atmosphere-toggle');
let atmospherePaused=false;
try{atmospherePaused=localStorage.getItem('ezik.effects.paused')==='true';}catch{}
const motionToggle=document.querySelector('.motion-toggle');
let motionQuiet=false;
try{motionQuiet=localStorage.getItem('ezik.motion.quiet')==='true';}catch{}
motionToggle.addEventListener('click',()=>{
  motionQuiet=!motionQuiet;
  try{localStorage.setItem('ezik.motion.quiet',String(motionQuiet));}catch{}
  syncAtmosphere();
});
let atmosphereVisible=true;
function syncAtmosphere(){
  const enabled=atmosphereMedia.matches;
  heroScene.classList.toggle('motion-quiet',motionQuiet);
  motionToggle.hidden=motionPreference.matches;
  motionToggle.setAttribute('aria-pressed',String(motionQuiet));
  motionToggle.textContent=motionQuiet?'Включить движение':'Отключить движение';
  document.querySelector('.comms-dock').classList.toggle('comms-effects-running',!motionPreference.matches&&!atmospherePaused&&!document.hidden);
  heroScene.classList.toggle('atmosphere-ready',enabled);
  heroScene.classList.toggle('atmosphere-running',enabled&&!atmospherePaused&&atmosphereVisible&&!document.hidden);
  atmosphereToggle.hidden=motionPreference.matches;
  atmosphereToggle.setAttribute('aria-pressed',String(atmospherePaused));
  atmosphereToggle.textContent=atmospherePaused?'Включить эффекты':'Приостановить эффекты';
}
atmosphereToggle.addEventListener('click',()=>{
  atmospherePaused=!atmospherePaused;
  try{localStorage.setItem('ezik.effects.paused',String(atmospherePaused));}catch{}
  syncAtmosphere();
});
window.addEventListener('storage',event=>{
  if(event.key==='ezik.effects.paused'||event.key===null){
    try{atmospherePaused=localStorage.getItem('ezik.effects.paused')==='true';}catch{}
  }
  if(event.key==='ezik.motion.quiet'||event.key===null){
    try{motionQuiet=localStorage.getItem('ezik.motion.quiet')==='true';}catch{}
  }
  if(event.key==='ezik.effects.paused'||event.key==='ezik.motion.quiet'||event.key===null)syncAtmosphere();
});
atmosphereMedia.addEventListener('change',syncAtmosphere);
document.addEventListener('visibilitychange',syncAtmosphere);
if('IntersectionObserver' in window){
  const atmosphereObserver=new IntersectionObserver(entries=>{atmosphereVisible=entries[0].isIntersecting;syncAtmosphere();});
  atmosphereObserver.observe(heroScene);
}
syncAtmosphere();
const copyStatus=document.querySelector('.copy-status');
copyTagButton.addEventListener('click',async()=>{
  copyTagButton.disabled=true;
  copyStatus.textContent='';
  try{
    await navigator.clipboard.writeText('[-EZIK]');
    copyStatus.textContent='Скопировано';
  }catch{
    copyStatus.textContent='Не удалось скопировать. Выдели и скопируй тег: [-EZIK]';
  }finally{
    copyTagButton.disabled=false;
  }
});

const shareButton=document.querySelector('.share-site');
const shareStatus=document.querySelector('.share-status');
const shareFallback=document.querySelector('.share-fallback');
const shareUrl=document.getElementById('share-url');
shareButton.addEventListener('click',async()=>{
  const data={title:'Боевые ёжики · [-EZIK]',text:'Играем в удовольствие. Присоединяйся к нашему клану!',url:'https://ezik.site/'};
  shareStatus.textContent='';
  shareFallback.hidden=true;
  shareButton.disabled=true;
  try{
    if(typeof navigator.share==='function'){
      try{await navigator.share(data);return;}catch(error){if(error.name==='AbortError')return;}
    }
    try{
      await navigator.clipboard.writeText(data.url);
      shareStatus.textContent='Ссылка скопирована — отправь её другу.';
    }catch{
      shareFallback.hidden=false;
      shareUrl.focus();
      shareUrl.select();
    }
  }finally{shareButton.disabled=false;}
});
