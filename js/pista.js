/* Festival Best Sound — la página es una pista de carreras.
   - Dibuja una pista que serpentea de arriba a abajo, detrás del contenido.
   - Largada a cuadros arriba y llegada abajo (antes del footer).
   - Al scrollear, un auto recorre la pista y deja una estela del camino hecho.
     Para no tapar el texto, el auto se ve mientras scrolleás y se desvanece al frenar. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const footer = document.querySelector(".site-footer");

  const layer = document.createElement("div");
  layer.className = "track";
  layer.setAttribute("aria-hidden", "true");
  document.body.prepend(layer);

  const svg = document.createElementNS(NS, "svg");
  svg.innerHTML = `
    <defs>
      <pattern id="trk-checker" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="#fff"/>
        <rect width="8" height="8" fill="#000"/><rect x="8" y="8" width="8" height="8" fill="#000"/>
      </pattern>
    </defs>
    <g class="track__road">
      <path class="track__curb"/>
      <path class="track__curb-red"/>
      <path class="track__asphalt"/>
      <path class="track__edge"/>
      <path class="track__center"/>
      <rect class="track__line track__line--start" fill="url(#trk-checker)"/>
      <rect class="track__line track__line--finish" fill="url(#trk-checker)"/>
    </g>
    <path class="track__trail"/>`;
  layer.appendChild(svg);
  const paths = [...svg.querySelectorAll("path")];
  const trail = svg.querySelector(".track__trail");
  const startLine = svg.querySelector(".track__line--start");
  const finishLine = svg.querySelector(".track__line--finish");

  // Auto visto desde arriba (mira hacia abajo, +y)
  const car = document.createElement("div");
  car.className = "track-car";
  car.setAttribute("aria-hidden", "true");
  car.innerHTML = `
    <svg viewBox="0 0 40 72">
      <rect x="1" y="12" width="7" height="14" rx="2" fill="#000"/><rect x="32" y="12" width="7" height="14" rx="2" fill="#000"/>
      <rect x="1" y="48" width="7" height="14" rx="2" fill="#000"/><rect x="32" y="48" width="7" height="14" rx="2" fill="#000"/>
      <rect x="4" y="2" width="32" height="6" rx="2" fill="#111"/>
      <path d="M8 6 Q20 2 32 6 L34 56 Q20 72 6 56 Z" fill="#da0d0d" stroke="#000" stroke-width="1.5"/>
      <path d="M17 4 H23 V68 H17 Z" fill="#fff" opacity=".9"/>
      <path d="M11 38 Q20 34 29 38 L28 48 Q20 46 12 48 Z" fill="#111"/>
      <path d="M12 24 Q20 22 28 24 L27 30 Q20 29 13 30 Z" fill="#222"/>
      <circle cx="10" cy="64" r="2.2" fill="#ffd54a"/><circle cx="30" cy="64" r="2.2" fill="#ffd54a"/>
      <rect x="18" y="0" width="4" height="4" fill="#4bbdf6"/>
    </svg>`;
  if (!reduce) document.body.appendChild(car);

  let total = 0;
  let road = 0;

  function build() {
    const W = document.documentElement.clientWidth;
    const end = footer ? footer.offsetTop - 30 : document.documentElement.scrollHeight;
    const H = Math.max(end, innerHeight);
    road = Math.round(Math.max(56, Math.min(130, W * 0.09)));
    layer.style.height = H + "px";
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    // curvas en S: alterna entre izquierda y derecha cada ~90% de la pantalla
    const step = Math.max(520, innerHeight * 0.9);
    const left = W < 700 ? 0.2 : 0.12, right = 1 - left;
    const pts = [{ x: W * 0.5, y: -40 }];
    let side = 0, y = step * 0.6;
    while (y < H - step * 0.3) {
      pts.push({ x: W * (side ? right : left), y });
      side ^= 1;
      y += step;
    }
    pts.push({ x: W * 0.5, y: H + 40 });
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], h = (b.y - a.y) / 2;
      d += ` C${a.x} ${a.y + h} ${b.x} ${b.y - h} ${b.x} ${b.y}`;
    }
    paths.forEach((p) => p.setAttribute("d", d));
    svg.style.setProperty("--road", road + "px");
    total = trail.getTotalLength();
    trail.style.strokeDasharray = `${total} ${total}`;

    placeLine(startLine, yToLen(Math.min(170, H * 0.1)));
    placeLine(finishLine, yToLen(H - 60));
    update();
  }

  // largo sobre la pista donde la altura es y (la pista siempre baja)
  function yToLen(y) {
    let lo = 0, hi = total;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (trail.getPointAtLength(mid).y < y) lo = mid; else hi = mid;
    }
    return lo;
  }

  function pose(len) {
    const p = trail.getPointAtLength(len);
    const q = trail.getPointAtLength(Math.min(total, len + 2));
    const r = trail.getPointAtLength(Math.max(0, len - 2));
    return { x: p.x, y: p.y, ang: Math.atan2(q.y - r.y, q.x - r.x) * (180 / Math.PI) };
  }

  function placeLine(rect, len) {
    const { x, y, ang } = pose(len);
    const w = road + 16, h = 16;
    rect.setAttribute("width", w);
    rect.setAttribute("height", h);
    rect.setAttribute("x", -w / 2);
    rect.setAttribute("y", -h / 2);
    rect.setAttribute("transform", `translate(${x} ${y}) rotate(${ang + 90})`);
  }

  let hideTimer;
  let ticking = false;
  function update() {
    ticking = false;
    if (!total) return;
    // el auto va a la altura del 60% de la pantalla
    const len = yToLen(scrollY + innerHeight * 0.6);
    trail.style.strokeDashoffset = total - len;
    if (!car.isConnected) return;
    const { x, y, ang } = pose(len);
    const size = Math.round(road * 0.42);
    car.style.width = size + "px";
    car.style.transform = `translate(${x - size / 2}px, ${y - size * 0.9}px) rotate(${ang - 90}deg)`;
  }

  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
    car.classList.add("is-driving");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => car.classList.remove("is-driving"), 700);
  }, { passive: true });

  // reconstruir cuando cambia el tamaño o el alto de la página
  let rb;
  const rebuild = () => { clearTimeout(rb); rb = setTimeout(build, 120); };
  addEventListener("resize", rebuild);
  if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(document.querySelector("main") || document.body);
  addEventListener("load", build);
  build();
})();
