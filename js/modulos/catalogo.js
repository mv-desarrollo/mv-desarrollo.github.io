/* Catálogo de cursos (formacion.html): búsqueda sin acentos en #catalogo */
import { quitarAcentos } from '../nucleo/utilidades.js?v=20261212';

export function iniciarCatalogo() {
  const buscador = document.getElementById('buscarCurso');
  if (!buscador) return;
  buscador.addEventListener('input', () => {
    const palabras = quitarAcentos(buscador.value.trim()).split(/\s+/).filter(Boolean);
    let visibles = 0;
    document.querySelectorAll('#catalogo li').forEach((li) => {
      const txt = quitarAcentos(li.textContent + ' ' + li.closest('.grupo-cursos').querySelector('h3').textContent);
      const ok = palabras.every((p) => txt.indexOf(p) > -1);
      li.hidden = !ok; if (ok) visibles++;
    });
    document.querySelectorAll('#catalogo .grupo-cursos').forEach((g) => { g.hidden = !g.querySelector('li:not([hidden])'); });
    const n = document.getElementById('sinCursos'); if (n) n.hidden = visibles > 0;
  });
}
