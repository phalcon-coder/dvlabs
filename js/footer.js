(function(){var w=document.querySelector('.ft-word'),t=document.getElementById('ftTop');if(!w)return;
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,live=0;
function set(x,y){w.style.setProperty('--mx',x+'px');w.style.setProperty('--my',y+'px')}
addEventListener('pointermove',function(e){var r=w.getBoundingClientRect();if(e.clientY>r.top-160&&e.clientY<r.bottom+160){live=performance.now();set(e.clientX-r.left,e.clientY-r.top)}},{passive:true});
if(!rm)(function f(n){requestAnimationFrame(f);if(n-live<2500)return;var r=w.getBoundingClientRect();set(r.width*(.5+.42*Math.sin(n/1900)),r.height*.5)})(0);
else set(w.offsetWidth/2,w.offsetHeight/2);
if(t)t.addEventListener('click',function(){scrollTo({top:0,behavior:rm?'auto':'smooth'})});
})();
