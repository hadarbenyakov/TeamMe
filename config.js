/* PRODUCTION: set CONTACT_EMAIL to the approved studio address before publishing. */
const CONTACT_EMAIL = ""; // not connected yet
if (CONTACT_EMAIL) addEventListener("DOMContentLoaded", () => {
  const fm = document.getElementById("foot-mail");
  if (!fm) return;
  fm.textContent = CONTACT_EMAIL; fm.href = "mailto:" + CONTACT_EMAIL; fm.hidden = false;
  document.getElementById("foot-div").hidden = false;
  const d = document.getElementById("direct"); if (d) { document.getElementById("direct-mail").textContent = CONTACT_EMAIL; d.hidden = false; }
});
