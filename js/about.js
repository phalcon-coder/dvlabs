/* ============================================================
   DarkvoyagerLabs — About page
   - GSAP + ScrollTrigger: hero entrance, headline reveals, timeline progress, light parallax
   - Three.js (loaded on demand): the orbit instrument in the hero. Falls back to CSS if unavailable.
   - Native scrolling only: no scroll hijacking, no smooth-scroll library.
   - Everything is readable without any of this; reduced motion gets a still page.
   ============================================================ */
(function(){
'use strict';
var $=function(s,c){return(c||document).querySelector(s)};
var $$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var root=document.documentElement;
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasG=!!(window.gsap&&window.ScrollTrigger);
var anim=hasG&&!rm;
if(anim)root.classList.add('anim');else root.classList.remove('anim');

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
}
burger.addEventListener('click',function(){toggleMenu()});
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){toggleMenu(false)})});
menu.addEventListener('click',function(e){if(e.target===menu)toggleMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')toggleMenu(false)});

/* soft pointer glow on glass surfaces (same behaviour as the homepage) */
addEventListener('pointermove',function(e){
  var g=e.target.closest&&e.target.closest('.glass');
  if(g){var r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')}
},{passive:true});

/* ---------------- Team: render from js/team.js ---------------- */
function safeHref(u){return/^(https?:|mailto:)/i.test(String(u||''))?u:null}
function monogram(){
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('class','mono');s.setAttribute('viewBox','196 253 632 560');
  ['M 826,392 L 785,350 L 371,726 L 241,597 L 198,639 L 369,809 Z',
   'M 333,256 L 608,255 L 690,338 L 690,394 L 610,468 L 610,361 L 577,328 L 414,328 L 413,470 L 335,471 Z',
   'M 690,558 L 690,736 L 615,811 L 411,811 L 490,739 L 586,738 L 610,714 L 611,629 Z'
  ].forEach(function(d){var p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);s.appendChild(p)});
  return s;
}
function renderTeam(){
  var list=$('#team'),data=Array.isArray(window.TEAM)?window.TEAM.filter(function(m){return m&&m.name&&m.role}):[];
  if(!list||!data.length)return;
  var joinCard=$('.member-join',list);
  $$('.member-slot',list).forEach(function(n){n.remove()});
  data.forEach(function(m){
    var li=document.createElement('li');li.className='member';
    var shot=document.createElement('div');shot.className='shot';
    if(m.photo){
      var img=new Image();img.alt=m.name+', '+m.role;img.loading='lazy';img.decoding='async';img.width=640;img.height=800;
      img.onerror=function(){img.remove();shot.insertBefore(monogram(),shot.firstChild)};
      img.src=m.photo;shot.appendChild(img);
    }else{shot.setAttribute('aria-hidden','true');shot.appendChild(monogram())}
    var meta=document.createElement('div');meta.className='meta';
    var h=document.createElement('h3');h.textContent=m.name;
    var p=document.createElement('p');p.textContent=m.role;
    meta.appendChild(h);meta.appendChild(p);
    var ls=(m.links||[]).filter(function(l){return l&&l.label&&safeHref(l.href)});
    if(ls.length){
      var w=document.createElement('div');w.className='links';
      ls.forEach(function(l){var a=document.createElement('a');a.href=l.href;a.textContent=l.label;a.rel='noopener';if(/^https?:/i.test(l.href))a.target='_blank';w.appendChild(a)});
      meta.appendChild(w);
    }
    li.appendChild(shot);li.appendChild(meta);
    list.insertBefore(li,joinCard);
  });
}
renderTeam();

/* ---------------- Orbit instrument (Three.js, on demand) ---------------- */
var hero=$('#hero');
function loadScript(src,ok,fail){var s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=fail||function(){};document.head.appendChild(s)}

function initOrb(){
  var canvas=$('#orb');if(!canvas||!hero)return;
  var gl=null;
  try{var t=document.createElement('canvas');gl=t.getContext('webgl')||t.getContext('experimental-webgl')}catch(e){}
  if(!gl)return;                                   /* CSS fallback stays */
  var small=matchMedia('(max-width: 720px)').matches;
  var cores=navigator.hardwareConcurrency||8;
  var saver=!!(navigator.connection&&navigator.connection.saveData);
  var low=small||cores<=4||saver;
  var run=function(){try{build()}catch(e){/* keep CSS fallback */}};
  if(window.THREE)run();
  else loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',run);

  function build(){
    var T=window.THREE;
    var renderer=new T.WebGLRenderer({canvas:canvas,antialias:!low,alpha:true,powerPreference:'high-performance'});
    var dpr=Math.min(window.devicePixelRatio||1,low?1.25:1.75);
    renderer.setPixelRatio(dpr);renderer.setClearColor(0x000000,0);
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,60);cam.position.set(0,0,10);
    var g=new T.Group();scene.add(g);

    /* palettes: dark = additive light on black, light = ink lines on white/cyan */
    var PAL={
      dark :{line:0x9db4ff,line2:0x6a86ff,node:0xdfe8ff,pale:0xcfdaff,lime:0xb6ff2a,glow:0x3f63ff,add:true, a1:.55,a2:.3,aN:.9,aP:.7,aG:.5,fres:0x6a86ff,fa:1.0},
      light:{line:0x0b5f78,line2:0x139cb5,node:0x0a4f63,pale:0x0b5f78,lime:0x6faa00,glow:0x39c6dc,add:false,a1:.5,a2:.28,aN:.85,aP:.55,aG:.4,fres:0x139cb5,fa:.55}
    };
    var mats=[],blendable=[];
    function lineMat(){var m=new T.LineBasicMaterial({transparent:true,depthWrite:false});mats.push(m);blendable.push(m);return m}

    function glowTex(){
      var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');
      var r=x.createRadialGradient(64,64,0,64,64,64);
      r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.32)');r.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=r;x.fillRect(0,0,128,128);return new T.CanvasTexture(c);
    }
    var gtex=glowTex();
    function sprite(scale){var m=new T.SpriteMaterial({map:gtex,transparent:true,depthWrite:false});blendable.push(m);var s=new T.Sprite(m);s.scale.set(scale,scale,1);return s}

    /* soft blue light behind the core */
    var halo=sprite(12);halo.position.z=-1.5;g.add(halo);

    /* outer faceted shell (thin lines) + vertex nodes */
    var shellGeo=new T.IcosahedronGeometry(1.95,1);
    var shellMat=lineMat();var shell=new T.LineSegments(new T.EdgesGeometry(shellGeo),shellMat);g.add(shell);
    var nodeMat=new T.PointsMaterial({size:.075,sizeAttenuation:true,transparent:true,depthWrite:false});blendable.push(nodeMat);
    var nodes=new T.Points(shellGeo,nodeMat);shell.add(nodes);

    /* inner counter-rotating shell */
    var innerMat=lineMat();var inner=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.15,0)),innerMat);g.add(inner);

    /* fresnel core: dark glass that only lights at the rim */
    var coreMat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{uColor:{value:new T.Color(0x6a86ff)},uA:{value:1}},
      vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 uColor;uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);gl_FragColor=vec4(uColor,(f*.8+.05)*uA);}'
    });
    blendable.push(coreMat);
    g.add(new T.Mesh(new T.IcosahedronGeometry(1.2,low?2:3),coreMat));

    /* orbits with travellers (one lime = the single accent) */
    var seg=low?96:160,orbits=[];
    var cfg=[{r:2.9,rot:[1.15,.2,0],sp:.16,acc:false,sz:.05,a:'a1'},{r:3.5,rot:[.35,.9,.4],sp:-.11,acc:true,sz:.062,a:'a2'},{r:4.0,rot:[-.7,-.4,.9],sp:.07,acc:false,sz:.045,a:'a2'}];
    cfg.forEach(function(c){
      var pts=[];for(var i=0;i<seg;i++){var a=i/seg*Math.PI*2;pts.push(new T.Vector3(Math.cos(a)*c.r,Math.sin(a)*c.r,0))}
      var m=lineMat();var ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),m);
      var pivot=new T.Group();pivot.rotation.set(c.rot[0],c.rot[1],c.rot[2]);pivot.add(ring);
      var spin=new T.Group();pivot.add(spin);
      var tm=new T.MeshBasicMaterial({transparent:true});mats.push(tm);
      var dot=new T.Mesh(new T.SphereGeometry(c.sz,12,12),tm);dot.position.x=c.r;spin.add(dot);
      var tg=null;if(c.acc){tg=sprite(.7);tg.position.x=c.r;spin.add(tg)}
      spin.rotation.z=Math.random()*6.28;
      g.add(pivot);orbits.push({ring:m,spin:spin,sp:c.sp,dot:tm,acc:c.acc,tg:tg,a:c.a});
    });

    /* ambient particles */
    var N=low?200:560,pos=new Float32Array(N*3);
    for(var i=0;i<N;i++){var r=5+Math.random()*12,th=Math.random()*6.2832,ph=Math.acos(2*Math.random()-1);
      pos[i*3]=r*Math.sin(ph)*Math.cos(th);pos[i*3+1]=r*Math.sin(ph)*Math.sin(th)*.7;pos[i*3+2]=r*Math.cos(ph)-2}
    var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
    var pm=new T.PointsMaterial({size:.034,sizeAttenuation:true,transparent:true,depthWrite:false});blendable.push(pm);
    var dust=new T.Points(pg,pm);scene.add(dust);

    var mq=matchMedia('(prefers-color-scheme: light)');
    function theme(){
      var P=mq.matches?PAL.light:PAL.dark,B=P.add?T.AdditiveBlending:T.NormalBlending;
      blendable.forEach(function(m){m.blending=B;m.needsUpdate=true});
      shellMat.color.setHex(P.line);shellMat.opacity=P.a1;
      innerMat.color.setHex(P.line2);innerMat.opacity=P.a1;
      nodeMat.color.setHex(P.node);nodeMat.opacity=P.aN;
      pm.color.setHex(P.pale);pm.opacity=P.aP*.8;
      halo.material.color.setHex(P.glow);halo.material.opacity=P.aG*(P.add?1:.7);
      coreMat.uniforms.uColor.value.setHex(P.fres);coreMat.uniforms.uA.value=P.fa;
      orbits.forEach(function(o){
        o.ring.color.setHex(P.line);o.ring.opacity=P[o.a];
        o.dot.color.setHex(o.acc?P.lime:P.pale);o.dot.opacity=1;
        if(o.tg){o.tg.material.color.setHex(P.lime);o.tg.material.opacity=P.add?.55:.35}
      });
    }
    theme();
    if(mq.addEventListener)mq.addEventListener('change',function(){theme();if(!running)draw(performance.now())});

    /* sizing: orb sits right of the headline on wide screens, above it on narrow ones */
    function size(){
      var w=canvas.clientWidth||hero.clientWidth,h=canvas.clientHeight||hero.clientHeight;if(!w||!h)return;
      renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
      var a=w/h;
      if(a>1.15){g.position.set(Math.min(3.6,1.5*a),.05,0);g.scale.setScalar(1)}
      else{g.position.set(0,h>w?1.75:.4,0);g.scale.setScalar(Math.max(.46,Math.min(.85,a*1.0)))}
    }
    size();
    if(window.ResizeObserver)new ResizeObserver(function(){size();if(!running)draw(performance.now())}).observe(hero);else addEventListener('resize',size);

    /* pointer */
    var tx=0,ty=0,mx=0,my=0;
    if(!rm)addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});

    var last=0,running=false,raf=0,frames=0,acc=0,t0=performance.now();
    function draw(now){
      var time=(now-t0)*.001;
      mx+=(tx-mx)*.045;my+=(ty-my)*.045;
      g.rotation.y=time*.11+mx*.5;g.rotation.x=Math.sin(time*.18)*.12+my*.3;
      shell.rotation.y=time*.05;inner.rotation.y=-time*.2;inner.rotation.x=time*.13;
      orbits.forEach(function(o){o.spin.rotation.z+=o.sp*.016});
      dust.rotation.y=time*.012-mx*.06;dust.rotation.x=my*.04;
      cam.position.x=mx*.35;cam.position.y=-my*.22;cam.lookAt(0,0,0);
      renderer.render(scene,cam);
    }
    function loop(now){
      if(!running)return;raf=requestAnimationFrame(loop);
      var dt=now-last;last=now;draw(now);
      /* one-time watchdog: if the device struggles, drop resolution and dust */
      if(frames<120){frames++;if(frames>20)acc+=dt;if(frames===120&&acc/100>34){renderer.setPixelRatio(1);dust.visible=false;size()}}
    }
    function start(){if(running||rm)return;running=true;last=performance.now();raf=requestAnimationFrame(loop)}
    function stop(){running=false;cancelAnimationFrame(raf)}

    draw(performance.now());
    hero.classList.add('gl');
    if(!rm){
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){es[0].isIntersecting&&!document.hidden?start():stop()},{threshold:0}).observe(hero);
      else start();
      document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});
    }
    canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();stop();hero.classList.remove('gl')});
  }
}
/* start the 3D after first paint so text and layout are never blocked */
(window.requestIdleCallback||function(f){setTimeout(f,350)})(initOrb,{timeout:1200});

