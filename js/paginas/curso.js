/* =========================================================
   Curso (curso.html?id=…)
   Todos los cursos requieren acceso. Dos caminos:
     1) "Introducir código": clave de UN solo uso que entrega M&V.
        Después se registra un correo y se entra de inmediato; con
        ese correo se puede volver a entrar.
     2) "Introducir correo": para quien ya registró su correo;
        se envía un código de verificación (vence en 15 min).
   El acceso dura 30 días desde el primer ingreso. Todo se valida
   en el servidor (Apps Script); aquí solo se guarda un token
   firmado y temporal para no pedir el código en cada recarga.
   ========================================================= */
import { MV } from '../config.js?v=20261214';
import { esc, urlWhatsApp } from '../nucleo/utilidades.js?v=20261214';
import { abrirCurso, validarCodigo, registrarCorreo, ingresarConCorreo, verificarCodigo,
         pedirDiapositiva, aImagen } from '../cursos/api.js?v=20261214';
import { crearVisor } from '../cursos/visor.js?v=20261214';
import { protegerContenido } from '../cursos/proteccion.js?v=20261214';

const zona = document.getElementById('zonaCurso');
const titulo = document.getElementById('tituloCurso');
const ayuda = document.getElementById('ayudaCurso');
const salir = document.getElementById('salirCurso');
const id = (new URLSearchParams(location.search).get('id') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);
const LLAVE = 'mv_acceso_' + id;

const RE_CORREO = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[a-z]{2,24}$/i;
const RE_CLAVE = /^[2-9A-HJ-NP-Z]{8}$/;
const CONTACTO = 'Favor de contactar con M&amp;V Desarrollo.';

const MENSAJES = {
  codigo_invalido: 'El código no es válido. Revísalo e inténtalo de nuevo.',
  otro_curso: 'Este código pertenece a otro curso.',
  codigo_usado: 'Este código ya fue utilizado y ya tiene un correo ligado. Ingresa con tu correo en «Introducir correo».',
  codigo_en_proceso: 'Este código se está registrando en otro momento. Inténtalo de nuevo en 15 minutos.',
  correo_invalido: 'Escribe un correo electrónico válido.',
  correo_ya_registrado: 'Este correo ya tiene acceso a este curso. Ingresa con tu correo en «Introducir correo».',
  otp_incorrecto: 'El código de verificación no es correcto o ya venció (vence a los 15 minutos).',
  otp_bloqueado: 'Demasiados intentos con este código. Pide uno nuevo con «Reenviar código».',
  demasiados: 'Ya enviamos varios códigos a este correo. Espera 15 minutos e inténtalo de nuevo.',
  red: 'No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.',
  contacto: CONTACTO
};

let visor = null;
protegerContenido(zona, { alAviso: (m) => visor && visor.avisar(m) });

// ---------- Token guardado en este navegador ----------
const leerToken = () => { try { return localStorage.getItem(LLAVE) || ''; } catch (e) { return ''; } };
const guardarToken = (t) => { try { localStorage.setItem(LLAVE, t); } catch (e) { /* modo privado */ } };
const borrarToken = () => { try { localStorage.removeItem(LLAVE); } catch (e) { /* nada */ } };

function mensaje(r) {
  const e = r && r.estado;
  let m = MENSAJES[e] || CONTACTO;
  if (e === 'otp_incorrecto' && r.quedan) m += ' Te quedan ' + r.quedan + ' intento' + (r.quedan === 1 ? '' : 's') + '.';
  if (e === 'espera_reenvio') m = 'Espera ' + (r.segundos || 45) + ' segundos antes de pedir otro código.';
  return m;
}

/** Ejecuta una llamada a la API con el botón deshabilitado y muestra el error en el formulario. */
async function enviar(form, texto, fn) {
  const btn = form.querySelector('button[type="submit"]');
  const msg = form.querySelector('.acc-msg');
  const original = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = texto;
  msg.innerHTML = '';
  try {
    return await fn();
  } catch (e) {
    return { estado: 'red' };
  } finally {
    btn.disabled = false; btn.innerHTML = original;
  }
}

