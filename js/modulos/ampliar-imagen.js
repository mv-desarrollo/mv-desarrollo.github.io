/* Ampliar imágenes a pantalla completa: <img data-ampliar> */
import { esc } from '../nucleo/utilidades.js?v=20261209';

export function iniciarAmpliarImagen() {
  document.querySelectorAll('img[data-ampliar]').forEach((img) => {
    img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button');
    function abrir() {
      const v = document.createElement('div');
      v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', img.alt); v.tabIndex = -1;
      v.innerHTML = '<img src="' + img.currentSrc + '" alt="' + esc(img.alt) + '">';
      function cerrar() { v.remove(); document.removeEventListener('keydown', tecla); img.focus(); }
      function tecla(ev) { if (ev.key === 'Escape') cerrar(); }
      v.addEventListener('click', cerrar); document.addEventListener('keydown', tecla);
      document.body.appendChild(v); v.focus();
    }
    img.addEventListener('click', abrir);
    img.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } });
  });
}
