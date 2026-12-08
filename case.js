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

/* more projects carousel: arrows, click on a side card, or swipe/keys */
{
  const track = document.getElementById("more-track"); if (track) {
    const items = [...track.children], n = items.length; let cur = 0;
    const place = () => items.forEach((it, i) => {
      let o = ((i - cur) % n + n) % n; if (o > n / 2) o -= n;           // -1, 0, 1 ... shortest way round
      const a = Math.abs(o);
      it.classList.toggle("is-on", o === 0);
      it.style.transform = `translateX(calc(-50% + ${o * 58}%)) rotate(${o * 7}deg) scale(${1 - a * .14})`;
      it.style.zIndex = String(10 - a); it.style.opacity = a > 1 ? 0 : 1;
      it.querySelector("a").tabIndex = o === 0 ? 0 : -1;
    });
    const go = d => { cur = (cur + d + n) % n; place(); };
    document.getElementById("more-prev").addEventListener("click", () => go(-1));
    document.getElementById("more-next").addEventListener("click", () => go(1));
    items.forEach((it, i) => it.addEventListener("click", e => { if (!it.classList.contains("is-on")) { e.preventDefault(); cur = i; place(); } }));
    let sx = null; track.addEventListener("pointerdown", e => { sx = e.clientX; });
    track.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(e.clientX < sx ? 1 : -1); sx = null; });
    place();
  }
}