function error(form, r) {
  const msg = form.querySelector('.acc-msg');
  msg.innerHTML = mensaje(r);
  msg.classList.toggle('acc-contacto', !(r && MENSAJES[r.estado]) || r.estado === 'contacto');
}

function normClave(t) { return String(t || '').toUpperCase().replace(/[\s-]+/g, ''); }

// ---------- Pantallas ----------

function pantalla(html) {
  zona.innerHTML = '<div class="in"><div class="acceso">' + html + '</div></div>';
  const primero = zona.querySelector('input');
  if (primero) primero.focus({ preventScroll: true });
}

function estado(clase, ico, tit, texto) {
  zona.innerHTML = '<div class="in"><div class="tarjeta"><div class="estado ' + clase + '"><div class="ico">' + ico + '</div><div><h2>' + tit + '</h2><p>' + texto + '</p></div></div></div></div>';
}

function botonesContacto() {
  return '<div class="acc-botones">' +
    (MV.whatsapp ? '<a class="btn btn-oro" href="' + esc(urlWhatsApp(MV, 'Hola, necesito ayuda con mi acceso al curso: ' + (titulo ? titulo.textContent : id))) + '" target="_blank" rel="noopener">Contactar por WhatsApp</a>' : '') +
    '<a class="btn btn-navy" href="cursos.html">Ver cursos</a></div>';
}

function pantallaFinal(tit, texto) {
  pantalla('<div class="acc-caja acc-unica acc-final"><div class="acc-ico">!</div><h3>' + tit + '</h3><p>' + texto + '</p>' + botonesContacto() + '</div>');
}

/** Primera pantalla: dos opciones (código o correo). */
function pantallaAcceso() {
  pantalla(
    '<div class="acc-cab"><span class="acc-candado" aria-hidden="true">🔒</span><div><h2>Este curso requiere acceso</h2>' +
      '<p>Elige cómo quieres ingresar.</p></div></div>' +
    '<div class="acc-opciones">' +
      '<form class="acc-caja" id="fCodigo" novalidate autocomplete="off">' +
        '<span class="acc-etq">Primera vez</span>' +
        '<h3>Introducir código</h3>' +
        '<p>Escribe el código de acceso que te compartió M&amp;V. Cada código se puede usar una sola vez.</p>' +
        '<label for="inCodigo">Código de acceso</label>' +
        '<input id="inCodigo" class="acc-codigo" maxlength="14" placeholder="XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" required>' +
        '<button class="btn btn-oro" type="submit">Continuar</button>' +
        '<p class="acc-msg" role="alert"></p>' +
      '</form>' +
      '<form class="acc-caja" id="fCorreo" novalidate>' +
        '<span class="acc-etq">Ya tengo acceso</span>' +
        '<h3>Introducir correo</h3>' +
        '<p>Si ya registraste tu correo, te enviaremos un código de verificación para entrar.</p>' +
        '<label for="inCorreo">Correo electrónico</label>' +
        '<input id="inCorreo" type="email" maxlength="120" placeholder="tu@correo.com" autocomplete="email" spellcheck="false" required>' +
        '<button class="btn btn-navy" type="submit">Ingresar</button>' +
        '<p class="acc-msg" role="alert"></p>' +
      '</form>' +
    '</div>');

  const fCodigo = document.getElementById('fCodigo');
  fCodigo.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const k = normClave(fCodigo.inCodigo.value);
    if (!RE_CLAVE.test(k)) { error(fCodigo, { estado: 'codigo_invalido' }); return; }
    const r = await enviar(fCodigo, 'Verificando…', () => validarCodigo(id, k));
    if (r && r.estado === 'ok') pantallaRegistro(k);
    else error(fCodigo, r);
  });

  const fCorreo = document.getElementById('fCorreo');
  fCorreo.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const correo = fCorreo.inCorreo.value.trim().toLowerCase();
    if (!RE_CORREO.test(correo)) { error(fCorreo, { estado: 'correo_invalido' }); return; }
    const pedir = () => ingresarConCorreo(id, correo);
    const r = await enviar(fCorreo, 'Enviando código…', pedir);
    if (r && (r.estado === 'enviado' || r.estado === 'espera_reenvio')) pantallaOtp(correo, pedir, r, true);
    else if (r && r.estado === 'vencido') pantallaVencido();
    else error(fCorreo, r);
  });
}

