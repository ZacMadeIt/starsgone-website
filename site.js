{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,page=document.body;

// Projects menu: closes on a click outside, on Escape and after choosing something
const menu=$('.menu');
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('.drop a'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});

// Intro (front page): plays once without sound on the first visit, then rests on the logo. Later visits
// and visitors who asked for less motion go straight to the logo.
const intro=$('#intro');
if(intro){
  const sound=$('#sound'),HOLD=6.9,TEXT=5.6; // seconds: stop before the fade to black; show the text
  const showText=()=>page.classList.remove('waiting');
  const still=()=>{intro.pause();page.classList.remove('playing');showText()};
  const tick=()=>{if(intro.paused)return;if(intro.currentTime>=TEXT)showText();if(intro.currentTime>=HOLD)return still();requestAnimationFrame(tick)};
  const play=async loud=>{intro.muted=!loud;intro.currentTime=0;page.classList.add('waiting');
    try{await intro.play();page.classList.add('playing');requestAnimationFrame(tick)}catch{still()}};
  intro.addEventListener('error',()=>{still();sound.hidden=true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!intro.paused)still()});
  addEventListener('scroll',()=>{if(scrollY>$('.hero').offsetHeight&&!intro.paused)still()},{passive:true});
  sound.addEventListener('click',()=>play(true));
  let seen=false;try{seen=localStorage.getItem('intro')==='seen';localStorage.setItem('intro','seen')}catch{}
  if(!calm&&!seen&&!location.hash)play(false);
}

// Game clip: runs only while it is on screen; the button stops it for good
const box=$('#clip');
if(box){
  const clip=box.querySelector('video'),toggle=box.querySelector('button');
  let wanted=!calm,visible=false;
  const sync=()=>{toggle.textContent=wanted?'Pause clip':'Play clip';
    if(wanted&&visible)clip.play().then(()=>box.classList.add('on')).catch(()=>{});else clip.pause()};
  toggle.addEventListener('click',()=>{wanted=!wanted;sync()});
  clip.addEventListener('error',()=>{toggle.hidden=true});
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()},{threshold:.15}).observe(box);sync();
}

// Station upgrades
const station=$('#station');
if(station){
  const alts=['The sorting station on day one: dented grey cabinets and rusty bins','The upgraded sorting station: repaired blue-green cabinets and steel bins','The best sorting station: dark spotless cabinets and white bins with displays'];
  const picks=[...document.querySelectorAll('.pick button')];
  picks.forEach((b,i)=>b.addEventListener('click',()=>{station.src=`img/station${i+1}.jpg`;station.alt=alts[i];picks.forEach(o=>o.setAttribute('aria-pressed',o===b))}));
  station.addEventListener('load',()=>[2,3].forEach(n=>{new Image().src=`img/station${n}.jpg`}),{once:true});
}
}
