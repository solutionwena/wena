# Executed by build.py: Content hub ONLY.
# publication.html is now a hand-maintained file and is NEVER regenerated here.
CHEAD = ""
sk = "".join('<div class="skel"></div>' for _ in range(3))
body = hero("Content & Updates","Insights, news, articles and updates from the WENA team.",13) + f'''<section class="sec"><div class="wrap">
<div class="filters" id="filters" role="group" aria-label="Filter by category"></div>
<div class="cgrid" id="grid" aria-busy="true" aria-live="polite">{sk}</div><p class="cstate" id="state" hidden></p></div></section>''' + '''<section class="sec soft" id="x-feed"><div class="wrap"><div class="sechead rv"><span class="eyebrow">Follow us on X</span><h2>Latest posts</h2></div>
<div class="xwrap"><a class="twitter-timeline" data-height="640" data-dnt="true" href="https://x.com/wena_solution?ref_src=twsrc%5Etfw">Posts by wena_solution</a></div>
<p class="muted xnote">Not loading? <a class="link" href="https://x.com/wena_solution" target="_blank" rel="noopener">Open @wena_solution on X</a></p></div></section>''' + cta("Want to work with WENA?","Tell us about your idea and let’s build something meaningful.","Let’s Talk")
c = head("Content & Updates | Insights, News, Blog — WENA","Insights, news, blog articles and product updates from WENA.","content.html").replace("</head>", CHEAD + "</head>") + header("content") + body + footer().replace('<script src="js/pwa.js"></script>','<script src="js/pwa.js"></script><script type="module" src="js/content.js"></script><script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>')
open("content.html","w",encoding="utf-8").write(c)

# NOTE: publication.html is intentionally NOT generated here.
# It is a static, hand-maintained file at the repo root, served by Firebase Hosting
# via the rewrite /content/** -> /publication.html (see firebase.json).
# The Cloud Function meta-injection mentioned in older comments is no longer used.