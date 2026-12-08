/* Ligas a WhatsApp, correo y redes sociales (barra superior y pie) */
import { ICO } from './iconos.js?v=20261211';
import { esc, urlWhatsApp } from './utilidades.js?v=20261211';

export function redes(C, lugar) {
  let h = '';
  if (C.whatsapp) h += '<a href="' + urlWhatsApp(C) + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICO.wa + (lugar === 'top' ? '<span>' + esc(C.whatsappTexto) + '</span>' : '') + '</a>';
  if (C.correo && lugar === 'top') h += '<a href="mailto:' + esc(C.correo) + '" class="solo-ancho">' + ICO.mail + '<span>' + esc(C.correo) + '</span></a>';
  if (C.facebook) h += '<a href="' + esc(C.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' + ICO.fb + '</a>';
  if (C.instagram) h += '<a href="' + esc(C.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram">' + ICO.ig + '</a>';
  if (C.linkedin) h += '<a href="' + esc(C.linkedin) + '" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICO.li + '</a>';
  return h;
}
