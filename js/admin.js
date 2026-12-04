import { app, db, ref, get, set, update, push, remove, query, orderByChild, equalTo, $, esc, fmtDate, n, slugify, DEFAULT_CATS } from "./fb.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { IMGBB_API_KEY } from "./firebase-config.js";
const auth = getAuth(app);
const S = { cats: {}, pubs: {}, stats: {}, comments: {}, editing: null, file: null, cf: "all" };
const view = $("#view"), login = $("#login"), shell = $("#shell");
const toast = (t, bad) => { const el = $("#toast"); el.textContent = t; el.className = "toast show" + (bad ? " bad" : ""); clearTimeout(toast.t); toast.t = setTimeout(() => (el.className = "toast"), 4000); };
const authErr = (e) => ({ "auth/invalid-credential": "Incorrect email or password.", "auth/wrong-password": "Incorrect email or password.", "auth/user-not-found": "Incorrect email or password.", "auth/too-many-requests": "Too many attempts. Try again later.", "auth/popup-closed-by-user": "Sign-in window was closed.", "auth/invalid-email": "Invalid email address." }[e.code] || "Sign-in failed. Please try again.");

/* ---------- Authentication ---------- */
$("#gbtn").onclick = async () => { $("#lerr").textContent = ""; try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { $("#lerr").textContent = authErr(e); } };
$("#lform").onsubmit = async (e) => { e.preventDefault(); $("#lerr").textContent = ""; try { await signInWithEmailAndPassword(auth, $("#lem").value.trim(), $("#lpw").value); } catch (e2) { $("#lerr").textContent = authErr(e2); } };
document.addEventListener("click", (e) => { if (e.target.closest("[data-out]")) signOut(auth); });
onAuthStateChanged(auth, async (u) => {
  $("#boot").hidden = false; shell.hidden = true; $("#denied").hidden = true; login.hidden = !!u;
  if (!u) { $("#boot").hidden = true; return; }
  try { await get(ref(db, "publications")); }                       // admin-only path: Security Rules decide
  catch (e) { $("#boot").hidden = true; login.hidden = true; $("#denied").hidden = false; $("#who").textContent = u.email; return; }
  $("#me").textContent = u.email; shell.hidden = false;
  try { await seedCats(); } catch (e) { console.warn("Category seeding skipped", e); }
  await refresh(); $("#boot").hidden = true; nav(location.hash.slice(1) || "overview");
});

/* ---------- Data ---------- */
async function seedCats() {
  const s = await get(ref(db, "categories")); if (s.exists()) return;
  const up = {}; Object.entries(DEFAULT_CATS).forEach(([id, c]) => (up["categories/" + id] = c));
  await update(ref(db), up);
}
async function refresh() {
  const [c, p, st, cm] = await Promise.all(["categories", "publications", "statistics", "comments"].map((k) => get(ref(db, k))));
  S.cats = c.exists() ? c.val() : { ...DEFAULT_CATS }; S.pubs = p.val() || {}; S.stats = st.val() || {}; S.comments = cm.val() || {};
}
const pubList = () => Object.values(S.pubs).sort((a, b) => b.createdAt - a.createdAt);
const cmList = () => Object.entries(S.comments).map(([k, c]) => ({ ...c, id: k })).sort((a, b) => b.createdAt - a.createdAt);
const st = (id) => S.stats[id] || {};
const catName = (id) => S.cats[id]?.name || id;
const pubTitle = (id) => S.pubs[id]?.title || "(deleted publication)";
const catOptions = (sel) => Object.entries(S.cats).sort((a, b) => (a[1].order || 0) - (b[1].order || 0)).map(([id, c]) => `<option value="${esc(id)}" ${id === sel ? "selected" : ""}>${esc(c.name)}</option>`).join("");

/* ---------- Navigation ---------- */
const views = { overview, editor, pubs, comments, stats, cats };
function nav(v) {
  if (!views[v]) v = "overview"; location.hash = v;
  document.querySelectorAll("[data-nav]").forEach((b) => b.setAttribute("aria-current", b.dataset.nav === v ? "page" : "false"));
  if (v !== "editor") S.editing = null;
  views[v]();
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-nav]"); if (b) { e.preventDefault(); nav(b.dataset.nav); } });
async function reload(v) { try { await refresh(); } catch (e) { toast("Could not refresh data.", true); } nav(v); }

