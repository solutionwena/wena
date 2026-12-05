/* WENA — PWA registration + first-visit Terms of Use consent. Loaded on every public page. */
(function () {
  var d = document, KEY = "wena_terms_accepted", VER = "2026-12";
  /* ---- Service worker (needs https or localhost) ---- */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  /* ---- Terms consent (first visit only; not shown on the legal pages themselves) ---- */
  var p = location.pathname;
  if (/\/(terms|privacy-policy|offline)\.html$/.test(p)) return;
  try { if (localStorage.getItem(KEY) === VER) return; } catch (e) {}
  var css = "#tc{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.82);display:grid;place-items:center;padding:20px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Montserrat,system-ui,Arial,sans-serif}" +
    "#tc .tcb{background:#fff;color:#000;max-width:520px;width:100%;padding:clamp(24px,5vw,40px);max-height:92vh;overflow:auto}" +
    "#tc .tcl{font-family:ABNES,Montserrat,sans-serif;letter-spacing:.14em;font-size:1.6rem;margin:0 0 14px}" +
    "#tc h2{font-size:1.35rem;margin:0 0 .6em;line-height:1.2}#tc p{margin:0 0 1em;line-height:1.6;font-size:.95rem;color:#333}#tc a{text-decoration:underline;font-weight:600}" +
    "#tc .tcr{display:flex;gap:12px;flex-wrap:wrap;margin-top:1.4em}" +
    "#tc button{font:inherit;font-weight:600;padding:13px 26px;border:1px solid #000;cursor:pointer;background:#fff;color:#000}#tc button.ok{background:#000;color:#fff}#tc button:hover,#tc button:focus-visible{outline:2px solid #000;outline-offset:2px}" +
    "#tc .tcn{display:none;color:#b00020;font-size:.9rem;margin-top:1em}";
  function show() {
    if (d.getElementById("tc")) return;
    var st = d.createElement("style"); st.textContent = css; d.head.appendChild(st);
    var w = d.createElement("div"); w.id = "tc"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "tct");
    w.innerHTML = '<div class="tcb"><p class="tcl">WENA</p><h2 id="tct">Terms of Use</h2>' +
      '<p>Before you continue, please read and accept our <a href="terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a> and our <a href="privacy-policy.html" target="_blank" rel="noopener">Privacy Policy</a>. ' +
      'By continuing you agree to use this website in accordance with them.</p>' +
      '<div class="tcr"><button type="button" class="ok" id="tc-ok">I accept</button><button type="button" id="tc-no">Decline</button></div>' +
      '<p class="tcn" id="tc-msg" role="alert">You need to accept the Terms of Use to access this website.</p></div>';
    d.body.appendChild(w); d.body.classList.add("lock");
    var ok = d.getElementById("tc-ok"); ok.focus();
    ok.addEventListener("click", function () {
      try { localStorage.setItem(KEY, VER); } catch (e) {}
      w.remove(); d.body.classList.remove("lock");
    });
    d.getElementById("tc-no").addEventListener("click", function () { d.getElementById("tc-msg").style.display = "block"; ok.focus(); });
    w.addEventListener("keydown", function (e) {                                  // keep focus inside the dialog
      if (e.key !== "Tab") return;
      var f = w.querySelectorAll("a,button"), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  /* show once the splash animation has left */
  var ldr = d.getElementById("ldr");
  if (ldr && !ldr.classList.contains("done")) { var t = setTimeout(show, 3200); d.addEventListener("wena:ready", function () { clearTimeout(t); setTimeout(show, 250); }, { once: true }); }
  else setTimeout(show, 300);
})();