/* ---------------- Animation (GSAP) ---------------- */
if(!anim){window.__aboutOK=true;return}

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});

function split(el){
  var txt=el.textContent.trim().replace(/\s+/g,' ');
  el.setAttribute('aria-label',txt);
  el.textContent='';
  txt.split(' ').forEach(function(word,i,all){
    var wm=document.createElement('span');wm.className='wm';wm.setAttribute('aria-hidden','true');
    var w=document.createElement('span');w.className='w';w.textContent=word;wm.appendChild(w);
    el.appendChild(wm);if(i<all.length-1)el.appendChild(document.createTextNode(' '));
  });
  return $$('.w',el);
}

/* the D logo draws once */
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){brand.classList.add('draw')});

/* hero: the one orchestrated entrance */
var title=$('.hero-title'),tw=split(title);
gsap.set(tw,{yPercent:118});
var rest=$$('[data-hero]').filter(function(el){return el!==title});
gsap.set(rest,{opacity:0,y:18});
gsap.set('[data-hero]',{visibility:'visible'});
var heroTl=gsap.timeline({delay:.25,defaults:{ease:'power3.out'}});
heroTl.to('.atmos',{opacity:1,duration:2.4,ease:'power2.out'},0)
  .to(tw,{yPercent:0,duration:1.6,stagger:.13,ease:'expo.out'},.1)
  .to('.hero-sub',{opacity:1,y:0,duration:1.1},.85)
  .to('.hero-desc',{opacity:1,y:0,duration:1.1},1.0)
  .to('.hero-cta > *',{opacity:1,y:0,duration:1,stagger:.1,clearProps:'transform,opacity'},1.15)
  .to('.cue',{opacity:1,y:0,duration:1.2,clearProps:'transform,opacity'},1.6);