/* ---------- Overview ---------- */
function totals() {
  const l = pubList(), c = cmList();
  return { pubs: l.length, pub: l.filter((p) => p.status === "published").length, views: l.reduce((a, p) => a + (st(p.id).views || 0), 0), comments: c.length, pending: c.filter((x) => x.status === "pending").length, shares: l.reduce((a, p) => a + (st(p.id).shares || 0), 0) };
}
function overview() {
  const t = totals();
  view.innerHTML = `<h1>Overview</h1><div class="kpis">${[["Publications", t.pubs, t.pub + " published"], ["Total views", t.views], ["Comments", t.comments, t.pending + " pending"], ["Share actions", t.shares]].map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b>${n(b)}</b><em>${c || "&nbsp;"}</em></div>`).join("")}</div>
  <div class="two"><section><h2>Recent publications</h2>${pubList().slice(0, 5).map((p) => `<div class="row"><b>${esc(p.title)}</b><span>${p.status} · ${fmtDate(p.createdAt)}</span></div>`).join("") || '<p class="muted">No publications yet.</p>'}</section>
  <section><h2>Recent comments</h2>${cmList().slice(0, 5).map((c) => `<div class="row"><b>${esc(c.visitorName)}</b><span>${esc(c.message.slice(0, 80))} · ${c.status}</span></div>`).join("") || '<p class="muted">No comments yet.</p>'}</section></div>`;
}

/* ---------- Editor ---------- */
function editor() {
  const p = S.editing || {};
  view.innerHTML = `<h1>${p.id ? "Edit publication" : "New publication"}</h1><form id="pf" class="pform" novalidate>
  <div class="f"><label for="pt">Title</label><input id="pt" maxlength="200" value="${esc(p.title || "")}"></div>
  <div class="f"><label for="pc">Caption / full content</label><textarea id="pc" rows="10">${esc(p.caption || "")}</textarea></div>
  <div class="f"><label for="pi">Cover image</label><input id="pi" type="file" accept="image/jpeg,image/png,image/webp"><img id="pv" class="prev" alt="Image preview" ${p.imageUrl ? `src="${esc(p.imageUrl)}"` : "hidden"}></div>
  <div class="grid2f"><div class="f"><label for="pcat">Category</label><select id="pcat"><option value="">Select…</option>${catOptions(p.categoryId)}</select></div>
  <div class="f"><label for="ps">Status</label><select id="ps"><option value="draft" ${p.status !== "published" ? "selected" : ""}>Draft</option><option value="published" ${p.status === "published" ? "selected" : ""}>Published</option></select></div></div>
  <div id="perr" class="err2" role="alert"></div><div class="acts"><button class="b solid" type="submit">${p.id ? "Save changes" : "Save"}</button><button class="b" type="button" data-nav="pubs">Cancel</button></div></form>`;
  $("#pi").onchange = (e) => { const f = e.target.files[0]; S.file = f || null; if (!f) return; if (!/^image\//.test(f.type) || f.size > 15e6) { $("#perr").textContent = "Choose an image under 15 MB."; S.file = null; return; } $("#pv").src = URL.createObjectURL(f); $("#pv").hidden = false; };
  $("#pf").onsubmit = savePub;
}
async function toJpeg(file) {                                          // optimize: max 1600px, JPEG 82%
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
}
async function upload(file) {
  const fd = new FormData(); fd.append("image", await toJpeg(file));
  const r = await fetch("https://api.imgbb.com/1/upload?key=" + encodeURIComponent(IMGBB_API_KEY), { method: "POST", body: fd });
  const j = await r.json(); if (!r.ok || !j.success) throw new Error("Image upload failed");
  return j.data.url;
}
async function savePub(e) {
  e.preventDefault(); const err = $("#perr"), btn = e.target.querySelector("[type=submit]"); err.textContent = "";
  const title = $("#pt").value.trim(), caption = $("#pc").value.trim(), categoryId = $("#pcat").value, status = $("#ps").value, old = S.editing;
  if (title.length < 3) return (err.textContent = "Title must be at least 3 characters.");
  if (caption.length < 10) return (err.textContent = "Caption must be at least 10 characters.");
  if (!categoryId) return (err.textContent = "Please choose a category.");
  if (!S.file && !old?.imageUrl) return (err.textContent = "Please choose a cover image.");
  btn.disabled = true; btn.textContent = "Saving…";
  try {
    const imageUrl = S.file ? await upload(S.file) : old.imageUrl, id = old?.id || push(ref(db, "publications")).key, now = Date.now();
    const rec = { id, title, caption, imageUrl, categoryId, slug: slugify(title), createdAt: old?.createdAt || now, updatedAt: now, status };
    const up = { ["publications/" + id]: rec, ["publicPosts/" + id]: status === "published" ? rec : null };
    if (!old && true) up["statistics/" + id] = { views: 0, comments: 0, shares: 0 };
    await update(ref(db), up); S.file = null; toast(status === "published" ? "Published." : "Saved as draft."); await reload("pubs");
  } catch (e2) { console.error(e2); err.textContent = e2.message === "Image upload failed" ? "Image upload failed. Check the imgbb key and try again." : "Could not save. Check your connection and permissions."; btn.disabled = false; btn.textContent = "Save"; }
}

/* ---------- Publications ---------- */
function pubs() {
  view.innerHTML = `<div class="bar"><h1>Publications</h1><button class="b solid" data-nav="editor">New publication</button></div>
  <div class="tw"><table><thead><tr><th></th><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th>Views</th><th>Comments</th><th>Shares</th><th></th></tr></thead><tbody>${pubList().map((p) => `<tr><td><img class="th" src="${esc(p.imageUrl)}" alt=""></td><td>${esc(p.title)}</td><td>${esc(catName(p.categoryId))}</td><td><span class="pill ${p.status}">${p.status}</span></td><td>${fmtDate(p.createdAt)}</td><td>${n(st(p.id).views)}</td><td>${n(st(p.id).comments)}</td><td>${n(st(p.id).shares)}</td>
  <td class="ta"><button class="b" data-edit="${p.id}">Edit</button> <button class="b" data-tog="${p.id}">${p.status === "published" ? "Unpublish" : "Publish"}</button> <button class="b danger" data-del="${p.id}">Delete</button></td></tr>`).join("") || '<tr><td colspan="9" class="muted">No publications yet.</td></tr>'}</tbody></table></div>`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-edit],[data-tog],[data-del]"); if (!b) return;
  if (b.dataset.edit) { S.editing = S.pubs[b.dataset.edit]; S.file = null; return editor(); }
  const id = b.dataset.tog || b.dataset.del, p = S.pubs[id]; if (!p) return;
  try {
    if (b.dataset.tog) { const status = p.status === "published" ? "draft" : "published", rec = { ...p, status, updatedAt: Date.now() }; await update(ref(db), { ["publications/" + id]: rec, ["publicPosts/" + id]: status === "published" ? rec : null }); toast(status === "published" ? "Published." : "Unpublished."); }
    else { if (!confirm(`Delete "${p.title}" and its comments? This cannot be undone.`)) return;
      const up = { ["publications/" + id]: null, ["publicPosts/" + id]: null, ["statistics/" + id]: null, ["publicComments/" + id]: null };
      Object.entries(S.comments).forEach(([k, c]) => { if (c.publicationId === id) up["comments/" + k] = null; });
      await update(ref(db), up); toast("Publication deleted."); }
    await reload("pubs");
  } catch (e2) { console.error(e2); toast("Action failed. Check permissions.", true); }
});

/* ---------- Comments ---------- */
function comments() {
  const l = cmList().filter((c) => S.cf === "all" || c.status === S.cf);
  view.innerHTML = `<div class="bar"><h1>Comments</h1><div class="seg">${["all", "pending", "approved", "hidden"].map((f) => `<button class="b ${S.cf === f ? "solid" : ""}" data-cf="${f}">${f}</button>`).join("")}</div></div>
  <div class="tw"><table><thead><tr><th>Publication</th><th>Name</th><th>Comment</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>${l.map((c) => `<tr><td>${esc(pubTitle(c.publicationId))}</td><td>${esc(c.visitorName)}</td><td class="wrapc">${esc(c.message)}</td><td>${fmtDate(c.createdAt)}</td><td><span class="pill ${c.status}">${c.status}</span></td>
  <td class="ta">${c.status !== "approved" ? `<button class="b" data-cm="approved" data-id="${c.id}">Approve</button>` : ""} ${c.status !== "hidden" ? `<button class="b" data-cm="hidden" data-id="${c.id}">Hide</button>` : ""} <button class="b danger" data-cm="delete" data-id="${c.id}">Delete</button></td></tr>`).join("") || '<tr><td colspan="6" class="muted">No comments.</td></tr>'}</tbody></table></div>`;
}
document.addEventListener("click", async (e) => {
  const f = e.target.closest("[data-cf]"); if (f) { S.cf = f.dataset.cf; return comments(); }
  const b = e.target.closest("[data-cm]"); if (!b) return; const id = b.dataset.id, c = S.comments[id], act = b.dataset.cm; if (!c) return;
  try {
    if (act === "delete" && !confirm("Delete this comment permanently?")) return;
    const pid = c.publicationId, up = {};
    if (act === "approved") { up["comments/" + id + "/status"] = "approved"; up[`publicComments/${pid}/${id}`] = { id, visitorName: c.visitorName, message: c.message, createdAt: c.createdAt }; }
    else if (act === "hidden") { up["comments/" + id + "/status"] = "hidden"; up[`publicComments/${pid}/${id}`] = null; }
    else { up["comments/" + id] = null; up[`publicComments/${pid}/${id}`] = null; }
    await update(ref(db), up);
    const cnt = (await get(ref(db, "publicComments/" + pid))).size;      // approved count shown publicly
    if (S.pubs[pid]) await set(ref(db, `statistics/${pid}/comments`), cnt);
    toast("Comment updated."); await reload("comments");
  } catch (e2) { console.error(e2); toast("Action failed. Check permissions.", true); }
});

/* ---------- Statistics ---------- */
function stats() {
  const l = pubList(), t = totals(), max = Math.max(1, ...l.map((p) => st(p.id).views || 0));
  const br = { whatsapp: 0, facebook: 0, x: 0, copy: 0 }; l.forEach((p) => Object.entries(st(p.id).shareBreakdown || {}).forEach(([k, v]) => (br[k] = (br[k] || 0) + v)));
  view.innerHTML = `<h1>Statistics</h1><p class="muted">All figures come from live Firebase data. Share actions count clicks on share buttons, not confirmed shares.</p>
  <div class="kpis">${[["Total views", t.views], ["Comments (all)", t.comments], ["Share actions", t.shares], ["Publications", t.pubs]].map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${n(b)}</b></div>`).join("")}</div>
  <h2>Views per publication</h2><div class="bars">${l.map((p) => `<div class="bar2"><span>${esc(p.title)}</span><i style="width:${Math.round(((st(p.id).views || 0) / max) * 100)}%"></i><b>${n(st(p.id).views)}</b></div>`).join("") || '<p class="muted">No data yet.</p>'}</div>
  <h2>Share actions by channel</h2><div class="kpis">${Object.entries(br).map(([k, v]) => `<div class="kpi"><span>${k}</span><b>${n(v)}</b></div>`).join("")}</div>
  <h2>Engagement per publication</h2><div class="tw"><table><thead><tr><th>Publication</th><th>Views</th><th>Comments</th><th>Share actions</th><th>Engagement</th></tr></thead><tbody>${l.map((p) => { const s = st(p.id), v = s.views || 0; return `<tr><td>${esc(p.title)}</td><td>${n(v)}</td><td>${n(s.comments)}</td><td>${n(s.shares)}</td><td>${v ? (((s.comments || 0) + (s.shares || 0)) / v * 100).toFixed(1) + "%" : "–"}</td></tr>`; }).join("")}</tbody></table></div>
  <p class="muted" style="font-size:.85rem">Engagement = (comments + share actions) ÷ views.</p>`;
}

