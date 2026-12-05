/* DarkvoyagerLabs: team cards. Independent of GSAP.
   Name scramble, pointer tilt + sheen, magnetic email. All skipped under prefers-reduced-motion. */
(function(){
'use strict';
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(rm)return;
var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
var cards=[].slice.call(document.querySelectorAll('.member:not(.member-join)'));
var CH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function scramble(h){
  if(h._run)return;
  var t=h.getAttribute('data-t');
  if(!t){t=h.textContent;h.setAttribute('data-t',t);h.setAttribute('aria-label',t)}
  var n=0;h._run=true;
  var iv=setInterval(function(){
    n+=.6;var out='';
    for(var i=0;i<t.length;i++)out+=(t[i]===' '||i<n)?t[i]:CH.charAt(Math.random()*CH.length|0);
    h.textContent=out;
    if(n>=t.length){clearInterval(iv);h.textContent=t;h._run=false}
  },32);
}

cards.forEach(function(c){
  var h=c.querySelector('h3'),mail=c.querySelector('.mail');
  /* decode once when the card scrolls into view */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){setTimeout(function(){scramble(h)},350);io.disconnect()}})},{threshold:.6});
    io.observe(c);
  }
  if(!fine)return;
  c.addEventListener('pointerenter',function(){scramble(h)});
  c.addEventListener('pointermove',function(e){
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--ry',((x-.5)*10).toFixed(2)+'deg');
    c.style.setProperty('--rx',(-(y-.5)*10).toFixed(2)+'deg');
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');
    c.style.setProperty('--my',(e.clientY-r.top)+'px');
    if(mail){
      var m=mail.getBoundingClientRect(),dx=e.clientX-(m.left+m.width/2),dy=e.clientY-(m.top+m.height/2);
      var near=Math.abs(dx)<m.width/2+40&&Math.abs(dy)<m.height/2+30;
      mail.style.setProperty('--mgx',near?(dx*.18).toFixed(1)+'px':'0px');
      mail.style.setProperty('--mgy',near?(dy*.3).toFixed(1)+'px':'0px');
    }
  },{passive:true});
  c.addEventListener('pointerleave',function(){
    ['--rx','--ry'].forEach(function(k){c.style.setProperty(k,'0deg')});
    if(mail){mail.style.setProperty('--mgx','0px');mail.style.setProperty('--mgy','0px')}
  });
});
})();
