/* Team Me — landing. PRODUCTION: set CONTACT_EMAIL to the approved address before publishing. */
const CONTACT_EMAIL = ""; // not connected yet

const root = document.documentElement;
root.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- hero headline, letter by letter ---------- */
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const heroT = document.getElementById("hero-title");
heroT.setAttribute("aria-label", heroT.textContent);
{ let i = 0; heroT.innerHTML = heroT.textContent.split(" ").map(w => `<span class="wd" aria-hidden="true">${[...w].map(ch => `<span class="ch" style="--i:${i++};--r:${Math.round(rnd() * 30 - 15)}deg">${ch}</span>`).join("")}</span>`).join(" "); }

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
const LOGOS = [["Gong","gong.svg"],["DIG","dig-white.svg"],["Orca Security","orca-white.png"],["Tenable","tenable-white.png"],["SysAid","sysaid-white.svg"],["Cellebrite","cellebrite.svg"],["HiBob","hibob.png"],["Justt","justt.svg"],["Riskified",null],["Claroty","claroty-crop.png"],["CaPow","capow.svg"],["Mend","mend.svg"],["aiOla","aiola-white.png"],["Connecteam","connecteam.svg"],["Imperva & Thales","imperva-thales.png"],["Payoneer","payoneer-white.png"]];
const esc0 = s => s.replace(/&/g, "&amp;");
const logoSet = copy => LOGOS.map(([n, f]) =>
  `<li${copy ? ' aria-hidden="true"' : ""}>${f ? `<img src="clients/logos/${f}" alt="${copy ? "" : esc0(n)}">` : `<span class="word">${esc0(n)}</span>`}</li>`).join("");
document.getElementById("logos").innerHTML = logoSet(false) + logoSet(true);

/* ---------- figures strip ---------- */
document.getElementById("strip-track").innerHTML = Array.from({ length: 24 }, () => `<img src="brand/figure-strip.svg" alt="">`).join("");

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
const stackLive = () => !reduce && getComputedStyle(sceneWhen.querySelector(".when__stick")).position === "sticky";
function whenFrame() {
  if (!stackLive()) {
    [tTo, tSub, tBody, tQ].forEach(e => e.textContent = e.dataset.text);
    chip.classList.add("is-done"); mailEl.removeAttribute("style"); chatEl.removeAttribute("style"); return;
  }
  const r = sceneWhen.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
  /* 0.00-0.38 the email writes itself, 0.38-0.52 it flips away and the chat swings in, 0.52-0.92 chat writes, reply pops */
  typeTo(tTo, seg(p, 0.02, 0.07)); chip.classList.toggle("is-done", p > 0.07); typeTo(tSub, seg(p, 0.08, 0.16)); typeTo(tBody, seg(p, 0.17, 0.34));
  const s = ease(seg(p, 0.4, 0.54));
  mailEl.style.transform = `translate3d(${-s * 120}%,${-s * 8}%,0) rotate(${-s * 24}deg) scale(${1 - s * 0.15})`;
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

/* ---------- stories: pixel staircase builds itself, then a few pixels twinkle ---------- */
const pxBox = document.getElementById("stories-px");
{
  const N = 14, cells = [], taken = new Set();
  const add = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N || taken.has(x + "," + y)) return; taken.add(x + "," + y); cells.push([x, y]); };
  for (let y = 5; y < N; y++) for (let x = 12 - (y - 5); x < N; x++) {
    const edge = x - (12 - (y - 5)) < 2;                 // keep the diagonal edge solid
    if (edge || rnd() > 0.14) add(x, y);                 // a few holes inside
  }
  for (let k = 0; k < 11; k++) {                         // loose pixels drifting off the edge
    const y = 1 + Math.floor(rnd() * 7), x = 12 - (y - 5) - 2 - Math.floor(rnd() * 3);
    add(x, y);
  }
  pxBox.innerHTML = cells.map(([x, y]) => `<i style="grid-column:${x + 1};grid-row:${y + 1};--d:${((N - 1 - x) + (N - 1 - y)) * 38}ms;--t:${(1.5 + rnd() * 3).toFixed(2)}s" class="${rnd() < 0.22 ? "tw" : ""}"></i>`).join("");
  if (reduce || !("IntersectionObserver" in window)) pxBox.classList.add("in");
  else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { pxBox.classList.add("in"); o.disconnect(); } }), { threshold: 0.2 }).observe(pxBox);
}

