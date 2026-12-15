/* ============================================================
   BACKGROUND: Hex Field (Three.js)
   ============================================================ */
(function(){
var root=document.documentElement, theme=null;

if(theme!=='light'&&theme!=='dark')theme=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
root.setAttribute('data-theme',theme);

var R=1.4,W=Math.sqrt(3)*R,DZ=1.5*R,COLS=36,ROWS=40,TILE=R*0.93,H=10,LIFT=1.15,SIGMA=1.6;
var canvas=document.getElementById('bg');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<720?1.25:1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;

var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(40,1,0.1,200);

/* tiles */
var N=COLS*ROWS,px=new Float32Array(N),pz=new Float32Array(N),base=new Float32Array(N),lift=new Float32Array(N),glow=new Float32Array(N);
for(var r=0,i=0;r<ROWS;r++)for(var c=0;c<COLS;c++,i++){
 px[i]=(c-COLS/2)*W+(r%2?W/2:0);pz[i]=16-r*DZ;
 base[i]=0.35+0.25*Math.sin(px[i]*0.35+pz[i]*0.2)*Math.cos(pz[i]*0.3-px[i]*0.1)+Math.random()*0.15;
}
var tg=new THREE.CylinderGeometry(TILE,TILE,1,6,1);tg.translate(0,-0.5,0);
var tm=new THREE.MeshStandardMaterial({color:0x0d0f14,metalness:.4,roughness:.4});
var tiles=new THREE.InstancedMesh(tg,tm,N);tiles.castShadow=tiles.receiveShadow=true;scene.add(tiles);

var gg=new THREE.CircleGeometry(TILE,6);gg.rotateX(-Math.PI/2);gg.rotateY(Math.PI/2);
var aGlow=new THREE.InstancedBufferAttribute(glow,1);aGlow.setUsage(THREE.DynamicDrawUsage);gg.setAttribute('aGlow',aGlow);
var gm=new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{uBlue:{value:new THREE.Color()},uLime:{value:new THREE.Color()},uRim:{value:new THREE.Color()},uRimA:{value:.2},uA:{value:TILE*0.866}},
 vertexShader:'attribute float aGlow;varying vec2 vP;varying float vG;void main(){vP=position.xz;vG=aGlow;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 uBlue,uLime,uRim;uniform float uRimA,uA;varying vec2 vP;varying float vG;'+
 'void main(){vec2 p=vP;float m=max(max(abs(p.x),abs(dot(p,vec2(.5,.866)))),abs(dot(p,vec2(-.5,.866))));'+
 'float d=uA-m;float rim=1.-smoothstep(0.,uA*.14,d);float g=clamp(vG,0.,1.);'+
 'vec3 c=mix(uRim,uBlue,clamp(g*1.6,0.,1.))+uLime*g*g*g*.45;'+
 'float a=clamp(rim*(uRimA+g*1.1)+g*.26*(1.-rim*.5),0.,1.);if(a<.003)discard;gl_FragColor=vec4(c,a);}'
});
var glowMesh=new THREE.InstancedMesh(gg,gm,N);glowMesh.renderOrder=2;glowMesh.frustumCulled=false;tiles.frustumCulled=false;scene.add(glowMesh);

/* lights */
var hemi=new THREE.HemisphereLight(0x8090c0,0x05070b,.4);scene.add(hemi);
var key=new THREE.DirectionalLight(0xffffff,1);key.position.set(-14,26,10);key.target.position.set(0,0,-8);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);
var sc=key.shadow.camera;sc.left=-45;sc.right=45;sc.top=45;sc.bottom=-45;sc.near=1;sc.far=100;
key.shadow.bias=-0.0006;key.shadow.normalBias=0.05;scene.add(key,key.target);
var rimL=new THREE.DirectionalLight(0x4a6bff,.5);rimL.position.set(18,10,-20);scene.add(rimL);
var blueL=new THREE.PointLight(0x2b4cff,2.6,17,2);scene.add(blueL);
var limeL=new THREE.PointLight(0xb6ff2a,.5,7,2);scene.add(limeL);

