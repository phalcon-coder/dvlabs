/* ============================================================
   DarkvoyagerLabs: Projects page
   - Renders legend, orrery and chapters from window.PROJECTS (js/projects.js is the single source).
   - Only status text that exists in the data is shown. Nothing is invented.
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

/* ---------------- Data (reversed: newest first) ---------------- */
var NS='http://www.w3.org/2000/svg';
var STATUS=['In active development','Currently in the lab','On the launchpad'];
var data=(window.PROJECTS||[]).slice().reverse().map(function(p,i){
  var status=(p.p||[]).filter(function(x){return STATUS.indexOf(x)>-1})[0]||'';
  var soon=/coming soon/i.test(p.t||'');
  var tags=(p.g||[]).filter(function(g){return !/^soon$/i.test(g)&&g.toLowerCase()!==String(p.t||'').toLowerCase()});
  var bullets=(p.p||[]).filter(function(x){return x!==status});
  return{i:i,n:p.n,t:p.t,d:p.d,logo:p.i,status:status,soon:soon,tags:tags,bullets:bullets};
});
function pad(n){return(n<10?'0':'')+n}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function sv(tag,attrs){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);return e}

/* ---------------- Legend + orrery ---------------- */
var legend=$('#legend'),sys=$('#sys');
var D=[34,58,80,100],T=[26,38,52,70],OFF=[0,-9,-22,-31],ANG=[20,150,260,60];
data.forEach(function(p,i){
  var id='p'+(i+1);
  var li=el('li');var a=el('a');a.href='#'+id;
  a.appendChild(el('span','n',pad(i+1)));
  a.appendChild(el('span','nm',p.n));
  a.appendChild(el('span','st',p.status||p.t));
  li.appendChild(a);legend.appendChild(li);

  var orb=el('div','orb'+(p.soon?' unl':''));
  orb.style.setProperty('--d',(D[i]||100)+'%');
  orb.style.setProperty('--t',(T[i]||60)+'s');
  orb.style.setProperty('--o',(OFF[i]||0)+'s');
  orb.style.setProperty('--r0',(ANG[i]||0)+'deg');
  var pl=el('a','pl'+(p.soon?' unl':''),String(i+1));
  pl.href='#'+id;pl.setAttribute('data-name',p.n);pl.setAttribute('aria-label',p.n+', project '+(i+1));
  pl.style.setProperty('--t',(T[i]||60)+'s');pl.style.setProperty('--o',(OFF[i]||0)+'s');pl.style.setProperty('--r0',(ANG[i]||0)+'deg');
  orb.appendChild(pl);sys.appendChild(orb);
});
/* pointer tilt, max about 8deg */
if(!rm){
  var wrap=$('.phero-wrap');
  wrap.addEventListener('pointermove',function(e){
    var r=sys.getBoundingClientRect();
    var x=(e.clientX-(r.left+r.width/2))/innerWidth,y=(e.clientY-(r.top+r.height/2))/innerHeight;
    sys.style.setProperty('--ry',Math.max(-8,Math.min(8,x*16)).toFixed(2)+'deg');
    sys.style.setProperty('--rx',Math.max(-8,Math.min(8,-y*16)).toFixed(2)+'deg');
  },{passive:true});
  wrap.addEventListener('pointerleave',function(){sys.style.setProperty('--rx','0deg');sys.style.setProperty('--ry','0deg')});
}

