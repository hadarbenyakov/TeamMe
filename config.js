/* CONTACT_EMAIL: where quiz and contact-form answers are sent.
   PUBLIC_EMAIL: the address shown on the site (footer, contact page). */
const CONTACT_EMAIL = "Eshed@teamme.io";
const PUBLIC_EMAIL = "team@teamme.io";
if (PUBLIC_EMAIL) addEventListener("DOMContentLoaded", () => {
  const fm = document.getElementById("foot-mail");
  if (!fm) return;
  fm.textContent = PUBLIC_EMAIL; fm.href = "mailto:" + PUBLIC_EMAIL; fm.hidden = false;
  const d = document.getElementById("direct"); if (d) { document.getElementById("direct-mail").textContent = PUBLIC_EMAIL; d.hidden = false; }
});
