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
  const inReview=current?.id==='research' && $('#under-review').getBoundingClientRect().top<=145;
  language.hash=inReview ? 'under-review' : current?.id || '';
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(track)}},{passive:true});
addEventListener('resize',track);
track();
