import { db, ref, get, onValue, query, orderByChild, limitToLast, $, cardHtml, DEFAULT_CATS } from "./fb.js";
const grid = $("#hgrid"), state = $("#hstate"), more = $("#hmore");
const msg = (t) => { grid.innerHTML = ""; grid.setAttribute("aria-busy", "false"); state.hidden = false; state.textContent = t; };
(async () => {
  try {
    const [cs, ps] = await Promise.all([get(ref(db, "categories")), get(query(ref(db, "publicPosts"), orderByChild("createdAt"), limitToLast(3)))]);
    const cats = cs.exists() ? cs.val() : DEFAULT_CATS;
    const posts = Object.values(ps.val() || {}).sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
    if (!posts.length) { more.hidden = true; return msg("No content has been published yet. Please check back soon."); }
    const stats = {}; grid.setAttribute("aria-busy", "false");
    const draw = () => (grid.innerHTML = posts.map((p) => cardHtml(p, cats, stats[p.id] || {})).join(""));
    draw(); posts.forEach((p) => onValue(ref(db, "statistics/" + p.id), (s) => { stats[p.id] = s.val() || {}; draw(); }, () => {}));   // live counters
  } catch (e) { console.error(e); more.hidden = true; msg("We could not load the latest content right now."); }
})();
