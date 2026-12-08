/* =========================================================
   Encabezado: barra superior, logotipo y menú (con menú móvil)
   Se dibuja dentro de <div id="encabezado"></div>
   ========================================================= */
import { ICO } from './iconos.js?v=20261210';
import { ENLACES } from './enlaces.js?v=20261210';
import { redes } from './redes.js?v=20261210';
import { esc } from './utilidades.js?v=20261210';

export function montarEncabezado(C, pagina) {
  const enc = document.getElementById('encabezado');
  if (!enc) return;
  enc.innerHTML =
    '<a class="saltar" href="#contenido">Saltar al contenido</a>' +
    '<div class="topbar"><div class="in">' +
      '<span class="lema">Consultoría · Auditoría · Capacitación en Sistemas de Gestión</span>' +
      '<div class="redes">' + redes(C, 'top') + '</div>' +
    '</div></div>' +
    '<header class="nav" id="nav"><div class="in">' +
      '<a class="marca" href="index.html" aria-label="' + esc(C.empresa) + ' — Inicio">' +
        '<img class="m-color" src="img/marca-mv.webp" alt="" width="249" height="160">' +
        '<img class="m-blanca" src="img/marca-mv-blanco.webp" alt="" width="249" height="160">' +
        '<span class="marca-txt">Desarrollo y<br>Productividad Empresarial</span>' +
      '</a>' +
      '<button class="hamburguesa" id="hamb" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">' + ICO.menu + '</button>' +
      '<nav aria-label="Principal"><ul class="menu" id="menu">' +
        ENLACES.map((e) => '<li><a href="' + e[1] + '"' + (e[0] === pagina ? ' class="activo" aria-current="page"' : '') + '>' + e[2] + '</a></li>').join('') +
        '<li><a class="btn btn-oro" href="index.html#contacto">Diagnóstico gratis</a></li>' +
      '</ul></nav>' +
    '</div></header>';

  const hamb = document.getElementById('hamb');
  const menu = document.getElementById('menu');
  function cerrar() {
    menu.classList.remove('abierto'); enc.classList.remove('menu-abierto');
    hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menú');
  }
  hamb.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    enc.classList.toggle('menu-abierto', abierto);
    hamb.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    hamb.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); hamb.focus(); }
  });

  // Al ocultarse la barra superior la página se acorta y el scroll "salta": con un solo
  // umbral el encabezado entraba en un ciclo (vibraba). Se usan dos umbrales separados.
  const alScroll = () => {
    const y = window.scrollY;
    if (!enc.classList.contains('desplazado') && y > 80) enc.classList.add('desplazado');
    else if (enc.classList.contains('desplazado') && y < 8) enc.classList.remove('desplazado');
  };
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();
}
