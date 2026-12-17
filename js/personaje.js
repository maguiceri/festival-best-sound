/* Personajes que aparecen desde el costado de la pantalla solo mientras
   pasás por su parte, y se van cuando la dejás atrás. */
(function () {
  // Personaje con mapa: aparece mientras la sección Mapa cruza la franja central de la pantalla
  const pj = document.querySelector(".pj-map");
  const sec = document.querySelector("#mapa");
  if (pj && sec) {
    new IntersectionObserver(
      ([e]) => pj.classList.toggle("is-on", e.isIntersecting),
      { rootMargin: "-35% 0px -35% 0px", threshold: 0 }
    ).observe(sec);
  }

  // Banderín: todo sale desde el costado cuando pasás por él.
  // Se observa el carril (que no se mueve), no el banderín desplazado.
  const lane = document.querySelector(".banner-lane");
  const banner = lane && lane.querySelector(".banner");
  if (banner) {
    new IntersectionObserver(
      ([e]) => banner.classList.toggle("is-on", e.isIntersecting),
      { threshold: 0.3 }
    ).observe(lane);
  }
})();
