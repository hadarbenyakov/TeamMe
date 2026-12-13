/* the bar only exists once the page is scrolled; at the very top the logo and links sit free on the page */
(() => {
  const nav = document.querySelector(".nav"); if (!nav) return;
  const set = () => nav.classList.toggle("is-top", scrollY < 12);
  addEventListener("scroll", set, { passive: true }); set();
})();

/* footer star: touch it and it is flicked away; it slides, bounces off the page edges and slowly comes to a stop. touch it again to flick it again */
(() => {
  const star = document.querySelector(".foot__star");
  if (!star || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let el = null, running = false, x = 0, y = 0, vx = 0, vy = 0, w = 0, h = 0, rot = 0, spin = 0, pop = 0, last = 0;
  let px = -999, py = -999, ppx = -999, ppy = -999, pt = 0, pvx = 0, pvy = 0;
  const FRICTION = 1.25, BOUNCE = .8;                              // slows down smoothly; keeps 80% of its speed on every bounce
  const docW = () => document.documentElement.scrollWidth, docH = () => document.documentElement.scrollHeight;

  const create = () => {
    const r = star.getBoundingClientRect();
    w = r.width; h = r.height; x = r.left + scrollX; y = r.top + scrollY;
    el = star.cloneNode(true);
    el.removeAttribute("class");
    Object.assign(el.style, { position: "absolute", left: "0", top: "0", width: w + "px", height: h + "px", margin: "0", color: getComputedStyle(star).color, zIndex: "40", visibility: "visible", pointerEvents: "none", willChange: "transform" });
    document.body.appendChild(el);
    star.style.visibility = "hidden";
  };

  const kick = (dx, dy, power) => {
    const d = Math.hypot(dx, dy) || 1;
    vx += dx / d * power; vy += dy / d * power;
    spin += (dx >= 0 ? 1 : -1) * (500 + power * .5);
    pop = 1;
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
  };

  const tick = (t) => {
    const dt = Math.min(.04, (t - last) / 1000); last = t;
    const f = Math.exp(-FRICTION * dt);
    vx *= f; vy *= f; spin *= Math.exp(-1.6 * dt);
    x += vx * dt; y += vy * dt; rot += spin * dt;
    const maxX = Math.max(0, docW() - w), maxY = Math.max(0, docH() - h);
    let hit = false;
    if (x < 0) { x = 0; vx = Math.abs(vx) * BOUNCE; hit = true; } else if (x > maxX) { x = maxX; vx = -Math.abs(vx) * BOUNCE; hit = true; }
    if (y < 0) { y = 0; vy = Math.abs(vy) * BOUNCE; hit = true; } else if (y > maxY) { y = maxY; vy = -Math.abs(vy) * BOUNCE; hit = true; }
    if (hit) { pop = Math.max(pop, .6); spin = -spin * .7 + (Math.random() - .5) * 200; }
    pop *= Math.exp(-7 * dt);
    el.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${1 + pop * .35})`;
    if (Math.hypot(vx, vy) < 12 && Math.abs(spin) < 25) { running = false; vx = vy = spin = 0; return; }   // out of momentum: stops
    requestAnimationFrame(tick);
  };

  addEventListener("pointermove", (e) => {
    const now = performance.now(), dtp = Math.max(8, now - pt) / 1000;
    pvx = (e.pageX - ppx) / dtp; pvy = (e.pageY - ppy) / dtp;      // pointer speed, in px/s
    ppx = px = e.pageX; ppy = py = e.pageY; pt = now;
    if (!el) {
      const r = star.getBoundingClientRect(), m = 6;
      if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) {
        create();
        kick(x + w / 2 - e.pageX, y + h / 2 - e.pageY || -1, 1500);
      }
      return;
    }
    const cx = x + w / 2, cy = y + h / 2, dx = cx - e.pageX, dy = cy - e.pageY;
    if (Math.hypot(dx, dy) < w * .9) {                              // touched again: flicked in the direction it is pushed, harder with a faster hand
      const sp = Math.min(2400, 700 + Math.hypot(pvx, pvy) * .8);
      kick(dx, dy, sp);
    }
  }, { passive: true });
})();