/* hero leaves gently on scroll */
gsap.to('.hero-fx',{yPercent:12,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
gsap.to('.hero-in',{y:-50,opacity:.2,ease:'none',scrollTrigger:{trigger:hero,start:'30% top',end:'bottom top',scrub:true}});

/* headings: same masked word reveal everywhere, once */
$$('[data-split]').forEach(function(h){
  if(h===title)return;
  var w=split(h);
  gsap.set(w,{yPercent:118});gsap.set(h,{visibility:'visible'});
  ScrollTrigger.create({trigger:h,start:'top 88%',once:true,onEnter:function(){gsap.to(w,{yPercent:0,duration:1.25,stagger:.07,ease:'expo.out'})}});
});

/* body copy: a quiet fade, once */
$$('[data-fade]').forEach(function(el){
  if(el.hasAttribute('data-hero'))return;
  gsap.set(el,{opacity:0,y:12,visibility:'visible'});
  ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter:function(){gsap.to(el,{opacity:1,y:0,duration:1.1,ease:'power3.out',clearProps:'transform,opacity'})}});
});

/* mission & vision: panels unveil from the top edge */
$$('[data-panel]').forEach(function(p,i){
  gsap.set(p,{visibility:'visible',clipPath:'inset(0% 0% 100% 0% round 28px)',opacity:.4});
  ScrollTrigger.create({trigger:p,start:'top 86%',once:true,onEnter:function(){
    gsap.to(p,{clipPath:'inset(0% 0% 0% 0% round 28px)',opacity:1,duration:1.5,delay:i*.12,ease:'expo.out',clearProps:'clipPath,opacity'})}});
});

