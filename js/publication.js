import { db, ref, get, onValue, push, serverTimestamp, $, esc, fmtDate, n, paragraphs, visitorId, statsRow } from "./fb.js";
import { API } from "./firebase-config.js";
const id = (new URLSearchParams(location.search).get("id") || location.pathname.replace(/\/+$/, "").slice(-20));
const root = $("#pub"), say = (t) => { root.innerHTML = `<p class="muted" style="padding:80px 0">${t}</p>`; };
const track = (type, channel) => fetch(API.track, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, pubId: id, visitorId: visitorId(), channel }) }).catch(() => {});
(async () => {
  if (!/^[A-Za-z0-9_-]{20}$/.test(id)) return say("This publication could not be found. <a class=\"link\" href=\"content.html\">Back to all content</a>");
  let p;
  try { const s = await get(ref(db, "publicPosts/" + id)); p = s.val(); }
  catch (e) { console.error(e); return say("We could not load this publication. Please try again later."); }
  if (!p) return say("This publication is not available. <a class=\"link\" href=\"content.html\">Back to all content</a>");
  const cat = (await get(ref(db, "categories/" + p.categoryId)).catch(() => null))?.val();
  document.title = p.title + " | WENA";
  document.querySelector("meta[name=description]")?.setAttribute("content", p.caption.replace(/\s+/g, " ").slice(0, 160));
  const url = location.pathname.startsWith("/content/") ? location.origin + location.pathname : location.origin + location.pathname + "?id=" + id;
  root.innerHTML = `<a class="link" href="content.html">← All content</a>
  <header class="phead"><div class="cmeta"><span class="tagc">${esc(cat?.name || p.categoryId)}</span><time datetime="${new Date(p.createdAt).toISOString()}">${fmtDate(p.createdAt)}</time></div><h1>${esc(p.title)}</h1><div class="cstats" id="st"></div></header>
  <img class="pimg" src="${esc(p.imageUrl)}" alt="${esc(p.title)}"><div class="pbody">${paragraphs(p.caption)}</div>
  <div class="share" role="group" aria-label="Share this publication"><span>Share</span>
  <button type="button" data-ch="whatsapp">WhatsApp</button><button type="button" data-ch="facebook">Facebook</button><button type="button" data-ch="x">X</button><button type="button" data-ch="copy">Copy link</button><span id="shmsg" role="status"></span></div>
  <section class="comments" aria-labelledby="ch"><h2 id="ch">Comments <span id="cc"></span></h2><div id="clist"></div>
  <form id="cf" novalidate class="form"><h3>Leave a comment</h3>
  <div class="fld"><label for="cn">Name</label><input id="cn" maxlength="60" autocomplete="name"><div class="err">Please enter your name (2–60 characters).</div></div>
  <div class="fld"><label for="cm">Comment</label><textarea id="cm" maxlength="1000"></textarea><div class="err">Please write a comment (2–1000 characters).</div></div>
  <div class="hp" aria-hidden="true"><input id="chp" tabindex="-1" autocomplete="off"></div>
  <div id="cs" class="status" role="status" aria-live="polite"></div><div><button class="btn solid" type="submit">Post comment</button></div>
  <p class="muted" style="font-size:.85rem">Comments are reviewed before they appear.</p></form></section>`;
  // Live stats
  onValue(ref(db, "statistics/" + id), (s) => { const v = s.val() || {}; $("#st").innerHTML = statsRow(v); $("#cc").textContent = v.comments ? "(" + n(v.comments) + ")" : ""; });
  // Approved comments only
  onValue(ref(db, "publicComments/" + id), (s) => {
    const l = Object.values(s.val() || {}).sort((a, b) => a.createdAt - b.createdAt);
    $("#clist").innerHTML = l.length ? l.map((c) => `<div class="cm"><b>${esc(c.visitorName)}</b><time>${fmtDate(c.createdAt)}</time><p>${esc(c.message)}</p></div>`).join("") : '<p class="muted">No comments yet. Be the first.</p>';
  });
  // View: once per session here; the server also de-duplicates per visitor per 24h
  try { if (!sessionStorage.getItem("v_" + id)) { sessionStorage.setItem("v_" + id, "1"); track("view"); } } catch (e) { track("view"); }
  // Share
  $(".share").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-ch]"); if (!b) return; const ch = b.dataset.ch, t = encodeURIComponent(p.title), u = encodeURIComponent(url);
    const links = { whatsapp: `https://wa.me/?text=${t}%20${u}`, facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`, x: `https://twitter.com/intent/tweet?text=${t}&url=${u}` };
    if (ch === "copy") {
      try { await navigator.clipboard.writeText(url); } catch (_) { const i = document.createElement("input"); i.value = url; document.body.appendChild(i); i.select(); document.execCommand("copy"); i.remove(); }
      $("#shmsg").textContent = "Link copied";
    } else window.open(links[ch], "_blank", "noopener,noreferrer");
    track("share", ch);   // records the click as a share ACTION (not a confirmed share)
  });
  // Comment form
  const f = $("#cf"), cs = $("#cs");
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); const name = $("#cn").value.trim(), msg = $("#cm").value.trim();
    const okN = name.length >= 2 && name.length <= 60, okM = msg.length >= 2 && msg.length <= 1000;
    $("#cn").parentNode.classList.toggle("bad", !okN); $("#cm").parentNode.classList.toggle("bad", !okM);
    cs.className = "status";
    if (!okN || !okM) return;
    if ($("#chp").value) return;                                           // honeypot
    if ((msg.match(/https?:\/\//gi) || []).length > 2) { cs.className = "status show"; cs.textContent = "Please remove some links from your comment."; return; }
    let last = 0; try { last = +localStorage.getItem("wena_cmt") || 0; } catch (_) {}
    if (Date.now() - last < 30000) { cs.className = "status show"; cs.textContent = "Please wait a moment before posting another comment."; return; }
    const btn = f.querySelector("button"); btn.disabled = true;
    try {
      await push(ref(db, "comments"), { publicationId: id, visitorName: name, message: msg, visitorId: visitorId(), createdAt: serverTimestamp(), status: "pending" });
      try { localStorage.setItem("wena_cmt", Date.now()); } catch (_) {}
      f.reset(); cs.className = "status show"; cs.textContent = "Thank you. Your comment was submitted and will appear once approved.";
    } catch (err) { console.error(err); cs.className = "status show"; cs.textContent = "Your comment could not be submitted. Please try again."; }
    btn.disabled = false;
  });
})();
