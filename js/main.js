/* Festival Best Sound — interacciones */

/* ===== CONFIGURACIÓN: editar acá ===== */
const CONFIG = {
  // Inicio del festival (hora de Uruguay, UTC-3). Ajustar cuando esté confirmado.
  eventStart: "2027-02-20T14:00:00-03:00",
};
/* ===================================== */

// Cuenta regresiva
(function countdown() {
  const root = document.querySelector("[data-countdown]");
  if (!root) return;
  const target = new Date(CONFIG.eventStart).getTime();
  const out = {
    d: root.querySelector("[data-d]"),
    h: root.querySelector("[data-h]"),
    m: root.querySelector("[data-m]"),
    s: root.querySelector("[data-s]"),
  };
  const pad = (n) => String(n).padStart(2, "0");
  // Cambia el número y lo hace "girar" como un cuentakilómetros
  function set(el, v) {
    if (el.textContent === v) return;
    el.textContent = v;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      root.classList.add("countdown--done");
      root.querySelector(".countdown__label").textContent = "¡El festival ya arrancó!";
      clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    set(out.d, pad(Math.floor(s / 86400)));
    set(out.h, pad(Math.floor((s % 86400) / 3600)));
    set(out.m, pad(Math.floor((s % 3600) / 60)));
    set(out.s, pad(s % 60));
  }
  const timer = setInterval(tick, 1000);
  tick();
})();

// Mapa: resaltar zona desde la leyenda
(function map() {
  const legend = document.querySelectorAll("[data-zone-btn]");
  if (!legend.length) return;

  function setActive(n) {
    document.querySelectorAll(".zone").forEach((z) => {
      z.classList.toggle("is-active", z.dataset.zone === n);
    });
    legend.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.zoneBtn === n)));
  }

  legend.forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = btn.dataset.zoneBtn;
      setActive(btn.getAttribute("aria-pressed") === "true" ? null : n);
    });
    btn.addEventListener("mouseenter", () => {
      document.querySelectorAll(`.zone[data-zone="${btn.dataset.zoneBtn}"]`)
        .forEach((z) => z.classList.add("is-active"));
    });
    btn.addEventListener("mouseleave", () => {
      if (btn.getAttribute("aria-pressed") === "true") return;
      document.querySelectorAll(`.zone[data-zone="${btn.dataset.zoneBtn}"]`)
        .forEach((z) => z.classList.remove("is-active"));
    });
  });

  // "Ver todo el predio": abre el mapa ampliado
  const dialog = document.getElementById("map-dialog");
  const open = document.querySelector("[data-open-map]");
  if (dialog && open) {
    const body = dialog.querySelector(".map-dialog__body");
    body.appendChild(document.querySelector(".map__grid").cloneNode(true));
    open.addEventListener("click", () => dialog.showModal());
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }
})();

// Año en el footer
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Aviso "¿Todavía no tenés tu entrada?" → lleva a la página de entradas.
// Aparece al dejar atrás el inicio; no se muestra en Entradas, ni mientras
// se ven otros botones de entradas; si lo cerrás, no vuelve en esta visita.
(function ticketNudge() {
  if (/entradas\.html$/.test(location.pathname)) return;
  try { if (sessionStorage.getItem("fbs-nudge-off") === "1") return; } catch (e) {}

  const box = document.createElement("aside");
  box.className = "nudge";
  box.setAttribute("aria-label", "Entradas");
  box.innerHTML =
    '<p class="nudge__text">¿Todavía no tenés tu entrada?</p>' +
    '<a class="nudge__btn" href="entradas.html">Conseguila acá <span aria-hidden="true">→</span></a>' +
    '<button class="nudge__close" type="button" aria-label="Cerrar aviso">×</button>';
  document.body.appendChild(box);

  // otros botones de entradas: mientras alguno esté a la vista, el aviso se esconde
  // (también el pie de página, para no taparle los enlaces, y el mapa,
  // donde aparece el personaje en la esquina de abajo)
  const ctas = [...document.querySelectorAll('main a[href="entradas.html"], .site-footer, #mapa')];
  const hero = document.querySelector(".hero, .page-hero");
  let pastHero = !hero;
  const seen = new Set();
  const sync = () => box.classList.toggle("is-on", pastHero && seen.size === 0);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      else if (e.isIntersecting) seen.add(e.target);
      else seen.delete(e.target);
    });
    sync();
  });
  if (hero) io.observe(hero);
  ctas.forEach((a) => io.observe(a));

  box.querySelector(".nudge__close").addEventListener("click", () => {
    box.classList.remove("is-on");
    try { sessionStorage.setItem("fbs-nudge-off", "1"); } catch (e) {}
    setTimeout(() => box.remove(), 400);
  });
})();
