#!/usr/bin/env python3
"""Generates every WENA page from shared components. Run: python3 build.py"""
import random, html, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://solutionwena.github.io/wena"
E = html.escape

SERVICES = [
 ("digital-product-development","Digital Product Development","From concept to launch, we design and develop digital products that solve real problems and create meaningful experiences.",
  ["Product strategy","Product design","UI/UX design","Web-based product development","Product improvement"],
  ["Ideas that never move beyond a concept","Products built without a clear understanding of users","Experiences that are hard to use or maintain"],
  [("What is digital product development?","It is the process of taking an idea through strategy, design and development until it becomes a usable digital product."),("Can you help improve an existing product?","Product improvement is part of what WENA intends to offer. Tell us about your product through the contact form.")]),
 ("web-software-development","Web & Software Development","We build websites, web applications and customized software solutions tailored to different needs.",
  ["Corporate websites","Business websites","Web applications","Custom software","E-commerce solutions"],
  ["An outdated or missing online presence","Manual processes that need custom tools","Off-the-shelf software that does not fit the need"],
  [("Do you build custom software?","Custom software is one of the services WENA intends to provide. Share your requirements and we will discuss them."),("Can a website be built for a small business?","Yes. Business and corporate websites are part of our service scope.")]),
 ("mobile-application-development","Mobile Application Development","We create mobile applications that connect businesses with users through accessible and functional digital experiences.",
  ["Android applications","iOS applications","Cross-platform applications","Mobile UI/UX","Application maintenance"],
  ["Reaching users where they already are: on their phones","Apps that feel slow or confusing","Maintaining an app after launch"],
  [("Which platforms are covered?","Android, iOS and cross-platform applications are within our intended scope."),("Do you maintain apps after launch?","Application maintenance is part of the offering we intend to provide.")]),
 ("ai-automation","Artificial Intelligence & Automation","We explore the possibilities of artificial intelligence and automation to make processes smarter and more efficient.",
  ["AI-powered applications","AI integration","Business process automation","Intelligent assistants","Workflow optimization"],
  ["Repetitive tasks that consume time","Processes that could be smarter","Uncertainty about where AI genuinely helps"],
  [("Is AI right for every project?","Not always. We start by understanding the need, then assess whether AI or automation is the right tool."),("Can AI be integrated into existing systems?","AI integration is part of the services we intend to offer. Contact us to discuss your context.")]),
 ("digital-innovation","Digital Innovation","We explore new technologies and creative approaches to transform ideas into useful digital opportunities.",
  ["Digital transformation consulting","Technology research","Digital strategy","Innovation projects"],
  ["Not knowing which technologies matter","Difficulty turning ideas into opportunities","Organizations wanting to evolve digitally"],
  [("What is an innovation project?","A structured exploration of a new idea or technology, aimed at turning it into a practical digital opportunity."),("Is this only for large organizations?","No. Individuals, startups, businesses and institutions are all part of our audience.")]),
 ("technology-solutions","Technology Solutions","We develop practical technology solutions designed to address specific business and organizational challenges.",
  ["Technology consulting","Digital infrastructure solutions","Custom integrations","Technical support"],
  ["Systems that do not talk to each other","Unclear technical direction","Lack of reliable technical support"],
  [("Can you connect existing tools together?","Custom integrations are part of our intended scope."),("How do we start?","Send us your challenge through the contact form and we will get back to you.")]),
]
PRODUCTS = {
 "wena-book":("WENA Book","A Smarter Way to Book.","A multi-service booking platform that connects people with establishments and simplifies reservations.",
   "Making a reservation can mean calls, messages and uncertainty. Establishments, in turn, need a simpler way to receive and organize bookings.",
   "WENA Book exists to connect people with establishments and make reservations simpler, across multiple types of services."),
 "wena-tickets":("WENA Tickets","Your Events. Your Tickets. Made Simple.","A digital ticketing platform that makes event access and ticket management simpler for customers and organisers.",
   "Buying, delivering and managing event tickets can be fragmented for customers and organisers alike.",
   "WENA Tickets exists to make event access and ticket management simpler for both sides: people attending, and people organising."),
}
STEPS = [("Understand","Identify real needs."),("Imagine","Explore possibilities."),("Design","Create meaningful experiences."),("Develop","Build functional solutions."),("Improve","Evolve continuously.")]
AR = '<span class="ar" aria-hidden="true">→</span>'