/* ---------- Categories ---------- */
function cats() {
  view.innerHTML = `<h1>Categories</h1><form id="cform" class="inl"><input id="cname" maxlength="40" placeholder="New category name" aria-label="New category name"><button class="b solid" type="submit">Add</button></form>
  <div class="tw"><table><thead><tr><th>Name</th><th>Publications</th><th></th></tr></thead><tbody>${Object.entries(S.cats).sort((a, b) => (a[1].order || 0) - (b[1].order || 0)).map(([id, c]) => `<tr><td>${esc(c.name)}</td><td>${pubList().filter((p) => p.categoryId === id).length}</td><td class="ta"><button class="b" data-ren="${id}">Rename</button> <button class="b danger" data-cdel="${id}">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
  $("#cform").onsubmit = async (e) => { e.preventDefault(); const nm = $("#cname").value.trim(); if (nm.length < 1) return; const id = slugify(nm);
    try { await set(ref(db, "categories/" + id), { name: nm, order: Object.keys(S.cats).length }); await reload("cats"); } catch (e2) { toast("Could not add category.", true); } };
}
document.addEventListener("click", async (e) => {
  const r = e.target.closest("[data-ren]"), d = e.target.closest("[data-cdel]");
  try {
    if (r) { const nm = prompt("New name", S.cats[r.dataset.ren].name); if (nm && nm.trim()) { await update(ref(db, "categories/" + r.dataset.ren), { name: nm.trim() }); await reload("cats"); } }
    if (d) { const used = pubList().filter((p) => p.categoryId === d.dataset.cdel).length; if (used) return toast(`Reassign the ${used} publication(s) first.`, true);
      if (confirm("Delete this category?")) { await remove(ref(db, "categories/" + d.dataset.cdel)); await reload("cats"); } }
  } catch (e2) { toast("Action failed.", true); }
});
