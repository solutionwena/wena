// Contact form: saves the message to the Realtime Database (always) and e-mails it to WENA via FormSubmit.
// Cloud Functions are NOT used (GitHub Pages has no backend, so /api/contact never existed there).
import { db, ref, push, serverTimestamp } from "./fb.js";
const TO = "solutionwena@gmail.com";
const f = document.getElementById("contact-form"), T0 = Date.now();
if (f) {
  const st = document.getElementById("form-status"), re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const chk = (fl) => { const i = fl.querySelector("input,select,textarea"), v = i.value.trim(); let ok = true;
    if (i.required && !v) ok = false; if (ok && i.type === "email" && !re.test(v)) ok = false;
    fl.classList.toggle("bad", !ok); i.setAttribute("aria-invalid", !ok); return ok; };
  f.querySelectorAll(".fld").forEach((fl) => fl.querySelector("input,select,textarea").addEventListener("blur", () => chk(fl)));
  const say = (t) => { st.className = "status show"; st.textContent = t; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); let all = true, first = null;
    f.querySelectorAll(".fld").forEach((fl) => { if (!chk(fl)) { all = false; first = first || fl; } });
    if (!all) { say("Please correct the highlighted fields before sending."); first.querySelector("input,select,textarea").focus(); return; }
    const g = (k) => (f.elements[k]?.value || "").trim();
    if (g("website")) return say("Thank you. Your message has been sent to the WENA team.");          // honeypot
    if (Date.now() - T0 < 2500) return say("Please take a moment to fill in the form.");
    const m = { name: g("name").slice(0, 100), email: g("email").slice(0, 200), company: g("company").slice(0, 120), subject: g("subject").slice(0, 150), service: g("service").slice(0, 80), message: g("message").slice(0, 5000) };
    if ((m.message.match(/https?:\/\//g) || []).length > 3) return say("Too many links in the message.");
    const btn = f.querySelector("[type=submit]"); btn.disabled = true; say("Sending…");
    let saved = false, mailed = false;
    try { await push(ref(db, "contactMessages"), { ...m, createdAt: serverTimestamp() }); saved = true; } catch (err) { console.error("[contact] database", err); }
    try {
      const r = await fetch("https://formsubmit.co/ajax/" + TO, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...m, _subject: "[WENA Contact] " + m.subject, _replyto: m.email, _template: "table", _captcha: "false" }) });
      const j = await r.json().catch(() => ({})); mailed = r.ok && String(j.success) === "true"; if (!mailed) console.warn("[contact] email", j);
    } catch (err) { console.error("[contact] email", err); }
    if (mailed) say("Thank you. Your message has been sent to the WENA team.");
    else if (saved) say("Thank you. Your message has been received by the WENA team.");
    else say("Sorry, your message could not be sent. Please email us directly at " + TO + ".");
    if (mailed || saved) f.reset();
    btn.disabled = false;
  });
}
