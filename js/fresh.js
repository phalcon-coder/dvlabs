(function(){
  var m=document.querySelector('meta[name="dvl-build"]');
  if(!m||!window.fetch)return;
  var cur=m.getAttribute('content'),busy=false,last=0;
  function check(force){
    var now=Date.now();
    if(busy||(!force&&now-last<30000))return;
    busy=true;last=now;
    fetch('/version.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(v){
      busy=false;
      if(!v||!v.build||v.build===cur)return;
      var k='dvl-reloaded-'+v.build;
      try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
      location.reload();
    }).catch(function(){busy=false});
  }
  addEventListener('pageshow',function(e){if(e.persisted)check(true)});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check(false)});
  check(true);
})();
