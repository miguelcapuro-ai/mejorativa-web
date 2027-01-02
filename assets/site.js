(function(){
  var d=document, root=d.documentElement;

  /* Copiar correo */
  d.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click',function(){
      var done=function(){b.textContent='Copiado';setTimeout(function(){b.textContent='Copiar'},1800)};
      var fallback=function(){var r=d.createRange();r.selectNodeContents(d.getElementById('mail'));var s=getSelection();s.removeAllRanges();s.addRange(r)};
      try{navigator.clipboard.writeText(b.getAttribute('data-copy')).then(done,fallback)}catch(e){fallback()}
    });
  });

  /* Menú móvil */
  var burger=d.querySelector('.burger'), sheet=d.getElementById('menu');
  function setMenu(open){
    root.classList.toggle('menu-open',open);
    burger.setAttribute('aria-expanded',open?'true':'false');
    burger.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
    sheet.toggleAttribute('inert',!open);
  }
  if(burger&&sheet){
    sheet.setAttribute('inert','');
    burger.addEventListener('click',function(){setMenu(!root.classList.contains('menu-open'))});
    sheet.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('menu-open')){setMenu(false);burger.focus()}});
  }

  /* CTA fijo móvil y volver arriba: aparecen después del primer pantallazo */
  var dock=d.querySelector('.dock'), top=d.querySelector('.totop');
  if(top)top.addEventListener('click',function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});d.getElementById('contenido').focus({preventScroll:true})});
  var ticking=false;
  function onScroll(){ticking=false;var y=scrollY,h=innerHeight;
    if(dock)dock.classList.toggle('on',y>h*.6);
    if(top)top.classList.toggle('on',y>h*1.5);
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();

  /* Contactos: clic en WhatsApp, correo o teléfono. Solo se mide si la persona aceptó las cookies de Meta (mx.js); si no, no sale nada. */
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href]'); if(!a||!window.mjPixel)return;
    var h=a.getAttribute('href'), canal=h.indexOf('wa.me')>-1?'WhatsApp':h.indexOf('mailto:')===0?'Correo':h.indexOf('tel:')===0?'Teléfono':'';
    if(canal)window.mjPixel('Contact',{content_category:canal,content_name:canal+' · '+(a.getAttribute('data-where')||location.pathname)});
  });

  /* Fechas que vencen solas: pasada la hora de data-hasta, el bloque se oculta y aparece el de data-luego,
     o el texto cambia por data-luego-texto. Así el sitio no anuncia un taller que ya pasó. */
  d.querySelectorAll('[data-hasta]').forEach(function(el){
    var t=Date.parse(el.getAttribute('data-hasta')); if(!t||Date.now()<t)return;
    var txt=el.getAttribute('data-luego-texto'), alt=d.getElementById(el.getAttribute('data-luego')||'');
    if(txt!==null){el.textContent=txt}else{el.hidden=true;if(alt)alt.hidden=false}
  });

  /* El año del pie se pone al día solo. El HTML trae el año de su última edición, para quien no corre JS. */
  d.querySelectorAll('[data-anio]').forEach(function(el){var a=new Date().getFullYear();if(a>Number(el.textContent))el.textContent=a});


  /* ===== Sorpresas · nov 2026 ===== */
  var TIENDA='https://tienda.mejorativa.com';
  /* Regla de las frases: cada una se tiene que entender sola, sin depender de la parte del refrán que se omite.
     «Llévala puesta» solo sale con las frases que están en la tienda (enTienda); revisar la lista al sumar o quitar productos. */
  var enTienda=['El fin justifica… los miedos.','Dalo hoy… aunque sea temblando.','Cuando una puerta se cierra… yo construyo otra.','Ver para creer… creer para ver.','En mi mente… ya soy el mejor.','Nunca es tarde… llegaste con más historia y experiencia.','El que la hace, la paga… y el que no suelta, cumple condena.','Dime con quién andas… y te diré dónde floreces.','A veces tengo miedo… porque todo lo que pasa por mi mente se vuelve realidad.','El que busca… se encuentra.','A Dios rogando… y con el mazo dando.'];
  var cuentos=['El fin justifica… los miedos.','Dalo hoy… aunque sea temblando.','Cuando una puerta se cierra… yo construyo otra.','Ver para creer… creer para ver.','En mi mente… ya soy el mejor.','Nunca es tarde… llegaste con más historia y experiencia.','Más vale malo conocido… hasta que perdiste tiempo valioso allí.','El que la hace, la paga… y el que no suelta, cumple condena.','Dime con quién andas… y te diré dónde floreces.','Cada quien tiene lo que se merece… o lo que puede sostener.','A Dios rogando… y con el mazo dando.','A veces tengo miedo… porque todo lo que pasa por mi mente se vuelve realidad.','En boca cerrada… no entran descuentos.','El que busca… se encuentra.','Temblando… pero voy.','Crea fama… y échate a crecer.'];
  var propias=['No somos lo que decimos. Somos lo que repetimos.','Cambia el observador y cambia el resultado.','Toda conversación es una oportunidad de crear un futuro distinto.','Damos lo que somos. Ni más, ni menos.','Atrévete a ser más.'];
  function pick(a){return a[Math.floor(Math.random()*a.length)]}

  /* Frase escondida en el check del logo */
  d.querySelectorAll('.brand').forEach(function(b){
    var t=d.createElement('span');t.className='brand-secret';t.setAttribute('aria-hidden','true');
    t.innerHTML='';t.appendChild(d.createTextNode(pick(propias.concat(cuentos))));
    var i=d.createElement('i');i.textContent='Encontraste el check';t.appendChild(i);
    b.appendChild(t);
  });

  /* Frase para hoy, distinta en cada visita */
  var foot=d.querySelector('footer .wrap');
  if(foot){
    var useC=Math.random()<.6, fr=useC?pick(cuentos):pick(propias);
    var box=d.createElement('p');box.className='daily';
    var lb=d.createElement('b');lb.textContent='Frase para hoy';
    var q=d.createElement('q');q.textContent=fr;
    box.appendChild(lb);box.appendChild(q);
    var corp=/^\/(empresas|negociacion|presentaciones|inteligencia-artificial|diagnostico-ia)\//.test(location.pathname);
    if(useC&&!corp&&enTienda.indexOf(fr)>-1){var a=d.createElement('a');a.href=TIENDA;a.target='_blank';a.rel='noopener';a.textContent='Llévala puesta';box.appendChild(a)}
    foot.insertBefore(box,foot.firstChild);
  }

  /* Cinta: cada frase se voltea y muestra una pregunta */
  var band=d.querySelector('.phrases');
  if(band){
    var holdT;
    band.querySelectorAll('.track li[data-q]').forEach(function(li){
      var hidden=li.closest('ul[aria-hidden]');
      var svg=li.querySelector('svg'); if(svg)li.removeChild(svg);
      var txt=li.textContent;li.textContent='';
      var btn=d.createElement('button');btn.type='button';btn.className='pf';
      if(hidden)btn.tabIndex=-1;
      btn.setAttribute('aria-pressed','false');
      var f=d.createElement('span');f.className='pf-f';f.textContent=txt;
      var bk=d.createElement('span');bk.className='pf-b';bk.textContent=li.getAttribute('data-q');
      btn.appendChild(f);btn.appendChild(bk);li.appendChild(btn);if(svg)li.appendChild(svg);
      btn.addEventListener('click',function(){
        var on=!btn.classList.contains('on');
        btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on?'true':'false');
        band.classList.add('hold');clearTimeout(holdT);
        holdT=setTimeout(function(){band.classList.remove('hold');band.querySelectorAll('.pf.on').forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')})},6500);
      });
    });
  }

  /* Historia del tornillo */
  var sb=d.querySelector('.screw-btn'), st=d.getElementById('screw-story');
  if(sb&&st)sb.addEventListener('click',function(){var o=st.hasAttribute('hidden');st.toggleAttribute('hidden',!o);sb.setAttribute('aria-expanded',o?'true':'false');sb.firstChild.nodeValue=o?'Cerrar la historia ':'Ver la historia '});
  var screw=d.querySelector('.screw');
  if(screw){if('IntersectionObserver' in window){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){screw.classList.add('seen');so.disconnect()}})},{threshold:.25});so.observe(screw)}else screw.classList.add('seen')}

  /* Trayectoria: ver años anteriores */
  var my=d.querySelector('.more-years'), old=d.getElementById('tray-older');
  if(my&&old)my.addEventListener('click',function(){var o=old.hasAttribute('hidden');old.toggleAttribute('hidden',!o);my.setAttribute('aria-expanded',o?'true':'false');my.firstChild.nodeValue=o?'Ocultar 2022 a 2024 ':'Ver 2022 a 2024 '});

  /* Aparición suave al hacer scroll */
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var targets=d.querySelectorAll('.sec .head, .pcard, .both, .vid, .pillar, .svc, .prog, .biz .pic, .steps li, .quote-band blockquote, .year, .vgrid, .about .wrap > *, .close .wrap > *, .ba-card, .outcomes > div, .journey li, .compare, .plan, .fit > div, .facil, .related > *, .faq, .terms');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');e.target.classList.remove('pre');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  targets.forEach(function(t){if(t.getBoundingClientRect().top>innerHeight){t.classList.add('pre');io.observe(t)}});
})();

