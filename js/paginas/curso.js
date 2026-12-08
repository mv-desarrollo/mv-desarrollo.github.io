/* =========================================================
   Curso (curso.html?id=…): pide el curso, solicita la clave de
   acceso si la tiene y abre el visor protegido de diapositivas.
   ========================================================= */
import { esc } from '../nucleo/utilidades.js?v=20261210';
import { abrirCurso, pedirDiapositiva, aImagen } from '../cursos/api.js?v=20261210';
import { crearVisor } from '../cursos/visor.js?v=20261210';
import { protegerContenido } from '../cursos/proteccion.js?v=20261210';

const zona = document.getElementById('zonaCurso');
const titulo = document.getElementById('tituloCurso');
const id = (new URLSearchParams(location.search).get('id') || '').trim().slice(0, 80);

// La protección se activa desde el inicio, antes de que llegue cualquier diapositiva
let visor = null;
protegerContenido(zona, { alAviso: (m) => visor && visor.avisar(m) });

function estado(clase, ico, tit, texto) {
  zona.innerHTML = '<div class="in"><div class="tarjeta"><div class="estado ' + clase + '"><div class="ico">' + ico + '</div><div><h2>' + tit + '</h2><p>' + texto + '</p></div></div></div></div>';
}

function pedirClave(mensaje) {
  zona.innerHTML =
    '<div class="in"><form class="tarjeta form-clave" id="formClave" autocomplete="off">' +
      '<div class="estado aviso"><div class="ico">🔒</div><div><h2>Curso con clave de acceso</h2>' +
      '<p>Escriba la clave que le compartió su instructor de M&amp;V.</p></div></div>' +
      '<div class="fc-cuerpo"><label for="clave">Clave de acceso</label>' +
      '<div class="fila-clave"><input id="clave" name="clave" type="password" maxlength="60" required autocomplete="off" spellcheck="false">' +
      '<button class="btn btn-oro" type="submit">Entrar</button></div>' +
      (mensaje ? '<p class="fc-error" role="alert">' + esc(mensaje) + '</p>' : '') +
      '</div></form></div>';
  const f = document.getElementById('formClave');
  f.clave.focus();
  f.addEventListener('submit', (ev) => { ev.preventDefault(); iniciar(f.clave.value.trim()); });
}

function iniciar(clave) {
  if (!id) { estado('aviso', '?', 'Curso no indicado', 'Vuelva a la <a href="cursos.html">lista de cursos</a> y elija uno.'); return; }
  estado('cargando', '↻', 'Abriendo curso…', 'Preparando la presentación.');
  // Un reintento automático: el Apps Script a veces tarda en "despertar"
  abrirCurso(id, clave).catch(() => abrirCurso(id, clave)).then((r) => {
    const e = r && r.estado;
    if (e === 'requiere_clave') { pedirClave(); return; }
    if (e === 'clave_incorrecta') { pedirClave('La clave no es correcta. Revísela e inténtelo de nuevo.'); return; }
    if (e !== 'ok' || !r.curso) {
      estado('cancelada', '✕', 'Curso no disponible', 'Este curso no existe o todavía no está publicado. Vuelva a la <a href="cursos.html">lista de cursos</a>.');
      return;
    }
    const c = r.curso;
    document.title = c.titulo + ' | Cursos M&V';
    if (titulo) titulo.textContent = c.titulo;
    zona.innerHTML = '';
    visor = crearVisor(zona, c, (n) =>
      pedirDiapositiva(c.id, n, r.token).then((d) => aImagen(d.img, d.tipo || 'image/jpeg')));
  }, () => {
    estado('aviso', '!', 'No pudimos abrir el curso', 'Revise su conexión e inténtelo de nuevo en unos segundos. <button type="button" class="btn btn-navy btn-sm" id="reintentar">Reintentar</button>');
    document.getElementById('reintentar').addEventListener('click', () => iniciar(clave));
  });
}

iniciar('');
