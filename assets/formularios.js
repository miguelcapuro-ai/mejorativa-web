/* Formularios de mejorativa.com (lista de espera, comunidad y diagnóstico de IA).
   Hablan con panel.mejorativa.com/web/api: captcha anti-robots, permiso Ley 81 y base de contactos.
   Uso: <form data-mj-form="lista-talleres|comunidad"> con inputs name="correo", "whatsapp" (y "nombre") y un
   <div data-ts></div>, <p data-err>, <div data-ok hidden>. El diagnóstico de IA lo llama con window.mjRegistro(). */
(function () {
  'use strict';
  var d = document;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = (local && new URLSearchParams(location.search).get('api')) || 'https://panel.mejorativa.com';
  var cfg = null, cfgP = null, tsCarga = null;

  function api(ruta, cuerpo) {
    var op = cuerpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) } : {};
    return fetch(API + ruta, op).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.ok === false) { var e = new Error(j.mensaje || 'No pudimos conectar. Revisa tu conexión e intenta de nuevo.'); e.code = j.error; throw e; }
        return j;
      });
    });
  }
  function config() { if (!cfgP) cfgP = api('/web/api/config').then(function (c) { cfg = c; return c; }); return cfgP; }
  function cargarTs() {
    if (tsCarga) return tsCarga;
    tsCarga = new Promise(function (ok, ko) {
      window.mjTsListo = function () { ok(window.turnstile); };
      var s = d.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=mjTsListo&render=explicit'; s.async = true; s.onerror = ko; d.head.appendChild(s);
    });
    return tsCarga;
  }
  function pixel(ev, datos) { try { if (window.mjPixel) window.mjPixel(ev, datos); } catch (e) { /* nada */ } }

  /* Prepara un captcha dentro de un contenedor y devuelve una función que entrega el token (o null si no hace falta). */
  function captcha(cont) {
    var token = null, id = null, espera = [];
    config().then(function (c) {
      if (!c.turnstile || !cont) return;
      cargarTs().then(function (ts) {
        id = ts.render(cont, { sitekey: c.turnstile, language: 'es', appearance: 'interaction-only',
          callback: function (t) { token = t; espera.splice(0).forEach(function (f) { f(t); }); },
          'expired-callback': function () { token = null; } });
      });
    }).catch(function () { /* sin config: el envío mostrará el error */ });
    return function () {
      return config().then(function (c) {
        if (!c.turnstile) return null;
        if (token) return token;
        return new Promise(function (ok, ko) { espera.push(ok); setTimeout(function () { ko(new Error('Te falta la verificación anti-robots: complétala en el recuadro y vuelve a tocar el botón.')); }, 15000); });
      });
    };
  }

  window.mjRegistro = function (datos, cont) {
    var pedir = captcha(cont);
    return function (extra) {
      return pedir().then(function (t) {
        var b = Object.assign({}, datos, extra || {}, { turnstile: t });
        return api('/web/api/registro', b);
      });
    };
  };

  d.querySelectorAll('form[data-mj-form]').forEach(function (f) {
    var tipo = f.getAttribute('data-mj-form');
    var err = f.querySelector('[data-err]'), ok = f.parentNode.querySelector('[data-ok]'), btn = f.querySelector('button[type=submit]');
    var enviar = window.mjRegistro({ tipo: tipo }, f.querySelector('[data-ts]'));
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      var correo = (f.correo && f.correo.value || '').trim(), wa = (f.whatsapp && f.whatsapp.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { err.textContent = 'Revisa tu correo: ahí te escribo.'; f.correo.focus(); return; }
      if (f.whatsapp && f.whatsapp.required && wa.replace(/\D/g, '').length < 7) { err.textContent = 'Escribe tu WhatsApp con todos sus números.'; f.whatsapp.focus(); return; }
      btn.disabled = true; var txt = btn.textContent; btn.textContent = 'Enviando…';
      enviar({ correo: correo, whatsapp: wa, nombre: f.nombre ? f.nombre.value.trim() : '' }).then(function (r) {
        pixel('Lead', { content_name: tipo });
        f.hidden = true;
        if (ok) {
          ok.hidden = false;
          var g = ok.querySelector('[data-grupo]');
          if (g && r.grupo) { g.href = r.grupo; g.hidden = false; }
          ok.focus && ok.focus();
        }
      }).catch(function (x) {
        err.textContent = x.message; btn.disabled = false; btn.textContent = txt;
      });
    });
  });
})();
