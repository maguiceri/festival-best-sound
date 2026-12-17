/* Personaje señalando el programa:
   - Asoma desde atrás de las tarjetas cuando la sección entra en pantalla.
   - Se inclina hacia la tarjeta (sábado o domingo) que el usuario está mirando. */
(function () {
  const pj = document.querySelector(".pj-point");
  if (!pj) return;

  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      pj.classList.add("is-in");
      io.disconnect();
    },
    { threshold: 0.35 }
  );
  io.observe(document.querySelector(".program") || pj);

  const days = document.querySelectorAll(".program .day");
  const keys = ["sat", "sun"];
  days.forEach((day, i) => {
    day.addEventListener("mouseenter", () => (pj.dataset.lean = keys[i] || ""));
    day.addEventListener("mouseleave", () => delete pj.dataset.lean);
    day.addEventListener("focusin", () => (pj.dataset.lean = keys[i] || ""));
    day.addEventListener("focusout", () => delete pj.dataset.lean);
  });
})();

/* Personaje con mapa: entra desde el costado y "mira" el mapa al elegir una zona */
(function () {
  const pj = document.querySelector(".pj-map");
  if (!pj) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      pj.classList.add("is-in");
      io.disconnect();
    },
    { threshold: 0.3 }
  );
  io.observe(document.querySelector(".map-layout") || pj);

  let t;
  document.querySelectorAll("[data-zone-btn]").forEach((btn) => {
    const look = () => {
      pj.classList.add("is-looking");
      clearTimeout(t);
      t = setTimeout(() => pj.classList.remove("is-looking"), 900);
    };
    btn.addEventListener("mouseenter", look);
    btn.addEventListener("click", look);
    btn.addEventListener("focus", look);
  });
})();
