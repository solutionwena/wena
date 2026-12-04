#!/usr/bin/env python3
"""Builds the single-file admin.html (CSS + JS + font inline) from css/admin.css, js/*.js. Run from project root: python3 scripts/bundle_admin.py"""
import re, base64
r = lambda p: open(p, encoding="utf-8").read()
css = r("css/admin.css"); cfg = re.sub(r"^//.*\n", "", r("js/firebase-config.js"), flags=re.M)
strip = lambda s: re.sub(r'^import[\s\S]*?from\s+"[^"]+";\s*$', "", s, flags=re.M)
fb = re.sub(r"^export \{[^}]*\};\s*$", "", strip(r("js/fb.js")), flags=re.M)
body = "\n".join(x.replace("export const", "const") for x in (cfg, fb, strip(r("js/admin.js"))))
head = """import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, get, set, update, push, remove, onValue, query, orderByChild, equalTo, limitToLast, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
"""
font = base64.b64encode(open("assets/fonts/abnes.otf", "rb").read()).decode()
ff = '@font-face{font-family:"ABNES";src:url(data:font/otf;base64,' + font + ') format("opentype");font-display:swap}\n'
h = r("scripts/admin.template.html")
h = h.replace('<link rel="stylesheet" href="/css/admin.css">', "<style>\n" + ff + css + "\n</style>")
h = h.replace('<script type="module" src="/js/admin.js"></script>', '<script type="module">\n/* ====== WENA ADMIN: Firebase and imgbb configuration are at the top of this script ====== */\n' + head + body + "\n</script>")
open("admin.html", "w", encoding="utf-8").write(h); print("admin.html", len(h) // 1024, "KB")