/* Navegación: sección actual en móvil y presentación del menú en la primera visita */
(function(){
  var d=document, nav=d.querySelector('.nav'), brand=d.querySelector('.island .brand');
  if(!nav||!brand) return;
  var cur=nav.querySelector('a[aria-current]:not(.btn)');
  if(cur){var h=d.createElement('span');h.className='here';h.textContent=cur.textContent.trim();h.setAttribute('aria-hidden','true');brand.insertAdjacentElement('afterend',h);brand.parentNode.classList.add('con-here')}
  nav.querySelectorAll('a[data-nav]').forEach(function(a,i){a.style.setProperty('--k',i)});
  // En el Doctor de CV (presentación y «Revisar mi CV», donde llegan los anuncios) el aviso del menú tapaba el formulario: ahí no se muestra.
  if(d.querySelector('.cvq-app, .phero.cvq')) return;
  var KEY='mj-nav-visto', visto=false;
  try{visto=localStorage.getItem(KEY)==='1'}catch(e){}
  if(visto) return;
  var root=d.documentElement; root.classList.add('nav-intro');
  var movil=matchMedia('(max-width:1060px)').matches;
  var hint=d.createElement('div'); hint.className='nav-hint'; hint.setAttribute('role','status');
  hint.textContent=movil?'Toca aquí para ver todas las secciones':'Desde aquí eliges a dónde ir';
  d.body.appendChild(hint);
  function colocar(){var t=movil?d.querySelector('.burger'):nav;if(!t)return;var r=t.getBoundingClientRect(),hw=hint.offsetWidth,cx=r.left+r.width/2,left=Math.min(Math.max(cx,hw/2+12),innerWidth-hw/2-12);hint.style.left=left+'px';hint.style.top=(r.bottom+14)+'px';hint.style.setProperty('--ax',(cx-left+hw/2)+'px')}
  function cerrar(){hint.classList.remove('on');setTimeout(function(){hint.remove()},600);root.classList.remove('nav-intro');try{localStorage.setItem(KEY,'1')}catch(e){};removeEventListener('scroll',alScroll)}
  var mostrado=false,quieto;
  function mostrar(){if(mostrado)return;mostrado=true;colocar();hint.classList.add('on');setTimeout(cerrar,4000)}
  function alScroll(){if(scrollY<300)return;clearTimeout(quieto);quieto=setTimeout(mostrar,600)}
  addEventListener('scroll',alScroll,{passive:true});
  nav.addEventListener('click',cerrar,{once:true});
  addEventListener('resize',colocar);
})();

