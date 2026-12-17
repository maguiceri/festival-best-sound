/* Personajes que se asoman desde el costado de la pantalla.
   Cada uno aparece solo mientras su sección ocupa la parte central
   de la pantalla, y se va cuando la dejás atrás (para arriba o abajo).
   El que señala se esconde mientras se ve el banderín de la mesa
   redonda, porque ahí el mismo personaje lo está sosteniendo. */
(function () {
  const pairs = [
    [".pj-point", "#programa", ".banner"],
    [".pj-map", "#mapa", null],
  ];
  pairs.forEach(([pjSel, secSel, avoidSel]) => {
    const pj = document.querySelector(pjSel);
    const sec = document.querySelector(secSel);
    if (!pj || !sec) return;
    const avoid = avoidSel && document.querySelector(avoidSel);
    let inSection = false;
    let avoiding = false;
    const sync = () => pj.classList.toggle("is-on", inSection && !avoiding);
    // la sección cuenta como "a la vista" cuando cruza la franja central de la pantalla
    new IntersectionObserver(
      ([e]) => { inSection = e.isIntersecting; sync(); },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0 }
    ).observe(sec);
    if (avoid) {
      new IntersectionObserver(
        ([e]) => { avoiding = e.isIntersecting; sync(); },
        { threshold: 0.15 }
      ).observe(avoid);
    }
  });

  // Personaje del banderín: entra desde el costado cuando el banderín está a la vista
  const banner = document.querySelector(".banner");
  if (banner) {
    new IntersectionObserver(
      ([e]) => banner.classList.toggle("is-on", e.isIntersecting),
      { threshold: 0.3 }
    ).observe(banner);
  }
})();
