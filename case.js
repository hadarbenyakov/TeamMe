/* Case page: video player. Short loops autoplay; the films open in a player. */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dlg = document.getElementById("player"), vid = document.getElementById("player-video"), ttl = document.getElementById("player-title");
let lastTrigger = null;

document.addEventListener("click", e => {
  const b = e.target.closest(".film"); if (!b) return;
  lastTrigger = b;
  ttl.textContent = b.dataset.title || "";
  dlg.classList.toggle("is-vertical", b.dataset.vertical === "1");
  vid.src = b.dataset.file; vid.poster = b.querySelector("img")?.src || "";
  dlg.showModal(); vid.play().catch(() => {});
});
const close = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener("close", () => { vid.pause(); vid.removeAttribute("src"); vid.load(); lastTrigger?.focus({ preventScroll: true }); });
dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
document.getElementById("player-close").addEventListener("click", close);

if (reduce) document.querySelectorAll(".bts video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); });
