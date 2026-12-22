'use strict';
const $ = s => document.querySelector(s);
const nav = $('#nav'), menu = $('.menu'), language = $('.lang');
document.documentElement.classList.add('js');
menu.hidden = false;
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus()}
});
const tabs = Array.from(nav.querySelectorAll('a'));
const sections=tabs.map(a=>$(a.hash));
let scheduled=false;
function track() {
  scheduled=false;
  let current=sections.filter(s=>s.getBoundingClientRect().top<=145).pop();
  if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-4) current=sections.at(-1);
  tabs.forEach((a,i)=>{if(sections[i]===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  language.hash=current ? current.id : '';
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(track)}},{passive:true});
addEventListener('resize',track);
track();

// Synthetic isolated Mandarin tones. A nasal onset gives way to an open /a/.
// Raised-cosine ramps avoid clicks. Pitch is illustrative, not a speaker recording.
const AudioCtx=window.AudioContext || window.webkitAudioContext;
const tones=Array.from(document.querySelectorAll('.tone'));
let ctx,source,request=0;
const pitch=[
  t=>214-5*t,
  t=>144-20*Math.sin(t*Math.PI)+76*t*t,
  t=>t<.57 ? 149-52*Math.sin(t/.57*Math.PI/2) : 97+93*((t-.57)/.43)**1.55,
  t=>231-127*t**1.15
];
function syllable(i){
  const dur=[.67,.70,.83,.56][i], sr=ctx.sampleRate;
  const buf=ctx.createBuffer(1,Math.floor(dur*sr),sr), out=buf.getChannelData(0);
  let phase=0,peak=.001;
  for(let j=0;j<out.length;j++){
    const x=j/sr,t=x/dur, hz=pitch[i](t);
    const open=Math.max(0,Math.min(1,(x-.09)/.085));
    phase+=2*Math.PI*hz/sr;
    let sample=0;
    for(let k=1;k*hz<4600;k++){
      const f=hz*k;
      const resonance=(center,width)=>width**2/((f-center)**2+width**2);
      const nasal=.48*resonance(235,94)+.035*resonance(1100,140);
      const vowel=.23/k+.72*resonance(790,85)+.46*resonance(1220,106)+.18*resonance(2540,161)+.055*resonance(3500,230);
      sample+=Math.sin(k*phase)*((1-open)*nasal+open*vowel)/Math.sqrt(k);
    }
    const ramp=Math.min(1,x/.035,(dur-x)/.12);
    out[j]=sample*(.5-.5*Math.cos(Math.PI*ramp))*(1-.17*t);
    peak=Math.max(peak,Math.abs(out[j]));
  }
  for(let j=0;j<out.length;j++)out[j]*=.78/peak;
  return buf;
}
function stop(){
  if(source){source.onended=null;source.stop();source=null}
  tones.forEach(b=>b.setAttribute('aria-pressed','false'));
}
if(AudioCtx){
  $('.tones').hidden=false;
  tones.forEach((b,i)=>b.addEventListener('click',async()=>{
    const id=++request,again=b.getAttribute('aria-pressed')==='true';
    stop();if(again)return;
    try{
      ctx=ctx||new AudioCtx();
      await ctx.resume();
      if(id!==request)return;
      source=ctx.createBufferSource();source.buffer=syllable(i);source.connect(ctx.destination);
      b.setAttribute('aria-pressed','true');
      source.onended=()=>{if(id===request){b.setAttribute('aria-pressed','false');source=null}};
      source.start();
    } catch {
      stop();$('#tNote').textContent=document.documentElement.lang==='en'?'Playback unavailable. Check audio permissions and try again.':'无法播放，请检查浏览器音频权限后重试。';
    }
  }));
  addEventListener('pagehide',()=>{request++;stop()});
}
