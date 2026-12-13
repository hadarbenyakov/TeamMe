/* the bar only exists once the page is scrolled; at the very top the logo and links sit free on the page */
(() => {
  const nav = document.querySelector(".nav"); if (!nav) return;
  const set = () => nav.classList.toggle("is-top", scrollY < 12);
  addEventListener("scroll", set, { passive: true }); set();
})();

/* footer star: touch it with the pointer and it gets flicked away, then floats freely around the page */
(() => {
  const star = document.querySelector(".foot__star");
  if (!star || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let flying = false, x = 0, y = 0, vx = 0, vy = 0, w = 0, h = 0, rot = 0, spin = 0, last = 0, px = -999, py = -999;
  const docW = () => document.documentElement.scrollWidth, docH = () => document.documentElement.scrollHeight;

  const launch = (mx, my) => {
    const r = star.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    w = r.width; h = r.height;
    x = r.left + scrollX; y = r.top + scrollY;
    const color = getComputedStyle(star).color;
    const el = star.cloneNode(true);
    star.style.visibility = "hidden";
    el.removeAttribute("class");
    Object.assign(el.style, { position: "absolute", left: "0", top: "0", width: w + "px", height: h + "px", margin: "0", color, zIndex: "40", visibility: "visible", pointerEvents: "none", willChange: "transform" });
    document.body.appendChild(el);
    star._fly = el;
    // flicked away from where the pointer came from; always with a little lift so it keeps travelling
    const sp = 340;
    vx = dx * sp; vy = dy * sp;
    spin = (dx >= 0 ? 1 : -1) * 220;
    flying = true; last = performance.now();
    requestAnimationFrame(tick);
  };

  const tick = (t) => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    // pointer pushes it again if it comes close
    const cx = x + w / 2, cy = y + h / 2, dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy);
    if (d < 110) { const k = (1 - d / 110) * 900 * dt / (d || 1); vx += dx * k; vy += dy * k; spin += (dx >= 0 ? 1 : -1) * 120 * dt * 10; }
    // soft drag down to a gentle cruising speed, never stopping
    const sp = Math.hypot(vx, vy), cruise = 70;
    if (sp > cruise) { const f = Math.max(cruise / sp, 1 - dt * .9); vx *= f; vy *= f; }
    else if (sp < cruise) { const a = Math.random() * 6.28; vx += Math.cos(a) * 30 * dt; vy += Math.sin(a) * 30 * dt; }
    spin *= 1 - dt * .6;
    x += vx * dt; y += vy * dt; rot += spin * dt;
    const maxX = docW() - w, maxY = docH() - h;
    if (x < 0) { x = 0; vx = Math.abs(vx); } else if (x > maxX) { x = maxX; vx = -Math.abs(vx); }
    if (y < 0) { y = 0; vy = Math.abs(vy); } else if (y > maxY) { y = maxY; vy = -Math.abs(vy); }
    star._fly.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`;
    requestAnimationFrame(tick);
  };

  addEventListener("pointermove", (e) => {
    px = e.pageX; py = e.pageY;
    if (flying) return;
    const r = star.getBoundingClientRect(), m = 6;
    if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) launch(e.clientX, e.clientY);
  }, { passive: true });
})();
