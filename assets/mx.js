/* Medición de anuncios de Meta (píxel), solo con consentimiento.
   - Nada se carga ni se guarda en cookies hasta que la persona pulsa "Acepto".
   - Un solo píxel para todo mejorativa.com: 2049626552404117 ("Mejorativa · Web").
   - window.mjPixel(evento, datos, idEvento): envía el evento una sola vez por idEvento
     (evita compras o leads duplicados si la página se recarga o el pago se confirma dos veces). */
(function () {
  var PIXEL = '2049626552404117';
  var KEY = 'mj_consent_meta';
  var cargado = false;
  var d = document;

  function leer() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* nada */ } }
  function yaEnviado(id) { try { return localStorage.getItem('mj_px_' + id) === '1'; } catch (e) { return false; } }
  function marcar(id) { try { localStorage.setItem('mj_px_' + id, '1'); } catch (e) { /* nada */ } }

  /* Enlaces con llave de acceso (…/informe/#id.llave): ahí el píxel no se carga,
     para que la dirección con la llave no salga del sitio. */
  function conLlave() { return /^#[a-z0-9]{20}\.[A-Za-z0-9_-]{16,}$/.test(location.hash || ''); }

  function cargar() {
    if (conLlave()) return;
    if (cargado || window.fbq) { cargado = true; return; }
    cargado = true;
    /* Código base oficial del píxel de Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, d, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL);
    window.fbq('track', 'PageView');
  }

  window.mjPixel = function (ev, datos, id) {
    if (leer() !== 'si') return;
    if (id && yaEnviado(id)) return;
    if (conLlave()) return;
    cargar();
    try { window.fbq('track', ev, datos || {}, id ? { eventID: id } : undefined); } catch (e) { /* nada */ }
    if (id) marcar(id);
  };

  function aviso() {
    var css = d.createElement('style');
    css.textContent =
      '.mj-cc{position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;border:1.5px solid #13305A;border-radius:14px;box-shadow:0 8px 28px rgba(11,31,58,.2);padding:10px 12px;font-family:inherit;font-size:13px;line-height:1.35;color:#26303F;display:flex;align-items:center;gap:10px}' +
      '.mj-cc p{margin:0;flex:1}.mj-cc a{color:#1F4E80;text-decoration:underline}' +
      '.mj-cc .b{display:flex;gap:6px;flex:0 0 auto}.mj-cc button{border-radius:10px;padding:9px 11px;font-family:inherit;font-weight:700;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap}' +
      '.mj-cc .si{background:#13305A;color:#fff;border:2px solid #13305A}.mj-cc .no{background:#fff;color:#13305A;border:2px solid #C3CCDA}';
    d.head.appendChild(css);
    var box = d.createElement('div');
    box.className = 'mj-cc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookies de Meta');
    box.innerHTML = '<p>¿Cookies de Meta para saber si nuestros anuncios te sirven? Solo si aceptas. <a href="/cookies/">Más información</a>.</p>' +
      '<div class="b"><button type="button" class="si">Acepto</button><button type="button" class="no">No</button></div>';
    d.body.appendChild(box);
    box.querySelector('.si').addEventListener('click', function () { guardar('si'); box.remove(); cargar(); });
    box.querySelector('.no').addEventListener('click', function () { guardar('no'); box.remove(); });
  }

  /* Enlace "Cambiar mis preferencias de cookies" en la política de cookies */
  window.mjCookiesReset = function () { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } location.reload(); };

  function iniciar() {
    var v = leer();
    if (v === 'si') cargar();
    else if (v !== 'no' && !conLlave()) diferirAviso();
  }
  /* El aviso no tapa la página apenas llega la persona: sale cuando baja un poco
     o a los 8 segundos, lo que pase primero. Hasta que acepte, el píxel no se carga. */
  function diferirAviso() {
    var hecho = false, t;
    function mostrar() { if (hecho) return; hecho = true; clearTimeout(t); window.removeEventListener('scroll', alBajar); aviso(); }
    function alBajar() { if ((window.scrollY || 0) > 240) mostrar(); }
    t = setTimeout(mostrar, 8000);
    window.addEventListener('scroll', alBajar, { passive: true });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  /* Llegadas por campaña (ene. 2027). Si la dirección trae utm_campaign (un correo, un anuncio, un QR), se avisa al
     panel: solo la etiqueta de la campaña, la de la fuente y la ruta de la página. No usa cookies, no depende del aviso
     de Meta y no lleva ningún dato de la persona. Cloudflare Web Analytics no guarda parámetros de la dirección,
     así que sin esto no había dónde leer cuánta gente llegaba desde cada campaña. */
  try {
    var q = new URLSearchParams(location.search), k = (q.get('utm_campaign') || '').toLowerCase();
    if (/^[a-z0-9_-]{1,40}$/.test(k) && navigator.sendBeacon) {
      navigator.sendBeacon('https://panel.mejorativa.com/t/utm', JSON.stringify({ k: k, s: (q.get('utm_source') || '').toLowerCase().slice(0, 40), p: location.pathname.slice(0, 80) }));
    }
  } catch (e) {}
})();