var T={
 dark:{bg:0x05070b,tile:0x0d0f14,metal:.4,rough:.38,hemi:.4,hemiC:0x8090c0,hemiG:0x05070b,key:1.05,keyC:0xb4c0ff,rim:.55,blue:2.6,lime:.5,add:true,
  gBlue:[.16,.3,1],gLime:[.6,1,.1],gRim:[.75,.8,1],rimA:.22},
 light:{bg:0xf2f8fb,tile:0xe3f2f7,metal:.05,rough:.55,hemi:.95,hemiC:0xffffff,hemiG:0x9cc3cf,key:1.1,keyC:0xfff6e8,rim:.2,blue:1.5,lime:.3,add:false,
  gBlue:[.06,.72,.86],gLime:[.35,.85,.55],gRim:[.9,1,1],rimA:.9}
};
var cfg;
function apply(name){
 theme=name;cfg=T[name];root.setAttribute('data-theme',name);
 scene.background=new THREE.Color(cfg.bg);scene.fog=new THREE.Fog(cfg.bg,28,62);
 tm.color.setHex(cfg.tile);tm.metalness=cfg.metal;tm.roughness=cfg.rough;
 hemi.intensity=cfg.hemi;hemi.color.setHex(cfg.hemiC);hemi.groundColor.setHex(cfg.hemiG);
 key.intensity=cfg.key;key.color.setHex(cfg.keyC);rimL.intensity=cfg.rim;
 var u=gm.uniforms;u.uBlue.value.setRGB(cfg.gBlue[0],cfg.gBlue[1],cfg.gBlue[2]);u.uLime.value.setRGB(cfg.gLime[0],cfg.gLime[1],cfg.gLime[2]);
 u.uRim.value.setRGB(cfg.gRim[0],cfg.gRim[1],cfg.gRim[2]);u.uRimA.value=cfg.rimA;
 gm.blending=cfg.add?THREE.AdditiveBlending:THREE.NormalBlending;gm.needsUpdate=true;tm.needsUpdate=true;
}
apply(theme);
matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(e){apply(e.matches?'light':'dark')});

/* pointer */
var ndc=new THREE.Vector2(0,0),ndcS=new THREE.Vector2(0,0),lastMove=-1e9;
var ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(0,0,-6),hitS=new THREE.Vector3(0,0,-6);
addEventListener('pointermove',function(e){ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);lastMove=performance.now();});
document.addEventListener('pointerleave',function(){lastMove=performance.now()-2000;});

var baseV=new THREE.Vector3(0,15,17),look=new THREE.Vector3(0,0,-5);
var lw0=0,lh0=0,vhEl=document.getElementById('vh');function stableH(){return(vhEl&&vhEl.offsetHeight)||innerHeight}
function resize(){
 var w=innerWidth,h=stableH();if(w===lw0&&h===lh0)return;lw0=w;lh0=h;var a=w/h;renderer.setSize(w,h,false);camera.aspect=a;camera.updateProjectionMatrix();
 baseV.set(0,15,17);var s=a<1.4?Math.min(1.4/a,2.2):1;baseV.multiplyScalar(s);baseV.z=17*s-(s-1)*5;
}
addEventListener('resize',resize);resize();

