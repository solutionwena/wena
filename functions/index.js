// WENA Cloud Functions: view/share tracking, contact email delivery, SEO/share-preview page.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
admin.initializeApp();
const db = admin.database();
const GMAIL_USER = defineSecret("GMAIL_USER");               // sending Gmail address
const GMAIL_APP_PASSWORD = defineSecret("GMAIL_APP_PASSWORD"); // Gmail "app password" (never in frontend)
const CONTACT_TO = "solutionwena@gmail.com";
const SITE = "https://solutionwena.web.app";
const CORS = [SITE, "https://wena-5946c.web.app", "https://wena-5946c.firebaseapp.com"];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ipHash = (req) => crypto.createHash("sha256").update(String(req.headers["x-forwarded-for"] || req.ip || "")).digest("hex").slice(0, 24);

// Rate limit: max `max` hits per `windowMs` per bucket key. Uses Admin SDK (rules block clients).
async function limited(bucket, key, max, windowMs) {
  const r = db.ref(`rateLimits/${bucket}/${key}`);
  const res = await r.transaction((c) => {
    const now = Date.now();
    if (!c || now - c.start > windowMs) return { start: now, n: 1 };
    return { start: c.start, n: c.n + 1 };
  });
  return res.snapshot.val().n > max;
}

// ---- View & share tracking (visitors can never write counters directly) ----
exports.track = onRequest({ cors: CORS, region: "us-central1" }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const { type, pubId, visitorId, channel } = req.body || {};
    if (!/^[A-Za-z0-9_-]{20}$/.test(pubId || "") || !/^[a-z0-9-]{8,64}$/.test(visitorId || "")) return res.status(400).json({ ok: false });
    if (await limited("track", ipHash(req), 200, 3600e3)) return res.status(429).json({ ok: false });
    if (!(await db.ref(`publicPosts/${pubId}`).once("value")).exists()) return res.status(404).json({ ok: false });
    const now = Date.now();
    if (type === "view") {
      const s = db.ref(`viewSessions/${pubId}/${visitorId}`);
      const last = (await s.once("value")).val();
      if (last && now - last < 24 * 3600e3) return res.json({ ok: true, counted: false });
      await s.set(now);
      await db.ref(`statistics/${pubId}/views`).transaction((v) => (v || 0) + 1);
      return res.json({ ok: true, counted: true });
    }
    if (type === "share" && ["whatsapp", "facebook", "x", "copy"].includes(channel)) {
      const s = db.ref(`shareSessions/${pubId}/${visitorId}_${channel}`);
      const last = (await s.once("value")).val();
      if (last && now - last < 3600e3) return res.json({ ok: true, counted: false });
      await s.set(now);
      await db.ref(`statistics/${pubId}/shares`).transaction((v) => (v || 0) + 1);
      await db.ref(`statistics/${pubId}/shareBreakdown/${channel}`).transaction((v) => (v || 0) + 1);
      return res.json({ ok: true, counted: true });
    }
    return res.status(400).json({ ok: false });
  } catch (e) { console.error(e); return res.status(500).json({ ok: false }); }
});

// ---- Contact form -> email to solutionwena@gmail.com ----
exports.contact = onRequest({ cors: CORS, region: "us-central1", secrets: [GMAIL_USER, GMAIL_APP_PASSWORD] }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true });                        // honeypot: pretend success
    if (typeof b.t === "number" && b.t < 3000) return res.status(400).json({ ok: false, error: "Please take a moment to fill in the form." });
    const name = String(b.name || "").trim(), email = String(b.email || "").trim(), subject = String(b.subject || "").trim(), message = String(b.message || "").trim();
    const company = String(b.company || "").trim().slice(0, 120), service = String(b.service || "").trim().slice(0, 80);
    if (name.length < 2 || name.length > 100 || subject.length < 2 || subject.length > 150 || message.length < 5 || message.length > 5000 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200)
      return res.status(400).json({ ok: false, error: "Please check the form fields." });
    if ((message.match(/https?:\/\//g) || []).length > 3) return res.status(400).json({ ok: false, error: "Too many links in the message." });
    if (await limited("contact", ipHash(req), 5, 3600e3)) return res.status(429).json({ ok: false, error: "Too many messages. Please try again later." });
    await db.ref("contactMessages").push({ name, email, subject, message, company, service, createdAt: admin.database.ServerValue.TIMESTAMP });
    const t = nodemailer.createTransport({ service: "gmail", auth: { user: GMAIL_USER.value(), pass: GMAIL_APP_PASSWORD.value() } });
    await t.sendMail({ from: `"WENA Website" <${GMAIL_USER.value()}>`, to: CONTACT_TO, replyTo: `"${name.replace(/["\r\n]/g, "")}" <${email}>`,
      subject: `[WENA Contact] ${subject.replace(/[\r\n]/g, " ")}`,
      text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || "-"}\nService: ${service || "-"}\n\n${message}` });
    return res.json({ ok: true });
  } catch (e) { console.error(e); return res.status(500).json({ ok: false, error: "Message could not be sent." }); }
});

// ---- /content/<slug>-<id>: serves the publication page with real SEO + share-preview meta tags ----
let tpl = { at: 0, html: "" };
exports.publicationPage = onRequest({ region: "us-central1" }, async (req, res) => {
  try {
    if (Date.now() - tpl.at > 300e3) { tpl = { at: Date.now(), html: await (await fetch(`${SITE}/publication.html`)).text() }; }
    const id = req.path.replace(/\/+$/, "").slice(-20);
    const snap = /^[A-Za-z0-9_-]{20}$/.test(id) ? await db.ref(`publicPosts/${id}`).once("value") : null;
    const p = snap && snap.val();
    res.set("Cache-Control", "public, max-age=300, s-maxage=600");
    if (!p) return res.status(404).send(tpl.html.replace("<!--META-->", '<meta name="robots" content="noindex">'));
    const url = `${SITE}/content/${p.slug || "post"}-${p.id}`, d = esc(p.caption.replace(/\s+/g, " ").slice(0, 160));
    const meta = `<title>${esc(p.title)} | WENA</title><meta name="description" content="${d}"><link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="WENA"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${d}"><meta property="og:image" content="${esc(p.imageUrl)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:image" content="${esc(p.imageUrl)}">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: p.title, image: p.imageUrl, datePublished: new Date(p.createdAt).toISOString(), dateModified: new Date(p.updatedAt).toISOString(), publisher: { "@type": "Organization", name: "WENA" } }).replace(/</g, "\\u003c")}</script>`;
    res.send(tpl.html.replace(/<title>[\s\S]*?<\/title>/, "").replace('<meta name="twitter:card" content="summary">', "").replace(/<meta name="description"[^>]*>/, "").replace("<!--META-->", meta));
  } catch (e) { console.error(e); res.status(500).send("Error"); }
});
