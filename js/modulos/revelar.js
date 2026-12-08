/* Aparición suave al hacer scroll: elementos con la clase .revelar */
export function iniciarRevelar() {
  const els = document.querySelectorAll('.revelar');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('visto')); return; }
  const obs = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visto'); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach((el) => obs.observe(el));
}
