/* Filtros por categoría: <div data-filtros="idDestino"><button data-cat="x">…
   Muestra en el destino solo los elementos cuyo data-cat contiene la categoría. */
export function iniciarFiltros() {
  document.querySelectorAll('[data-filtros]').forEach((barra) => {
    const destino = document.getElementById(barra.getAttribute('data-filtros'));
    if (!destino) return;
    barra.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-cat]');
      if (!b) return;
      const cat = b.getAttribute('data-cat');
      barra.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      destino.querySelectorAll('[data-cat]').forEach((el) => {
        el.hidden = !(cat === 'todas' || (' ' + el.getAttribute('data-cat') + ' ').indexOf(' ' + cat + ' ') > -1);
      });
    });
  });
}
