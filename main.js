/* TeamMe — landing. The contact address lives in config.js. */

const root = document.documentElement;
root.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- hero headline, letter by letter ---------- */
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const heroT = document.getElementById("hero-title");
heroT.setAttribute("aria-label", [...heroT.childNodes].map(n => n.nodeType === 3 ? n.textContent : " ").join("").replace(/\s+/g, " ").trim());
{ let i = 0; const word = w => `<span class="wd" aria-hidden="true">${[...w].map(ch => `<span class="ch" style="--i:${i++};--r:${Math.round(rnd() * 30 - 15)}deg">${ch}</span>`).join("")}</span>`;
  heroT.innerHTML = [...heroT.childNodes].map(n => n.nodeType === 3 ? n.textContent.trim().split(" ").map(word).join(" ") : "<br>").join(""); }

const heroEl = document.querySelector(".hero");
const setHeroH = () => document.documentElement.style.setProperty("--heroH", heroEl.offsetHeight + "px");
setHeroH(); addEventListener("resize", setHeroH);

/* ---------- statement: words light up on scroll ---------- */
const stateText = document.getElementById("state-text"), stateScene = document.querySelector(".state");
stateText.innerHTML = [...stateText.childNodes].map(n => n.nodeType === 3 ? n.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ") + " " : "<br>").join("");
const words = [...stateText.querySelectorAll(".w")];
function stateFrame() {
  const sticky = getComputedStyle(stateScene.firstElementChild).position === "sticky";
  const cta = stateScene.querySelector(".cta__card");
  if (reduce || !sticky) { words.forEach(w => w.classList.add("is-lit")); if (cta) cta.classList.add("show"); return; }
  const r = stateScene.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
  const n = Math.round(clamp((p - 0.04) / 0.8) * words.length);
  words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
  if (cta) cta.classList.toggle("show", n >= words.length - 2);   // the button arrives as the last words light up
}
addEventListener("scroll", stateFrame, { passive: true }); addEventListener("resize", stateFrame); stateFrame();

/* ---------- client logos (Riskified: the supplied file is Gong's, so text until the right one arrives) ---------- */
const LOGOS = [["Gong","gong.svg"],["DIG","dig-white.svg"],["Orca Security","orca-white.png"],["Tenable","tenable-white.png"],["monday.com","monday.svg"],["Playtika","playtika.png"],["SysAid","sysaid-white.svg"],["Cellebrite","cellebrite.svg"],["HiBob","hibob-white.png"],["Justt","justt.svg"],["Claroty","claroty-crop.png"],["CaPow","capow.svg"],["Mend","mend.svg"],["aiOla","aiola-white.png"],["Connecteam","connecteam.svg"],["Imperva & Thales","imperva-thales.png"],["Payoneer","payoneer-white.png"]];
const esc0 = s => s.replace(/&/g, "&amp;");
const logoSet = copy => LOGOS.map(([n, f]) =>
  `<li${copy ? ' aria-hidden="true"' : ""}>${f ? `<img src="clients/logos/${f}" alt="${copy ? "" : esc0(n)}">` : `<span class="word">${esc0(n)}</span>`}</li>`).join("");
/* both rows loop forever: each half of the track is repeated until it is wider than the screen, so there is never an empty stretch */
function endless(track, oneSet, copySet) {
  let k = 0;
  const build = n => { k = n; track.innerHTML = oneSet.repeat(n) + copySet.repeat(n); };
  const fit = () => {
    build(1);
    const w = track.scrollWidth / 2;
    if (w > 0) { const need = Math.ceil(innerWidth * 1.25 / w); if (need !== 1) build(need); }
  };
  fit(); addEventListener("load", fit); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fit, 200); });
}
endless(document.getElementById("logos"), logoSet(false), logoSet(true));

/* ---------- story cards arrive ---------- */
document.querySelectorAll(".cards li").forEach((li, i) => li.style.setProperty("--k", i));
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 }) : null;
document.querySelectorAll(".cards li").forEach(li => io ? io.observe(li) : li.classList.add("in"));

