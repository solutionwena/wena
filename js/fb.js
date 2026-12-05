// Shared Firebase + helpers (public pages and admin).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, get, set, update, push, remove, onValue, query, orderByChild, equalTo, limitToLast, serverTimestamp, runTransaction }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";
export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export { ref, get, set, update, push, remove, onValue, query, orderByChild, equalTo, limitToLast, serverTimestamp, runTransaction };
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fmtDate = (t) => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
export const n = (v) => Number(v || 0).toLocaleString("en-US");
export const slugify = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "post";
export const postUrl = (p) => `publication.html?id=${p.id}`;
export const paragraphs = (t) => String(t || "").split(/\n{1,}/).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("");
export function visitorId() {
  try {
    let v = localStorage.getItem("wena_vid");
    if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2)).toLowerCase(); localStorage.setItem("wena_vid", v); }
    return v;
  } catch (e) { return "anon-" + Math.random().toString(36).slice(2, 12); }
}
export const ICON = {
  eye: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  chat: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>'
};
export const statsRow = (s) => `<span title="Views">${ICON.eye}<b>${n(s.views)}</b></span><span title="Comments">${ICON.chat}<b>${n(s.comments)}</b></span><span title="Share actions">${ICON.share}<b>${n(s.shares)}</b></span>`;

export const DEFAULT_CATS = { insights: { name: "Insights", order: 0 }, news: { name: "News", order: 1 }, blog: { name: "Blog", order: 2 }, updates: { name: "Updates", order: 3 } };
export const cardHtml = (p, cats, s) => `<article class="ccard"><a href="${postUrl(p)}" class="cimg2" aria-label="${esc(p.title)}"><img src="${esc(p.imageUrl)}" alt="${esc(p.title)}" loading="lazy"></a>
<div class="cbody"><div class="cmeta"><span class="tagc">${esc(cats[p.categoryId]?.name || p.categoryId)}</span><time>${fmtDate(p.createdAt)}</time></div>
<h3><a href="${postUrl(p)}">${esc(p.title)}</a></h3><p class="muted">${esc(p.caption.length > 150 ? p.caption.slice(0, 150).trim() + "…" : p.caption)}</p>
<div class="cstats">${statsRow(s || {})}</div><a class="link" href="${postUrl(p)}">Read more</a></div></article>`;

// ---- Live counters (written straight to the Realtime Database; GitHub Pages has no backend) ----
// Rules only allow +1 steps on existing publications. De-duplicated per browser: 1 view / 24 h per post, 1 share / hour per channel.
const once = (key, ms) => { try { const l = +localStorage.getItem(key) || 0; if (Date.now() - l < ms) return false; localStorage.setItem(key, Date.now()); } catch (e) {} return true; };
const bump = (path) => runTransaction(ref(db, path), (v) => (v || 0) + 1).catch((e) => console.warn("[stats]", path, e && e.code));
export const trackView = (pid) => { if (once("wena_v_" + pid, 24 * 3600e3)) bump(`statistics/${pid}/views`); };
export const trackShare = (pid, ch) => { if (once(`wena_s_${pid}_${ch}`, 3600e3)) { bump(`statistics/${pid}/shares`); bump(`statistics/${pid}/shareBreakdown/${ch}`); } };
export const trackComment = (pid) => bump(`statistics/${pid}/comments`);
