/* =========================================================
   Formulario de contacto (#formContacto): no guarda datos,
   arma el mensaje y lo abre en WhatsApp o en el correo.
   Preselección por URL: index.html?norma=ISO%209001#contacto
   ========================================================= */
import { urlWhatsApp } from '../nucleo/utilidades.js?v=20261211';

export function iniciarContacto(C) {
  const form = document.getElementById('formContacto');
  if (!form) return;
  const aviso = document.getElementById('formAviso');

  function armar() {
    const d = new FormData(form);
    const lineas = [
      'Hola, solicito información / diagnóstico gratuito de M&V.',
      '',
      'Empresa: ' + (d.get('empresa') || ''),
      'Nombre: ' + (d.get('nombre') || ''),
      'Correo: ' + (d.get('correo') || ''),
      'Teléfono: ' + (d.get('telefono') || ''),
      'Servicio: ' + (d.get('servicio') || ''),
      'Norma de interés: ' + (d.get('norma') || '')
    ];
    if (d.get('mensaje')) lineas.push('', 'Mensaje: ' + d.get('mensaje'));
    return lineas.join('\n');
  }
  function valido() {
    if (!form.checkValidity()) { form.reportValidity(); return false; }
    return true;
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!valido()) return;
    window.open(urlWhatsApp(C, armar()), '_blank', 'noopener');
    if (aviso) aviso.textContent = 'Abrimos WhatsApp con su solicitud lista para enviar. Si no se abrió, use el botón “Enviar por correo”.';
  });

  const bCorreo = document.getElementById('btnCorreo');
  if (bCorreo) bCorreo.addEventListener('click', () => {
    if (!valido()) return;
    const asunto = 'Solicitud de información — ' + (new FormData(form).get('empresa') || 'Diagnóstico gratuito');
    location.href = 'mailto:' + C.correo + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(armar());
  });

  const q = new URLSearchParams(location.search);
  ['norma', 'servicio'].forEach((k) => {
    const v = q.get(k), sel = form.elements[k];
    if (v && sel) Array.from(sel.options).forEach((o) => { if (o.value === v) sel.value = v; });
  });
}
