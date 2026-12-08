/* =========================================================
   Cursos — comunicación con el Apps Script (JSONP)
   La hoja "Cursos" del registro de constancias es el panel de
   administración: títulos, liga de Drive, clave y orden.
   ========================================================= */
import { MV } from '../config.js?v=20261209';
import { consultarApi } from '../nucleo/utilidades.js?v=20261209';

const API = MV.apiCursos || MV.apiVerificacion;

/** Lista de cursos publicados: [{ id, titulo, descripcion, norma, total, protegido }] */
export function listarCursos() {
  return consultarApi(API, { accion: 'cursos' });
}

/**
 * Datos de un curso. Si el curso tiene clave de acceso hay que enviarla;
 * la respuesta trae un "token" temporal para pedir las diapositivas.
 */
export function abrirCurso(id, clave) {
  const p = { accion: 'curso', id };
  if (clave) p.clave = clave;
  return consultarApi(API, p);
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
