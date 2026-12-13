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
  if (reduce || !sticky) { words.forEach(w => w.classList.add("is-lit")); return; }
  const r = stateScene.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
  const n = Math.round(clamp((p - 0.04) / 0.8) * words.length);
  words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
}
addEventListener("scroll", stateFrame, { passive: true }); addEventListener("resize", stateFrame); stateFrame();

/* ---------- client logos (Riskified: the supplied file is Gong's, so text until the right one arrives) ---------- */
const LOGOS = [["Gong","gong.svg"],["DIG","dig-white.svg"],["Orca Security","orca-white.png"],["Tenable","tenable-white.png"],["monday.com","monday.svg"],["Playtika","playtika.png"],["SysAid","sysaid-white.svg"],["Cellebrite","cellebrite.svg"],["HiBob","hibob.png"],["Justt","justt.svg"],["Riskified",null],["Claroty","claroty-crop.png"],["CaPow","capow.svg"],["Mend","mend.svg"],["aiOla","aiola-white.png"],["Connecteam","connecteam.svg"],["Imperva & Thales","imperva-thales.png"],["Payoneer","payoneer-white.png"]];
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

/* ---------- figures strip ---------- */
{
  const one = Array.from({ length: 8 }, () => `<img src="brand/figure-strip.svg" alt="">`).join("");
  endless(document.getElementById("strip-track"), one, one);
}

/* ---------- when people call us: scroll swaps the two messages ---------- */
const sceneWhen = document.querySelector(".when");
const mailEl = sceneWhen.querySelector(".mail"), chatEl = sceneWhen.querySelector(".chat");
const [tTo, tSub, tBody] = mailEl.querySelectorAll(".type"), [tQ] = chatEl.querySelectorAll(".type");
const chip = mailEl.querySelector(".mail__chip"), reply = chatEl.querySelector(".chat__reply");
const ease = t => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => clamp((p - a) / (b - a));
function typeTo(el, t) {
  const full = el.dataset.text, n = Math.round(clamp(t) * full.length);
  if (el.textContent.length !== n) el.textContent = full.slice(0, n);
  el.classList.toggle("is-typing", t > 0 && t < 1);
}
/* reserve the chip's final width so the marker never moves the text */
const sizeChip = () => { const t = tTo.textContent; chip.style.width = ""; tTo.textContent = tTo.dataset.text; chip.style.width = chip.offsetWidth + "px"; tTo.textContent = t; };
sizeChip(); addEventListener("resize", sizeChip); if (document.fonts) document.fonts.ready.then(sizeChip);
const stackLive = () => !reduce && getComputedStyle(sceneWhen.querySelector(".when__stick")).position === "sticky";
function whenFrame() {
  if (!stackLive()) {
    [tTo, tSub, tBody, tQ].forEach(e => e.textContent = e.dataset.text);
    chip.style.setProperty("--m", "100%"); mailEl.removeAttribute("style"); chatEl.removeAttribute("style"); return;
  }
  const r = sceneWhen.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
  /* 0.00-0.38 the email writes itself, 0.38-0.52 it flips away and the chat swings in, 0.52-0.92 chat writes, reply pops */
  chip.style.setProperty("--m", ease(seg(p, 0.02, 0.07)) * 100 + "%"); typeTo(tTo, seg(p, 0.06, 0.11)); typeTo(tSub, seg(p, 0.12, 0.2)); typeTo(tBody, seg(p, 0.21, 0.36));
  const s = ease(seg(p, 0.4, 0.54));
  mailEl.style.transform = `translate3d(${s * 120}%,${-s * 8}%,0) rotate(${s * 24}deg) scale(${1 - s * 0.15})`;
  mailEl.style.opacity = String(1 - clamp((s - 0.55) / 0.45));
  mailEl.style.zIndex = s < 0.5 ? 2 : 1;
  const c = ease(seg(p, 0.44, 0.6)), over = Math.sin(c * Math.PI) * 4;
  chatEl.style.transform = `translate3d(${(1 - c) * 120}%,${(1 - c) * 8}%,0) rotate(${(1 - c) * 24 - over}deg) scale(${0.85 + c * 0.15})`;
  chatEl.style.opacity = String(clamp(c * 2));
  chatEl.style.zIndex = c > 0.5 ? 3 : 0;
  typeTo(tQ, seg(p, 0.6, 0.8));
  const k = ease(seg(p, 0.84, 0.92));
  reply.style.opacity = String(k); reply.style.transform = `translateY(${(1 - k) * 14}px) scale(${0.9 + k * 0.1})`;
}
addEventListener("scroll", whenFrame, { passive: true }); addEventListener("resize", whenFrame); whenFrame();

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
  const timers = new WeakMap();
  const hit = el => {
    if (!el || el.tagName !== "I" || !el.parentNode.classList.contains("stories__px")) return;
    el.classList.add("gone"); clearTimeout(timers.get(el));
    timers.set(el, setTimeout(() => el.classList.remove("gone"), 2000));         // touching is enough: it shrinks fully, comes back after 2s
  };
  let lx = null, ly = null;
  addEventListener("pointermove", e => {
    const x = e.clientX, y = e.clientY, n = lx === null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / 12));
    for (let k = 1; k <= n; k++) hit(document.elementFromPoint(lx === null ? x : lx + (x - lx) * k / n, ly === null ? y : ly + (y - ly) * k / n));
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


/* ---------- story cards with film previews: loop silently while on screen ---------- */
document.querySelectorAll(".card__video").forEach(v => {
  const play = () => { if (v.preload === "none") v.preload = "auto"; const p = v.play(); if (p) p.catch(() => {}); };
  if (reduce) return;                       // reduced motion: keep the still cover
  if (!("IntersectionObserver" in window)) { play(); return; }
  new IntersectionObserver(([e]) => e.isIntersecting ? play() : v.pause(), { threshold: 0.25 }).observe(v);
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
    });
    const cells = boxes.flatMap(([b]) => [...b.querySelectorAll("i")]).map(el => ({ el, row: parseInt(el.style.gridRow) }));
    const rows = Math.max(...cells.map(c => c.row));
    cells.forEach(c => c.el.classList.add("on", "still"));          // there from the start, no build-up
    if (!reduce) {
      let level = rows;
      // once built, keep it alive: a few pixels shrink away and pop back in all the time
      setInterval(() => {
        if (level < rows) return;
        for (let k = 0; k < 3; k++) { const c = cells[Math.floor(rnd() * cells.length)].el; c.classList.add("gone"); setTimeout(() => c.classList.remove("gone"), 900 + rnd() * 900); }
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
