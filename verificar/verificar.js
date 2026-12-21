// Verificación de certificados de Mejorativa.
// El registro (registro.json) no guarda nombres en claro: cada ficha va cifrada (AES-GCM) con una llave que solo se
// puede derivar del código completo del certificado (PBKDF2). Sin el código no hay forma de leer ni de recorrer la lista.
// Todo ocurre en el navegador: el código no viaja a ningún servidor ni queda en estadísticas.
(function () {
  'use strict';
  var form = document.getElementById('vf-form'), inp = document.getElementById('vf-cod'), out = document.getElementById('vf-out'), btn = document.getElementById('vf-btn');
  if (!form || !inp || !out) return;
  var registro = null;
  var ICO_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var ICO_NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  function limpio(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pintar(nodo) { out.textContent = ''; if (nodo) out.appendChild(nodo); }
  function tarjeta(ok, titulo) {
    var c = el('div', 'vf-card ' + (ok ? 'ok' : 'no')), e = el('div', 'vf-estado');
    e.innerHTML = ok ? ICO_OK : ICO_NO;                       // íconos fijos de esta página, sin datos de fuera
    e.appendChild(el('span', '', titulo)); c.appendChild(e); return c;
  }
  function noEncontrado() {
    var c = tarjeta(false, 'No encontré un certificado con ese código');
    c.appendChild(el('p', '', 'Revisa que esté completo y tal como aparece en el certificado. Si lo escaneaste y sigue sin aparecer, escríbeme por WhatsApp y lo confirmo en persona.'));
    pintar(c);
  }
  function valido(d) {
    var c = tarjeta(true, 'Certificado auténtico');
    c.appendChild(el('p', 'vf-nombre', d.n));
    var dl = el('dl');
    [['Taller', d.t], ['Fecha', d.f], ['Duración', d.h], ['Lugar', d.l], ['Emitido por', d.e]].forEach(function (p) {
      if (!p[1]) return; dl.appendChild(el('dt', '', p[0])); dl.appendChild(el('dd', '', p[1]));
    });
    c.appendChild(dl); pintar(c);
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function b64(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function cargar() {
    if (registro) return Promise.resolve(registro);
    return fetch('registro.json?v=1', { credentials: 'omit', cache: 'no-cache', referrerPolicy: 'no-referrer' })
      .then(function (r) { if (!r.ok) throw new Error('registro'); return r.json(); })
      .then(function (j) { registro = j; return j; });
  }
  function verificar(codigo) {
    var c = limpio(codigo);
    if (c.length < 12) { noEncontrado(); return Promise.resolve(false); }
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) {
      var t = tarjeta(false, 'Tu navegador no permite hacer esta comprobación');
      t.appendChild(el('p', '', 'Prueba con un navegador actualizado o escríbeme por WhatsApp al +507 6345-4868.')); pintar(t); return Promise.resolve(false);
    }
    btn.disabled = true; pintar(el('p', 'vf-ayuda', 'Comprobando…'));
    var enc = new TextEncoder();
    return cargar().then(function (reg) {
      return crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveBits'])
        .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(reg.salt), iterations: reg.iter }, k, 384); })
        .then(function (bits) {
          var id = hex(bits.slice(0, 16)), ficha = Object.prototype.hasOwnProperty.call(reg.items, id) ? reg.items[id] : null;
          if (!ficha) { noEncontrado(); return false; }
          var raw = b64(ficha);
          return crypto.subtle.importKey('raw', bits.slice(16), 'AES-GCM', false, ['decrypt'])
            .then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12)); })
            .then(function (pt) { valido(JSON.parse(new TextDecoder().decode(pt))); return true; });
        });
    }).catch(function () {
      var t = tarjeta(false, 'No pude hacer la comprobación en este momento');
      t.appendChild(el('p', '', 'Revisa tu conexión e inténtalo de nuevo. Si sigue igual, escríbeme por WhatsApp al +507 6345-4868.')); pintar(t); return false;
    }).then(function (r) { btn.disabled = false; return r; });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); verificar(inp.value); });
  // El QR del certificado trae el código después de «#»: esa parte de la dirección no se envía al servidor.
  function desdeHash() {
    var h = '';
    try { h = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (e) { h = ''; }
    if (!limpio(h)) return;
    inp.value = h.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
    verificar(h);
  }
  window.addEventListener('hashchange', desdeHash);
  desdeHash();
})();
