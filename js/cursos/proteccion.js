/* =========================================================
   Cursos — protección del contenido
   Disuade copiar, guardar, imprimir o editar las diapositivas.
   Lo único permitido: acercar/alejar y desplazarse.

   Nota honesta: ninguna página web puede impedir al 100% una
   captura de pantalla o una foto con el celular. Por eso, además,
   el original (PowerPoint) nunca llega al navegador: solo imágenes
   con marca de agua, dibujadas en <canvas> (sin "Guardar imagen").
   ========================================================= */

const TECLAS_BLOQUEADAS = ['s', 'p', 'c', 'x', 'a', 'u', 'o', 'e'];

/**
 * @param {HTMLElement} zona  contenedor del visor
 * @param {Object} [opc]
 * @param {Function} [opc.alAviso]  muestra un aviso breve al usuario
 */
export function protegerContenido(zona, opc = {}) {
  const avisar = opc.alAviso || (() => {});
  document.documentElement.classList.add('contenido-protegido');

  const bloquear = (ev) => { ev.preventDefault(); ev.stopPropagation(); return false; };

  // Clic derecho, arrastrar, seleccionar, copiar/cortar/pegar
  ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut', 'paste', 'drop'].forEach((t) => {
    document.addEventListener(t, (ev) => {
      // Se permite escribir en el campo de la clave de acceso
      if ((t === 'paste' || t === 'selectstart') && ev.target.closest && ev.target.closest('input')) return;
      bloquear(ev);
      if (t === 'contextmenu' || t === 'copy') avisar('El contenido del curso está protegido.');
    }, true);
  });

  // Atajos de teclado: guardar, imprimir, copiar, ver código, herramientas
  document.addEventListener('keydown', (ev) => {
    const k = (ev.key || '').toLowerCase();
    const mod = ev.ctrlKey || ev.metaKey;
    const enCampo = ev.target.closest && ev.target.closest('input');
    if (mod && TECLAS_BLOQUEADAS.indexOf(k) > -1 && !(enCampo && (k === 'a' || k === 'c' || k === 'x'))) {
      bloquear(ev); avisar('Esta acción no está permitida en los cursos.'); return;
    }
    if (k === 'f12' || (mod && ev.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) > -1)) { bloquear(ev); return; }
    if (k === 'printscreen') {
      ocultarMomento(zona);
      try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (e) { /* sin permiso */ }
      avisar('Las capturas del curso no están permitidas.');
    }
  }, true);

  // Al perder el foco (p. ej. al abrir una herramienta de recorte) se difumina
  const difuminar = (si) => zona.classList.toggle('difuminado', si);
  window.addEventListener('blur', () => difuminar(true));
  window.addEventListener('focus', () => difuminar(false));
  document.addEventListener('visibilitychange', () => difuminar(document.hidden));

  // Imprimir: el CSS oculta todo en @media print; además se avisa
  window.addEventListener('beforeprint', () => avisar('La impresión de los cursos no está permitida.'));
}

function ocultarMomento(zona) {
  zona.classList.add('difuminado');
  setTimeout(() => zona.classList.remove('difuminado'), 1500);
}

/** Marca de agua discreta sobre cada diapositiva dibujada. */
export function marcaDeAgua(ctx, ancho, alto, texto) {
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#04234A';
  const tam = Math.max(14, Math.round(ancho / 42));
  ctx.font = '700 ' + tam + 'px Montserrat, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.translate(ancho / 2, alto / 2);
  ctx.rotate(-Math.atan2(alto, ancho));
  const paso = tam * 6;
  for (let y = -alto; y <= alto; y += paso) {
    for (let x = -ancho; x <= ancho; x += tam * texto.length * 0.9) ctx.fillText(texto, x, y);
  }
  ctx.restore();
}