/* ---------------- Generated art (viewBox 0 0 400 300) ---------------- */
function svgRoot(){var s=sv('svg',{viewBox:'0 0 400 300',class:'art','aria-hidden':'true',focusable:'false',preserveAspectRatio:'xMidYMid meet'});return s}
function artMutare(){
  var s=svgRoot();
  s.appendChild(sv('circle',{cx:200,cy:150,r:70,class:'acc',opacity:.55}));
  var g=sv('g',{class:'spin',style:'--t:60s'});
  g.appendChild(sv('circle',{cx:200,cy:150,r:108,class:'dash'}));
  for(var k=0;k<6;k++){
    var a=k/6*Math.PI*2-Math.PI/2,x=200+Math.cos(a)*108,y=150+Math.sin(a)*108;
    g.appendChild(sv('rect',{x:x-11,y:y-11,width:22,height:22,rx:7,class:'tile'}));
  }
  s.appendChild(g);
  s.appendChild(sv('rect',{x:166,y:116,width:68,height:68,rx:20,class:'tile'}));
  s.appendChild(sv('path',{d:'M182 168 V134 L200 154 L218 134 V168',class:'mk'}));
  return s;
}
function artSim(){
  var s=svgRoot(),cx=200,cy=150,r=92,tilt=18*Math.PI/180;
  s.appendChild(sv('circle',{cx:cx,cy:cy,r:r}));
  [-60,-30,0,30,60].forEach(function(lat){
    var f=lat*Math.PI/180,rx=r*Math.cos(f),ry=Math.max(.5,rx*Math.sin(tilt)),y=cy-r*Math.sin(f)*Math.cos(tilt);
    s.appendChild(sv('ellipse',{cx:cx,cy:y,rx:rx,ry:ry,opacity:.55}));
  });
  for(var m=0;m<4;m++){
    s.appendChild(sv('ellipse',{cx:cx,cy:cy,rx:r,ry:r,class:'mer acc',opacity:.7,style:'animation-delay:'+(-m*4)+'s'}));
  }
  var N=[[140,100],[250,92],[300,170],[215,215],[132,190],[200,150],[270,128]];
  var L=[[0,5],[5,1],[1,6],[6,2],[5,3],[3,4],[4,5],[0,1],[6,5],[2,3]];
  var lg=sv('g',{opacity:.8});
  L.forEach(function(l){lg.appendChild(sv('line',{x1:N[l[0]][0],y1:N[l[0]][1],x2:N[l[1]][0],y2:N[l[1]][1]}))});
  s.appendChild(lg);
  s.appendChild(sv('path',{d:'M140 100 L200 150 L270 128 L300 170',class:'trav',pathLength:100}));
  N.forEach(function(n,i){s.appendChild(sv('circle',{cx:n[0],cy:n[1],r:i===5?5:3.4,class:i%2?'nd2':'nd'}))});
  return s;
}
function artSoon(seed){
  var s=svgRoot(),rot=(seed*47)%360;
  var g1=sv('g',{class:'spin',style:'--t:'+(46+seed*6)+'s;--o:-'+(seed*7)+'s'});g1.appendChild(sv('circle',{cx:200,cy:150,r:98,class:'dash'}));
  var g2=sv('g',{class:'spin rev',style:'--t:'+(34+seed*5)+'s;--o:-'+(seed*5)+'s'});g2.appendChild(sv('circle',{cx:200,cy:150,r:64,class:'dash'}));
  g1.appendChild(sv('circle',{cx:200,cy:52,r:3,class:'nd2'}));g2.appendChild(sv('circle',{cx:200,cy:214,r:3,class:'nd2'}));
  s.appendChild(g1);s.appendChild(g2);
  s.appendChild(sv('path',{d:'M200 112 V188 M162 150 H238',opacity:.5}));
  s.appendChild(sv('circle',{cx:200,cy:150,r:4,class:'nd2'}));
  var sc=sv('g',{class:'spin',style:'--t:'+(9+seed)+'s;--o:-'+(rot/40)+'s'});
  sc.appendChild(sv('path',{d:'M200 52 A98 98 0 0 1 285 101',class:'acc',opacity:.8,'stroke-width':1.6,'stroke-linecap':'round'}));
  s.appendChild(sc);
  return s;
}

/* ---------------- Chapters ---------------- */
var chaps=$('#chaps'),rail=$('#rail');
if(!data.length){chaps.appendChild(el('p','ns','Projects will appear here soon.'))}
data.forEach(function(p,i){
  var id='p'+(i+1);
  var sec=el('section','chap'+(p.soon?' unlit':'')+(i%2?' alt':''));sec.id=id;sec.setAttribute('aria-labelledby',id+'-t');
  var inn=el('div','chap-in');
  var ct=el('div','ct');
  var meta=el('div','cmeta');meta.setAttribute('data-c','');
  if(p.logo){var im=document.createElement('img');im.className='clogo';im.alt='';im.width=40;im.height=40;im.decoding='async';im.loading='lazy';im.onerror=function(){im.remove()};im.src=encodeURI(p.logo);meta.appendChild(im)}
  meta.appendChild(el('span','cn',pad(i+1)));
  if(p.status)meta.appendChild(el('span','chip',p.status));
  ct.appendChild(meta);
  var tp=el('p','ctype',p.t);tp.setAttribute('data-c','');ct.appendChild(tp);
  var h=el('h2','disp cname',p.n);h.id=id+'-t';h.setAttribute('data-c','split');ct.appendChild(h);
  if(p.tags.length){var tg=el('ul','ctags');tg.setAttribute('data-c','');p.tags.forEach(function(x){tg.appendChild(el('li',null,x))});ct.appendChild(tg)}
  var ds=el('p','cdesc',p.d);ds.setAttribute('data-c','');ct.appendChild(ds);
  if(p.bullets.length){var ul=el('ul','bul');ul.setAttribute('data-c','');p.bullets.forEach(function(x){ul.appendChild(el('li',null,x))});ct.appendChild(ul)}
  var vp=el('div','vp glass');vp.setAttribute('data-c','vp');vp.setAttribute('aria-hidden','true');
  ['a','b','c','d'].forEach(function(c){vp.appendChild(el('i','tk '+c))});
  vp.appendChild(el('i','scan'));
  vp.appendChild(p.soon?artSoon(i):(/mutare/i.test(p.n)?artMutare():artSim()));
  inn.appendChild(ct);inn.appendChild(vp);sec.appendChild(inn);chaps.appendChild(sec);

  var d=el('a');d.href='#'+id;d.setAttribute('aria-label',pad(i+1)+' '+p.n);rail.appendChild(d);
});

