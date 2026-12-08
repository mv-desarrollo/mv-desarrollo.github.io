/* =========================================================
   Constancia M&V: la dibuja en un <canvas> sobre el fondo oficial
   y genera el PDF (jsPDF) con el código QR enlazado.
   Requiere js/vendor/qrious y js/vendor/jspdf (cargados con defer).
   ========================================================= */

const W = 1427, H = 1102, S = 2;            // tamaño base y escala del lienzo
const NAVY = '#04193F', AZUL = '#30458B';
const QR = { x: 978, y: 852, t: 120 };      // posición y tamaño del QR

const fondo = new Image();
fondo.src = 'img/fondo-constancia.webp';

/**
 * @param {Object} c  datos de la constancia (nombre, curso, norma, duracion, fechas,
 *                    modalidad, folio, codigo, ref, url)
 * @param {HTMLCanvasElement} cv
 * @param {HTMLButtonElement} bPdf
 * @param {HTMLElement} msg
 */
export function dibujarConstancia(c, cv, bPdf, msg) {
  const ctx = cv.getContext('2d');

  function texto(t, x, y, fuente, tam, color, alinear, anchoMax, minimo) {
    if (!t) return;
    let s = tam;
    ctx.font = fuente.replace('{s}', s * S);
    if (anchoMax) {
      while (ctx.measureText(t).width > anchoMax * S && s > (minimo || 10)) { s -= 1; ctx.font = fuente.replace('{s}', s * S); }
    }
    ctx.fillStyle = color; ctx.textAlign = alinear || 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(t, x * S, y * S);
  }

  function pintar() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(fondo, 0, 0, W * S, H * S);
    texto(c.nombre, 713, 562, '{s}px "Great Vibes", cursive', 96, NAVY, 'center', 900, 54);
    texto(String(c.curso || '').toUpperCase(), 703, 696, '700 {s}px Tinos, "Times New Roman", serif', 50, NAVY, 'center', 1040, 26);
    texto(c.norma, 703, 733, '700 {s}px Tinos, "Times New Roman", serif', 29, NAVY, 'center', 1060, 16);
    texto(c.duracion, 293, 791, '400 {s}px Lato, Arial, sans-serif', 22, AZUL, 'left', 520, 14);
    texto(c.fechas, 417, 834, '400 {s}px Lato, Arial, sans-serif', 22, AZUL, 'left', 400, 13);
    texto(c.modalidad, 305, 882, '400 {s}px Lato, Arial, sans-serif', 22, AZUL, 'left', 500, 14);
    texto(c.folio, 264, 933, '400 {s}px Lato, Arial, sans-serif', 22, AZUL, 'left', 500, 14);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#B8913A'; ctx.lineWidth = 2 * S;
    ctx.beginPath(); ctx.rect((QR.x - 6) * S, (QR.y - 6) * S, (QR.t + 12) * S, (QR.t + 12) * S); ctx.fill(); ctx.stroke();
    if (window.QRious) {
      const qr = new window.QRious({ value: c.url, size: QR.t * S, level: 'M', foreground: NAVY, background: '#FFFFFF' });
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qr.canvas, QR.x * S, QR.y * S, QR.t * S, QR.t * S);
      ctx.imageSmoothingEnabled = true;
    }
    texto('Certificado: ' + c.codigo, 1038, QR.y + QR.t + 22, '700 {s}px Lato, Arial, sans-serif', 10.5, NAVY, 'center', 290, 8);
    texto('Referencia: ' + c.ref, 1038, QR.y + QR.t + 36, '700 {s}px Lato, Arial, sans-serif', 10.5, NAVY, 'center', 290, 8);
  }

  function nombreArchivo() {
    const n = String(c.nombre || 'Constancia').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return 'Constancia_MV_' + n + '_' + c.ref + '.pdf';
  }

  function pdf() {
    try {
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter', compress: true });
      const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight();
      doc.setProperties({ title: 'Constancia ' + c.codigo, subject: c.curso, author: 'M&V Desarrollo y Productividad Empresarial' });
      doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, ph);
      doc.link(QR.x / W * pw, QR.y / H * ph, QR.t / W * pw, QR.t / H * ph, { url: c.url });
      doc.save(nombreArchivo());
    } catch (e) { msg.textContent = 'No se pudo generar el PDF (' + e.message + ').'; }
  }

  const esperaFondo = fondo.complete && fondo.naturalWidth ? Promise.resolve() :
    new Promise((ok) => { fondo.onload = ok; fondo.onerror = ok; });
  const fuentes = ['96px "Great Vibes"', '700 50px Tinos', '400 22px Lato', '700 11px Lato'];
  const esperaLibs = new Promise((ok) => {
    let n = 0; (function rev() { if ((window.QRious && window.jspdf) || n++ > 50) ok(); else setTimeout(rev, 100); })();
  });
  Promise.all([esperaFondo, esperaLibs].concat(fuentes.map((f) => (document.fonts ? document.fonts.load(f) : null))))
    .catch(() => {}).then(() => {
      pintar();
      if (window.jspdf && window.jspdf.jsPDF) {
        bPdf.disabled = false; bPdf.textContent = 'Descargar PDF'; bPdf.addEventListener('click', pdf);
      } else { bPdf.textContent = 'PDF no disponible'; }
    });
}
