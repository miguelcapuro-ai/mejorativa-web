/* Efectos al bajar la página (dic 2026): lámina que se transforma (Presentaciones) y hoja de vida que se desarma (CV en el Quirófano).
   Solo transform y opacity, un cálculo por cuadro, y nada si la persona pidió menos movimiento. */
(function(){
  if(!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cl=function(x){return x<0?0:x>1?1:x};
  var ease=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
  var items=[];

  /* Presentaciones */
  var m=document.getElementById('morph'),sl=document.getElementById('slides');
  if(m&&sl){
    m.hidden=false;m.removeAttribute('aria-hidden');sl.hidden=true;
    var meter=m.querySelector('.morph-meter'),tb=m.querySelector('.mt-before'),ta=m.querySelector('.mt-after'),
        bl=[].slice.call(m.querySelectorAll('.m-before li')),al=[].slice.call(m.querySelectorAll('.m-after li')),
        cb=m.querySelector('.mc-before'),ca=m.querySelector('.mc-after');
    items.push({el:m,draw:function(p){
      meter.style.setProperty('--p',p.toFixed(3));
      var a=cl((p-.12)/.22);
      bl.forEach(function(li,i){var k=cl(a*7-i);li.style.opacity=(1-k).toFixed(3);li.style.transform='translateX('+(-16*k).toFixed(1)+'px)'});
      var bo=cl((p-.26)/.06),b=cl((p-.33)/.06);
      tb.style.opacity=(1-bo).toFixed(3);ta.style.opacity=b.toFixed(3);ta.style.transform='translateY('+(14*(1-b)).toFixed(1)+'px)';
      al.forEach(function(li,i){var k=cl((p-.4)/.07-i*.9);li.style.opacity=k.toFixed(3);li.style.transform='translateX('+(-18*(1-k)).toFixed(1)+'px)'});
      var c=cl((p-.36)/.08);cb.style.opacity=(1-c).toFixed(3);ca.style.opacity=c.toFixed(3);
    }});
  }

  /* CV en el Quirófano */
  var e=document.getElementById('explode');
  if(e){
    document.documentElement.classList.add('fx');
    var L=[].slice.call(e.querySelectorAll('.ex-layer')),n=L.length,cap=e.querySelector('.ex-cap');
    items.push({el:e,draw:function(p){
      var s=ease(cl((p-.08)/.55)),t=cl((p-.4)/.18),G=Math.min(56,innerHeight*.07);
      L.forEach(function(l,i){
        l.style.setProperty('--ty',(i*G*s).toFixed(1)+'px');
        l.style.setProperty('--rx',(6*s).toFixed(2)+'deg');
        l.style.setProperty('--r',(14*s).toFixed(1)+'px');
        l.style.setProperty('--t',t.toFixed(3));
      });
      if(cap) cap.style.transform='translateY('+((n-1)*G*s).toFixed(1)+'px)';
    }});
  }

  if(!items.length) return;
  var queued=false;
  function frame(){
    queued=false;var vh=innerHeight;
    items.forEach(function(it){
      var r=it.el.getBoundingClientRect(),span=r.height-vh*.75;
      if(r.bottom<-vh||r.top>vh*2) return;
      it.draw(cl((vh*.25-r.top)/(span>1?span:1)));
    });
  }
  function q(){if(!queued){queued=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',q,{passive:true});addEventListener('resize',q);q();
})();