/* ---------- stories: pixels grow in from both sides (each side different) and meet in the middle; hover makes them vanish ---------- */
{
  const N = 14;
  const field = (box, side) => {
    const cells = [], taken = new Set();
    const add = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N + 2 || taken.has(x + "," + y)) return; taken.add(x + "," + y); cells.push([x, y]); };
    // x is counted from the outer edge (0 = the viewport edge); each side has its own run lengths
    for (let y = 4; y < N; y++) {
      const run = side === "r" ? (y - 3) * 0.95 + rnd() * 2 : (y - 4) * 1.0 + rnd() * 2.6;
      for (let x = 0; x < (y >= N - 1 ? N : run); x++) if (x < 2 || rnd() > 0.04) add(x, y);
    }
    for (let x = 0; x < N; x++) {                                  // extra squares under the meeting row, scattered like the ones above
      const edge = 1 - x / N;                                        // x counts from the outer edge: more of them near the edge
      if (rnd() < 0.2 + edge * 0.5) { add(x, N); if (rnd() < 0.35 + edge * 0.3) add(x, N + 1); }
    }
    for (let k = 0; k < 16; k++) { const y = 1 + Math.floor(rnd() * 9), x = Math.floor(Math.max(0, y - 3) * 0.8 + 1 + rnd() * 3); add(x, y); }   // loose pixels
    box.innerHTML = cells.map(([x, y]) => {
      const col = side === "r" ? N - x : x + 1;
      return `<i style="grid-column:${col};grid-row:${y + 1};--d:${Math.round((N - y) * 45 + x * 40 + rnd() * 120)}ms"></i>`;
    }).join("");
  };
  window.pxField = field;
  const boxes = [["stories-px", "r"], ["stories-px-l", "l"]].map(([id, s]) => { const b = document.getElementById(id); field(b, s); return b; });
  boxes.forEach(b => b.querySelectorAll("i").forEach(el => { const t = Math.min(1, Math.max(0, (parseInt(el.style.gridRow) - 2) / (N + 1))); el.style.setProperty("--c", `color-mix(in srgb, #E496F7 ${Math.round((1 - t) * 100)}%, color-mix(in srgb, var(--red) 82%, var(--lilac)))`); }));   // pink at the top of the steps, soft red at the bottom
  const timers = new WeakMap();
  const hit = el => {
    if (!el || el.tagName !== "I" || !el.parentNode.classList.contains("stories__px")) return;
    el.classList.add("gone"); clearTimeout(timers.get(el));
    timers.set(el, setTimeout(() => el.classList.remove("gone"), 2000));         // touching is enough: it shrinks fully, comes back after 2s
  };
  let lx = null, ly = null;
  addEventListener("pointermove", e => {
    const x = e.clientX, y = e.clientY, n = lx === null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / 12));
    for (let k = 1; k <= n; k++) for (const el of document.elementsFromPoint(lx === null ? x : lx + (x - lx) * k / n, ly === null ? y : ly + (y - ly) * k / n)) hit(el);   // every element under the pointer, so cells that sit under the next section still react
    lx = x; ly = y;
  }, { passive: true });
  const show = () => boxes.forEach(b => b.classList.add("in"));
  if (reduce || !("IntersectionObserver" in window)) show();
  else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { show(); o.disconnect(); } }), { threshold: 0.2 }).observe(boxes[0]);
}

