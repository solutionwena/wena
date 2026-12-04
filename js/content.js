import { db, ref, get, query, orderByChild, limitToLast, $, esc, cardHtml, DEFAULT_CATS } from "./fb.js";
const grid = $("#grid"), filters = $("#filters"), state = $("#state");
let posts = [], cats = DEFAULT_CATS, stats = {}, active = "all";
function msg(t) { grid.innerHTML = ""; grid.setAttribute("aria-busy", "false"); state.hidden = false; state.textContent = t; }
function render() {
  const list = posts.filter((p) => active === "all" || p.categoryId === active);
  if (!list.length) return msg(active === "all" ? "No content has been published yet. Please check back soon." : "No publications in this category yet.");
  state.hidden = true; grid.innerHTML = list.map((p) => cardHtml(p, cats, stats[p.id])).join("");
}
function renderFilters() {
  const ids = Object.keys(cats).sort((a, b) => (cats[a].order || 0) - (cats[b].order || 0));
  filters.innerHTML = [["all", "All"], ...ids.map((id) => [id, cats[id].name])].map(([id, nm]) => `<button type="button" data-c="${esc(id)}" aria-pressed="${id === active}">${esc(nm)}</button>`).join("");
}
filters.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; active = b.dataset.c; renderFilters(); render(); });
renderFilters();
(async () => {
  try {
    const [cs, ps] = await Promise.all([get(ref(db, "categories")), get(query(ref(db, "publicPosts"), orderByChild("createdAt"), limitToLast(60)))]);
    if (cs.exists()) { cats = cs.val(); renderFilters(); }
    posts = Object.values(ps.val() || {}).sort((a, b) => b.createdAt - a.createdAt);
    const ss = await Promise.all(posts.map((p) => get(ref(db, "statistics/" + p.id)).catch(() => null)));
    posts.forEach((p, i) => (stats[p.id] = (ss[i] && ss[i].val()) || {}));
    grid.setAttribute("aria-busy", "false"); render();
  } catch (e) { console.error(e); msg("We could not load the content right now. Please try again later."); }
})();