/** Tras un código válido: registrar el correo que quedará ligado. */
function pantallaRegistro(clave) {
  pantalla(
    '<form class="acc-caja acc-unica" id="fRegistro" novalidate>' +
      '<span class="acc-etq">Código aceptado ✓</span>' +
      '<h3>Registra tu correo</h3>' +
      '<p class="acc-aviso">El código introducido es de un uso, para poder ingresar de nuevo a este curso en el futuro por favor registra el correo asociado para garantizar tu acceso.</p>' +
      '<label for="inRegistro">Correo electrónico</label>' +
      '<input id="inRegistro" type="email" maxlength="120" placeholder="tu@correo.com" autocomplete="email" spellcheck="false" required>' +
      '<p class="acc-nota">Revisa que esté bien escrito: con este correo podrás volver a entrar (te enviaremos un código de verificación cada vez). Tu acceso dura 30 días a partir de hoy.</p>' +
      '<button class="btn btn-oro" type="submit">Registrar e ingresar</button>' +
      '<div class="acc-acciones"><button type="button" class="acc-link" id="volver">← Volver</button></div>' +
      '<p class="acc-msg" role="alert"></p>' +
    '</form>');
  const f = document.getElementById('fRegistro');
  document.getElementById('volver').addEventListener('click', pantallaAcceso);
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const correo = f.inRegistro.value.trim().toLowerCase();
    if (!RE_CORREO.test(correo)) { error(f, { estado: 'correo_invalido' }); return; }
    const r = await enviar(f, 'Registrando…', () => registrarCorreo(id, clave, correo));
    if (r && r.estado === 'ok' && r.token && r.curso) { guardarToken(r.token); abrirVisor(r); }
    else error(f, r);
  });
}

/** Código de verificación enviado por correo (ambos caminos). */
function pantallaOtp(correo, pedirOtraVez, r0, generico) {
  pantalla(
    '<form class="acc-caja acc-unica" id="fOtp" novalidate autocomplete="off">' +
      '<span class="acc-etq">Verificación</span>' +
      '<h3>Revisa tu correo</h3>' +
      (generico
        ? '<p>Si tu correo <b>' + esc(correo) + '</b> está registrado para este curso, te llegará un código de verificación.</p>' +
          '<p class="acc-aviso">¿Es tu primera vez? Tu correo aún no está registrado: regresa con «Usar otro correo» y entra con <b>Introducir código</b> (el código que te dio M&amp;V).</p>'
        : '<p>Se te ha enviado un código de verificación al correo <b>' + esc(correo) + '</b>.</p>') +
      '<p class="acc-nota">El código vence en 15 minutos. Si no lo ves, revisa tu carpeta de spam o correo no deseado.</p>' +
      '<label for="inOtp">Código de verificación</label>' +
      '<input id="inOtp" class="acc-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required>' +
      '<button class="btn btn-oro" type="submit">Ingresar al curso</button>' +
      '<div class="acc-acciones"><button type="button" class="acc-link" id="reenviar" disabled>Reenviar código</button>' +
      '<button type="button" class="acc-link" id="volver">Usar otro correo</button></div>' +
      '<p class="acc-msg" role="alert"></p>' +
    '</form>');
  const f = document.getElementById('fOtp');
  const reenviar = document.getElementById('reenviar');
  document.getElementById('volver').addEventListener('click', pantallaAcceso);
  f.inOtp.addEventListener('input', () => { f.inOtp.value = f.inOtp.value.replace(/\D/g, '').slice(0, 6); });

  let reloj = null;
  const esperar = (seg) => {
    clearInterval(reloj);
    reenviar.disabled = true;
    let s = seg;
    const pinta = () => { reenviar.textContent = s > 0 ? 'Reenviar código (' + s + ')' : 'Reenviar código'; };
    pinta();
    reloj = setInterval(() => { s--; pinta(); if (s <= 0) { clearInterval(reloj); reenviar.disabled = false; } }, 1000);
  };
  esperar((r0 && (r0.segundos || r0.reenviar)) || 45);

  reenviar.addEventListener('click', async () => {
    reenviar.disabled = true; reenviar.textContent = 'Enviando…';
    let r;
    try { r = await pedirOtraVez(); } catch (e) { r = { estado: 'red' }; }
    const msg = f.querySelector('.acc-msg');
    if (r && r.estado === 'enviado') { msg.innerHTML = '<span class="acc-ok">' + (generico ? 'Si tu correo está registrado, te llegará un nuevo código.' : 'Te enviamos un nuevo código.') + '</span>'; esperar(r.reenviar || 45); }
    else { error(f, r); esperar((r && r.segundos) || 15); }
  });

  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const otp = f.inOtp.value.replace(/\D/g, '');
    if (otp.length !== 6) { error(f, { estado: 'otp_incorrecto' }); return; }
    const r = await enviar(f, 'Verificando…', () => verificarCodigo(id, correo, otp));
    if (r && r.estado === 'ok' && r.token && r.curso) { clearInterval(reloj); guardarToken(r.token); abrirVisor(r); }
    else if (r && r.estado === 'vencido') { clearInterval(reloj); pantallaVencido(); }
    else { error(f, r); f.inOtp.select(); }
  });
}