/* ---------- in-page links ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const id = a.getAttribute("href").slice(1), el = document.getElementById(id);
  if (!el) return; e.preventDefault();
  scrollTo({ top: id === "top" ? 0 : el.getBoundingClientRect().top + scrollY, behavior: reduce ? "auto" : "smooth" });
}));

/* ---------- cases ---------- */
const SOON = "Full story coming soon.";
const CASES = {
  act: { tags: ["ACT Security", "Out of stealth"], title: "ACT Security", facts: [["The company", "Cloud security that removes excess access across the cloud, so attackers have fewer paths in."], ["The story", SOON]], decision: "", prefill: "Something like the ACT Security project." },
  bay: { tags: ["Bay Security", "Case study"], title: "Bay Security", facts: [["The company", "A security platform for the AI agents, plugins and extensions now running across a company’s devices and cloud."], ["The story", SOON]], decision: "", prefill: "Something like the Bay Security project." },
  rival: { tags: ["Rival", "Case study"], title: "Rival", facts: [["The story", SOON]], decision: "", prefill: "Something like the Rival project." },
  tenable: { tags: ["Tenable", "Case study"], title: "Tenable", facts: [["The company", "Exposure management: helping organizations see and close cyber risk across their whole attack surface."], ["The story", SOON]], decision: "", prefill: "Something like the Tenable project." },
  monday: { tags: ["monday.com", "Case study"], title: "monday.com", facts: [["The company", "A work platform teams use to run projects, workflows and day-to-day work."], ["The story", SOON]], decision: "", prefill: "Something like the monday.com project." },
  playtika: { tags: ["Playtika", "Case study"], title: "Playtika", facts: [["The company", "A mobile games company behind titles played by millions every day."], ["The story", SOON]], decision: "", prefill: "Something like the Playtika project." },
  gong: { tags: ["Gong", "Case study"], title: "Gong", facts: [["The company", "Revenue AI that captures customer conversations and turns them into insight for revenue teams."], ["The story", SOON]], decision: "", prefill: "Something like the Gong project." },
  payoneer: { tags: ["Payoneer", "Careers site"], title: "Payoneer", facts: [["The company", "Global payments for businesses selling and working across borders."], ["What TeamMe did", "A careers site."], ["The story", SOON]], decision: "", prefill: "Something like the Payoneer careers site." },
  cellebrite: { tags: ["Cellebrite", "Case study"], title: "Cellebrite", facts: [["The company", "Digital investigation tools used by law enforcement and enterprises."], ["The story", SOON]], decision: "", prefill: "Something like the Cellebrite project." },
  claroty: { tags: ["Claroty", "Case study"], title: "Claroty", facts: [["The company", "Security for the cyber-physical systems behind industry, healthcare and commercial buildings."], ["The story", SOON]], decision: "", prefill: "Something like the Claroty project." },
  silverfort: { tags: ["Silverfort", "Case study"], title: "Silverfort", facts: [["The company", "Identity security that protects every user and service account across the organization."], ["The story", SOON]], decision: "", prefill: "Something like the Silverfort project." }
};
const dlg = document.getElementById("case");
const els = { tags: document.getElementById("case-tags"), title: document.getElementById("case-title"), facts: document.getElementById("case-facts"), decision: document.getElementById("case-decision") };
let lastTrigger = null, lastScroll = 0, currentCase = null;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function openCase(key, trigger) {
  const c = CASES[key]; if (!c) return;
  currentCase = key; lastTrigger = trigger; lastScroll = scrollY;
  els.tags.innerHTML = c.tags.map(t => `<span>${esc(t)}</span>`).join("");
  els.title.textContent = c.title;
  els.facts.innerHTML = c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  els.decision.textContent = c.decision; els.decision.hidden = !c.decision;
  root.style.overflow = "hidden";
  dlg.showModal(); dlg.scrollTop = 0;
  document.getElementById("case-close").focus();
}
const closeCase = () => dlg.close();
dlg.addEventListener("close", () => {
  root.style.overflow = "";
  scrollTo({ top: lastScroll, behavior: "auto" });
  if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
});
dlg.addEventListener("click", e => { if (e.target === dlg) closeCase(); });
document.getElementById("case-close").addEventListener("click", closeCase);
document.getElementById("case-back").addEventListener("click", closeCase);
document.getElementById("case-contact").addEventListener("click", () => { const pre = CASES[currentCase]?.prefill; lastTrigger = null; location.href = "contact.html" + (pre ? "?about=" + encodeURIComponent(pre) : ""); });
const CASE_PAGES = { act: "act.html", bay: "bay.html", rival: "rival.html", tenable: "tenable.html" };                      // cases that have a full page of their own
document.addEventListener("click", e => { const t = e.target.closest("[data-case]"); if (!t) return; e.preventDefault(); const page = CASE_PAGES[t.dataset.case]; if (page) location.href = page; else openCase(t.dataset.case, t); });