/* ---------------- Animation (GSAP) ---------------- */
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
gsap.set('.sys',{scale:.92});
gsap.set('[data-hero]',{visibility:'visible'});
gsap.timeline({delay:.25,defaults:{ease:'power3.out'}})
  .to('.atmos',{opacity:1,duration:2.4,ease:'power2.out'},0)
  .to(tw,{yPercent:0,duration:1.6,stagger:.13,ease:'expo.out'},.1)
  .to('.phero-sub',{opacity:1,y:0,duration:1.1},.85)
  .to('.legend',{opacity:1,y:0,duration:1.1,clearProps:'transform,opacity'},1.0)
  .to('.sys',{opacity:1,y:0,scale:1,duration:1.8,ease:'expo.out',clearProps:'transform,opacity'},.7)
  .to('.cue',{opacity:1,y:0,duration:1.2,clearProps:'transform,opacity'},1.6);
gsap.to('.phero-fx',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.phero-wrap',start:'top top',end:'bottom top',scrub:true}});
gsap.to('.phero',{y:-50,opacity:.2,ease:'none',scrollTrigger:{trigger:'.phero-wrap',start:'30% top',end:'bottom top',scrub:true}});

/* chapters */
$$('.chap').forEach(function(c){
  var h=$('[data-c="split"]',c),w=split(h);
  gsap.set(w,{yPercent:118});gsap.set(h,{visibility:'visible'});
  ScrollTrigger.create({trigger:c,start:'top 68%',once:true,onEnter:function(){gsap.to(w,{yPercent:0,duration:1.25,stagger:.07,ease:'expo.out'})}});
  var fades=$$('[data-c=""]',c);
  gsap.set(fades,{opacity:0,y:14,visibility:'visible'});
  ScrollTrigger.create({trigger:c,start:'top 68%',once:true,onEnter:function(){gsap.to(fades,{opacity:1,y:0,duration:1.1,stagger:.09,ease:'power3.out',clearProps:'transform,opacity'})}});
  var vp=$('[data-c="vp"]',c);
  gsap.set(vp,{visibility:'visible',opacity:0,y:30,scale:.97});
  ScrollTrigger.create({trigger:c,start:'top 72%',once:true,onEnter:function(){gsap.to(vp,{opacity:1,y:0,scale:1,duration:1.5,ease:'expo.out',clearProps:'transform,opacity'})}});
  gsap.fromTo($('.art',c),{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});
});

/* rail: current chapter + progress */
var dots=$$('a',rail),chs=$$('.chap');
ScrollTrigger.create({trigger:chaps,start:'top 60%',end:'bottom 40%',onToggle:function(s){rail.classList.toggle('show',s.isActive)},onUpdate:function(s){rail.style.setProperty('--rp',s.progress.toFixed(3))}});
chs.forEach(function(c,i){ScrollTrigger.create({trigger:c,start:'top 50%',end:'bottom 50%',onToggle:function(s){if(s.isActive)dots.forEach(function(d,j){d.classList.toggle('on',i===j)})}})});

/* closing */
$$('[data-split]').forEach(function(h){
  if(h===title)return;
  var w=split(h);gsap.set(w,{yPercent:118});gsap.set(h,{visibility:'visible'});
  ScrollTrigger.create({trigger:h,start:'top 88%',once:true,onEnter:function(){gsap.to(w,{yPercent:0,duration:1.25,stagger:.07,ease:'expo.out'})}});
});
$$('[data-fade]').forEach(function(x){
  gsap.set(x,{opacity:0,y:12,visibility:'visible'});
  ScrollTrigger.create({trigger:x,start:'top 92%',once:true,onEnter:function(){gsap.to(x,{opacity:1,y:0,duration:1.1,ease:'power3.out',clearProps:'transform,opacity'})}});
});
gsap.to('.atmos .a1',{y:-180,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.to('.atmos .a2',{y:140,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.fromTo('.join-fx',{scale:.88},{scale:1.04,ease:'none',scrollTrigger:{trigger:'#more',start:'top bottom',end:'bottom bottom',scrub:true}});

(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){ScrollTrigger.refresh()});
addEventListener('load',function(){ScrollTrigger.refresh()});
window.__projOK=true;
})();
