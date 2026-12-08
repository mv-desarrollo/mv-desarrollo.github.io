/* =========================================================
   Pie de página y botón flotante de WhatsApp
   Se dibuja dentro de <div id="pie"></div>
   ========================================================= */
import { ICO } from './iconos.js?v=20261211';
import { ENLACES } from './enlaces.js?v=20261211';
import { redes } from './redes.js?v=20261211';
import { esc, urlWhatsApp } from './utilidades.js?v=20261211';

export function montarPie(C) {
  const pie = document.getElementById('pie');
  if (!pie) return;
  const wa = urlWhatsApp(C);
  pie.innerHTML =
    '<footer class="pie-sitio"><div class="in pie">' +
      '<div class="pie-marca"><img src="img/logo-mv-blanco.webp" alt="' + esc(C.empresa) + '" width="520" height="383" loading="lazy">' +
        '<p>Consultoría, auditoría y capacitación en Sistemas de Gestión. Una relación Ganar-Ganar con su organización.</p>' +
        '<div class="redes">' + redes(C, 'pie') + '</div></div>' +
      '<div><h4>Sitio</h4><ul>' +
        '<li><a href="index.html">Inicio</a></li>' +
        ENLACES.map((e) => '<li><a href="' + e[1] + '">' + e[2] + '</a></li>').join('') +
      '</ul></div>' +
      '<div><h4>Contacto</h4><ul class="pie-contacto">' +
        (C.whatsapp ? '<li>' + ICO.wa + '<a href="' + wa + '" target="_blank" rel="noopener">' + esc(C.whatsappTexto) + '</a></li>' : '') +
        (C.correo ? '<li>' + ICO.mail + '<a href="mailto:' + esc(C.correo) + '">' + esc(C.correo) + '</a></li>' : '') +
        (C.ubicacion ? '<li>' + ICO.pin + '<span>' + esc(C.ubicacion) + '</span></li>' : '') +
      '</ul>' +
      '<a class="btn btn-oro btn-sm" href="index.html#contacto">Solicitar diagnóstico</a></div>' +
    '</div>' +
    '<div class="legal"><div class="in"><span>© ' + new Date().getFullYear() + ' ' + esc(C.empresa) + '</span>' +
      '<span><a href="aviso-privacidad.html">Aviso de privacidad</a></span></div></div></footer>' +
    (C.whatsapp ? '<a class="wa-flotante" href="' + wa + '" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">' + ICO.wa + '</a>' : '');
}