function pantallaVencido() {
  borrarToken();
  pantallaFinal('Tu acceso ha vencido', 'El periodo de 30 días para este curso terminó. ' + CONTACTO);
}

// ---------- Visor ----------

function abrirVisor(r) {
  const c = r.curso;
  const token = r.token;
  document.title = c.titulo + ' | Cursos M&V';
  if (titulo) titulo.textContent = c.titulo;
  if (ayuda) ayuda.hidden = false;
  if (salir) salir.hidden = false;
  zona.innerHTML = '';
  visor = crearVisor(zona, c, (n) =>
    pedirDiapositiva(c.id, n, token).then((d) => aImagen(d.img, d.tipo || 'image/jpeg'), (e) => {
      if (e && e.message === 'token_invalido') {
        borrarToken();
        if (visor) visor.avisar('Tu sesión terminó. Recarga la página para ingresar de nuevo.');
      }
      throw e;
    }));
}

if (salir) {
  salir.addEventListener('click', () => { borrarToken(); location.replace(location.pathname + location.search); });
}

// ---------- Inicio ----------

async function iniciar() {
  if (!id) { estado('aviso', '?', 'Curso no indicado', 'Vuelva a la <a href="cursos.html">lista de cursos</a> y elija uno.'); return; }
  estado('cargando', '↻', 'Abriendo curso…', 'Preparando la presentación.');
  const token = leerToken();
  let r;
  try {
    // Un reintento automático: el Apps Script a veces tarda en "despertar"
    r = await abrirCurso(id, token).catch(() => abrirCurso(id, token));
  } catch (e) {
    estado('aviso', '!', 'No pudimos abrir el curso', 'Revise su conexión e inténtelo de nuevo en unos segundos. <button type="button" class="btn btn-navy btn-sm" id="reintentar">Reintentar</button>');
    document.getElementById('reintentar').addEventListener('click', iniciar);
    return;
  }
  const e = r && r.estado;
  if (r && r.curso && r.curso.titulo && titulo) {
    titulo.textContent = r.curso.titulo;
    document.title = r.curso.titulo + ' | Cursos M&V';
  }
  if (e === 'ok' && r.curso && r.token) { abrirVisor(r); return; }
  if (token) borrarToken();
  if (e === 'no_encontrado' || !r || !r.curso) {
    estado('cancelada', '✕', 'Curso no disponible', 'Este curso no existe o todavía no está publicado. Vuelva a la <a href="cursos.html">lista de cursos</a>.');
    return;
  }
  if (e === 'vencido') { pantallaVencido(); return; }
  if (e === 'contacto') { pantallaFinal('No pudimos validar tu acceso', CONTACTO); return; }
  pantallaAcceso();
}

iniciar();