/* ---------- story cards: a still cover; the film plays only while you hover (or focus) the tile ---------- */
document.querySelectorAll(".card__video").forEach(v => {
  if (reduce) return;                       // reduced motion: keep the still cover
  const card = v.closest(".work__card, .card") || v;
  const play = () => { if (v.preload === "none") v.preload = "auto"; const p = v.play(); if (p) p.catch(() => {}); };
  const stop = () => { v.pause(); try { v.currentTime = 0; } catch (e) {} };
  card.addEventListener("pointerenter", play); card.addEventListener("pointerleave", stop);
  card.addEventListener("focus", play); card.addEventListener("blur", stop);
});

/* video: starts inset with the gradient around it, opens to full screen as you scroll (eased) */
(() => {
  const sec = document.getElementById("video-scene");
  if (!sec || matchMedia("(max-width:767px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let cur = 0, run = false;
  const target = () => {
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const open = Math.min(1, Math.max(0, (-r.top + vh * .05) / (vh * .6)));       // opens while pinned
    const close = Math.min(1, Math.max(0, (r.bottom - vh) / (vh * .6)));           // closes again before it lets go
    return Math.min(open, close);
  };
  const tick = () => {
    const t = target(); cur += (t - cur) * .1; 
    if (Math.abs(t - cur) < .001) cur = t;
    const e = cur * cur * (3 - 2 * cur);
    sec.style.setProperty("--i", e.toFixed(4));
    if (cur !== t) requestAnimationFrame(tick); else run = false;
  };
  const kick = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick); kick();
})();

/* hero: the same pixel steps as in the work section, but they keep building upwards by themselves, hover or not */
{
  const boxes = [["hero-px-r", "r"], ["hero-px-l", "l"]].map(([id, s]) => document.getElementById(id) && [document.getElementById(id), s]).filter(Boolean);
  if (boxes.length && window.pxField) {
    boxes.forEach(([b, s]) => {
      window.pxField(b, s);
      const have = new Set([...b.querySelectorAll("i")].map(el => parseInt(el.style.gridRow) + "," + parseInt(el.style.gridColumn)));
      for (let x = 1; x <= 14; x++) if (!have.has("16," + x)) b.insertAdjacentHTML("beforeend", `<i style="grid-column:${x};grid-row:16"></i>`);   // bottom row is always full
      // below it the pixels step down: an even staircase from the outer edge (two columns per step),
      // with one loose square under every other step so it dissolves, and the colour fades from violet to pink
      const used = new Set(), put = (col, r) => { if (used.has(r + "," + col)) return; used.add(r + "," + col); const t = (r - 18) / 6; b.insertAdjacentHTML("beforeend", `<i class="drip" style="grid-column:${col};grid-row:${r};--dc:color-mix(in srgb, var(--violet) ${Math.round(100 - Math.max(0, t) * 60)}%, var(--lilac))"></i>`); };
      for (let x = 0; x < 14; x++) {
        const col = s === "r" ? 14 - x : x + 1, len = Math.max(0, 7 - Math.floor(x / 2));
        put(col, 17);                                                    // hidden behind the roller
        for (let r = 18; r <= 17 + len; r++) put(col, r);
        if (x % 2 === 1 && 17 + len + 2 <= 24) put(col, 17 + len + 2);   // a loose square one row below the step's edge
      }
    });
    const cells = boxes.flatMap(([b]) => [...b.querySelectorAll("i")]).map(el => ({ el, row: parseInt(el.style.gridRow) }));
    const rows = Math.max(...cells.map(c => c.row));
    cells.forEach(c => { const t = Math.max(0, Math.min(1, (c.row - 2) / (rows - 2))); c.el.style.setProperty("--c", `color-mix(in srgb, var(--lilac) ${Math.round((1 - t) * 100)}%, var(--violet))`); });   // pink at the top of the steps, violet at the bottom
    cells.forEach(c => c.el.classList.add("on", "still"));          // there from the start, no build-up
    if (!reduce) {
      let level = rows;
      // once built, keep it alive: a few pixels shrink away and pop back in all the time
      setInterval(() => {
        if (level < rows) return;
        const live = cells.filter(c => !c.el.classList.contains("drip"));   // the steps under the roller stay still
        for (let k = 0; k < 3; k++) { const c = live[Math.floor(rnd() * live.length)].el; c.classList.add("gone"); setTimeout(() => c.classList.remove("gone"), 900 + rnd() * 900); }
      }, 1500);
    }
  }
}

/* work grid: every tile spans as many 2px rows as it is tall, plus a fixed gap, so the space between tiles is always the same */
{
  const list = document.querySelector(".cards.work");
  if (list) {
    const lay = () => {
      const gap = Math.max(28, Math.min(64, innerWidth * .045));
      [...list.children].forEach(li => { li.style.gridRowEnd = "auto"; });
      [...list.children].forEach(li => { li.style.gridRowEnd = "span " + Math.ceil((li.offsetHeight + gap) / 2); });
    };
    lay(); addEventListener("load", lay); addEventListener("resize", lay);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  }
}

/* background gradient (white to pink) starts as the video ends, so the work section already sits in colour */
{
  const fade = document.querySelector(".fade"), work = document.getElementById("work"), vid = document.getElementById("video-scene");
  if (fade && work) {
    const set = () => { const f = fade.getBoundingClientRect(), edge = vid ? vid.getBoundingClientRect().bottom - innerHeight * .6 : work.getBoundingClientRect().top - innerHeight * .4; fade.style.setProperty("--gs", Math.max(0, Math.round(edge - f.top)) + "px"); };
    set(); addEventListener("load", set); addEventListener("resize", set);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(set);
    setTimeout(set, 1500);
  }
}

/* quotes: one at a time; the arrows and the bars below move between them */
{
  const view = document.querySelector(".quotes__view");
  if (view) {
    const items = [...view.children];
        const bars = document.createElement("div");
    bars.className = "quotes__bars";
    document.querySelector(".quotes__wrap").after(bars);
    let i = 0;
    const btns = items.map((q, k) => { const b = document.createElement("button"); b.type = "button"; b.className = "quotes__bar"; b.setAttribute("aria-label", "Quote " + (k + 1) + " of " + items.length); b.addEventListener("click", () => go(k)); bars.appendChild(b); return b; });
    const go = k => { i = (k + items.length) % items.length; items.forEach((q, n) => { q.classList.toggle("is-on", n === i); q.setAttribute("aria-hidden", n === i ? "false" : "true"); }); btns.forEach((b, n) => { b.classList.toggle("is-on", n === i); b.setAttribute("aria-current", n === i ? "true" : "false"); }); arm(); };
    let timer; const arm = () => { clearTimeout(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !hold) timer = setTimeout(() => go(i + 1), 10000); }; let hold = false;
    const card = document.querySelector(".quotes"); card.addEventListener("mouseenter", () => { hold = true; clearTimeout(timer); }); card.addEventListener("mouseleave", () => { hold = false; arm(); });
    view.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); });
    let x0 = null;
    view.addEventListener("pointerdown", e => { x0 = e.clientX; });
    view.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    go(0);
  }
}