PH = "assets/images/site/"
HERO_S = ["meeting","laptop","devices","solutions","idea","office"]
ALT_S  = ["idea","office","solutions","laptop","globe","meeting"]
PHOTO = {1:"cover",3:"man",20:"booking",21:"people",9:"globe",5:"laptop",6:"devices",7:"approach",8:"globe",12:"people",11:"contact",111:"office",13:"cover",
         40:"meeting",41:"laptop",42:"devices",43:"solutions",44:"idea",45:"office",80:"booking",81:"people",112:"idea",
         90:"booking",91:"booking",92:"booking",93:"people",94:"people",95:"people"}
for _i in range(6): PHOTO[60+_i]=HERO_S[_i]; PHOTO[70+_i]=ALT_S[_i]

def phone(img, tk=False):
    return f'<div class="phone{" tk" if tk else ""}" aria-hidden="true"><span class="ph-notch"></span><img class="ph-img" src="{PH}{img}.jpg" alt="" loading="lazy"><i></i><i class="s"></i><i class="g"></i><i class="g"></i></div>'
PHONE_IMG = {0:["booking","office","meeting"],1:["people","cover","approach"]}

def art(seed, tone=0):
    if seed in PHOTO:
        return f'<img class="pic" src="{PH}{PHOTO[seed]}.jpg" alt="" loading="lazy">'
    return art_svg(seed, tone)

def art_svg(seed, tone=0):
    """Original monochrome architectural composition (inline SVG)."""
    r = random.Random(seed); o = []
    x = 0
    while x < 1000:
        w = r.choice([40,60,80,110,140]); h = r.randint(220,760)
        g = r.choice([18,28,40,56,80,110])
        o.append(f'<rect x="{x}" y="{800-h}" width="{w-4}" height="{h}" fill="rgb({g},{g},{g})"/>')
        for yy in range(800-h+16, 800, r.choice([28,36,48])):
            o.append(f'<line x1="{x}" y1="{yy}" x2="{x+w-4}" y2="{yy}" stroke="rgba(255,255,255,.07)"/>')
        if r.random() < .4: o.append(f'<line x1="{x+w//2}" y1="{800-h}" x2="{x+w//2}" y2="800" stroke="rgba(255,255,255,.14)"/>')
        x += w
    o.append(f'<circle cx="{r.randint(600,900)}" cy="{r.randint(120,300)}" r="{r.randint(90,170)}" fill="none" stroke="rgba(255,255,255,.35)"/>')
    o.append(f'<line x1="0" y1="{r.randint(300,500)}" x2="1000" y2="{r.randint(100,700)}" stroke="rgba(255,255,255,.25)"/>')
    return f'<svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="1000" height="800" fill="#050505"/>{"".join(o)}</svg>'

def head(title, desc, path):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="WENA"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{SITE}/{path}">
<meta name="twitter:card" content="summary"><meta name="theme-color" content="#000000">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-RH7VZ3258M"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("config","G-RH7VZ3258M");</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/responsive.css"><link rel="stylesheet" href="css/motion.css"><link rel="stylesheet" href="css/content.css">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="48x48" href="assets/icons/favicon-48.png"><link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="WENA"><meta name="apple-mobile-web-app-status-bar-style" content="black"></head>
<body><div id="ldr" role="status" aria-label="Loading"><div><b>WENA</b><i></i></div></div><noscript><style>#ldr{{display:none}}</style></noscript><a class="skip" href="#main">Skip to content</a>
'''

def header(cur):
    def a(href, label, key):
        c = ' aria-current="page"' if key == cur else ''
        return f'<li><a class="nl" href="{href}"{c}>{label}</a></li>'
    return f'''<header class="hdr"><div class="wrap"><a class="logo" href="index.html" aria-label="WENA home">WENA</a>
