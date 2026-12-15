/* ============================================================
   DarkvoyagerLabs: Riodart page
   - Static content in projects.html. This file only handles the header, mobile menu and motion.
   - GSAP + ScrollTrigger for motion. Native scrolling only. Everything is readable without them.
   ============================================================ */
(function(){
'use strict';
var $=function(s,c){return(c||document).querySelector(s)};
var $$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var root=document.documentElement;
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasG=!!(window.gsap&&window.ScrollTrigger);
var anim=hasG&&!rm;

/* ---------------- Header: glass on scroll, mobile menu ---------------- */
var navbg=$('#navbg'),brand=$('#brand');
function onScroll(){navbg.classList.toggle('glassy',window.scrollY>24)}
addEventListener('scroll',onScroll,{passive:true});onScroll();
var burger=$('#burger'),menu=$('#mobileMenu');
function toggleMenu(force){
  var open=force!=null?force:!burger.classList.contains('open');
  burger.classList.toggle('open',open);menu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open?'true':'false');
  burger.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.setAttribute('aria-hidden',open?'false':'true');
  root.classList.toggle('menu-lock',open);
}
burger.addEventListener('click',function(){toggleMenu()});
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){toggleMenu(false)})});
menu.addEventListener('click',function(e){if(e.target===menu)toggleMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')toggleMenu(false)});
addEventListener('resize',function(){if(innerWidth>640)toggleMenu(false)});
addEventListener('pointermove',function(e){
  var g=e.target.closest&&e.target.closest('.glass');
  if(g){var r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')}
},{passive:true});

/* ---------------- Animation (GSAP) ---------------- */
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
if(!anim){root.classList.remove('anim');window.__projOK=true;return}
root.classList.add('anim');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});

function split(e){
  var txt=e.textContent.trim().replace(/\s+/g,' ');
  e.setAttribute('aria-label',txt);e.textContent='';
  txt.split(' ').forEach(function(word,i,all){
    var wm=el('span','wm');wm.setAttribute('aria-hidden','true');
    var w=el('span','w',word);wm.appendChild(w);
    e.appendChild(wm);if(i<all.length-1)e.appendChild(document.createTextNode(' '));
  });
  return $$('.w',e);
}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){brand.classList.add('draw')});

/* hero: one orchestrated entrance */
var title=$('.phero-title'),tw=split(title);
gsap.set(tw,{yPercent:118});
var rest=$$('[data-hero]').filter(function(x){return x!==title});
gsap.set(rest,{opacity:0,y:18});
gsap.set('.vp',{scale:.94});
gsap.set('[data-hero]',{visibility:'visible'});
gsap.timeline({delay:.25,defaults:{ease:'power3.out'}})
  .to('.atmos',{opacity:1,duration:2.4,ease:'power2.out'},0)
  .to('.phero-text .chip',{opacity:1,y:0,duration:1,clearProps:'transform,opacity'},.1)
  .to(tw,{yPercent:0,duration:1.6,stagger:.13,ease:'expo.out'},.2)
  .to('.phero-sub',{opacity:1,y:0,duration:1.1,clearProps:'transform,opacity'},.9)
  .to('.phero .vp',{opacity:1,y:0,scale:1,duration:1.8,ease:'expo.out',clearProps:'transform,opacity'},.7)
  .to('.cue',{opacity:1,y:0,duration:1.2,clearProps:'transform,opacity'},1.6);
gsap.to('.phero-fx',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.phero-wrap',start:'top top',end:'bottom top',scrub:true}});
gsap.to('.phero',{y:-50,opacity:.2,ease:'none',scrollTrigger:{trigger:'.phero-wrap',start:'30% top',end:'bottom top',scrub:true}});

/* headings and copy */
$$('[data-split]').forEach(function(h){
  var w=split(h);gsap.set(w,{yPercent:118});gsap.set(h,{visibility:'visible'});
  ScrollTrigger.create({trigger:h,start:'top 88%',once:true,onEnter:function(){gsap.to(w,{yPercent:0,duration:1.25,stagger:.07,ease:'expo.out'})}});
});
$$('[data-fade]').forEach(function(x){
  gsap.set(x,{opacity:0,y:16,visibility:'visible'});
  ScrollTrigger.create({trigger:x,start:'top 92%',once:true,onEnter:function(){gsap.to(x,{opacity:1,y:0,duration:1.1,ease:'power3.out',clearProps:'transform,opacity'})}});
});

gsap.to('.atmos .a1',{y:-180,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.to('.atmos .a2',{y:140,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.fromTo('.join-fx',{scale:.88},{scale:1.04,ease:'none',scrollTrigger:{trigger:'#more',start:'top bottom',end:'bottom bottom',scrub:true}});

(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){ScrollTrigger.refresh()});
addEventListener('load',function(){ScrollTrigger.refresh()});
window.__projOK=true;
})();
/* Riodart story: light up the ring that matches the section in view (works without GSAP) */
(function(){var g=document.querySelector('.rd-grid');if(!g||!window.IntersectionObserver)return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)g.setAttribute('data-on',e.target.getAttribute('data-k'))})},{rootMargin:'-45% 0px -45% 0px'});
[].forEach.call(g.querySelectorAll('.rd-p'),function(p){io.observe(p)})})();
