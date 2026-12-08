/* Footer: when you touch it the big TEAMME breaks into little people, they drop to the floor and wander left and right. Move the mouse through them and they jump. */
(() => {
  const foot = document.querySelector(".foot"), word = document.querySelector(".foot__word");
  if (!foot || !word || document.body.classList.contains("page-contact")) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const mark = word.querySelector(".foot__mark");
  const cvs = document.createElement("canvas"); cvs.className = "foot__people"; cvs.setAttribute("aria-hidden", "true"); foot.appendChild(cvs);
  const ctx = cvs.getContext("2d");
  const fig = new Image(); fig.src = "brand/figure-strip.svg";
  const rnd = (a, b) => a + Math.random() * (b - a);

  let PAD = 0, people = [], W = 0, H = 0, dpr = 1, running = false, raf = 0, last = 0, t0 = 0, sprite = null, fw = 0, fh = 0;

  const build = () => {
    const fr = foot.getBoundingClientRect(), wr = word.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    const fs0 = parseFloat(getComputedStyle(word).fontSize); PAD = Math.round(fs0 * .6);
    W = fr.width; H = wr.height + PAD; const top = wr.top - fr.top - PAD;
    cvs.style.cssText = `top:${top}px;left:0;width:${W}px;height:${H}px`;
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);

    // 1. draw the word's letters on a scratch canvas, each where the real letter sits
    const cs = getComputedStyle(word), fs = parseFloat(cs.fontSize);
    const off = document.createElement("canvas"); off.width = Math.round(W); off.height = Math.round(H);
    const o = off.getContext("2d"); o.fillStyle = "#000"; o.textAlign = "left"; o.textBaseline = "middle";
    o.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const walker = document.createTreeWalker(mark, NodeFilter.SHOW_TEXT);
    const rg = document.createRange();
    for (let n; (n = walker.nextNode());) {
      const s = n.textContent;
      for (let i = 0; i < s.length; i++) {
        if (!s[i].trim()) continue;
        rg.setStart(n, i); rg.setEnd(n, i + 1);
        const r = rg.getBoundingClientRect();
        o.fillText(s[i], r.left - fr.left, r.top - wr.top + PAD + r.height / 2 + fs * 0.04);
      }
    }
    // 2. sample it on a grid: every filled cell becomes a little person
    const step = Math.max(8, fs / 6.5), data = o.getImageData(0, 0, off.width, off.height).data;
    fh = step * 3.6; fw = fh * 98 / 173.5;
    people = [];
    for (let y = step / 2; y < off.height; y += step) for (let x = step / 2; x < off.width; x += step) {
      if (data[((Math.round(y) * off.width) + Math.round(x)) * 4 + 3] > 120) {
        people.push({ x, y, vx: 0, vy: 0, wait: .15 + x / W * 1.3 + rnd(0, .3), state: "hold", dir: Math.random() < .5 ? -1 : 1, sp: rnd(40, 110), ph: rnd(0, 6.3), turn: rnd(.6, 3), floor: H - fh / 2, big: 1, tx: rnd(0, W) });
      }
    }
    // keep only about 20, spread evenly over the letters
    const N = 20; if (people.length > N) { const all = people; people = []; for (let i = 0; i < N; i++) people.push(all[Math.floor((i + .5) * all.length / N)]); }
    // the logo star becomes one bigger person
    const st = word.querySelector(".foot__star");
    if (st) { const r = st.getBoundingClientRect(), k = 1.6;
      people.push({ x: r.left - fr.left + r.width / 2, y: r.top - wr.top + PAD + r.height / 2, vx: 0, vy: 0, wait: .6, state: "hold", dir: 1, sp: 22, ph: 0, turn: 2, floor: H - fh * k / 2, big: k, tx: W * .5 }); }
    // sprite
    sprite = document.createElement("canvas"); sprite.width = Math.ceil(fw * 1.6 * dpr); sprite.height = Math.ceil(fh * 1.6 * dpr);
    const draw = () => sprite.getContext("2d").drawImage(fig, 0, 0, sprite.width, sprite.height);
    fig.complete ? draw() : fig.addEventListener("load", draw, { once: true });
  };

  const tick = now => {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; const el = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const p of people) {
      if (p.state === "hold") { p.wait -= dt; if (p.wait <= 0) { p.state = "pop"; p.age = 0; } continue; }
      else if (p.state === "pop") { p.age += dt; if (p.age >= .45) { p.state = "air"; p.vy = -rnd(60, 160); p.vx = rnd(-40, 40); } }
      else if (p.state === "air") {
        p.vy += 1100 * dt; p.y += p.vy * dt; p.x += p.vx * dt;
        if (p.y >= p.floor) { p.y = p.floor; p.vy = 0; p.vx = 0; p.state = "walk"; }
      } else {
        if (p.tx != null) { p.dir = p.tx > p.x ? 1 : -1; if (Math.abs(p.tx - p.x) < 8) { p.tx = null; p.turn = rnd(3, 8); } }
        else { p.turn -= dt; if (p.turn <= 0) { p.tx = rnd(0, W); } }
        p.x += p.dir * p.sp * dt; p.ph += dt * (6 + p.sp / 8);
        if (p.x < fw * p.big / 2) { p.x = fw * p.big / 2; p.dir = 1; } else if (p.x > W - fw * p.big / 2) { p.x = W - fw * p.big / 2; p.dir = -1; }
      }
      const hop = p.state === "walk" ? Math.abs(Math.sin(p.ph)) * 5 : 0;
      const tilt = p.state === "walk" ? p.dir * 0.1 * Math.sin(p.ph) : p.vx * 0.001;
      ctx.save(); ctx.translate(p.x, p.y - hop); ctx.rotate(tilt);
      let k = p.big; if (p.state === "pop") { const u = Math.min(1, p.age / .45); k *= u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 9) : 1; }
      ctx.drawImage(sprite, -fw * k / 2, -fh * k / 2, fw * k, fh * k); ctx.restore();
    }
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (running) return; build();
    word.classList.add("is-people"); cvs.classList.add("is-on");
    running = true; last = t0 = performance.now(); raf = requestAnimationFrame(tick);
  };
  const reset = () => { running = false; cancelAnimationFrame(raf); word.classList.remove("is-people"); cvs.classList.remove("is-on"); };

  // touching the word turns it into people; leaving the footer puts the word back
  ["pointerenter", "pointerdown"].forEach(ev => word.addEventListener(ev, start, { passive: true }));
  new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) reset(); }), { threshold: 0 }).observe(foot);

  // the mouse stirs them up
  addEventListener("pointermove", e => {
    if (!running || e.pointerType === "touch") return;
    const r = cvs.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < -80 || x > r.width + 80 || y < -80 || y > r.height + 80) return;
    for (const p of people) {
      if (p.state === "walk" || p.state === "air") {
        const dx = p.x - x, dy = p.y - y;
        if (dx * dx + dy * dy < 64 * 64) { p.state = "air"; p.vy = -rnd(260, 520); p.vx = Math.sign(dx || 1) * rnd(40, 160); }
      }
    }
  }, { passive: true });

  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (running) { running = false; cancelAnimationFrame(raf); start(); } }, 250); });
})();