<ul class="nav" aria-label="Main">
{a("index.html","Home","home")}{a("about.html","About Us","about")}{a("services.html","Services","services")}{a("products.html","Products","products")}{a("approach.html","Our Approach","approach")}{a("content.html","Content","content")}{a("contact.html","Contact","contact")}</ul>
<a class="btn cta" href="contact.html">Let’s Talk</a>
<button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mm"><span></span><span></span><span></span></button></div></header>
<div class="mm" id="mm" aria-hidden="true" role="dialog" aria-label="Menu"><div class="mm-top"><a class="logo" href="index.html">WENA</a><button class="mm-close" aria-label="Close menu">×</button></div>
<nav aria-label="Mobile"><ul><li><a href="index.html">Home</a></li><li><a href="about.html">About Us</a></li><li><a href="services.html">Services</a></li><li><a href="products.html">Products</a></li><li><a href="approach.html">Our Approach</a></li><li><a href="content.html">Content</a></li><li><a href="global-vision.html">Our Global Vision</a></li><li><a href="contact.html">Contact</a></li></ul></nav>
<a class="btn solid" href="contact.html">Let’s Talk {AR}</a></div>
<main id="main">
'''

def footer():
    sv = "".join(f'<li><a href="service-{s[0]}.html">{s[1].replace("Artificial Intelligence &amp; Automation","AI & Automation").replace("Artificial Intelligence & Automation","AI & Automation")}</a></li>' for s in SERVICES)
    return f'''</main>
<footer class="ftr"><div class="wrap"><div class="fgrid">
<div><a class="logo" href="index.html">WENA</a><p style="font-weight:600;margin-bottom:.5em">Building digital possibilities.</p><p class="muted" style="max-width:34ch;font-size:.9rem">Creating digital products and developing technology solutions that make possibilities more accessible.</p></div>
<div><h4>Company</h4><ul><li><a href="about.html">About Us</a></li><li><a href="approach.html">Our Approach</a></li><li><a href="content.html">Content &amp; Updates</a></li><li><a href="global-vision.html">Our Global Vision</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>
<div><h4>Services</h4><ul>{sv}</ul></div>
<div><h4>Products</h4><ul><li><a href="wena-book.html">WENA Book</a></li><li><a href="wena-tickets.html">WENA Tickets</a></li></ul></div>
<div><h4>Contact</h4><ul><li><a href="mailto:solutionwena@gmail.com">solutionwena@gmail.com</a></li><li><a href="tel:+25776389163">+257 76389163</a></li><li>Chaussée du Peuple Murundi, Commune Mukaza, Bujumbura</li><li><a href="https://www.instagram.com/wena_solution" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://x.com/wena_solution" target="_blank" rel="noopener">X (Twitter)</a></li></ul></div>
</div><div class="fbot"><span>Copyright © 2026 WENA. All Rights Reserved.</span><span><a href="privacy-policy.html">Privacy Policy</a> &nbsp;|&nbsp; <a href="terms.html">Terms &amp; Conditions</a></span><span>Where Everyone Needs Access.</span></div></div></footer>
<button class="btt" aria-label="Back to top">↑</button><script src="js/main.js"></script><script src="js/motion.js"></script><script src="js/pwa.js"></script></body></html>'''

def hero(h1, lead, seed, short=True, actions=""):
    a_ = art(seed).replace('<img class="pic"','<img class="pic" data-parallax="0.2"')
    return f'''<section class="hero{" short" if short else ""}"><div class="art">{a_}</div><div class="ab-glow" aria-hidden="true"></div><div class="wrap"><h1>{h1}</h1><p class="lead">{lead}</p>{actions}</div></section>'''

def cta(title="Have an Idea? Let’s Build Something Meaningful.", text="Whether you have a project in mind, need a technology solution or want to explore a partnership, we would love to hear from you.", label="Let’s Talk"):
    return f'''<section class="sec dark cta-band"><div class="wrap rv"><h2>{title}</h2><p class="lead">{text}</p><div class="actions"><a class="btn solid" href="contact.html">{label} {AR}</a></div></div></section>'''

def steps_html(cls=""):
    return f'<div class="steps {cls}">' + "".join(f'<div class="step rv"><span class="num">0{i+1}</span><div><h3>{a}</h3><p>{b}</p></div></div>' for i,(a,b) in enumerate(STEPS)) + '</div>'

def page(fn, cur, title, desc, body):
    f = footer()
    if fn == "index.html": f = f.replace('<script src="js/pwa.js"></script>', '<script src="js/pwa.js"></script><script type="module" src="js/home-content.js"></script>')
    open(fn, "w", encoding="utf-8").write(head(title, desc, fn) + header(cur) + body + f)

WHO = "WENA is a technology company focused on creating and developing digital products that simplify everyday life, connect people and make opportunities more accessible."
WHO2 = "Beyond creating digital products, we focus on building useful, accessible and reliable experiences that respond to real everyday needs. Through our growing ecosystem of platforms and digital services, we aim to simplify services, connect people and create new possibilities without borders."

# ---------- HOME
svc_cells = "".join(f'<a class="cell rv" href="service-{s[0]}.html"><span class="cimg" style="background-image:url({PH}{HERO_S[i]}.jpg)"></span><span class="num">0{i+1}</span><h3>{s[1].replace("Web & Software","Software & Web") if False else ("Software & Web Development" if s[0]=="web-software-development" else s[1])}</h3><p class="muted">{s[2]}</p><span class="link">Learn more</span></a>' for i,s in enumerate(SERVICES))
prod_rows = ""
for i,(k,v) in enumerate(PRODUCTS.items()):
    ui = phone(PHONE_IMG[i][0], bool(i))
    prod_rows += f'''<div class="prod{" alt" if i else ""}"><div class="pv">{art(20+i)}{ui}</div><div class="pt rv"><span class="eyebrow">Product 0{i+1}</span><h3 style="font-size:clamp(1.8rem,3.5vw,2.8rem)">{v[0].upper()}</h3><p style="font-weight:600">{v[1]}</p><p class="muted">{v[2]}</p><div><a class="btn" href="{k}.html">Discover {v[0]} {AR}</a></div></div></div>'''
home = hero("Building Digital Possibilities.","We create digital products and develop technology solutions that simplify everyday life, connect people and make opportunities more accessible.",1,False,
  f'<div class="actions"><a class="btn solid" href="services.html">Explore Our Services {AR}</a><a class="btn" href="products.html">Discover Our Products</a></div>') + f'''
