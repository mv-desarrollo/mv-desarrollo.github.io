/* =========================================================
   Utilidades compartidas por todos los módulos
   ========================================================= */

/** Escapa texto para insertarlo de forma segura en HTML. */
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

/** Minúsculas y sin acentos, para búsquedas. */
export function quitarAcentos(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Liga de WhatsApp con mensaje prellenado. */
export function urlWhatsApp(C, msg) {
  return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg || C.whatsappMensaje || '');
}

/**
 * Consulta al Apps Script SIN cookies (fetch con credentials: 'omit').
 * Así no importa con qué cuenta de Google haya iniciado sesión el visitante:
 * una cuenta de trabajo (Google Workspace) puede tener bloqueado Apps Script
 * y hacer fallar la consulta. Si fetch falla, se intenta por JSONP.
 */
export async function consultarApi(base, params, espera = 20000) {
  const q = new URLSearchParams(Object.assign({ formato: 'json' }, params));
  const ctrl = 'AbortController' in window ? new AbortController() : null;
  const t = setTimeout(() => ctrl && ctrl.abort(), espera);
  try {
    const r = await fetch(base + '?' + q.toString(), { credentials: 'omit', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
    if (!r.ok) throw new Error('http ' + r.status);
    return await r.json();
  } catch (e) {
    return jsonp(base, params, espera);
  } finally {
    clearTimeout(t);
  }
}

/**
 * Consulta JSONP al Apps Script: funciona aunque el navegador bloquee
 * peticiones entre dominios (script.google.com no envía CORS a GitHub Pages).
 * @param {string} base  URL /exec del Apps Script
 * @param {Object} params parámetros de la consulta
 * @param {number} [espera=20000] tiempo límite en ms
 */
export function jsonp(base, params, espera = 20000) {
  return new Promise((ok, mal) => {
    const cb = 'mvCb' + Date.now() + Math.floor(Math.random() * 1e6);
    const s = document.createElement('script');
    const t = setTimeout(() => { limpiar(); mal(new Error('tiempo')); }, espera);
    // Si la respuesta llega después del tiempo límite, la función queda vacía para no generar errores
    function limpiar() { clearTimeout(t); window[cb] = function () {}; s.remove(); }
    window[cb] = (datos) => { limpiar(); ok(datos); };
    s.onerror = () => { limpiar(); mal(new Error('red')); };
    const q = new URLSearchParams(Object.assign({ formato: 'json', callback: cb }, params));
    s.src = base + '?' + q.toString();
    document.body.appendChild(s);
  });
}
