document.documentElement.classList.add("js");
const what = document.getElementById("f-what");
const about = new URLSearchParams(location.search).get("about");
if (about) what.value = about + " ";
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
