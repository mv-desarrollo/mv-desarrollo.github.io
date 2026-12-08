/* =========================================================
   Videos de fondo: se cargan y reproducen solo cuando están en
   pantalla (<video data-auto>) y botón de pausa (data-pausa="id").
   ========================================================= */
import { ICO } from '../nucleo/iconos.js?v=20261211';

export function iniciarVideos() {
  let menosMov = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = Array.from(document.querySelectorAll('video[data-auto]'));

  function cargar(v) {
    if (v.dataset.cargado) return;
    v.dataset.cargado = '1';
    const diferidas = v.querySelectorAll('source[data-src]');
    if (!diferidas.length) return; // el video ya trae su src (portada)
    diferidas.forEach((s) => { s.src = s.getAttribute('data-src'); });
    v.load();
  }
  function reproducir(v) {
    if (menosMov || v.dataset.pausado) return;
    cargar(v);
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  }

  videos.forEach((v) => { v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; });
  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) reproducir(en.target); else if (!en.target.paused) en.target.pause(); });
    }, { rootMargin: '120px 0px', threshold: 0.01 });
    videos.forEach((v) => vo.observe(v));
  } else {
    videos.forEach(reproducir);
  }

  // Botón para pausar el video de portada (accesibilidad: contenido en movimiento)
  document.querySelectorAll('[data-pausa]').forEach((b) => {
    const v = document.getElementById(b.getAttribute('data-pausa'));
    if (!v) return;
    function pintar() {
      const pausado = !!v.dataset.pausado || menosMov;
      b.setAttribute('aria-pressed', pausado ? 'true' : 'false');
      b.setAttribute('aria-label', pausado ? 'Reproducir video de fondo' : 'Pausar video de fondo');
      b.innerHTML = pausado ? ICO.play : ICO.pausa;
    }
    b.addEventListener('click', () => {
      if (v.dataset.pausado || menosMov) { delete v.dataset.pausado; menosMov = false; reproducir(v); }
      else { v.dataset.pausado = '1'; v.pause(); }
      pintar();
    });
    pintar();
  });
}
