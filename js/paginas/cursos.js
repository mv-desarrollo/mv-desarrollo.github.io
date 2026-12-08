/* =========================================================
   Cursos (cursos.html): lista de cursos publicados.
   Los títulos, descripciones y el orden se administran en la
   pestaña "Cursos" de la hoja de constancias.
   ========================================================= */
import { esc } from '../nucleo/utilidades.js?v=20261212';
import { listarCursos } from '../cursos/api.js?v=20261212';

const caja = document.getElementById('listaCursos');

const ICO_CANDADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const ICO_DIAPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M12 17v3M8 20h8"/></svg>';

function estado(clase, ico, titulo, texto) {
  caja.innerHTML = '<div class="tarjeta"><div class="estado ' + clase + '"><div class="ico">' + ico + '</div><div><h2>' + titulo + '</h2><p>' + texto + '</p></div></div></div>';
}

function tarjeta(c) {
  return '<a class="curso-card revelar visto" href="curso.html?id=' + encodeURIComponent(c.id) + '">' +
    '<div class="cc-cab">' +
      (c.norma ? '<span class="cc-norma">' + esc(c.norma) + '</span>' : '<span></span>') +
      (c.protegido ? '<span class="cc-clave" title="Requiere código de acceso o correo registrado">' + ICO_CANDADO + 'Acceso con código</span>' : '') +
    '</div>' +
    '<h3>' + esc(c.titulo) + '</h3>' +
    (c.descripcion ? '<p>' + esc(c.descripcion) + '</p>' : '') +
    '<div class="cc-pie"><span>' + ICO_DIAPO + esc(c.total) + ' diapositivas</span><span class="btn btn-oro btn-sm">Abrir curso</span></div>' +
  '</a>';
}

function cargar() {
  estado('cargando', '↻', 'Cargando cursos…', 'Consultando los cursos disponibles.');
  listarCursos().then((r) => {
    const lista = (r && r.cursos) || [];
    if (!lista.length) {
      estado('aviso', 'i', 'Próximamente', 'Aún no hay cursos publicados. Vuelva pronto o escríbanos para conocer el calendario.');
      return;
    }
    caja.innerHTML = '<div class="cursos-lista">' + lista.map(tarjeta).join('') + '</div>';
  }, () => {
    estado('aviso', '!', 'No pudimos cargar los cursos', 'Revise su conexión e inténtelo de nuevo. <button type="button" class="btn btn-navy btn-sm" id="reintentar">Reintentar</button>');
    document.getElementById('reintentar').addEventListener('click', cargar);
  });
}

cargar();
