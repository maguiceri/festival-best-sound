/* Festival Best Sound — animaciones (temática autos)
   Se carga después de main.js. Si el usuario pidió "reducir movimiento",
   el <head> no agrega .js-anim y acá no se hace nada. */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains("js-anim")) {
    root.classList.add("is-go");
    return;
  }

  /* ---------- Auto en la línea del header ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const road = document.createElement("div");
    road.className = "road";
    road.setAttribute("aria-hidden", "true");
    road.innerHTML = `
      <div class="road__trail"></div>
      <svg class="road__car" viewBox="0 0 64 24">
        <g class="exhaust" fill="#888"><circle cx="2" cy="17" r="2"/><circle cx="-3" cy="15" r="1.5"/></g>
        <path d="M3 18 L5 12 L19 10 L27 5 L42 5 L50 10 L61 12 L62 18 Z" fill="#da0d0d"/>
        <path d="M29 7 L40 7 L46 10 L24 10 Z" fill="#111"/>
        <path d="M6 14 H60" stroke="#fff" stroke-width="1.5"/>
        <path d="M55 12 L62 12 L62 15 Z" fill="#4bbdf6"/>
        <g class="wheel"><circle cx="15" cy="18" r="5" fill="#000"/><circle cx="15" cy="18" r="2.2" fill="#bdbdbd"/><path d="M15 13.5 V22.5 M10.5 18 H19.5" stroke="#555" stroke-width="1"/></g>
        <g class="wheel"><circle cx="50" cy="18" r="5" fill="#000"/><circle cx="50" cy="18" r="2.2" fill="#bdbdbd"/><path d="M50 13.5 V22.5 M45.5 18 H54.5" stroke="#555" stroke-width="1"/></g>
      </svg>`;
    header.appendChild(road);
  }

  /* ---------- Scroll: progreso del auto + neumático que rueda ---------- */
  let ticking = false;
  let stopTimer;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      root.style.setProperty("--p", p.toFixed(4));
      root.style.setProperty("--scroll", Math.round(scrollY));
      ticking = false;
    });
    root.classList.add("is-scrolling");
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => root.classList.remove("is-scrolling"), 160);
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Líneas de velocidad en el hero ---------- */
  const hero = document.querySelector(".hero");
  if (hero) {
    const lines = document.createElement("div");
    lines.className = "speedlines";
    lines.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("span");
      s.style.top = `${5 + Math.random() * 90}%`;
      s.style.setProperty("--t", `${(0.9 + Math.random() * 1.6).toFixed(2)}s`);
      s.style.setProperty("--dl", `${(-Math.random() * 3).toFixed(2)}s`);
      lines.appendChild(s);
    }
    hero.insertBefore(lines, hero.firstChild);
  }

  /* ---------- El auto del personaje trae el logo del festival ---------- */
  const heroLogo = hero && hero.querySelector(".hero__logo");
  let carImg;
  if (heroLogo) {
    root.classList.add("car-intro");
    carImg = new Image();
    carImg.src = "assets/personaje/auto.webp";
  }

  function carIntro() {
    const ready = carImg && carImg.complete && carImg.naturalWidth;
    if (!ready) {
      // si la imagen todavía no cargó, entra el logo con la animación normal
      root.classList.remove("car-intro");
      return;
    }
    const hr = hero.getBoundingClientRect();
    const lr = heroLogo.getBoundingClientRect();
    const logoLeft = lr.left - hr.left;
    const logoTop = lr.top - hr.top;
    const carW = Math.min(lr.width * 0.95, hr.width * (hr.width < 700 ? 0.62 : 0.75));
    const carH = carW * (447 / 900);

    const car = document.createElement("div");
    car.className = "hero-car";
    car.setAttribute("aria-hidden", "true");
    car.style.width = carW + "px";
    car.style.top = logoTop + lr.height - carH * 0.92 + "px";
    const img = carImg.cloneNode();
    img.alt = "";
    car.appendChild(img);
    hero.appendChild(car);

    // el logo va enganchado detrás del auto, saliendo del humo
    const attach = logoLeft + lr.width - carW * 0.2; // donde quedaría el auto con el logo en su lugar
    const stop = Math.min(attach, hr.width - carW * 0.98); // en pantallas angostas frena antes, a la vista
    const shift = stop - attach; // lo que el logo sigue deslizando solo al soltarse
    const start = -carW - 20;
    const delta = start - attach;
    const exit = hr.width + 40;
    const tow = "cubic-bezier(0.22, 0.6, 0.3, 1)";
    const dur = 2700;

    heroLogo.style.opacity = "1";
    heroLogo.animate(
      [
        { transform: `translateX(${delta}px) skewX(-12deg)`, offset: 0, easing: tow },
        { transform: `translateX(${shift}px) skewX(-12deg)`, offset: 0.42 },
        { transform: "translateX(10px) skewX(6deg)", offset: 0.5 },
        { transform: "translateX(-3px) skewX(-2deg)", offset: 0.57 },
        { transform: "none", offset: 0.63 },
        { transform: "none", offset: 1 },
      ],
      { duration: dur, fill: "both" }
    );
    const anim = car.animate(
      [
        { transform: `translateX(${start}px)`, offset: 0, easing: tow },
        { transform: `translateX(${stop + 10}px) rotate(-2deg)`, offset: 0.42 },
        { transform: `translateX(${stop}px) rotate(1.5deg)`, offset: 0.5 },
        { transform: `translateX(${stop}px) rotate(0deg)`, offset: 0.62, easing: "cubic-bezier(0.55, 0, 0.9, 0.45)" },
        { transform: `translateX(${exit}px) rotate(-3deg)`, offset: 1 },
      ],
      { duration: dur, fill: "both" }
    );
    // acelerón al arrancar
    setTimeout(() => car.classList.add("is-leaving"), dur * 0.62);
    anim.onfinish = () => car.remove();
  }

  /* ---------- Semáforo de largada (inicio, una vez por visita) ---------- */
  function go() {
    root.classList.add("is-go");
    if (heroLogo) carIntro();
  }

  let seen = false;
  try { seen = sessionStorage.getItem("fbs-lights") === "1"; } catch (e) {}

  if (hero && !seen) {
    try { sessionStorage.setItem("fbs-lights", "1"); } catch (e) {}
    const ov = document.createElement("div");
    ov.className = "start-lights";
    ov.setAttribute("aria-hidden", "true");
    ov.innerHTML =
      '<div class="start-lights__rig">' +
      '<div class="start-lights__col"><i></i><i></i></div>'.repeat(5) +
      "</div><p>Preparados…</p><small>Tocá para saltar</small>";
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";

    const cols = ov.querySelectorAll(".start-lights__col");
    const timers = [];
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      cols.forEach((c) => c.classList.remove("on"));
      ov.classList.add("is-go");
      ov.querySelector("p").textContent = "¡Largamos!";
      go();
      setTimeout(() => ov.classList.add("is-out"), 250);
      setTimeout(() => { ov.remove(); document.body.style.overflow = ""; }, 850);
    }
    cols.forEach((c, i) => timers.push(setTimeout(() => c.classList.add("on"), 250 + i * 300)));
    timers.push(setTimeout(finish, 250 + 5 * 300 + 450));
    ov.addEventListener("click", finish);
    addEventListener("keydown", finish, { once: true });
  } else {
    requestAnimationFrame(go);
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const groups = [
    // [selector, dirección, escalonado en ms]
    [".section-title", "left", 0],
    [".section .eyebrow, .page-hero .eyebrow", "left", 0],
    [".day", "up", 150],
    [".day__item", "left", 70],
    [".feature", "up", 0],
    [".map", "left", 0],
    [".map .zone", "pop", 60],
    [".legend li", "right", 50],
    [".news .wrap > *", "up", 100],
    [".sponsor", "pop", 120],
    [".page-hero h1", "left", 0],
    [".loading-card", "up", 0],
    [".skeleton", "up", 90],
    [".tickets .wrap > *", "left", 110],
    [".footer__top .wrap > *", "up", 100],
  ];

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("is-in");
        io.unobserve(el);
        // al terminar, se limpia para que los hover respondan sin demora
        const d = parseInt(el.style.getPropertyValue("--d")) || 0;
        setTimeout(() => {
          el.removeAttribute("data-reveal");
          el.classList.remove("is-in");
          el.style.removeProperty("--d");
        }, 1200 + d);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  groups.forEach(([sel, dir, step]) => {
    const counters = new Map();
    document.querySelectorAll(sel).forEach((el) => {
      if (el.hasAttribute("data-reveal") || el.closest(".hero, dialog")) return;
      const n = counters.get(el.parentElement) || 0;
      counters.set(el.parentElement, n + 1);
      el.setAttribute("data-reveal", dir);
      if (step) el.style.setProperty("--d", `${n * step}ms`);
      io.observe(el);
    });
  });
})();
