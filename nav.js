/* the bar only exists once the page is scrolled; at the very top the logo and links sit free on the page */
(() => {
  const nav = document.querySelector(".nav"); if (!nav) return;
  const set = () => nav.classList.toggle("is-top", scrollY < 12);
  addEventListener("scroll", set, { passive: true }); set();
})();
