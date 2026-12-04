# Executed by build.py (shares head/header/footer/cta/art/AR helpers)
IMG = "assets/images/site/"
PNAMES = ["Cover","About us","Who we are","Our values","What drives us","What we do","Creating digital solutions","Our products","WENA Book & WENA Tickets","Our approach","From ideas to reality","Our global vision","Built for everyone","Let’s connect","Thank you"]
VALS = [("Innovation","Exploring new possibilities."),("Accessibility","Making technology available to everyone."),("Simplicity","Making complex things easier."),("Reliability","Building technology people can trust."),("Excellence","Striving for quality in everything we create."),("Ambition","Thinking beyond boundaries.")]

vals = "".join(f'<div class="vcard" data-anim="up" style="--d:{i*70}ms"><span class="vn">0{i+1}</span><h3>{a}</h3><p>{b}</p><i class="vbar"></i></div>' for i,(a,b) in enumerate(VALS))
gal = "".join(f'<button class="pcard" type="button" data-i="{i}" aria-label="Open page {i+1}: {E(n)}" data-anim="up" style="--d:{(i%4)*80}ms"><span class="pt"><img src="assets/images/profile/p-{i+1:02d}.jpg" alt="Company profile page {i+1}: {E(n)}" loading="lazy" width="1100" height="619"><span class="gl"></span></span><span class="pc"><b>{i+1:02d}</b>{E(n)}</span></button>' for i,n in enumerate(PNAMES))

body = f'''
<section class="ab-hero" id="top"><div class="ab-bg" data-parallax="0.25" style="background-image:url({IMG}cover.jpg)"></div><div class="ab-glow" aria-hidden="true"></div>
<div class="wrap"><span class="eyebrow">About WENA</span><h1 class="sw">A vision beyond technology.</h1><p class="lead" data-anim="up" style="--d:300ms">{WHO}</p><div class="actions" data-anim="up" style="--d:450ms"><a class="btn solid mag" href="#profile">View Company Profile {AR}</a><a class="btn mag" href="#mission">Mission &amp; Vision</a></div></div>
<a class="cue" href="#who" aria-label="Scroll down"><span></span></a></section>

<section class="sec" id="who"><div class="wrap split"><div data-anim="left"><span class="eyebrow">01 — Who we are</span><h2>Technology that simplifies everyday life.</h2><p class="lead">{WHO}</p><p class="muted">{WHO2}</p></div>
<div class="photo" data-anim="clip"><img src="{IMG}man.jpg" alt="A WENA team member smiling, arms crossed" loading="lazy"><span class="tag">WENA</span></div></div></section>

<section class="statement dark"><div class="wrap"><span class="eyebrow">02 — Our story</span><p class="big reveal-words">One vision, multiple products, limitless possibilities.</p><p class="lead" data-anim="up">WENA was born from the ambition to build digital platforms that make life easier and opportunities more accessible.</p></div></section>

<section class="mv" id="mission"><div class="mv-bg" data-parallax="0.15" style="background-image:url({IMG}meeting.jpg)"></div>
<div class="wrap"><span class="eyebrow">03 — Mission &amp; Vision</span><div class="mv-row">
<article class="mv-p" tabindex="0" data-anim="up"><span class="vn">Mission</span><h2>Create. Simplify. Open access.</h2><p>To create innovative digital solutions that simplify life and make opportunities more accessible.</p></article>
<article class="mv-p" tabindex="0" data-anim="up" style="--d:150ms"><span class="vn">Vision</span><h2>A connected world.</h2><p>To contribute to a digitally connected world where technology creates possibilities for everyone.</p></article></div></div></section>

<section class="sec dark values" id="values"><div class="wrap"><div class="sechead" data-anim="up"><span class="eyebrow">04 — Our values</span><h2>What drives us</h2></div><div class="vgrid">{vals}</div></div></section>

<section class="sec"><div class="wrap"><div class="sechead" data-anim="up"><span class="eyebrow">05 — Business model</span><h2>Two complementary divisions</h2></div>
<div class="grid2"><a class="cell" href="products.html" data-anim="up"><span class="cimg" style="background-image:url({IMG}booking.jpg)"></span><span class="num">OUR PRODUCTS</span><h3>Digital Products</h3><p class="muted">WENA’s own platforms, WENA Book and WENA Tickets, created and developed by WENA.</p><span class="link">Explore products</span></a>
<a class="cell" href="services.html" data-anim="up" style="--d:120ms"><span class="cimg" style="background-image:url({IMG}solutions.jpg)"></span><span class="num">OUR SERVICES</span><h3>Digital Services</h3><p class="muted">Technology services and solutions for individuals, startups, businesses and organizations.</p><span class="link">Explore services</span></a></div></div></section>

<section class="world"><div class="world-bg" data-parallax="0.2" style="background-image:url({IMG}people.jpg)"></div><div class="wrap"><span class="eyebrow">06 — Our global vision</span><h2 class="reveal-words">Built for everyone. Designed without borders.</h2><p class="lead" data-anim="up">We envision digital products that transcend geographical boundaries, adapt to different markets and make opportunities accessible to people everywhere.</p><a class="btn mag" href="global-vision.html">Learn more {AR}</a></div></section>

<section class="sec soft" id="profile"><div class="wrap"><div class="sechead" data-anim="up"><span class="eyebrow">07 — Company profile 2026</span><h2>The full company profile</h2><p class="lead">All 15 pages of the WENA company profile. Select a page to view it larger.</p><div class="actions"><a class="btn solid mag" href="assets/wena-company-profile.pdf" download>Download the PDF {AR}</a></div></div>
<div class="pgrid">{gal}</div></div></section>

<div class="plb" id="plb" role="dialog" aria-modal="true" aria-label="Company profile viewer" hidden><button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous page">←</button><img id="plbi" alt=""><button class="nx" aria-label="Next page">→</button><p id="plbc"></p></div>
''' + cta("Explore What WENA Builds.","Discover our products and the services we offer to clients.","Get in Touch")

html_ = head("About WENA | Technology Company & Company Profile 2026","Learn about WENA: who we are, our story, mission, vision, values, business model and the full 2026 company profile.","about.html").replace("</head>",'<link rel="stylesheet" href="css/about.css"></head>') + header("about") + body + footer().replace('<script src="js/motion.js"></script>','<script src="js/motion.js"></script><script src="js/about.js"></script>')
open("about.html","w",encoding="utf-8").write(html_)