<section class="sec"><div class="wrap split"><div class="rv"><span class="eyebrow">01 — Who We Are</span><h2>Who We Are</h2><p class="lead">{WHO}</p><p class="muted">{WHO2}</p><a class="link" href="about.html">About WENA</a></div><div class="vis rv">{art(3)}</div></div></section>
<section class="sec soft"><div class="wrap"><div class="sechead rv"><span class="eyebrow">02 — What We Do</span><h2>What We Do</h2><p class="lead">We turn ideas into practical digital experiences.</p></div>
<div class="grid2"><div class="cell rv"><span class="num">DIGITAL PRODUCTS</span><h3>Our own platforms</h3><p class="muted">Building our own digital platforms to solve everyday challenges and create accessible digital experiences.</p><ul class="list"><li>WENA Book</li><li>WENA Tickets</li></ul><a class="btn" href="products.html">Explore Our Products {AR}</a></div>
<div class="cell rv"><span class="num">DIGITAL SERVICES</span><h3>Technology for clients</h3><p class="muted">Helping individuals, businesses and organizations transform their ideas into effective digital solutions.</p><ul class="list"><li>Digital Product Development</li><li>Web &amp; Software Development</li><li>Mobile Application Development</li><li>AI &amp; Automation</li><li>Digital Innovation</li><li>Technology Solutions</li></ul><a class="btn" href="services.html">Explore Our Services {AR}</a></div></div></div></section>
<section class="sec dark"><div class="wrap"><div class="sechead rv"><span class="eyebrow">03 — Our Products</span><h2>Products Built to Make Life Easier</h2><p class="lead">Discover our digital platforms designed to simplify services and create better experiences.</p></div></div>{prod_rows}</section>
<section class="sec"><div class="wrap"><div class="sechead rv"><span class="eyebrow">04 — Our Services</span><h2>Technology That Moves Ideas Forward</h2><p class="lead">We provide digital services and technology solutions that help turn ideas into practical, reliable and meaningful experiences.</p></div><div class="grid3">{svc_cells}</div><div class="actions"><a class="btn solid" href="services.html">View All Services {AR}</a></div></div></section>
<section class="sec dark"><div class="wrap"><div class="sechead rv"><span class="eyebrow">05 — Our Approach</span><h2>From Ideas to Reality</h2></div>{steps_html()}<div class="actions"><a class="btn solid" href="approach.html">Discover Our Approach {AR}</a></div></div></section>
<section class="sec" id="latest"><div class="wrap"><div class="sechead rv"><span class="eyebrow">Content &amp; Updates</span><h2>Latest from WENA</h2><p class="lead">Insights, news and updates from our team.</p></div>
<div class="cgrid" id="hgrid" aria-busy="true" aria-live="polite"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div><p class="cstate" id="hstate" hidden></p>
<div class="actions" id="hmore"><a class="btn solid" href="content.html">View all content {AR}</a></div></div></section>
<section class="sec soft"><div class="wrap split"><div class="vis wide rv">{art(9)}</div><div class="rv"><span class="eyebrow">06 — Our Global Vision</span><h2>Built for Everyone. Designed Without Borders.</h2><p class="lead">We envision digital products that transcend geographical boundaries, adapt to different markets and make opportunities accessible to people everywhere.</p><a class="btn" href="global-vision.html">Learn More {AR}</a></div></div></section>
''' + cta()
HOME_JS = True
page("index.html","home","WENA — Technology Company | Digital Products & Digital Solutions","WENA is a technology company creating digital products and developing technology solutions: web, software, mobile, AI and digital innovation.",home)

# ---------- ABOUT (see about_page.py)
exec(open("about_page.py",encoding="utf-8").read())

# ---------- SERVICES
scards = ""
for i,sv in enumerate(SERVICES):
    scards += f'<article class="ccard rv"><a href="service-{sv[0]}.html" class="cimg2" aria-label="{sv[1]}"><img src="{PH}{HERO_S[i]}.jpg" alt="" loading="lazy"></a><div class="cbody"><div class="cmeta"><span class="tagc">Service 0{i+1}</span></div><h3><a href="service-{sv[0]}.html">{sv[1]}</a></h3><p class="muted">{sv[2]}</p><a class="link" href="service-{sv[0]}.html">Learn more</a></div></article>'
secs = f'<section class="sec"><div class="wrap"><div class="sechead rv"><span class="eyebrow">What we offer</span><h2>Select a service to learn more</h2></div><div class="cgrid">{scards}</div></div></section>'
body = hero("Digital Solutions Designed Around Your Needs.","We combine creativity, technology and innovation to help turn ideas into practical digital experiences.",5) + secs + f'''<section class="sec"><div class="wrap"><p class="muted rv" style="max-width:70ch;font-size:.9rem">The offerings above are services WENA intends to provide. They do not represent completed client projects, certifications or partnerships.</p></div></section>''' + cta("Tell Us About Your Project.","Share your idea or challenge and let’s explore how we can help.","Start a Project Inquiry")
page("services.html","services","Digital Services | Web, Mobile, AI & Software Development — WENA","Explore WENA’s digital services: product development, software and web, mobile apps, AI and automation, innovation and technology solutions.",body)

# ---------- SERVICE DETAIL PAGES
for i,s in enumerate(SERVICES):
    slug,t,d,offs,probs,faqs = s
    body = hero(t,d,60+i) + f'''
