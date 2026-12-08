/* =========================================================
   Verificación de constancias M&V (verificar.html)
   Consulta el registro (Apps Script, JSONP) y muestra el resultado.
   ========================================================= */
import { MV } from '../config.js?v=20261210';
import { esc, consultarApi } from '../nucleo/utilidades.js?v=20261210';
import { dibujarConstancia } from './constancia.js?v=20261210';

const caja = document.getElementById('resultado');
const form = document.getElementById('formBuscar');
const input = document.getElementById('codigo');
const btn = document.getElementById('btnBuscar');

// Acepta el código con o sin guiones, o la URL completa pegada
function limpiar(t) {
  let s = String(t || '').trim();
  const m = s.match(/[?&](?:c|cert|codigo)=([^&#\s]+)/i) || s.match(/\/exec\/([^?&#\s/]+)/i);
  if (m) { try { s = decodeURIComponent(m[1]); } catch (e) { /* se usa tal cual */ } }
  return s.replace(/\s+/g, '').slice(0, 120);
}

function urlPropia(codigo) {
  return location.origin + location.pathname + '?c=' + encodeURIComponent(codigo);
}

function estadoHtml(clase, ico, titulo, texto) {
  return '<div class="estado ' + clase + '"><div class="ico">' + ico + '</div><div><h2>' + titulo + '</h2><p>' + texto + '</p></div></div>';
}

function pintarCargando() {
  caja.innerHTML = '<div class="tarjeta">' + estadoHtml('cargando', '↻', 'Verificando…', 'Consultando el registro oficial de constancias de M&amp;V.') + '</div>';
}

function pintarError(estado, codigo) {
  let h;
  if (estado === 'formato_invalido') {
    h = estadoHtml('aviso', '?', 'Número de certificado no válido', 'El número no tiene el formato correcto. Revisa que lo hayas copiado completo; debe verse así: <code>MV-XXXX-XXXX-XXXX</code>');
  } else if (estado === 'no_encontrado') {
    h = estadoHtml('cancelada', '✕', 'No se encontró la constancia', 'No existe una constancia emitida por M&amp;V con el número <code>' + esc(codigo) + '</code>.');
  } else if (estado === 'no_verificable') {
    h = estadoHtml('cancelada', '!', 'No es posible verificar esta constancia', 'Los datos registrados no coinciden con los de emisión. Comunícate con M&amp;V para aclararlo.');
  } else if (estado === 'red') {
    h = estadoHtml('aviso', '!', 'No pudimos consultar el registro', 'Revisa tu conexión e inténtalo de nuevo en unos segundos.');
  } else {
    h = estadoHtml('aviso', '!', 'No pudimos mostrar el resultado', 'Ocurrió un error inesperado. Inténtalo de nuevo o comunícate con M&amp;V.');
  }
  caja.innerHTML = '<div class="tarjeta">' + h + '</div>';
}

function dato(etq, val) {
  return '<div class="dato"><p class="etq">' + etq + '</p><b>' + esc(val || '—') + '</b></div>';
}

const ESTADOS = {
  valida: ['valida', '✓', 'Constancia válida', 'Esta constancia fue emitida por M&amp;V y se encuentra vigente.'],
  cancelada: ['cancelada', '✕', 'Constancia cancelada', 'Esta constancia fue emitida por M&amp;V, pero fue cancelada y no tiene validez.'],
  sustituida: ['sustituida', '!', 'Constancia sustituida', 'Esta constancia fue reemplazada por una versión más reciente. Solicita al titular la constancia vigente.']
};

function pintarCert(r) {
  const c = r.cert;
  const e = ESTADOS[r.estado];
  if (!e || !c) { pintarError('desconocido', c && c.codigo); return; }
  const url = urlPropia(c.codigo);
  let h = '<div class="tarjeta">' + estadoHtml(e[0], e[1], e[2], e[3]) +
    '<div class="titular"><p class="etq">Otorgada a</p><p class="nombre">' + esc(c.nombre) + '</p>' +
    '<p class="etq">Por su participación en el curso</p><p class="curso">' + esc(c.curso) + '</p>' +
    (c.norma ? '<p class="norma-c">' + esc(c.norma) + '</p>' : '') + '</div>' +
    '<div class="datos">' +
      dato('Duración', c.duracion) + dato('Fecha(s) de impartición', c.fechas) + dato('Modalidad', c.modalidad) +
      dato('Lugar', c.lugar) + dato('Fecha de emisión', c.fecha) +
    '</div>' +
    '<div class="pie-cert"><div>Número de certificado: <code>' + esc(c.codigo) + '</code></div>' +
    '<div>URL del certificado: <code>' + esc(url) + '</code></div>' +
    '<div>Número de referencia: <code>' + esc(c.ref) + '</code></div></div></div>';
  if (r.estado === 'valida') {
    h += '<section class="cert"><div class="cert-cab"><h3>Constancia de participación</h3>' +
      '<button type="button" class="btn btn-oro" id="btnPdf" disabled>Preparando…</button></div>' +
      '<canvas id="lienzo" width="2854" height="2204" role="img" aria-label="Constancia de ' + esc(c.nombre) + '"></canvas>' +
      '<p class="ayuda" id="certMsg"></p></section>';
  }
  caja.innerHTML = h;
  if (r.estado === 'valida') {
    dibujarConstancia(Object.assign({}, c, { url }),
      document.getElementById('lienzo'), document.getElementById('btnPdf'), document.getElementById('certMsg'));
  }
}

function verificar(entrada, actualizarUrl) {
  const codigo = limpiar(entrada);
  if (!codigo) return;
  input.value = codigo;
  btn.disabled = true;
  pintarCargando();
  consultarApi(MV.apiVerificacion, { cert: codigo }).then((r) => {
    // Errores al pintar se distinguen de errores de red
    try {
      if (actualizarUrl && r && r.codigo) history.replaceState(null, '', '?c=' + encodeURIComponent(r.codigo));
      if (r && r.cert) pintarCert(r); else pintarError(r && r.estado, (r && r.codigo) || codigo);
    } catch (e) { pintarError('desconocido', codigo); }
  }, () => pintarError('red', codigo))
    .then(() => { btn.disabled = false; caja.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

form.addEventListener('submit', (ev) => { ev.preventDefault(); verificar(input.value, true); });

const q = new URLSearchParams(location.search);
const inicial = q.get('c') || q.get('cert') || q.get('codigo');
if (inicial) verificar(inicial, false);
