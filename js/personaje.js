/* Personajes que se asoman desde el costado de la pantalla.
   Cada uno aparece solo mientras su sección ocupa la parte central
   de la pantalla, y se va cuando la dejás atrás (para arriba o abajo). */
(function () {
  const pairs = [
    [".pj-point", "#programa"],
    [".pj-map", "#mapa"],
  ];
  pairs.forEach(([pjSel, secSel]) => {
    const pj = document.querySelector(pjSel);
    const sec = document.querySelector(secSel);
    if (!pj || !sec) return;
    // la sección cuenta como "a la vista" cuando cruza la franja central de la pantalla
    new IntersectionObserver(
      ([e]) => pj.classList.toggle("is-on", e.isIntersecting),
      { rootMargin: "-35% 0px -35% 0px", threshold: 0 }
    ).observe(sec);
  });
})();