<section class="sec"><div class="wrap split"><div class="rv"><span class="eyebrow">Overview</span><h2>What this service is about</h2><p class="lead">{d}</p><p class="muted">WENA approaches every project by first understanding the real need, then designing and building a practical, reliable solution.</p></div><div class="vis rv">{art(70+i)}</div></div></section>
<section class="sec soft"><div class="wrap grid2" style="border:0;gap:5vw"><div class="rv"><span class="eyebrow">Problems addressed</span><ul class="list">{"".join(f"<li>{p}</li>" for p in probs)}</ul></div><div class="rv"><span class="eyebrow">What WENA offers</span><ul class="list">{"".join(f"<li>{o}</li>" for o in offs)}</ul><p class="muted" style="font-size:.85rem">Services WENA intends to provide.</p></div></div></section>
<section class="sec dark"><div class="wrap"><div class="sechead rv"><span class="eyebrow">Delivery approach</span><h2>From Ideas to Reality</h2></div>{steps_html()}</div></section>
<section class="sec"><div class="wrap"><div class="sechead rv"><span class="eyebrow">FAQ</span><h2>Frequently asked questions</h2></div><div class="faq rv">{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in faqs)}</div></div></section>
''' + cta("Discuss Your Project.","Tell us what you want to build and we will get back to you.","Discuss Your Project")
    page(f"service-{slug}.html","services",f"{t} | WENA Digital Services",f"{d}",body)

# ---------- PRODUCTS
rows = ""
for i,(k,v) in enumerate(PRODUCTS.items()):
    rows += f'''<div class="prod{" alt" if i else ""}"><div class="pv">{art(20+i)}{phone(PHONE_IMG[i][0], bool(i))}</div><div class="pt rv"><span class="eyebrow">Product 0{i+1}</span><h2>{v[0].upper()}</h2><p style="font-weight:600">{v[1]}</p><p class="muted">{v[2]}</p><div><a class="btn solid" href="{k}.html">Discover {v[0]} {AR}</a></div></div></div>'''
body = hero("Digital Products. Real Possibilities.","At WENA, we create digital platforms designed to simplify everyday services, improve experiences and make opportunities more accessible.",6) + f'<section class="dark">{rows}</section><section class="sec"><div class="wrap"><p class="lead rv">WENA Book and WENA Tickets are WENA’s own products, created and developed by WENA.</p></div></section>' + cta("Interested in our products?","Talk to us about WENA Book, WENA Tickets or a partnership.","Let’s Talk")
page("products.html","products","Our Products | WENA Book & WENA Tickets","Discover WENA’s own digital platforms: WENA Book, a multi-service booking platform, and WENA Tickets, a digital ticketing platform.",body)

for i,(k,v) in enumerate(PRODUCTS.items()):
    name,tag,desc,prob,purp = v
    mock = "".join(f'<div class="vis rv" style="aspect-ratio:3/4">{art(90+i*3+j)}<div style="position:absolute;inset:0;display:grid;place-items:center">{phone(PHONE_IMG[i][j], bool(i))}</div></div>' for j in range(3))
    body = hero(name,tag,80+i) + f'''
