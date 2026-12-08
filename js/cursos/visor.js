/* =========================================================
   Cursos — visor de diapositivas
   · Modo "Diapositivas": una a la vez, como presentación
     (flechas, teclado, deslizar en celular, pantalla completa).
   · Modo "Desplazamiento": todas en columna para bajar con scroll.
   · Zoom (botones, Ctrl + rueda, teclas + / −) con desplazamiento.
   Las diapositivas se dibujan en <canvas> con marca de agua.
   ========================================================= */
import { esc } from '../nucleo/utilidades.js?v=20261213';
import { marcaDeAgua } from './proteccion.js?v=20261213';

const ZOOM_MIN = 0.5, ZOOM_MAX = 4, ZOOM_PASO = 0.25;
const SIMULTANEAS = 3;   // diapositivas que se piden a la vez

const SVG = {
  ant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  sig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  menos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  ajustar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/></svg>',
  completa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
  salir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/></svg>',
  diapo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M12 17v3M8 20h8"/></svg>',
  lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="7" rx="1"/><rect x="5" y="14" width="14" height="7" rx="1"/></svg>'
};

/**
 * @param {HTMLElement} raiz
 * @param {Object} curso  { id, titulo, total, proporcion }
 * @param {(n:number)=>Promise<ImageBitmap|HTMLImageElement>} obtener  descarga la diapositiva n (1..total)
 */
