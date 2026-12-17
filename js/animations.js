/* Festival Best Sound — animaciones (temática autos)
   Se carga después de main.js. Si el usuario pidió "reducir movimiento",
   el <head> no agrega .js-anim y acá no se hace nada. */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains("js-anim")) {
    root.classList.add("is-go");
    return;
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

  const hero = document.querySelector(".hero");

  /* ---------- El auto del personaje trae el logo del festival ---------- */
  const heroLogo = hero && hero.querySelector(".hero__logo");
  let carImg;
  if (heroLogo) {
    root.classList.add("car-intro");
    carImg = new Image();
    carImg.src = "assets/personaje/auto.webp";
  }

  /* Escena: el auto viene desde el fondo (chiquito → grande) remolcando el logo
     con una cadena; el "+" es el enganche. Frena, el logo llega rodando, la
     cadena se suelta, el "+" cae en su lugar y el auto pasa junto a la cámara. */
  function carIntro() {
    const ready = carImg && carImg.complete && carImg.naturalWidth;
    if (!ready) {
      // si la imagen todavía no cargó, entra el logo con la animación normal
      root.classList.remove("car-intro");
      return;
    }
    const plus = hero.querySelector(".hero__plus");
    const plusOn = plus && getComputedStyle(plus).display !== "none";

    const hr = hero.getBoundingClientRect();
    const lr = heroLogo.getBoundingClientRect();
    const W = hr.width;
    const H = hr.height;
    const narrow = W < 700;
    const L = { x: lr.left - hr.left + lr.width / 2, y: lr.top - hr.top + lr.height / 2 }; // centro final del logo
    const carW = narrow ? W * 0.58 : Math.min(lr.width * 0.9, W * 0.42);
    const carH = carW * (447 / 900);

    // Punto de fuga (a lo lejos) y punto donde frena el auto
    const VP = { x: L.x - lr.width * (narrow ? 0.05 : 0.22), y: L.y - lr.height * 0.28 };
    const stop = narrow
      ? { x: W - carW * 0.47, y: L.y + lr.height * 0.42 }
      : { x: Math.min(L.x + lr.width / 2 + carW * 0.62, W - carW * 0.5), y: L.y + lr.height * 0.12 };
    const exit = { x: W + carW * 0.9, y: Math.min(H * 0.78, stop.y + H * 0.45) };

    // ---- elementos ----
    const car = document.createElement("div");
    car.className = "hero-car";
    car.setAttribute("aria-hidden", "true");
    car.style.width = carW + "px";
    const img = carImg.cloneNode();
    img.alt = "";
    car.appendChild(img);

    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "hero-chain");
    svg.setAttribute("aria-hidden", "true");
    const chainBack = document.createElementNS(NS, "path");
    const chain = document.createElementNS(NS, "path");
    chainBack.setAttribute("class", "hero-chain__back");
    chain.setAttribute("class", "hero-chain__links");
    svg.append(chainBack, chain);
    hero.append(svg, car);

    let plusBase;
    if (plusOn) {
      plus.style.animation = "none";
      plus.style.opacity = "1";
      plus.classList.add("is-hitch");
      const pr = plus.getBoundingClientRect();
      plusBase = { x: pr.left - hr.left + pr.width / 2, y: pr.top - hr.top + pr.height / 2 };
    }

    // ---- línea de tiempo (ms) ----
    const ease = {
      lin: (p) => p,
      out: (p) => 1 - Math.pow(1 - p, 3),
      in: (p) => p * p * p,
      io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    };
    const carKeys = [
      { t: 0, x: VP.x, y: VP.y, s: 0.07, r: 0, o: 0 },
      { t: 180, x: VP.x + 4, y: VP.y, s: 0.09, r: 0, o: 1, e: "lin" },
      { t: 1500, x: stop.x + 16, y: stop.y, s: 1, r: -2.5, o: 1, e: "out" },
      { t: 1680, x: stop.x, y: stop.y, s: 1, r: 1.5, o: 1, e: "io" },
      { t: 1900, x: stop.x, y: stop.y, s: 1, r: 0, o: 1, e: "io" },
      { t: 2150, x: stop.x - 6, y: stop.y, s: 1, r: 0, o: 1, e: "io" },
      { t: 2950, x: exit.x, y: exit.y, s: 2.3, r: -5, o: 1, e: "in" },
    ];
    const UNHOOK = 2150;
    const END = 2950;

    function at(keys, t) {
      if (t <= keys[0].t) return keys[0];
      for (let i = 1; i < keys.length; i++) {
        const a = keys[i - 1], b = keys[i];
        if (t <= b.t) {
          const p = ease[b.e || "io"]((t - a.t) / (b.t - a.t));
          const m = (k) => a[k] + (b[k] - a[k]) * p;
          return { x: m("x"), y: m("y"), s: m("s"), r: m("r"), o: m("o") };
        }
      }
      return keys[keys.length - 1];
    }

    function place(el, st, w, h) {
      el.style.transform = `translate(${st.x - w / 2}px, ${st.y - h / 2}px) scale(${st.s}) rotate(${st.r}deg)`;
      el.style.opacity = st.o;
    }

    // el logo se mueve relativo a su lugar final
    function placeLogo(st) {
      heroLogo.style.transform = `translate(${st.x - L.x}px, ${st.y - L.y}px) scale(${st.s}) rotate(${st.r}deg)`;
      heroLogo.style.opacity = st.o;
    }

    // El logo es un "remolque": sigue al auto con un resorte (inercia, balanceo)
    const dir = (() => {
      const dx = stop.x - VP.x, dy = stop.y - VP.y, m = Math.hypot(dx, dy) || 1;
      return { x: dx / m, y: dy / m };
    })();
    const g = { x: VP.x, y: VP.y, s: 0.04, r: 0, o: 0, vx: 0, vy: 0, vs: 0, vr: 0 };
    // punto de enganche en el logo: borde derecho (escritorio) o abajo a la derecha (celular)
    const HX = narrow ? 0.28 * lr.width : 0.47 * lr.width;
    const HY = narrow ? 0.42 * lr.height : 0.12 * lr.height;
    const HB = narrow ? 0.45 * lr.height : 0.47 * lr.width;
    const K = 140, DAMP = 2 * Math.sqrt(K) * 0.55; // resorte un poco "flojo"
    const ROPE = narrow ? 0.18 : 0.3; // largo de la cadena (proporción del auto)
    function target(c, t) {
      if (t >= 1450) return { x: L.x, y: L.y, s: 1 }; // el auto frenó: el logo rueda a su lugar
      const s = c.s * 0.94;
      // enganche del auto → cadena hacia atrás → enganche del logo → centro del logo
      const hx = c.x - 0.36 * carW * c.s - dir.x * ROPE * carW * c.s;
      const hy = c.y + 0.12 * carH * c.s - dir.y * ROPE * carW * c.s;
      return { x: hx - HX * s, y: hy - HY * s, s };
    }

    let t0 = null;
    let prev = null;
    let unhooked = false;
    function frame(now) {
      if (t0 === null) { t0 = now; prev = now; }
      const t = now - t0;
      let dt = Math.min(48, now - prev) / 1000;
      prev = now;
      const c = at(carKeys, t);
      place(car, c, carW, carH);

      // física del remolque en pasos chicos
      const tg = target(c, t);
      const steps = Math.max(1, Math.ceil(dt / 0.008));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        g.vx += (K * (tg.x - g.x) - DAMP * g.vx) * h;
        g.vy += (K * (tg.y - g.y) - DAMP * g.vy) * h;
        g.vs += (K * (tg.s - g.s) - DAMP * g.vs) * h;
        g.x += g.vx * h; g.y += g.vy * h; g.s += g.vs * h;
      }
      // se balancea según la velocidad
      g.r = Math.max(-9, Math.min(9, -g.vy * 0.02 + g.vx * 0.012));
      g.o = Math.min(1, c.o * 1.2);
      if (t >= 2300) {
        // al final se acomoda exacto
        const k = Math.min(1, (t - 2300) / 300);
        g.x += (L.x - g.x) * k; g.y += (L.y - g.y) * k; g.s += (1 - g.s) * k; g.r *= 1 - k;
      }
      placeLogo(g);

      if (!unhooked) {
        // enganche trasero del auto (lado izquierdo, entre el humo) y del logo (borde derecho)
        const cx = c.x + (-0.36 * carW) * c.s;
        const cy = c.y + (0.12 * carH) * c.s;
        const lx = g.x + HX * g.s;
        const ly = g.y + HY * g.s;
        const dist = Math.hypot(cx - lx, cy - ly);
        const rest = (ROPE + 0.04) * carW * Math.max(c.s, g.s); // largo de la cadena
        const sag = Math.max(4 * c.s, (rest - dist) * 0.9); // floja = cuelga
        const mx = (cx + lx) / 2, my = (cy + ly) / 2 + sag;
        const d = `M${cx} ${cy} Q${mx} ${my} ${lx} ${ly}`;
        chain.setAttribute("d", d);
        chainBack.setAttribute("d", d);
        const sw = Math.max(2, 8 * Math.max(c.s, g.s));
        chainBack.style.strokeWidth = sw + 2.5;
        chain.style.strokeWidth = sw;
        chain.style.strokeDasharray = `${sw * 1.6} ${sw * 0.9}`;
        svg.style.opacity = Math.min(c.o, g.o);

        if (plusOn) {
          // el "+" cuelga en el medio de la cadena
          const bx = 0.25 * cx + 0.5 * mx + 0.25 * lx;
          const by = 0.25 * cy + 0.5 * my + 0.25 * ly;
          const ang = Math.atan2(ly - cy, lx - cx) * (180 / Math.PI);
          plus.style.transform = `translate(${bx - plusBase.x}px, ${by - plusBase.y}px) scale(${Math.max(0.3, g.s * 2.2)}) rotate(${ang * 0.3}deg)`;
          plus.style.opacity = Math.min(c.o, g.o);
        }

        if (t >= UNHOOK) {
          unhooked = true;
          svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
          if (plusOn) {
            // el enganche se suelta y cae en su lugar
            const from = plus.style.transform;
            plus.style.transform = "";
            plus.animate(
              [
                { transform: from },
                { transform: "translateY(-14px) scale(1.5) rotate(200deg)", offset: 0.55 },
                { transform: "none" },
              ],
              { duration: 600, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" }
            ).onfinish = () => plus.classList.remove("is-hitch");
          }
          car.classList.add("is-leaving");
        }
      }

      if (t < END) {
        requestAnimationFrame(frame);
      } else {
        car.remove();
        svg.remove();
        heroLogo.style.transform = "";
        heroLogo.style.opacity = "1";
      }
    }
    placeLogo(g);
    requestAnimationFrame(frame);
  }

  /* ---------- Semáforo de largada (inicio, una vez por visita) ---------- */
  function go() {
    root.classList.add("is-go");
    if (!heroLogo) return;
    if (carImg.complete && carImg.naturalWidth) return carIntro();
    // espera a que cargue la imagen del auto (máx. 1,5 s); si no, entrada normal
    let started = false;
    const start = () => { if (!started) { started = true; carIntro(); } };
    carImg.addEventListener("load", start, { once: true });
    carImg.addEventListener("error", () => { started = true; root.classList.remove("car-intro"); }, { once: true });
    setTimeout(() => { if (!started) { started = true; root.classList.remove("car-intro"); } }, 1500);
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
    // corto (~1,4 s) para no demorar el contenido
    cols.forEach((c, i) => timers.push(setTimeout(() => c.classList.add("on"), 150 + i * 200)));
    timers.push(setTimeout(finish, 150 + 5 * 200 + 300));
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
    [".map", "up", 0],
    [".map .zone", "pop", 60],
    [".legend li", "right", 50],
    [".news .wrap > *", "up", 100],
    [".flag--sponsor", "pop", 140],
    [".banner", "up", 0],
    [".page-hero h1", "left", 0],
    [".loading-card", "up", 0],
    [".skeleton", "up", 90],
    [".tickets .wrap > *", "left", 110],
    [".footer__top .wrap > *", "up", 100],
  ];

  // Se observa un contenedor estable (sin transformar) y no el elemento en sí:
  // los elementos arrancan recortados o "acostados" y el navegador no los detectaría.
  function reveal(el) {
    el.classList.add("is-in");
    // al terminar, se limpia para que los hover respondan sin demora
    const d = parseInt(el.style.getPropertyValue("--d")) || 0;
    setTimeout(() => {
      el.removeAttribute("data-reveal");
      el.classList.remove("is-in");
      el.style.removeProperty("--d");
    }, 1200 + d);
  }
  const byTrigger = new Map();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (byTrigger.get(e.target) || []).forEach(reveal);
        byTrigger.delete(e.target);
        io.unobserve(e.target);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -12% 0px" }
  );

  const marked = [];
  groups.forEach(([sel, dir, step]) => {
    const counters = new Map();
    document.querySelectorAll(sel).forEach((el) => {
      if (el.hasAttribute("data-reveal") || el.closest(".hero, dialog")) return;
      const n = counters.get(el.parentElement) || 0;
      counters.set(el.parentElement, n + 1);
      el.setAttribute("data-reveal", dir);
      if (step) el.style.setProperty("--d", `${n * step}ms`);
      marked.push(el);
    });
  });
  marked.forEach((el) => {
    let t = el.parentElement;
    while (t && t.parentElement && t.closest("[data-reveal]")) t = t.parentElement;
    if (!byTrigger.has(t)) { byTrigger.set(t, []); io.observe(t); }
    byTrigger.get(t).push(el);
  });

  /* ---------- Programa: señalética de circuito ---------- */
  // Vista desde arriba: el cartel viene acostado, se para mirando hacia
  // nosotros cuando pasa por el medio de la pantalla y se vuelve a
  // inclinar al irse. En la franja central queda derecho para leerlo.
  // La pantalla cuelga de la viga del pórtico. Vista desde arriba, fuera
  // del centro queda colgando (se ve de canto); al pasar, la parte de abajo
  // se levanta hacia nosotros hasta quedar de frente, y al irse vuelve a caer.
  const tilts = [...document.querySelectorAll("[data-tilt]")];
  if (tilts.length) {
    let pending = false;
    const update = () => {
      pending = false;
      const half = innerHeight / 2;
      tilts.forEach((el) => {
        // se mide el pórtico (que no se mueve), no la pantalla inclinada
        const r = el.parentElement.getBoundingClientRect();
        let d = 0;
        if (r.top > half) d = (r.top - half) / half;            // todavía viene
        else if (r.bottom < half) d = (half - r.bottom) / half; // ya pasó
        d = Math.min(1, d);
        const k = Math.max(0, d - 0.1) / 0.9;
        el.style.setProperty("--rx", (-k * 78).toFixed(2));
      });
    };
    const queue = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
  }
  // Pórtico de largada: las 5 luces se prenden una por una al llegar
  const gio = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-lit");
      gio.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -30% 0px" }
  );
  document.querySelectorAll(".gantry").forEach((g) => gio.observe(g));
})();