<section class="sec"><div class="wrap split"><div class="rv"><span class="eyebrow">About the product</span><h2>{name}</h2><p class="lead">{desc}</p><p class="muted">{name} is a product created and developed by WENA.</p></div><div class="rv"><span class="eyebrow">The problem</span><p class="lead">{prob}</p><span class="eyebrow" style="margin-top:2.4rem">Purpose &amp; value</span><p class="lead">{purp}</p></div></div></section>
<section class="sec soft"><div class="wrap"><div class="sechead rv"><span class="eyebrow">Product visuals</span><h2>Illustrative mockups</h2><p class="muted">Placeholder compositions. Replace with real screenshots when available.</p></div><div class="grid3" style="border:0;gap:20px">{mock}</div></div></section>
<section class="sec"><div class="wrap"><span class="eyebrow">Key features</span><p class="lead"><span class="ph">[KEY FEATURES — TO BE ADDED ONCE VERIFIED]</span></p></div></section>
''' + cta(f"Discover {name}.",f"Get in touch to learn more about {name}.",f"Talk About {name}")
    page(f"{k}.html","products",f"{name} | {tag} — WENA",desc,body)

# ---------- APPROACH
body = hero("From Ideas to Reality","Every meaningful digital solution begins with understanding a real need. Our approach combines creativity, thoughtful design and technology to build practical experiences.",7) + f'<section class="sec"><div class="wrap split"><div class="vis wide" data-anim="clip">{art(112)}</div><div data-anim="up"><span class="eyebrow">Our method</span><h2>Every meaningful solution begins with a real need.</h2><p class="lead">Our approach combines creativity, thoughtful design and technology to build practical experiences.</p></div></div></section><section class="sec dark"><div class="wrap">{steps_html("tl")}</div></section>' + cta("Let’s Build Your Next Idea.","Tell us what you have in mind.","Let’s Talk")
page("approach.html","approach","Our Approach | From Ideas to Reality — WENA","WENA’s five-stage approach: understand, imagine, design, develop and improve.",body)

# ---------- GLOBAL VISION
th = [("Accessibility","Technology should be available to everyone."),("Connectivity","Digital platforms should connect people and services."),("Possibilities","Innovation should open new opportunities.")]
body = hero("Built for Everyone. Designed Without Borders.","We envision digital products that transcend geographical boundaries, adapt to different markets and make opportunities accessible to people everywhere.",8) + f'''<section class="sec"><div class="wrap"><div class="grid3">{"".join(f'<div class="cell rv"><span class="num">0{i+1}</span><h3>{a}</h3><p class="muted">{b}</p></div>' for i,(a,b) in enumerate(th))}</div></div></section>
<section class="sec soft"><div class="wrap"><div class="vis wide rv" style="aspect-ratio:21/9">{art(12)}</div><p class="muted rv" style="margin-top:2rem;max-width:70ch;font-size:.9rem">This page describes WENA’s ambition. It does not claim operations in any specific country.</p></div></section>''' + cta("Part of the Vision?","Interested in a partnership or collaboration? Let’s talk.","Let’s Talk")
page("global-vision.html","about","Our Global Vision | Built for Everyone — WENA","WENA’s global vision: accessibility, connectivity and possibilities for people everywhere.",body)

# ---------- CONTACT
opts = ["Digital Product Development","Web & Software Development","Mobile Application Development","AI & Automation","Digital Innovation","Technology Solutions","Partnership","General Inquiry"]
oh = '<option value="">Select…</option>' + "".join(f'<option>{E(o)}</option>' for o in opts)
def fld(id_, label, typ="text", req=True, tag="input", extra=""):
    inp = f'<textarea id="{id_}" name="{id_}" {"required" if req else ""} aria-describedby="{id_}-e"></textarea>' if tag=="textarea" else (f'<select id="{id_}" name="{id_}" {"required" if req else ""}>{oh}</select>' if tag=="select" else f'<input id="{id_}" name="{id_}" type="{typ}" {"required" if req else ""} autocomplete="{extra}">')
    return f'<div class="fld"><label for="{id_}">{label}{"" if req else " (optional)"}</label>{inp}<div class="err" id="{id_}-e" role="alert">Please provide a valid value.</div></div>'
body = hero("Let’s Connect.","Have a project, an idea or a question? Get in touch with our team. We are always interested in exploring meaningful digital possibilities.",11) + f'''
<section class="sec"><div class="wrap split" style="align-items:start"><form class="form rv" id="contact-form" novalidate aria-label="Contact form">
<div class="row">{fld("name","Full Name",extra="name")}{fld("email","Email Address","email",extra="email")}</div>
<div class="row">{fld("company","Company / Organization","text",False,extra="organization")}{fld("subject","Subject")}</div>
{fld("service","Service of Interest",tag="select")}{fld("message","Project Description",tag="textarea")}
<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div id="form-status" class="status" role="status" aria-live="polite"></div><div><button class="btn solid" type="submit">Submit Message {AR}</button></div></form>
<div class="cinfo rv"><dl class="info"><dt>Email</dt><dd><a class="link" href="mailto:solutionwena@gmail.com">solutionwena@gmail.com</a></dd><dt>Phone</dt><dd><a class="link" href="tel:+25776389163">+257 76389163</a></dd><dt>Address</dt><dd>Chaussée du Peuple Murundi<br>Commune Mukaza, Bujumbura</dd><dt>Social</dt><dd><a class="link" href="https://www.instagram.com/wena_solution" target="_blank" rel="noopener">Instagram</a> · <a class="link" href="https://x.com/wena_solution" target="_blank" rel="noopener">X</a></dd></dl><div class="vis wide" style="margin-top:2.4rem">{art(111)}</div></div></div></section>'''
page("contact.html","contact","Contact WENA | Let’s Connect","Contact WENA about a project, a technology solution or a partnership.",body)
_c=open("contact.html",encoding="utf-8").read().replace('<script src="js/pwa.js"></script>','<script src="js/pwa.js"></script><script type="module" src="js/contact.js"></script>');open("contact.html","w",encoding="utf-8").write(_c)

# ---------- CONTENT
exec(open("content_pages.py",encoding="utf-8").read())

# ---------- LEGAL
def legal(fn, title, desc, secs):
    b = "".join(f'<h2>{h}</h2><p>{p} <span class="ph">[EDITABLE — CONFIRM WITH LEGAL COUNSEL / JURISDICTION]</span></p>' for h,p in secs)
    page(fn,"",f"{title} | WENA",desc,hero(title,"Last updated: <span class='ph'>[DATE]</span>",13) + f'<section class="sec"><div class="wrap legal">{b}<p class="muted" style="font-size:.85rem">Template text. It must be reviewed and completed before publication. WENA does not claim legal compliance until verified.</p></div></section>')
legal("privacy-policy.html","Privacy Policy","WENA Privacy Policy.",[("Information collected","Describe the personal information collected through the website, such as contact form details."),("How information is used","Explain the purposes for which information is used, such as responding to inquiries."),("Data protection","Describe the measures taken to protect information."),("Cookies and analytics","This website uses Google Analytics (measurement ID G-RH7VZ3258M) to understand how visitors use the site. It may set cookies. Describe retention and how visitors can opt out."),("Third-party services","List third-party services used, such as fonts or form providers."),("User rights","Describe the rights available to users under the applicable jurisdiction."),("Contact information","Provide the contact for privacy requests: [OFFICIAL BUSINESS EMAIL].")])
legal("terms.html","Terms & Conditions","WENA Terms and Conditions.",[("Website usage","Describe the terms for using this website."),("Intellectual property","Describe ownership of content, brand and the WENA wordmark."),("Acceptable use","Describe prohibited uses of the website."),("Service inquiries","Explain that inquiries do not constitute a binding agreement."),("External links","Explain responsibility for third-party links."),("Limitations of liability","Define limitations in line with the applicable jurisdiction."),("Changes to terms","Explain how and when terms may change."),("Contact information","Provide the contact: [OFFICIAL BUSINESS EMAIL].")])

# ---------- 404
open("404.html","w",encoding="utf-8").write(head("404 — Page Not Found | WENA","The page you’re looking for may have moved or no longer exists.","404.html").replace("</head>",'<meta name="robots" content="noindex"></head>').replace("<link rel=\"preconnect\"","<base href=\"/wena/\"><link rel=\"preconnect\"",1) + header("") + f'<section class="err404"><div><a class="logo" href="index.html" style="font-size:2.6rem;margin-bottom:2rem">WENA</a><h1>404 — Page Not Found</h1><p class="lead" style="margin:0 auto 2rem">The page you’re looking for may have moved or no longer exists.</p><a class="btn solid" href="index.html">Back to Home {AR}</a></div></section>' + footer())

# ---------- SEO files
pages = [f for f in sorted(os.listdir(".")) if f.endswith(".html") and f not in ("404.html","publication.html","admin.html","offline.html","x.html","googlef186e0e689ae2638.html")]
open("sitemap.xml","w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{SITE}/{p}</loc></url>\n" for p in pages) + "</urlset>\n")
open("robots.txt","w").write(f"User-agent: *\nAllow: /\nDisallow: /wena/admin.html\nSitemap: {SITE}/sitemap.xml\n")
print(len(pages)+1, "pages built")
