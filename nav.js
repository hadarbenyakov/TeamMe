/* the bar only exists once the page is scrolled; at the very top the logo and links sit free on the page */
(() => {
  const nav = document.querySelector(".nav"); if (!nav) return;
  const set = () => nav.classList.toggle("is-top", scrollY < 12);
  addEventListener("scroll", set, { passive: true }); set();
})();

/* logo: the star turns once on click */
(() => {
  const logo = document.querySelector(".nav__logo"), star = document.querySelector(".nav__logo .logo-star");
  if (!logo || !star) return;
  logo.addEventListener("click", () => {
    star.classList.remove("spin"); void star.getBoundingClientRect();
    star.classList.add("spin");
  });
  star.addEventListener("animationend", () => star.classList.remove("spin"));
})();