/* Política de contenido en observación: si el navegador bloquearía algo, se avisa al panel.
   Solo viaja la directiva, el destino sin parámetros y la ruta de la página: nada de la persona. */
(function(){
  var vistos={}, n=0;
  function avisar(b){
    try{
      var u=String(b.blockedURL||b.blockedURI||""), dest=u;
      if(/^https?:/i.test(u)){var a=new URL(u); dest=a.origin+a.pathname;}
      else if(!/^(eval|inline|data|blob|wasm-eval)$/.test(u)) return;
      var d=String(b.effectiveDirective||b.violatedDirective||""), k=d+"|"+dest;
      if(!d||vistos[k]||n>=6) return; vistos[k]=1; n++;
      navigator.sendBeacon("https://panel.mejorativa.com/t/csp", JSON.stringify({d:d,u:dest.slice(0,100),p:location.pathname.slice(0,80)}));
    }catch(e){}
  }
  try{ new ReportingObserver(function(rs){rs.forEach(function(r){avisar(r.body||{})})},{types:["csp-violation"],buffered:true}).observe(); }
  catch(e){ document.addEventListener("securitypolicyviolation",avisar); }
})();

/* Bloque 2 · dic 2026: planes en pestañas, tus tres números y láminas antes / después */
(function(){
  var d=document;
  /* Planes: en el celular se ven de a uno, con pestañas; en escritorio, los tres juntos */
  d.querySelectorAll('.plans').forEach(function(box,k){
    var plans=[].slice.call(box.querySelectorAll(':scope > .plan'));
    if(plans.length<2) return;
    var tabs=d.createElement('div');tabs.className='plan-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Planes');
    var btns=plans.map(function(p,i){
      var h=p.querySelector('h3'),b=d.createElement('button');b.type='button';b.setAttribute('role','tab');
      p.id=p.id||('plan-'+k+'-'+i);b.setAttribute('aria-controls',p.id);b.textContent=h?h.textContent:'Plan '+(i+1);
      b.addEventListener('click',function(){elegir(i)});tabs.appendChild(b);return b;
    });
    function elegir(i){plans.forEach(function(p,j){p.classList.toggle('on',i===j)});btns.forEach(function(b,j){b.setAttribute('aria-selected',i===j?'true':'false');b.tabIndex=i===j?0:-1})}
    tabs.addEventListener('keydown',function(e){var i=btns.indexOf(d.activeElement);if(i<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=(i+(e.key==='ArrowRight'?1:-1)+btns.length)%btns.length;elegir(n);btns[n].focus()}});
    box.parentNode.insertBefore(tabs,box);box.classList.add('tabbed');
    var rec=plans.findIndex(function(p){return p.classList.contains('rec')});elegir(rec<0?0:rec);
  });

  /* Tus tres números */
  var f=d.getElementById('tres');
  if(f){
    var out=d.getElementById('tres-out');
    var esc=function(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var a=f.apertura.value.trim(),q=f.quiebre.value.trim(),z=f.alternativa.value.trim();
      if(!a&&!q&&!z){out.hidden=false;out.innerHTML='<p>Escribe al menos uno de los tres. El que más cuesta suele ser el primero que conviene escribir.</p>';out.focus();return}
      var h='<p><b>Tu preparación</b></p>';
      var L=function(pre,v){return '<p>'+pre+' <b>'+(v?esc(v):'(pendiente)')+'</b>'+(/[.!?…]$/.test(v)?'':'.')+'</p>'};
      h+=L('Abro pidiendo',a)+L('No cierro por debajo de',q)+L('Si no hay acuerdo,',z);
      if(!q) h+='<p class="warn">Sin punto de quiebre, el límite lo pone la emoción del momento. Decídelo antes de entrar.</p>';
      if(!z) h+='<p class="warn">Sin alternativa, necesitas el sí del otro. Trabájala antes de sentarte: es tu poder real.</p>';
      if(q&&z) h+='<p>Si me ofrecen menos que mi punto de quiebre, agradezco, no cierro y paso a mi alternativa.</p>';
      h+='<button class="copy" type="button">Copiar mi preparación</button>';
      out.innerHTML=h;out.hidden=false;out.focus();
      var txt='Abro pidiendo: '+(a||'…')+'\nNo cierro por debajo de: '+(q||'…')+'\nSi no hay acuerdo: '+(z||'…');
      out.querySelector('.copy').addEventListener('click',function(){var b=this;try{navigator.clipboard.writeText(txt).then(function(){b.textContent='Copiada'})}catch(err){b.textContent='No se pudo copiar'}});
    });
  }

  /* Láminas antes / después */
  var sl=d.getElementById('slides');
  if(sl){
    var tb=[].slice.call(sl.querySelectorAll('[role=tab]'));
    function ver(i){tb.forEach(function(b,j){b.setAttribute('aria-selected',i===j?'true':'false');b.tabIndex=i===j?0:-1;d.getElementById(b.getAttribute('aria-controls')).hidden=i!==j})}
    tb.forEach(function(b,i){b.addEventListener('click',function(){ver(i)})});
    sl.querySelector('[role=tablist]').addEventListener('keydown',function(e){var i=tb.indexOf(d.activeElement);if(i<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=1-i;ver(n);tb[n].focus()}});
    ver(0);
  }
})();
