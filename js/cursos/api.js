/* =========================================================
   Cursos — comunicación con el Apps Script (JSONP)
   La hoja "Cursos" del registro de constancias es el panel de
   administración (títulos, liga de Drive y orden) y la hoja
   "Accesos" controla quién puede entrar (clave de un uso + correo).
   ========================================================= */
import { MV } from '../config.js?v=20261212';
import { consultarApi } from '../nucleo/utilidades.js?v=20261212';

const API = MV.apiCursos || MV.apiVerificacion;

/** Lista de cursos publicados: [{ id, titulo, descripcion, norma, total, protegido }] */
export function listarCursos() {
  return consultarApi(API, { accion: 'cursos' });
}

/**
 * Datos de un curso. Sin token (o con uno vencido) responde
 * { estado: 'requiere_acceso' | 'vencido' | …, curso: { titulo } }.
 */
export function abrirCurso(id, token) {
  const p = { accion: 'curso', id };
  if (token) p.token = token;
  return consultarApi(API, p);
}

/* ---------- Acceso: clave de un solo uso + correo verificado ---------- */

/** ¿La clave existe, es de este curso y no se ha usado? */
export function validarCodigo(id, codigo) {
  return consultarApi(API, { accion: 'acc_codigo', id, codigo });
}

/** Liga un correo a la clave: envía un código de verificación a ese correo. */
export function registrarCorreo(id, codigo, correo) {
  return consultarApi(API, { accion: 'acc_registrar', id, codigo, correo }, 30000);
}

/** Ingreso con correo ya registrado: envía un código de verificación. */
export function ingresarConCorreo(id, correo) {
  return consultarApi(API, { accion: 'acc_correo', id, correo }, 30000);
}

/** Confirma el código de verificación; si es correcto devuelve { token, curso }. */
export function verificarCodigo(id, correo, otp) {
  return consultarApi(API, { accion: 'acc_verificar', id, correo, otp });
}

/**
 * Una diapositiva (imagen JPEG en base64). Reintenta con espera creciente
 * porque Apps Script limita las ejecuciones simultáneas.
 */
export async function pedirDiapositiva(id, n, token, intentos = 4) {
  let espera = 800;
  for (let i = 0; i < intentos; i++) {
    try {
      const r = await consultarApi(API, { accion: 'diapositiva', id, n: String(n), token }, 45000);
      if (r && r.estado === 'ok' && r.img) return r;
      if (r && (r.estado === 'token_invalido' || r.estado === 'no_encontrado')) throw Object.assign(new Error(r.estado), { definitivo: true });
    } catch (e) {
      if (e.definitivo) throw e;
    }
    await new Promise((ok) => setTimeout(ok, espera));
    espera *= 2;
  }
  throw new Error('red');
}

/** Convierte el base64 recibido en una imagen lista para dibujar en <canvas>. */
export async function aImagen(base64, tipo = 'image/jpeg') {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], { type: tipo });
  if ('createImageBitmap' in window) return createImageBitmap(blob);
  // Respaldo para navegadores antiguos
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
