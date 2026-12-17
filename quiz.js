/* Start-a-project quiz: every "contact" button opens a short quiz (one question a screen, answers are buttons),
   then name, email and company. Without JavaScript the links still go to contact.html. */
(() => {
  const STEPS = [
    { key: "need", q: "What are you looking for?", a: ["A launch video", "Ongoing social content", "Careers & culture page", "Not sure yet"] },
    { key: "size", q: "How big is your company?", a: ["Up to 50", "50–200", "200–1,000", "1,000+"] },
    { key: "when", q: "When would you like to start?", a: ["As soon as possible", "In the next 1–2 months", "Just exploring"] },
  ];
  const STAR = '<svg viewBox="62 0 173 168.5" aria-hidden="true"><path fill="currentColor" d="M142.01 0H154.921L167.347 47.849L212.533 27.7572L220.602 37.8434L190.908 77.4621L234.884 100.217L231.979 112.804L182.517 114.337L192.119 162.832L180.499 168.48L148.465 130.717L116.432 168.48L104.812 162.832L114.414 114.337L64.9517 112.804L62.0469 100.217L106.023 77.4621L76.329 37.8434L84.3979 27.7572L129.584 47.849L142.01 0Z"/></svg>';
  const ARROW = '<svg viewBox="0 0 48 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 10h44M35 1l9 9-9 9"/></svg>';
  const total = STEPS.length + 1;
  const ans = {};
  let step = 0, opener = null;

  const dlg = document.createElement("dialog");
  dlg.className = "quiz";
  dlg.setAttribute("aria-labelledby", "quiz-q");
  dlg.innerHTML = `
    <div class="quiz__card">
      <div class="quiz__top">
        <button type="button" class="quiz__back" aria-label="Back">${ARROW}</button>
        <div class="quiz__bar" aria-hidden="true"><i></i></div>
        <span class="quiz__count" aria-live="polite"></span>
        <button type="button" class="quiz__x" aria-label="Close">&times;</button>
      </div>
      <div class="quiz__body"></div>
    </div>`;
  document.body.appendChild(dlg);
  const body = dlg.querySelector(".quiz__body"), bar = dlg.querySelector(".quiz__bar i"),
        count = dlg.querySelector(".quiz__count"), back = dlg.querySelector(".quiz__back");

  const render = () => {
    bar.style.width = (Math.min(step, total) / total * 100) + "%";
    back.hidden = step === 0 || step > total - 1;
    count.textContent = step < total ? `${step + 1} / ${total}` : "";
    let html;
    if (step < STEPS.length) {
      const s = STEPS[step];
      html = `<h2 class="quiz__q" id="quiz-q">${s.q}</h2><div class="quiz__opts">` +
        s.a.map(o => `<button type="button" class="quiz__opt${ans[s.key] === o ? " is-on" : ""}" data-v="${o}">${o}</button>`).join("") + `</div>`;
    } else if (step === STEPS.length) {
      html = `<h2 class="quiz__q" id="quiz-q">Great. How do we reach you?</h2>
        <form class="quiz__form" novalidate>
          <label><span>Your name</span><input name="name" autocomplete="name" value="${ans.name || ""}" required></label>
          <label><span>Work email</span><input name="email" type="email" autocomplete="email" value="${ans.email || ""}" required></label>
          <label><span>Company</span><input name="company" autocomplete="organization" value="${ans.company || ""}"></label>
          <button class="quiz__send" type="submit">Send to TeamMe ${ARROW}</button>
          <p class="quiz__err" role="alert"></p>
        </form>`;
    } else {
      html = `<div class="quiz__done"><span class="quiz__star">${STAR}</span>
        <h2 class="quiz__q" id="quiz-q">Thanks${ans.name ? ", " + ans.name.split(" ")[0] : ""}! We’ll be in touch soon.</h2>
        <p class="quiz__note">${typeof CONTACT_EMAIL !== "undefined" && CONTACT_EMAIL ? "Your email app should open with everything filled in. Just hit send." : "Preview only: our address isn’t connected yet, so nothing was sent."}</p>
        <button type="button" class="quiz__send quiz__close">Close</button></div>`;
    }
    body.innerHTML = html;
    body.classList.remove("in"); void body.offsetWidth; body.classList.add("in");
    const first = body.querySelector(".is-on, .quiz__opt, input, .quiz__close");
    if (first) first.focus({ preventScroll: true });
  };

  body.addEventListener("click", e => {
    const o = e.target.closest(".quiz__opt");
    if (o) {
      ans[STEPS[step].key] = o.dataset.v;
      body.querySelectorAll(".quiz__opt").forEach(b => b.classList.toggle("is-on", b === o));
      setTimeout(() => { step++; render(); }, 220);
    }
    if (e.target.closest(".quiz__close")) dlg.close();
  });
  body.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, err = f.querySelector(".quiz__err");
    Object.assign(ans, Object.fromEntries(new FormData(f)));
    if (!ans.name.trim()) { err.textContent = "Add your name."; f.name.focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test(ans.email.trim())) { err.textContent = "Add a valid email."; f.email.focus(); return; }
    if (typeof CONTACT_EMAIL !== "undefined" && CONTACT_EMAIL) {
      const subject = `New project${ans.company ? " · " + ans.company : ""}`;
      const text = `Looking for: ${ans.need}\nCompany size: ${ans.size}\nStart: ${ans.when}\n\n${ans.name}${ans.company ? ", " + ans.company : ""}\n${ans.email}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
    step++; render();
  });
  body.addEventListener("input", e => { const err = body.querySelector(".quiz__err"); if (err) err.textContent = ""; });
  back.addEventListener("click", () => { if (step > 0) { step--; render(); } });
  dlg.querySelector(".quiz__x").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("quiz-open");
    if (step > STEPS.length) { step = 0; for (const k in ans) delete ans[k]; }
    if (opener) opener.focus({ preventScroll: true });
  });

  const open = el => {
    opener = el;
    if (step > STEPS.length) step = 0;
    render();
    document.documentElement.classList.add("quiz-open");
    dlg.showModal();
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href="contact.html"]:not(.foot__mail)');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); open(a);
  });
})();