/* approach: line draws with scroll, stages light up in order */
(function(){
  var tl=$('#tl'),line=$('.tl-line',tl),sts=$$('.st',tl),pos=[];
  function measure(vertical){
    var len=vertical?tl.offsetHeight-14:tl.offsetWidth-7;
    pos=sts.map(function(s){var n=$('.node',s);var c=vertical?s.offsetTop+n.offsetTop:s.offsetLeft+n.offsetLeft;return Math.max(0,c/len)});
  }
  function apply(p){
    tl.style.setProperty('--p',p.toFixed(4));
    sts.forEach(function(s,i){s.classList.toggle('on',p>0&&p>=pos[i]-.0005)});
  }
  var mm=gsap.matchMedia();
  mm.add('(min-width: 821px)',function(){
    measure(false);
    ScrollTrigger.create({trigger:tl,start:'top 80%',end:'top 32%',scrub:.35,onRefresh:function(s){measure(false);apply(s.progress)},onUpdate:function(s){apply(s.progress)}});
    apply(0);
  });
  mm.add('(max-width: 820px)',function(){
    measure(true);
    ScrollTrigger.create({trigger:tl,start:'top 72%',end:'bottom 62%',scrub:.35,onRefresh:function(s){measure(true);apply(s.progress)},onUpdate:function(s){apply(s.progress)}});
    apply(0);
  });
})();

/* people: cards in sequence */
gsap.set('.member',{opacity:0,y:16,visibility:'visible'});
ScrollTrigger.batch('.member',{start:'top 92%',once:true,onEnter:function(b){gsap.to(b,{opacity:1,y:0,duration:1.1,stagger:.12,ease:'power3.out',clearProps:'transform,opacity'})}});

/* depth: slow drifts only */
gsap.to('.atmos .a1',{y:-180,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.to('.atmos .a2',{y:140,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.8}});
gsap.to('.orbit-mark',{yPercent:-14,ease:'none',scrollTrigger:{trigger:'#who',start:'top bottom',end:'bottom top',scrub:true}});
gsap.fromTo('.join-fx',{scale:.88},{scale:1.04,ease:'none',scrollTrigger:{trigger:'#join',start:'top bottom',end:'bottom bottom',scrub:true}});

/* layout settles after fonts load */
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){ScrollTrigger.refresh()});
addEventListener('load',function(){ScrollTrigger.refresh()});

window.__aboutOK=true;
})();
