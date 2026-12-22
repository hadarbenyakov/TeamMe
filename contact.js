document.documentElement.classList.add("js");
const what = document.getElementById("f-what");
const about = new URLSearchParams(location.search).get("about");
if (about) what.value = about + " ";
const form = document.getElementById("contact-form"), status = document.getElementById("form-status");
form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (!d.name.trim() || !d.what.trim() || !/\S+@\S+\.\S+/.test(d.email || "")) { status.textContent = "Add your name, a valid email and a line about what’s coming up."; (!d.name.trim() ? form.name : !/\S+@\S+\.\S+/.test(d.email || "") ? form.email : form.what).focus(); return; }
  if (!CONTACT_EMAIL) { status.textContent = "Preview only: the studio’s contact address isn’t connected yet, so nothing was sent."; return; }
  const subject = `New project${d.company ? " · " + d.company : ""}`;
  const body = `${d.what}\n\nLooking for: ${d.need || "—"}\nCompany size: ${d.size || "—"}\nStart: ${d.when || "—"}\n\n${d.name}${d.company ? ", " + d.company : ""}\n${d.email}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  status.textContent = `Your email app should open with the message ready. If it doesn’t, write to ${PUBLIC_EMAIL}.`;
});
