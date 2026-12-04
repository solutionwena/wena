# Executed by build.py: Content hub + publication detail template
CHEAD = ""
sk = "".join('<div class="skel"></div>' for _ in range(3))
body = hero("Content & Updates","Insights, news, articles and updates from the WENA team.",13) + f'''<section class="sec"><div class="wrap">
<div class="filters" id="filters" role="group" aria-label="Filter by category"></div>
<div class="cgrid" id="grid" aria-busy="true" aria-live="polite">{sk}</div><p class="cstate" id="state" hidden></p></div></section>''' + cta("Want to work with WENA?","Tell us about your idea and let’s build something meaningful.","Let’s Talk")
c = head("Content & Updates | Insights, News, Blog — WENA","Insights, news, blog articles and product updates from WENA.","content.html").replace("</head>", CHEAD + "</head>") + header("content") + body + footer().replace('<script src="js/motion.js"></script>','<script src="js/motion.js"></script><script type="module" src="js/content.js"></script>')
open("content.html","w",encoding="utf-8").write(c)
# Publication template: served at /content/<slug>-<id> (the Cloud Function injects <!--META--> tags)
p = head("Publication | WENA","WENA publication.","content.html").replace('<link rel="preconnect"','<base href="/"><!--META--><link rel="preconnect"',1).replace('<meta property="og:type" content="website"><meta property="og:site_name" content="WENA"><meta property="og:title" content="Publication | WENA"><meta property="og:description" content="WENA publication."><meta property="og:url" content="https://[OFFICIAL-WEBSITE-URL]/content.html">','')
p = p.replace('<a class="skip" href="#main">Skip to content</a>','').replace("</head>", CHEAD + "</head>")
pb = '<div class="pwrap" id="pub" aria-live="polite"><div class="skel" style="aspect-ratio:16/9"></div></div>'
p += header("content") + pb + footer().replace('<script src="js/motion.js"></script>','<script src="js/motion.js"></script><script type="module" src="js/publication.js"></script>')
open("publication.html","w",encoding="utf-8").write(p)