var dummy=new THREE.Object3D(),prev=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 var dt=Math.min((now-prev)/1000,.05);prev=now;var k=1-Math.exp(-dt*8);
 var idle=now-lastMove>2500;
 if(idle){ndc.set(Math.sin(now*.00025)*.55,Math.cos(now*.0004)*.25-.05);}
 ndcS.lerp(ndc,1-Math.exp(-dt*6));
 camera.position.set(baseV.x+ndcS.x*1.4,baseV.y-ndcS.y*.6,baseV.z);camera.lookAt(look);camera.updateMatrixWorld();
 ray.setFromCamera(ndc,camera);
 if(ray.ray.intersectPlane(plane,hit)){}
 hitS.lerp(hit,1-Math.exp(-dt*14));
 blueL.position.set(hitS.x,2.6,hitS.z);limeL.position.set(hitS.x,1.6,hitS.z);
 blueL.intensity=cfg.blue;limeL.intensity=cfg.lime;
 var best=1e9,bi=0,i,dx,dz;
 for(i=0;i<N;i++){dx=px[i]-hit.x;dz=pz[i]-hit.z;var d2=dx*dx+dz*dz;if(d2<best){best=d2;bi=i;}}
 var cx=px[bi],cz=pz[bi],inv=1/(2*SIGMA*SIGMA);
 for(i=0;i<N;i++){
  dx=px[i]-cx;dz=pz[i]-cz;var w=Math.exp(-(dx*dx+dz*dz)*inv);if(w<.01)w=0;
  lift[i]+=(w*LIFT-lift[i])*k;glow[i]+=(w-glow[i])*k;
  var y=base[i]+lift[i];
  dummy.position.set(px[i],y,pz[i]);dummy.scale.set(1,H,1);dummy.updateMatrix();tiles.setMatrixAt(i,dummy.matrix);
  dummy.position.y=y+.012;dummy.scale.set(1,1,1);dummy.updateMatrix();glowMesh.setMatrixAt(i,dummy.matrix);
 }
 tiles.instanceMatrix.needsUpdate=true;glowMesh.instanceMatrix.needsUpdate=true;aGlow.needsUpdate=true;
 renderer.render(scene,camera);
}
requestAnimationFrame(frame);
})();

/* ============================================================
   UI: Nav, brand choreography, project cards, feedback
   ============================================================ */
(function(){
var $=function(s){return document.querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))};
var cl=function(v,a,b){return Math.min(b==null?1:b,Math.max(a==null?0:a,v))},lp=function(a,b,t){return a+(b-a)*t},eo=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},eo2=function(t){return 1-Math.pow(1-t,3)};
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
history.scrollRestoration='manual';scrollTo(0,0);
var root=document.documentElement,brand=$('#brand'),logo=$('#brand svg'),word=$('#word'),tag=$('#tag'),nav=$('#nav'),navbg=$('#navbg'),nl=$$('#nav a'),meet=$('#meet'),stage=$('#stage'),proj=$('#projects');
/* Project data comes from projects.js (loaded before this file) */
var PR = window.PROJECTS || [];
var vhEl=$('#vh'),VHc=innerHeight;function setH(){VHc=(vhEl&&vhEl.offsetHeight)||innerHeight}setH();
var openI=null,hov=null,enter=0,done=false;
var cards=PR.map(function(q,i){var a=document.createElement('article');a.className='card';a.tabIndex=0;a.setAttribute('role','button');a.setAttribute('aria-label',q.n);
a.innerHTML='<div class="row"><div class="lg"><img src="'+q.i+'" alt="'+q.n+' logo" class="plogo" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{textContent:\''+q.n.charAt(0)+'\'}))"></div><div><h3>'+q.n+'</h3><small>'+q.t+'</small></div></div><div class="more"><p class="lede">'+q.d+'</p>'+((q.p&&q.p.length)?'<ul>'+q.p.map(function(x){return'<li><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'+x+'</li>'}).join('')+'</ul>':'')+((q.g&&q.g.length)?'<div class="tags">'+q.g.map(function(x){return'<span>'+x+'</span>'}).join('')+'</div>':'')+(q.l?'<a class="explore" href="'+q.l.href+'">'+q.l.text+' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></a>':'')+'</div><button class="x" aria-label="Close"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>';
a.addEventListener('mouseenter',function(){hov=i;if(openI===null)layout()});a.addEventListener('mouseleave',function(){hov=null;if(openI===null)layout()});
a.addEventListener('click',function(){if(openI===null)openCard(i)});a.addEventListener('keydown',function(e){if(e.key==='Enter'&&openI===null)openCard(i)});
a.querySelector('.x').addEventListener('click',function(e){e.stopPropagation();closeCard()});
stage.appendChild(a);return a});