/* ---------- footer word fills the width exactly ---------- */
const fw = document.getElementById("foot-word"), fws = fw.firstElementChild;
function fitWord() {
  fw.style.fontSize = "100px";
  const avail = fw.parentElement.clientWidth - parseFloat(getComputedStyle(fw.parentElement).paddingLeft) * 2;
  fw.style.fontSize = (100 * avail / fws.getBoundingClientRect().width).toFixed(2) + "px";
}
addEventListener("resize", fitWord); (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWord); fitWord();

/* ---------- in-page links ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const id = a.getAttribute("href").slice(1), el = document.getElementById(id);
  if (!el) return; e.preventDefault();
  scrollTo({ top: id === "top" ? 0 : el.getBoundingClientRect().top + scrollY, behavior: reduce ? "auto" : "smooth" });
}));

/* ---------- cases ---------- */
const SOON = "Full story coming soon.";
const CASES = {
  act: { tags: ["ACT Security", "Case study"], title: "ACT Security", facts: [["The company", "Cloud security that removes excess access across the cloud, so attackers have fewer paths in."], ["The story", SOON]], decision: "", prefill: "Something like the ACT Security project." },
  bay: { tags: ["Bay", "Case study"], title: "Bay", facts: [["The company", "A security platform for the AI agents, plugins and extensions now running across a company’s devices and cloud."], ["The story", SOON]], decision: "", prefill: "Something like the Bay project." },
  yad2: { tags: ["Yad2", "Case study"], title: "Yad2", facts: [["The company", "Israel’s marketplace for homes, cars, jobs and second-hand everything."], ["The story", SOON]], decision: "", prefill: "Something like the Yad2 project." },
  orca: { tags: ["Orca AI", "Case study"], title: "Orca AI", facts: [["The company", "AI-powered vision for ship crews, and insights for the teams who run fleets from shore."], ["The story", SOON]], decision: "", prefill: "Something like the Orca AI project." },
  hibob: {
    tags: ["HiBob", "Employer brand & culture", "Office Spotlights"],
    title: "HiBob has people in a lot of cities. We asked every office the same questions.",
    facts: [
      ["The moment", "A company with offices in many cities, and an eleventh birthday to mark."],
      ["Who it had to reach", "Candidates in each city, and HiBob’s own people."],
      ["Our angle", "One format, office by office: a city cover, then employees answering the same questions in their own words."],
      ["What Team Me did", "Office Spotlight photography and carousels, and the 11 years film."]
    ],
    decision: "Same questions in every city. The answers change by city, so the series does the comparing.",
    prefill: "Something like the HiBob Office Spotlights."
  }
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
document.getElementById("case-contact").addEventListener("click", () => { const pre = CASES[currentCase]?.prefill; lastTrigger = null; closeCase(); goContact(pre); });
document.addEventListener("click", e => { const t = e.target.closest("[data-case]"); if (t) { e.preventDefault(); openCase(t.dataset.case, t); } });

/* ---------- contact ---------- */
const what = document.getElementById("f-what");
function goContact(prefill) {
  if (prefill && !what.value.trim()) what.value = prefill + " ";
  scrollTo({ top: document.getElementById("contact").getBoundingClientRect().top + scrollY, behavior: reduce ? "auto" : "smooth" });
  setTimeout(() => document.getElementById("f-name").focus({ preventScroll: true }), reduce ? 0 : 700);
}
if (CONTACT_EMAIL) { const fm = document.getElementById("foot-mail"); fm.textContent = CONTACT_EMAIL; fm.href = "mailto:" + CONTACT_EMAIL; fm.hidden = false; document.getElementById("foot-div").hidden = false; document.getElementById("direct-mail").textContent = CONTACT_EMAIL; document.getElementById("direct").hidden = false; }
const form = document.getElementById("contact-form"), status = document.getElementById("form-status");
form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (!d.name.trim() || !d.what.trim()) { status.textContent = "Add your name and a line about what’s coming up."; (!d.name.trim() ? form.name : form.what).focus(); return; }
  if (!CONTACT_EMAIL) { status.textContent = "Preview only: the studio’s contact address isn’t connected yet, so nothing was sent."; return; }
  const subject = `New project${d.company ? " · " + d.company : ""}`;
  const body = `${d.what}\n\nDate: ${d.date || "—"}\n\n${d.name}${d.company ? ", " + d.company : ""}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  status.textContent = `Your email app should open with the message ready. If it doesn’t, write to ${CONTACT_EMAIL}.`;
});
