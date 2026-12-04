# Executed by build.py: Content hub ONLY.
# publication.html is now a hand-maintained file and is NEVER regenerated here.
CHEAD = ""
sk = "".join('<div class="skel"></div>' for _ in range(3))
body = hero("Content & Updates","Insights, news, articles and updates from the WENA team.",13) + f'''<section class="sec"><div class="wrap">
<div class="filters" id="filters" role="group" aria-label="Filter by category"></div>
<div class="cgrid" id="grid" aria-busy="true" aria-live="polite">{sk}</div><p class="cstate" id="state" hidden></p></div></section>''' + cta("Want to work with WENA?","Tell us about your idea and let’s build something meaningful.","Let’s Talk")
c = head("Content & Updates | Insights, News, Blog — WENA","Insights, news, blog articles and product updates from WENA.","content.html").replace("</head>", CHEAD + "</head>") + header("content") + body + footer().replace('<script src="js/motion.js"></script>','<script src="js/motion.js"></script><script type="module" src="js/content.js"></script>')
open("content.html","w",encoding="utf-8").write(c)

# NOTE: publication.html is intentionally NOT generated here.
# It is a static, hand-maintained file at the repo root, served by Firebase Hosting
# via the rewrite /content/** -> /publication.html (see firebase.json).
# The Cloud Function meta-injection mentioned in older comments is no longer used.