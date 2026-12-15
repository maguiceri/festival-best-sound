/* Personaje de Best Sound: mascota que acompaña la navegación.
   - Aparece cuando el personaje grande (o el inicio de la página) sale de pantalla.
   - Bajando: se da vuelta y "camina" (de espaldas). Al frenar, vuelve a mirar.
   - Al tocarlo: gira y dice algo con un link útil.
   - Se esconde cuando llega el footer para no tapar los links. */
(function () {
  const PHRASES = [
    { text: "¿Ya tenés tu entrada?", link: "Conseguila acá", href: "entradas.html" },
    { text: "Sábado 20 y domingo 21. ¡Te esperamos!", link: "Ver programa", href: "index.html#programa" },
    { text: "Un festival en apoyo a Aldeas Infantiles.", link: null },
    { text: "Pasá por el merch oficial.", link: "Ir al merch", href: "merch.html" },
    { text: "Motocross, audio car y bandas en vivo.", link: "Ver programa", href: "index.html#programa" },
  ];

  const page = location.pathname.split("/").pop() || "index.html";
  // en cada página no tiene sentido mandar al mismo lugar
  const phrases = PHRASES.filter((p) => !p.href || !p.href.startsWith(page) || p.href.includes("#"));

  const buddy = document.createElement("div");
  buddy.className = "pj-buddy";
  buddy.innerHTML = `
    <div class="pj-bubble" role="status" aria-live="polite">
      <p></p><a hidden></a>
    </div>
    <button class="pj-buddy__btn" type="button" aria-label="Personaje de Best Sound: tocalo para que te diga algo">
      <span class="pj-buddy__body">
        <img class="pj-front" src="assets/personaje/personaje-frente-sm.webp" alt="" width="124" height="300">
        <img class="pj-back" src="assets/personaje/personaje-espalda-sm.webp" alt="" width="124" height="300">
      </span>
    </button>`;
  document.body.appendChild(buddy);

  const btn = buddy.querySelector(".pj-buddy__btn");
  const bubble = buddy.querySelector(".pj-bubble");
  const bubbleText = bubble.querySelector("p");
  const bubbleLink = bubble.querySelector("a");

  /* ---------- Darse vuelta ---------- */
  let facingBack = false;
  let turnTimer;
  function face(back) {
    if (back === facingBack) return;
    facingBack = back;
    buddy.classList.add("is-turning");
    clearTimeout(turnTimer);
    turnTimer = setTimeout(() => {
      buddy.classList.toggle("is-back", back);
      buddy.classList.remove("is-turning");
    }, 140);
  }

  /* ---------- Globo ---------- */
  let idx = Math.floor(Math.random() * phrases.length);
  let bubbleTimer;
  function say(p) {
    bubbleText.textContent = p.text;
    if (p.link) {
      bubbleLink.textContent = p.link + " →";
      bubbleLink.href = p.href;
      bubbleLink.hidden = false;
    } else {
      bubbleLink.hidden = true;
    }
    bubble.classList.add("is-open");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-open"), 5500);
  }
  bubble.addEventListener("mouseenter", () => clearTimeout(bubbleTimer));
  bubble.addEventListener("mouseleave", () => {
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-open"), 2500);
  });

  btn.addEventListener("click", () => {
    // vuelta completa: espalda y de nuevo de frente
    face(true);
    setTimeout(() => face(false), 320);
    idx = (idx + 1) % phrases.length;
    say(phrases[idx]);
  });

  /* ---------- Cuándo mostrarlo ---------- */
  const reasonsHidden = new Set();
  function update() {
    const show = reasonsHidden.size === 0;
    buddy.classList.toggle("is-visible", show);
    if (!show) bubble.classList.remove("is-open");
  }

  // Mientras el personaje grande o el hero estén a la vista, la mascota espera
  const big = document.querySelector(".pj-hero");
  const intro = (big && getComputedStyle(big).display !== "none" && big) ||
                document.querySelector(".hero, .page-hero, .tickets .wrap");
  const footer = document.querySelector(".site-footer");

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const key = e.target === footer ? "footer" : "intro";
      // en páginas cortas (merch) el intro puede seguir visible: igual se muestra
      if (key === "intro" && !document.querySelector(".hero, .pj-hero")) return;
      e.isIntersecting ? reasonsHidden.add(key) : reasonsHidden.delete(key);
    });
    update();
  }, { threshold: 0.15 });
  if (intro) io.observe(intro);
  if (footer) io.observe(footer);

  // en páginas sin hero aparece solo, un ratito después de cargar
  reasonsHidden.add("start");
  setTimeout(() => { reasonsHidden.delete("start"); update(); }, 1400);

  /* ---------- Saludo (una vez por visita) ---------- */
  let greeted = false;
  try { greeted = sessionStorage.getItem("fbs-pj-hola") === "1"; } catch (e) {}
  const greetCheck = setInterval(() => {
    if (greeted) return clearInterval(greetCheck);
    if (!buddy.classList.contains("is-visible")) return;
    greeted = true;
    clearInterval(greetCheck);
    try { sessionStorage.setItem("fbs-pj-hola", "1"); } catch (e) {}
    setTimeout(() => {
      if (!buddy.classList.contains("is-visible")) return;
      say({ text: "¡Hola! ¿Ya tenés tu entrada?", link: page === "entradas.html" ? null : "Conseguila acá", href: "entradas.html" });
    }, 700);
  }, 400);

  /* ---------- Camina con el scroll ---------- */
  let lastY = scrollY;
  let stopTimer;
  addEventListener("scroll", () => {
    const y = scrollY;
    if (Math.abs(y - lastY) < 4) return;
    face(y > lastY); // bajando: de espaldas, "entra" a la página
    lastY = y;
    buddy.classList.add("is-walking");
    clearTimeout(stopTimer);
    stopTimer = setTimeout(() => {
      buddy.classList.remove("is-walking");
      face(false);
    }, 450);
  }, { passive: true });
})();