export function crearVisor(raiz, curso, obtener) {
  const total = Math.max(1, Number(curso.total) || 1);
  const proporcion = Number(curso.proporcion) > 0 ? Number(curso.proporcion) : 16 / 9;
  const marca = 'M&V · ' + (curso.titulo || 'Curso');

  let modo = 'desplazamiento';   // vista inicial: todas las diapositivas en columna
  let actual = Math.min(total, Math.max(1, parseInt((location.hash.match(/d=(\d+)/) || [])[1], 10) || 1));
  let zoom = 1;

  raiz.innerHTML =
    '<div class="visor-curso" tabindex="0" aria-roledescription="presentación" aria-label="' + esc(curso.titulo) + '">' +
      '<div class="visor-barra">' +
        '<p class="vb-titulo" title="' + esc(curso.titulo) + '">' + esc(curso.titulo) + '</p>' +
        '<div class="vb-grupo vb-modo" role="group" aria-label="Forma de ver">' +
          '<button type="button" data-modo="diapositivas" aria-pressed="false">' + SVG.diapo + '<span>Diapositivas</span></button>' +
          '<button type="button" data-modo="desplazamiento" aria-pressed="true">' + SVG.lista + '<span>Desplazamiento</span></button>' +
        '</div>' +
        '<div class="vb-grupo" role="group" aria-label="Navegación">' +
          '<button type="button" data-acc="ant" aria-label="Diapositiva anterior">' + SVG.ant + '</button>' +
          '<span class="vb-contador" aria-live="polite"><b data-ref="n">1</b> / ' + total + '</span>' +
          '<button type="button" data-acc="sig" aria-label="Diapositiva siguiente">' + SVG.sig + '</button>' +
        '</div>' +
        '<div class="vb-grupo" role="group" aria-label="Tamaño">' +
          '<button type="button" data-acc="menos" aria-label="Alejar">' + SVG.menos + '</button>' +
          '<span class="vb-zoom" data-ref="zoom">100%</span>' +
          '<button type="button" data-acc="mas" aria-label="Acercar">' + SVG.mas + '</button>' +
          '<button type="button" data-acc="ajustar" aria-label="Ajustar a la pantalla" title="Ajustar">' + SVG.ajustar + '</button>' +
        '</div>' +
        '<button type="button" class="vb-completa" data-acc="completa" aria-label="Pantalla completa">' + SVG.completa + '<span>Pantalla completa</span></button>' +
      '</div>' +
      '<div class="visor-escenario" data-ref="escenario"><div class="visor-pista" data-ref="pista"></div></div>' +
      '<p class="visor-aviso" data-ref="aviso" role="status" aria-live="polite"></p>' +
    '</div>';

  const $ = (r) => raiz.querySelector('[data-ref="' + r + '"]');
  const caja = raiz.querySelector('.visor-curso');
  const escenario = $('escenario');
  const pista = $('pista');
  const lblN = $('n');
  const lblZoom = $('zoom');
  const aviso = $('aviso');

  /* ---------------- Descarga con caché y cola ---------------- */
  const cache = new Map();      // n -> imagen
  const pendientes = new Map(); // n -> promesa
  const cola = [];
  let activas = 0;

  function cargar(n) {
    if (n < 1 || n > total) return Promise.resolve(null);
    if (cache.has(n)) return Promise.resolve(cache.get(n));
    if (pendientes.has(n)) return pendientes.get(n);
    const p = new Promise((ok, mal) => { cola.push({ n, ok, mal }); bombear(); })
      .then((img) => { cache.set(n, img); pendientes.delete(n); return img; },
        (e) => { pendientes.delete(n); throw e; });
    pendientes.set(n, p);
    return p;
  }
  function bombear() {
    // La diapositiva actual tiene prioridad
    cola.sort((a, b) => Math.abs(a.n - actual) - Math.abs(b.n - actual));
    while (activas < SIMULTANEAS && cola.length) {
      const t = cola.shift();
      activas++;
      obtener(t.n).then(t.ok, t.mal).finally(() => { activas--; bombear(); });
    }
  }

  /* ---------------- Lienzos ---------------- */
  function lienzo(n) {
    const fig = document.createElement('figure');
    fig.className = 'diapositiva cargando-d';
    fig.dataset.n = n;
    fig.style.aspectRatio = String(proporcion);
    fig.innerHTML = '<canvas aria-label="Diapositiva ' + n + ' de ' + total + '" role="img"></canvas><span class="d-num">' + n + '</span>';
    return fig;
  }
  function pintar(fig) {
    const n = Number(fig.dataset.n);
    if (fig.dataset.listo) return;
    cargar(n).then((img) => {
      if (!img || !fig.isConnected) return;
      const cv = fig.querySelector('canvas');
      cv.width = img.width; cv.height = img.height;
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0);
      marcaDeAgua(ctx, cv.width, cv.height, marca);
      fig.dataset.listo = '1';
      fig.classList.remove('cargando-d', 'error-d');
    }, () => {
      fig.classList.remove('cargando-d'); fig.classList.add('error-d');
      fig.title = 'No se pudo cargar. Toca para reintentar.';
      fig.addEventListener('click', () => { fig.classList.add('cargando-d'); fig.classList.remove('error-d'); pintar(fig); }, { once: true });
    });
  }

  /* ---------------- Tamaño ---------------- */
  const celular = () => window.matchMedia('(max-width: 760px)').matches && !enCompleta();
  function anchoBase() {
    const cs = getComputedStyle(escenario);
    const w = escenario.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = escenario.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // En celular vertical la diapositiva ocupa todo el ancho (el alto del visor se ajusta solo)
    if (modo === 'diapositivas' && celular()) return Math.max(200, w);
    if (modo === 'diapositivas') return Math.max(200, Math.min(w, h * proporcion));
    return Math.max(200, Math.min(w, 1100));
  }
  function aplicarZoom(nuevo, centrar) {
    const antes = zoom;
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(nuevo * 100) / 100));
    // Conserva el punto que se estaba viendo al acercar/alejar
    const relY = escenario.scrollHeight ? (escenario.scrollTop + escenario.clientHeight / 2) / escenario.scrollHeight : 0;
    const relX = escenario.scrollWidth ? (escenario.scrollLeft + escenario.clientWidth / 2) / escenario.scrollWidth : 0;
    pista.style.setProperty('--ancho-d', Math.round(anchoBase() * zoom) + 'px');
    caja.classList.toggle('ampliado', zoom > 1);
    lblZoom.textContent = Math.round(zoom * 100) + '%';
    if (antes !== zoom && !centrar) {
      escenario.scrollTop = relY * escenario.scrollHeight - escenario.clientHeight / 2;
      escenario.scrollLeft = relX * escenario.scrollWidth - escenario.clientWidth / 2;
    }
  }

  /* ---------------- Modos ---------------- */
  let observador = null;
  function construir() {
    if (observador) { observador.disconnect(); observador = null; }
    pista.innerHTML = '';
    pista.className = 'visor-pista modo-' + modo;
    caja.dataset.modo = modo;
    raiz.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === modo ? 'true' : 'false'));
    if (modo === 'diapositivas') {
      const fig = lienzo(actual);
      pista.appendChild(fig);
      pintar(fig);
      [actual + 1, actual + 2, actual - 1].forEach((k) => { cargar(k).catch(() => {}); });
    } else {
      for (let k = 1; k <= total; k++) pista.appendChild(lienzo(k));
      observador = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) pintar(en.target); });
        // La diapositiva más visible marca el contador
        let mejor = null, area = 0;
        pista.querySelectorAll('.diapositiva').forEach((f) => {
          const r = f.getBoundingClientRect(), e = escenario.getBoundingClientRect();
          const vis = Math.max(0, Math.min(r.bottom, e.bottom) - Math.max(r.top, e.top));
          if (vis > area) { area = vis; mejor = f; }
        });
        if (mejor) marcar(Number(mejor.dataset.n));
      }, { root: escenario, rootMargin: '600px 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });
      pista.querySelectorAll('.diapositiva').forEach((f) => observador.observe(f));
    }
    aplicarZoom(zoom, true);
    if (modo === 'desplazamiento') {
      const f = pista.querySelector('[data-n="' + actual + '"]');
      if (f) escenario.scrollTop = f.offsetTop - 12;
    } else {
      escenario.scrollTop = 0; escenario.scrollLeft = 0;
    }
    marcar(actual);
  }
  function marcar(n) {
    actual = n;
    lblN.textContent = n;
    raiz.querySelector('[data-acc="ant"]').disabled = n <= 1;
    raiz.querySelector('[data-acc="sig"]').disabled = n >= total;
    try { history.replaceState(null, '', location.pathname + location.search + '#d=' + n); } catch (e) { /* sin historial */ }
  }
  function ir(n) {
    n = Math.min(total, Math.max(1, n));
    if (modo === 'diapositivas') {
      if (n === actual && pista.firstChild) return;
      actual = n;
      construir();
    } else {
      const f = pista.querySelector('[data-n="' + n + '"]');
      if (f) escenario.scrollTo({ top: f.offsetTop - 12, behavior: 'smooth' });
      marcar(n);
    }
  }

  /* ---------------- Pantalla completa ---------------- */
  const puedeFS = !!(caja.requestFullscreen || caja.webkitRequestFullscreen);
  function enCompleta() { return document.fullscreenElement === caja || document.webkitFullscreenElement === caja || caja.classList.contains('inmersivo'); }
  function alternarCompleta() {
    if (enCompleta()) {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { caja.classList.remove('inmersivo'); document.body.classList.remove('sin-scroll'); pintarCompleta(); }
    } else if (puedeFS) {
      (caja.requestFullscreen || caja.webkitRequestFullscreen).call(caja);
    } else {
      // iPhone: no existe pantalla completa para elementos → modo inmersivo
      caja.classList.add('inmersivo'); document.body.classList.add('sin-scroll'); pintarCompleta();
    }
    caja.focus();
  }
  function pintarCompleta() {
    const b = raiz.querySelector('[data-acc="completa"]');
    const si = enCompleta();
    b.innerHTML = (si ? SVG.salir : SVG.completa) + '<span>' + (si ? 'Salir' : 'Pantalla completa') + '</span>';
    b.setAttribute('aria-label', si ? 'Salir de pantalla completa' : 'Pantalla completa');
    setTimeout(() => aplicarZoom(zoom, true), 60);
  }
  document.addEventListener('fullscreenchange', pintarCompleta);
  document.addEventListener('webkitfullscreenchange', pintarCompleta);

  /* ---------------- Controles ---------------- */
  raiz.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b || !raiz.contains(b)) return;
    if (b.dataset.modo && b.dataset.modo !== modo) { modo = b.dataset.modo; zoom = 1; construir(); return; }
    switch (b.dataset.acc) {
      case 'ant': ir(actual - 1); break;
      case 'sig': ir(actual + 1); break;
      case 'mas': aplicarZoom(zoom + ZOOM_PASO); break;
      case 'menos': aplicarZoom(zoom - ZOOM_PASO); break;
      case 'ajustar': aplicarZoom(1, true); break;
      case 'completa': alternarCompleta(); break;
      default:
    }
  });

  caja.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) {
      if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); aplicarZoom(zoom + ZOOM_PASO); }
      else if (ev.key === '-') { ev.preventDefault(); aplicarZoom(zoom - ZOOM_PASO); }
      else if (ev.key === '0') { ev.preventDefault(); aplicarZoom(1, true); }
      return;
    }
    const k = ev.key;
    if (k === '+' || k === '=') { aplicarZoom(zoom + ZOOM_PASO); ev.preventDefault(); return; }
    if (k === '-') { aplicarZoom(zoom - ZOOM_PASO); ev.preventDefault(); return; }
    if (k === 'f' || k === 'F') { alternarCompleta(); ev.preventDefault(); return; }
    if (k === 'Escape' && caja.classList.contains('inmersivo')) { alternarCompleta(); return; }
    // En modo diapositivas las flechas cambian de lámina (si no hay zoom que desplazar)
    if (modo === 'diapositivas') {
      const libre = zoom <= 1;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && libre) || (k === 'ArrowDown' && libre)) { ir(actual + 1); ev.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || (k === 'ArrowUp' && libre)) { ir(actual - 1); ev.preventDefault(); }
      else if (k === 'Home') { ir(1); ev.preventDefault(); }
      else if (k === 'End') { ir(total); ev.preventDefault(); }
    } else if (k === 'Home' || k === 'End') {
      ir(k === 'Home' ? 1 : total); ev.preventDefault();
    }
  });

  // Ctrl + rueda (o pellizco en panel táctil) = zoom del visor
  escenario.addEventListener('wheel', (ev) => {
    if (!ev.ctrlKey) return;
    ev.preventDefault();
    aplicarZoom(zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1));
  }, { passive: false });

  // Clic como en PowerPoint (modo diapositivas): mitad derecha avanza, tercio izquierdo regresa.
  // El cursor muestra la dirección.
  function ladoDelClic(ev) {
    const r = escenario.getBoundingClientRect();
    return (ev.clientX - r.left) < r.width * 0.35 ? -1 : 1;
  }
  escenario.addEventListener('click', (ev) => {
    if (modo !== 'diapositivas' || ev.target.closest('.error-d')) return;
    ir(actual + ladoDelClic(ev));
    caja.focus({ preventScroll: true });
  });
  escenario.addEventListener('mousemove', (ev) => {
    if (modo !== 'diapositivas') { escenario.style.cursor = ''; return; }
    const lado = ladoDelClic(ev);
    const bloqueado = (lado < 0 && actual <= 1) || (lado > 0 && actual >= total);
    escenario.style.cursor = bloqueado ? 'default' : (lado < 0 ? 'w-resize' : 'e-resize');
  });

  // Deslizar en celular (modo diapositivas, sin zoom)
  let toque = null;
  escenario.addEventListener('touchstart', (ev) => {
    if (ev.touches.length === 1) toque = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
    else toque = null;
  }, { passive: true });
  escenario.addEventListener('touchend', (ev) => {
    if (!toque || modo !== 'diapositivas' || zoom > 1) return;
    const dx = ev.changedTouches[0].clientX - toque.x, dy = ev.changedTouches[0].clientY - toque.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - toque.t < 700) ir(actual + (dx < 0 ? 1 : -1));
    toque = null;
  }, { passive: true });

  let rTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(rTimer); rTimer = setTimeout(() => aplicarZoom(zoom, true), 120); });

  construir();
  caja.focus({ preventScroll: true });

  let aTimer = 0;
  return {
    avisar(msg) {
      aviso.textContent = msg;
      aviso.classList.add('visible');
      clearTimeout(aTimer);
      aTimer = setTimeout(() => aviso.classList.remove('visible'), 2600);
    },
    elemento: caja
  };
}