function layout(){
  var W=innerWidth,H=VHc,m=W<720,n=cards.length,mid=(n-1)/2,
      cw=m?190:250,ch=m?270:350,gap=m?42:68;

  cards.forEach(function(c,i){
    var k=i-mid, x=k*gap, y=k*k*8+(1-enter)*H*.8,
        r=k*(m?4:5), w=cw, h=ch, z=i+1, s=1, o=enter,
        fixed=false;

    if(openI===null){
      if(hov===i){ y-=m?60:84; r*=.25; z=50; }
    }
    else if(i===openI){
      w=m?W*.92:Math.min(820,W*.62);
      h=m?H*.8:Math.min(540,H*.76);
      x=0; y=0; r=0; z=60; o=1; fixed=true;
    }
    else{
      var j=i<openI?i:i-1, q=j-(n-2)/2;
      x=m?W*1.1:W*.34+q*30; y=0; r=q*3; s=.82; o=m?0:1;
    }

    var st=c.style;
    st.width=w+'px'; st.height=h+'px'; st.zIndex=z; st.opacity=o;
    st.pointerEvents=(enter>.6&&(openI===null||i===openI))?'auto':'none';

    if(fixed){
      st.position='fixed';
      st.left='50%'; st.top='50%';
      st.transform='translate(-50%,-50%)';
    } else {
      st.position='absolute';
      st.left='50%'; st.top='50%';
      st.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')';
    }
  });
}
function openCard(i){openI=i;hov=null;enter=1;stage.classList.add('op');cards[i].classList.add('open');root.classList.add('lock');layout()}
function closeCard(){if(openI===null)return;cards[openI].classList.remove('open');openI=null;stage.classList.remove('op');if(done)root.classList.remove('lock');layout()}
var dm=$('#dim');if(dm)dm.addEventListener('click',closeCard);addEventListener('keydown',function(e){if(e.key==='Escape')closeCard()});
var lt=$('#ltxt');lt.innerHTML=lt.textContent.split(' ').map(function(w){return'<span>'+w+'</span>'}).join(' ');var words=$$('#ltxt span');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});$$('.rv').forEach(function(el){io.observe(el)});
addEventListener('pointermove',function(e){var g=e.target.closest&&e.target.closest('.glass');if(g){var r=g.getBoundingClientRect();g.style.setProperty('--mx',e.clientX-r.left+'px');g.style.setProperty('--my',e.clientY-r.top+'px')}});
var fd=$('#fbd'),ff=$('#fbf'),fs=$('#fbs');$('#fbb').addEventListener('click',function(){fs.textContent='';fd.showModal()});$('#fbx').addEventListener('click',function(){fd.close()});
fd.addEventListener('click',function(e){if(e.target===fd)fd.close()});
ff.addEventListener('submit',function(e){e.preventDefault();fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(ff)).toString()}).then(function(r){if(!r.ok)throw 0;fs.textContent='Thanks, feedback sent.';ff.reset();setTimeout(function(){fd.close()},1400)}).catch(function(){fs.textContent='Could not send. Try again later.'})});
var t0=null,S={a:0,w:0,n:0,g:0},em=40,bw=0,bh=0,tw=0,th=0,nw=0,pTop=0,cTop=0,lTop=0,nOff=[];
function measure(){em=parseFloat(getComputedStyle(brand).fontSize);bw=brand.offsetWidth;bh=brand.offsetHeight;tw=tag.offsetWidth;th=tag.offsetHeight;nw=nav.offsetWidth;setH();pTop=proj.offsetTop;lTop=$('#lead').offsetTop;cTop=$('#connect').offsetTop;nOff=nl.map(function(a){return nw/2-(a.offsetLeft+a.offsetWidth/2)})}
function start(){if(t0!==null)return;measure();t0=performance.now()-(rm?9000:0);brand.style.opacity=1;brand.classList.add('draw')}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);setTimeout(start,2000);
addEventListener('resize',function(){measure();layout()});
function frame(now){requestAnimationFrame(frame);if(t0===null)return;
var t=(now-t0)/1000;S.a=eo(cl((t-1.9)/1.2));S.w=eo2(cl((t-2.3)/1.1));S.n=eo2(cl((t-2.6)/1.2));S.g=eo2(cl((t-3.2)/.9));if(t>4.1&&!done){done=true;if(openI===null)root.classList.remove('lock')}
var W=innerWidth,H=VHc,y=scrollY,m=W<640,pe=.7*H,p=eo(cl(y/pe)),lw=em*1.05*632/560,sN=(m?14:21)/em,pad=m?16:28;
var L={s:.78,x:W/2-lw/2*.78,y:H/2-bh/2*.78},Hh={s:1,x:W/2-bw/2,y:H*.4-bh/2},N={s:sN,x:pad,y:32-bh/2*sN};
var b={s:lp(L.s,Hh.s,S.a),x:lp(L.x,Hh.x,S.a),y:lp(L.y,Hh.y,S.a)};
brand.style.transform='translate('+lp(b.x,N.x,p)+'px,'+lp(b.y,N.y,p)+'px) scale('+lp(b.s,N.s,p)+')';
word.style.clipPath='inset(-20% '+(1-S.w)*100+'% -20% 0)';word.style.transform='translateX('+(-(1-S.w)*em*.6)+'px)';
var ts=lp(1,m?Math.min(1.7,(W-32)/tw):2.4,p),ty=lp(H*.4+bh/2+32+th/2,H*.36,p)-Math.max(0,y-pe)-(1-S.g)*22;
tag.style.opacity=S.g;tag.style.transform='translate('+(W/2-tw*ts/2)+'px,'+(ty-th*ts/2)+'px) scale('+ts+')';
nav.style.transform='translateX('+lp((W-nw)/2,W-nw-(m?14:28),p)+'px)';
nl.forEach(function(a,i){var off=nOff[i]||0;a.style.transform='translateX('+off*(1-S.n)+'px)';a.style.opacity=S.n;});
var pr=cl((y-(lTop-.8*H))/(.45*H));words.forEach(function(w,i){w.style.opacity=.28+.72*cl(pr*words.length-i)});
meet.classList.toggle('show',done&&y>.3*H&&y<pTop-.4*H&&openI===null);
var ne=Math.round(cl((H-(pTop-y)-.1*H)/(.7*H))*50)/50;if(ne!==enter&&openI===null){enter=ne;layout()}
var mk=y+H*.4,cur=mk>cTop?3:mk>pTop?1:0;nl.forEach(function(a,i){a.classList.toggle('on',(i===cur))});
/* dim background + sync navbar glass with the SAME threshold */
var canvasEl=document.getElementById('bg');
var dimStart=pTop+H*.3, dimEnd=dimStart+H*.5;
var dimT=cl((y-dimStart)/(dimEnd-dimStart));
canvasEl.style.filter='brightness('+(1-dimT*.45)+')';
navbg.classList.toggle('glassy',dimT>0.05);
}
layout();requestAnimationFrame(frame);

/* ===== HAMBURGER MENU ===== */
var burger=document.getElementById('burger'),mobileMenu=document.getElementById('mobileMenu');
function toggleMenu(force){
  var open=force!=null?force:!burger.classList.contains('open');
  burger.classList.toggle('open',open);
  mobileMenu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open?'true':'false');
  burger.setAttribute('aria-label',open?'Close menu':'Open menu');
  mobileMenu.setAttribute('aria-hidden',open?'false':'true');
  root.classList.toggle('menu-lock',open);
}
burger.addEventListener('click',function(){toggleMenu()});
mobileMenu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){toggleMenu(false)})});
document.addEventListener('keydown',function(e){if(e.key==='Escape')toggleMenu(false)});
mobileMenu.addEventListener('click',function(e){if(e.target===mobileMenu)toggleMenu(false)});
addEventListener('resize',function(){if(innerWidth>640)toggleMenu(false)});
})();