/* team: the photos drift sideways; the row is copied once so it never runs out */
{
  const track = document.getElementById("team-track");
  if (track) {
    [...track.children].forEach(li => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
  }
}

/* the star: the TeamMe logo star, always facing front, sitting in the background.
   at rest it is a plain vector star; while you scroll it does somersaults and grows a trail that follows it.
   its path is a pure function of the scroll position, so the trail lies along the page */
if (document.body.classList.contains("page-home") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const NS = "http://www.w3.org/2000/svg", N = 34, STEP = 24;
  const D = "M142.01 0H154.921L167.347 47.849L212.533 27.7572L220.602 37.8434L190.908 77.4621L234.884 100.217L231.979 112.804L182.517 114.337L192.119 162.832L180.499 168.48L148.465 130.717L116.432 168.48L104.812 162.832L114.414 114.337L64.9517 112.804L62.0469 100.217L106.023 77.4621L76.329 37.8434L84.3979 27.7572L129.584 47.849L142.01 0Z";
  const wrap = document.createElement("div"); wrap.className = "star-follow"; wrap.setAttribute("aria-hidden", "true");
  const stars = [];
  for (let i = N; i >= 0; i--) {                       // tail first, head last (on top)
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "56 -6 185 180"); s.classList.add("star-follow__s");
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", D); s.appendChild(p);
    s.style.fill = s.style.stroke = i === 0 ? "var(--star)" : "color-mix(in srgb, var(--star) " + Math.round((1 - i / N) * 100) + "%, var(--trail))";
    wrap.appendChild(s); stars[i] = s;
  }
  document.body.appendChild(wrap);
  const SECTIONS = [[".hero", "#E84C4C", "#F1B1FF"], [".state", "#E84C4C", "#ffffff"], [".stories", "#F1B1FF", "#5E41F6"], [".quotes", "#8f78ff", "#F1B1FF"], [".team", "#ffffff", "#F1B1FF"], [".closing", "#F1B1FF", "#E84C4C"], [".foot", "#F1B1FF", "#ffffff"]]
    .map(([sel, a, b]) => [document.querySelector(sel), a, b]).filter(([el]) => el);
  let sy = scrollY, dir = 1, k = 0, cur = "";
  const size = () => Math.max(64, Math.min(116, innerWidth * .08));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;     // in-out cubic
  const SAL = 1000;                                                                // one somersault every 1000px of scroll
  const phase = s => { const u = s / SAL, f = u - Math.floor(u); return [Math.floor(u), f]; };
  const posX = s => (.5 + .38 * Math.sin(s * .0017)) * innerWidth;
  const posY = s => (.5 + .18 * Math.sin(s * .0011 + 1.2)) * innerHeight;
  function colorsFor(y) { let c = SECTIONS[0]; for (const e of SECTIONS) if (e[0].getBoundingClientRect().top <= y) c = e; return c; }
  function frame() {
    const prev = sy; sy += (scrollY - sy) * .075;
    const v = sy - prev;
    if (Math.abs(v) > .05) dir = v > 0 ? 1 : -1;
    k += (Math.min(1, Math.abs(v) / 14) - k) * .06;                                // trail strength: 0 at rest, grows while moving
    const S = size();
    stars.forEach((el, i) => {
      const s = sy - dir * i * STEP * k, [n, f] = phase(s), hop = Math.sin(Math.PI * f);
      const x = posX(s) - S / 2, y = (s + posY(s)) - sy - S / 2 - 70 * hop;
      const rot = 360 * n + 360 * ease(f) - 14, sc = 1 + .22 * hop;
      el.style.width = S + "px"; el.style.height = (S * .97) + "px";
      el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(1) + "deg) scale(" + sc.toFixed(3) + ")";
      el.style.opacity = i === 0 ? 1 : Math.max(0, .95 * (1 - i / N) * Math.min(1, k * 2.2)).toFixed(3);
    });
    const c = colorsFor(innerHeight * .55);
    if (c[1] !== cur) { cur = c[1]; wrap.style.setProperty("--star", c[1]); wrap.style.setProperty("--trail", c[2]); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
