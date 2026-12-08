/* Ligas de WhatsApp dentro del contenido: <a data-wa="mensaje">…</a> */
import { urlWhatsApp } from '../nucleo/utilidades.js?v=20261211';

export function iniciarLigasWhatsApp(C) {
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = urlWhatsApp(C, a.getAttribute('data-wa') || '');
    a.target = '_blank'; a.rel = 'noopener';
  });
}
