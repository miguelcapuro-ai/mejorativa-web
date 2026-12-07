/* Diagnóstico de IA para empresas (mejorativa.com/diagnostico-ia/).
   10 preguntas, una por pantalla. El resultado se ve completo sin dejar datos; el correo es opcional.
   Las áreas, niveles y pasos son los mismos del servidor (mejorativa-cv-api/src/web.js): si cambian, cambian en los dos. */
(function () {
  'use strict';
  var d = document, $ = function (id) { return d.getElementById(id); };
  var AREAS = [
    { id: 'rumbo', nombre: 'Rumbo', que: 'para qué usan la IA y qué herramientas hay',
      pasos: ['Haz una lista de 3 tareas repetitivas donde la IA podría ahorrar horas y anota cuántas horas cuestan hoy.', 'Pide a cada líder que anote qué herramientas de IA usa su equipo y para qué. Con eso tienes tu primer inventario.'] },
    { id: 'reglas', nombre: 'Reglas', que: 'qué se permite y con qué datos',
      pasos: ['Escribe en una página qué datos nunca entran a una herramienta de IA (clientes, salarios, contratos) y compártela.', 'Define qué herramientas están aprobadas y quién aprueba una nueva.'] },
    { id: 'personas', nombre: 'Personas', que: 'cuánta gente sabe usarla con criterio',
      pasos: ['Organiza 45 minutos donde 3 personas muestren cómo usan la IA en su trabajo real.', 'Elige a una persona por equipo como referente para resolver dudas.'] },
    { id: 'beneficios', nombre: 'Beneficios', que: 'qué se mide y cuánto se gasta',
      pasos: ['Antes de la próxima iniciativa, anota cuánto tiempo o dinero cuesta la tarea hoy: esa es tu línea base.', 'Revisa este mes cuántas licencias de IA pagan y cuántas se usan de verdad.'] },
    { id: 'decision', nombre: 'Decisión y riesgo', que: 'quién decide y qué pasa si algo falla',
      pasos: ['Nombra un dueño que decida qué iniciativa de IA avanza, con 3 criterios: beneficio, riesgo y costo.', 'Escribe a quién se avisa si una herramienta comete un error o expone un dato, y en cuánto tiempo.'] }
  ];
  var NIVELES = [
    { desde: 0, nombre: 'Inicial', frase: 'La IA llegó antes que las reglas.' },
    { desde: 25, nombre: 'En exploración', frase: 'Ya hay uso; falta orden.' },
    { desde: 50, nombre: 'En orden', frase: 'Hay base; falta medir y escalar.' },
    { desde: 75, nombre: 'Gobernada', frase: 'La IA ya trabaja con método.' }
  ];
  var PREGUNTAS = [
    ['¿Tu empresa sabe para qué quiere usar la IA?', ['No lo hemos conversado', 'Cada quien la usa a su manera', 'Tenemos ideas, sin prioridad clara', 'Hay una lista priorizada con el beneficio esperado']],
    ['¿Sabes qué herramientas de IA se usan hoy en tu empresa?', ['No tengo idea', 'Conozco algunas por comentarios', 'Hay un listado, pero incompleto', 'Hay un inventario al día: qué se usa, quién y para qué']],
    ['¿Existen reglas escritas para usar la IA?', ['No', 'Se habla del tema, pero no está escrito', 'Hay una guía informal o un borrador', 'Hay una política aprobada y comunicada']],
    ['¿Está claro qué datos se pueden poner en una herramienta de IA?', ['Nadie lo ha definido', 'Cada quien decide', 'Hay recomendaciones generales', 'Está claro qué datos nunca entran y en qué herramientas sí']],
    ['¿Cuánta gente sabe usar la IA con criterio?', ['Casi nadie', 'Unos pocos entusiastas', 'Varios equipos, sin una formación común', 'Todos tienen formación con casos de su propio trabajo']],
    ['¿Cómo reacciona tu equipo ante la IA?', ['Con miedo o rechazo', 'Con curiosidad, pero sin tiempo para probar', 'La usa, pero sin contarlo', 'La usa abiertamente y comparte lo que aprende']],
    ['¿Mides lo que la IA les ahorra o les deja?', ['No medimos', 'Tenemos la sensación de que ayuda', 'Medimos algunos casos sueltos', 'Medimos antes y después, contra una línea base']],
    ['¿Sabes cuánto gastan en IA?', ['No sabemos', 'Solo conocemos algunas licencias', 'Sabemos el gasto, pero no el uso', 'Gasto y uso por persona, revisados cada mes']],
    ['¿Quién decide qué iniciativa de IA avanza?', ['Nadie en particular', 'Quien tenga presupuesto', 'Un área, sin criterios comunes', 'Un dueño o comité con criterios claros']],
    ['¿Qué pasa si una herramienta de IA se equivoca o expone un dato?', ['No lo hemos pensado', 'Lo resolveríamos sobre la marcha', 'Sabemos a quién avisar', 'Hay un protocolo y alguien lo revisa']]
  ];
  var resp = [], i = 0, ultimo = null;

  function calcular() {
    var areas = AREAS.map(function (a, k) { return Object.assign({}, a, { puntaje: Math.round(((resp[k * 2] + resp[k * 2 + 1]) / 6) * 100) }); });
    var puntaje = Math.round(resp.reduce(function (s, v) { return s + v; }, 0) / 30 * 100);
    var nivel = NIVELES.slice().reverse().find(function (n) { return puntaje >= n.desde; });
    var prioridades = areas.slice().sort(function (a, b) { return a.puntaje - b.puntaje || AREAS.indexOf(AREAS.find(function (x) { return x.id === a.id; })) - AREAS.indexOf(AREAS.find(function (x) { return x.id === b.id; })); }).slice(0, 2);
    return { puntaje: puntaje, nivel: nivel, areas: areas, prioridades: prioridades };
  }
  function mostrar(id) { ['dg-intro', 'dg-quiz', 'dg-res'].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo({ top: $('dg').offsetTop - 90, behavior: 'smooth' }); }
  function pregunta() {
    var q = PREGUNTAS[i];
    $('dg-n').textContent = 'Pregunta ' + (i + 1) + ' de 10 · ' + AREAS[Math.floor(i / 2)].nombre;
    $('dg-bar').style.width = (i / 10 * 100) + '%';
    $('dg-q').textContent = q[0];
    var ops = $('dg-ops'); ops.innerHTML = '';
    q[1].forEach(function (t, v) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'dg-op' + (resp[i] === v ? ' on' : ''); b.textContent = t;
      b.addEventListener('click', function () { resp[i] = v; if (i < 9) { i++; pregunta(); } else { resultado(); } });
      ops.appendChild(b);
    });
    $('dg-back').hidden = i === 0;
    $('dg-q').focus();
  }
  function resultado() {
    var r = calcular(); ultimo = r;
    $('dg-score').textContent = r.puntaje;
    $('dg-level').textContent = r.nivel.nombre;
    $('dg-frase').textContent = r.nivel.frase;
    $('dg-areas').innerHTML = r.areas.map(function (a) {
      return '<li><span>' + a.nombre + '</span><i><b style="width:' + a.puntaje + '%" class="' + (a.puntaje < 50 ? 'low' : '') + '"></b></i><em>' + a.puntaje + '</em></li>';
    }).join('');
    $('dg-prios').innerHTML = r.prioridades.map(function (a) {
      return '<article><h3>' + a.nombre + ' <small>' + a.puntaje + '/100</small></h3><p>' + a.que.charAt(0).toUpperCase() + a.que.slice(1) + '.</p><ol>' + a.pasos.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ol></article>';
    }).join('');
    var msg = 'Hola Miguel, hice el diagnóstico de IA de Mejorativa: ' + r.puntaje + '/100, nivel ' + r.nivel.nombre + '. Mis prioridades son ' + r.prioridades.map(function (a) { return a.nombre; }).join(' y ') + '. ¿Lo revisamos?';
    $('dg-wa-enlace').href = 'https://wa.me/50763454868?text=' + encodeURIComponent(msg);
    mostrar('dg-res');
    try { if (window.mjPixel) window.mjPixel('CompleteRegistration', { content_name: 'diagnostico-ia', value: r.puntaje }); } catch (e) { /* nada */ }
  }

  $('dg-start').addEventListener('click', function () { resp = []; i = 0; mostrar('dg-quiz'); pregunta(); });
  $('dg-back').addEventListener('click', function () { if (i > 0) { i--; pregunta(); } });
  $('dg-again').addEventListener('click', function () { resp = []; i = 0; mostrar('dg-quiz'); pregunta(); });

  var f = $('dg-form'), enviar = null;
  function prep() { if (!enviar && window.mjRegistro) enviar = window.mjRegistro({ tipo: 'diagnostico-ia' }, $('dg-ts')); }
  f.addEventListener('focusin', prep);
  f.addEventListener('submit', function (e) {
    e.preventDefault(); prep();
    var err = $('dg-err'); err.textContent = '';
    var v = function (n) { return (f[n].value || '').trim(); };
    if (!v('nombre') || !v('empresa')) { err.textContent = 'Escribe tu nombre y el de tu empresa.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('correo'))) { err.textContent = 'Revisa tu correo: ahí te llega el diagnóstico.'; f.correo.focus(); return; }
    var btn = $('dg-send'); btn.disabled = true; btn.textContent = 'Enviando…';
    enviar({ nombre: v('nombre'), empresa: v('empresa'), correo: v('correo'), whatsapp: v('whatsapp'), cargo: v('cargo'), tamano: f.tamano.value, respuestas: resp.slice() })
      .then(function () { f.hidden = true; $('dg-sent').hidden = false; })
      .catch(function (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = 'Envíame el diagnóstico'; });
  });
})();
