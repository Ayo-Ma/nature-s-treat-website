/* ==========================================================
   SHOP: one sticky bar (search, sort, show, taste) with the
   results straight underneath. Cards keep their place in the
   DOM and GSAP Flip glides them to their new spots when the
   search or a filter changes. State lives in the URL, so
   "Mixed boxes" in the menu lands on the boxes, nothing else.
   ========================================================== */
import { PRODUCTS, BUNDLES, PACKS, flavourById } from "../store/products.js";
import { getCurrency, formatMoney, addToCart, onChange } from "../store/state.js";
import { initShell, toast, bumpBag } from "../store/shell.js";
import { crateHtml, liftToBag } from "../store/crate.js";
import { initMotion, gsapReady, prefersReduced } from "./motion.js";

initShell();
initMotion();

/* ---------- catalogue as one searchable list ---------- */
const ITEMS = [
  ...PRODUCTS.map((p) => ({ ...p, type: "flavour" })),
  ...BUNDLES.map((b) => ({
    ...b,
    type: "bundle",
    ingredients: [...new Set(b.contents.flatMap(([id]) => flavourById(id).ingredients))],
    tastes: [...new Set(b.contents.flatMap(([id]) => flavourById(id).tastes))],
    moments: [],
  })),
];
const priceOf = (item, cur) => (item.type === "bundle" ? item.price[cur] : PACKS[0].price[cur]);

/* ---------- search (typo-tolerant, with a few everyday synonyms) ---------- */
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const SYNONYMS = {
  box: ["bundle", "mixed"], bundle: ["box", "mixed"], spicy: ["warming", "ginger"], spice: ["warming"],
  green: ["fresh", "spinach", "cucumber"], red: ["beetroot", "hibiscus", "watermelon"], sweet: ["tropical"],
  sour: ["zesty", "citrus"], lime: ["citrus"], orange: ["citrus"], hibiscus: ["zobo"], zobo: ["hibiscus"],
};
const HAY = new Map(ITEMS.map((i) => [i.id, norm(
  [i.name, i.tagline, i.story ?? "", i.type === "bundle" ? "mixed box bundle" : "",
    ...i.ingredients, ...i.tastes, ...i.moments, i.status === "soon" ? "coming soon new" : ""].join(" "),
)]));
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
function matches(item, q) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = HAY.get(item.id);
  const words = hay.split(/[^a-z0-9]+/);
  return terms.every((t) =>
    [t, ...(SYNONYMS[t] || [])].some(
      (a) => hay.includes(a) || (a.length >= 4 && words.some((w) => near(w.slice(0, a.length + 1), a) || near(w, a))),
    ),
  );
}

/* ---------- state <-> URL ---------- */
const VIEWS = ["all", "flavour", "bundle", "soon"];
const state = { q: "", view: "all", taste: [], sort: "featured" };
function readUrl() {
  const p = new URLSearchParams(location.search);
  state.q = p.get("q") || "";
  const type = p.get("type");
  state.view = p.get("avail") === "soon" ? "soon" : type === "bundle" ? "bundle" : type === "flavour" ? "flavour" : "all";
  state.taste = (p.get("taste") || "").split(",").filter(Boolean);
  state.sort = p.get("sort") || "featured";
}
function writeUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.view === "soon") p.set("avail", "soon");
  else if (state.view !== "all") p.set("type", state.view);
  if (state.taste.length) p.set("taste", state.taste.join(","));
  if (state.sort !== "featured") p.set("sort", state.sort);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

/* ---------- filtering + sorting ---------- */
function passes(item, { ignoreTaste = false, view = state.view } = {}) {
  if (!matches(item, state.q)) return false;
  if (view === "flavour" && item.type !== "flavour") return false;
  if (view === "bundle" && item.type !== "bundle") return false;
  if (view === "soon" && item.status !== "soon") return false;
  if (!ignoreTaste && state.taste.length && !state.taste.some((t) => item.tastes.includes(t))) return false;
  return true;
}
function sorted(list) {
  const cur = getCurrency();
  const live = (i) => (i.status === "soon" ? 1 : 0);
  const by = {
    featured: (a, b) => live(a) - live(b) || a.order - b.order,
    "price-asc": (a, b) => live(a) - live(b) || priceOf(a, cur) - priceOf(b, cur) || a.order - b.order,
    "price-desc": (a, b) => live(a) - live(b) || priceOf(b, cur) - priceOf(a, cur) || a.order - b.order,
    name: (a, b) => a.name.localeCompare(b.name),
    newest: (a, b) => b.added.localeCompare(a.added) || a.order - b.order,
  }[state.sort] || ((a, b) => a.order - b.order);
  return [...list].sort(by);
}

/* ---------- elements ---------- */
const $ = (id) => document.getElementById(id);
const grid = $("shop-grid");
const countEl = $("result-count");
const emptyEl = $("shop-empty");
const clearAllBtn = $("shop-clear");
const qEl = $("shop-q");
const qClear = $("shop-q-clear");
const sortBtn = $("sort-btn");
const sortList = $("sort-list");
const sortLabel = $("sort-label");
const sortOpts = [...sortList.querySelectorAll("[data-sort]")];
const bar = $("shopbar");
const results = $("results");
const viewChips = [...document.querySelectorAll("[data-view]")];
const tasteChips = [...document.querySelectorAll("[data-taste]")];

// One card per item, built once and kept, so images never reload and Flip can follow them.
const nodes = new Map();
function nodeFor(item) {
  let el = nodes.get(item.id);
  if (!el) {
    const t = document.createElement("template");
    t.innerHTML = crateHtml(item, { tag: "h2", blurb: "tagline" }).trim();
    el = t.content.firstElementChild;
    el.dataset.flipId = item.id;
    nodes.set(item.id, el);
  }
  return el;
}

const motionOn = () => gsapReady() && window.Flip && !prefersReduced();

function render({ animate = true } = {}) {
  const list = sorted(ITEMS.filter((i) => passes(i)));
  const shown = new Set(list.map((i) => i.id));
  const flip = animate && motionOn() && grid.children.length ? window.Flip.getState(grid.children) : null;

  list.forEach((i) => { const el = nodeFor(i); el.style.display = ""; grid.appendChild(el); });
  ITEMS.filter((i) => !shown.has(i.id)).forEach((i) => { const el = nodeFor(i); el.style.display = "none"; grid.appendChild(el); });

  if (flip) {
    window.Flip.from(flip, {
      duration: 0.65, ease: "power3.inOut", stagger: 0.02, scale: false,
      onEnter: (els) => els.length && window.gsap.fromTo(els, { autoAlpha: 0, scale: 0.85, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.04, clearProps: "transform" }),
      onComplete: () => window.ScrollTrigger?.refresh(),
    });
  }

  const live = list.filter((i) => i.status !== "soon").length;
  countEl.textContent = `${list.length} ${list.length === 1 ? "product" : "products"}${list.length !== live ? ` · ${live} available now` : ""}`;
  emptyEl.hidden = list.length > 0;
  clearAllBtn.hidden = !(state.q || state.view !== "all" || state.taste.length);
  qClear.hidden = !state.q;
  paintSort();
  viewChips.forEach((c) => {
    c.setAttribute("aria-pressed", String(c.dataset.view === state.view));
    setCount(c, ITEMS.filter((i) => passes(i, { view: c.dataset.view })).length);
  });
  tasteChips.forEach((c) => {
    const on = state.taste.includes(c.dataset.taste);
    const n = ITEMS.filter((i) => passes(i, { ignoreTaste: true }) && i.tastes.includes(c.dataset.taste)).length;
    c.setAttribute("aria-pressed", String(on));
    setCount(c, n);
    // a taste with nothing behind it (in this view and search) can't be picked
    c.disabled = !on && n === 0;
  });
  writeUrl();
}

/* Each chip says how many products it would show. */
function setCount(chip, n) {
  let el = chip.querySelector(".nt-chip-count");
  if (!el) {
    el = document.createElement("span");
    el.className = "nt-chip-count";
    chip.append(el);
  }
  el.textContent = n;
}

/* ---------- the sort menu: a listbox, keyboard and pointer ---------- */
let activeSort = 0;
function paintSort() {
  sortOpts.forEach((o) => o.setAttribute("aria-selected", String(o.dataset.sort === state.sort)));
  const on = sortOpts.find((o) => o.dataset.sort === state.sort) || sortOpts[0];
  sortLabel.textContent = on.textContent.trim();
}
function setActive(i) {
  activeSort = (i + sortOpts.length) % sortOpts.length;
  sortOpts.forEach((o, j) => o.classList.toggle("is-active", j === activeSort));
  sortList.setAttribute("aria-activedescendant", sortOpts[activeSort].id);
}
const sortOpen = () => !sortList.hidden;
function openSort() {
  if (sortOpen()) return;
  sortList.hidden = false;
  sortBtn.setAttribute("aria-expanded", "true");
  setActive(Math.max(0, sortOpts.findIndex((o) => o.dataset.sort === state.sort)));
  sortList.focus({ preventScroll: true });
  if (motionOn()) {
    window.gsap.fromTo(sortList, { autoAlpha: 0, scale: 0.92, y: -8 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.8)" });
    window.gsap.fromTo(sortOpts, { autoAlpha: 0, x: 10 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: "power2.out", stagger: 0.03, delay: 0.05 });
  }
}
function closeSort(focusBtn = true) {
  if (!sortOpen()) return;
  sortList.hidden = true;
  sortBtn.setAttribute("aria-expanded", "false");
  sortList.removeAttribute("aria-activedescendant");
  if (focusBtn) sortBtn.focus({ preventScroll: true });
}
function chooseSort(i) {
  const v = sortOpts[i].dataset.sort;
  closeSort();
  if (v === state.sort) return;
  state.sort = v;
  render();
  bringResultsIntoView();
}
sortBtn.addEventListener("click", () => (sortOpen() ? closeSort() : openSort()));
sortBtn.addEventListener("keydown", (e) => {
  if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); openSort(); }
});
sortList.addEventListener("keydown", (e) => {
  const keys = {
    ArrowDown: () => setActive(activeSort + 1),
    ArrowUp: () => setActive(activeSort - 1),
    Home: () => setActive(0),
    End: () => setActive(sortOpts.length - 1),
    Enter: () => chooseSort(activeSort),
    " ": () => chooseSort(activeSort),
    Escape: () => closeSort(),
  };
  if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  else if (e.key === "Tab") closeSort(false);
});
sortOpts.forEach((o, i) => {
  o.addEventListener("click", () => chooseSort(i));
  o.addEventListener("pointermove", () => activeSort !== i && setActive(i));
});
document.addEventListener("pointerdown", (e) => { if (sortOpen() && !e.target.closest("#sort")) closeSort(false); });

/* Keep the first results in sight under the sticky bar. */
function bringResultsIntoView(force = false) {
  const barBottom = bar.getBoundingClientRect().bottom;
  const top = results.getBoundingClientRect().top;
  const tooHigh = top < barBottom - 1; // scrolled into the grid
  const tooLow = top > innerHeight * 0.55; // grid still far below (e.g. phone keyboard up)
  if (!force && !tooHigh && !tooLow) return;
  scrollTo({ top: scrollY + top - barBottom, behavior: prefersReduced() ? "auto" : "smooth" });
}

/* ---------- events ---------- */
let qTimer;
qEl.addEventListener("input", () => {
  clearTimeout(qTimer);
  qTimer = setTimeout(() => {
    state.q = qEl.value.trim();
    render();
    bringResultsIntoView();
  }, 140);
});
qEl.addEventListener("focus", () => bringResultsIntoView());
$("shop-search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.q = qEl.value.trim();
  render();
  qEl.blur();
  bringResultsIntoView(true);
});
qClear.addEventListener("click", () => {
  qEl.value = "";
  state.q = "";
  render();
  qEl.focus();
});
viewChips.forEach((c) => c.addEventListener("click", () => {
  state.view = VIEWS.includes(c.dataset.view) ? c.dataset.view : "all";
  render();
  bringResultsIntoView();
}));
tasteChips.forEach((c) => c.addEventListener("click", () => {
  const t = c.dataset.taste;
  state.taste = state.taste.includes(t) ? state.taste.filter((x) => x !== t) : [...state.taste, t];
  render();
  bringResultsIntoView();
}));
function clearAll() {
  Object.assign(state, { q: "", view: "all", taste: [] });
  qEl.value = "";
  render();
}
clearAllBtn.addEventListener("click", clearAll);
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-clear-all]")) return clearAll();
  const add = e.target.closest("[data-add]");
  if (add) {
    liftToBag(add);
    addToCart({ type: "flavour", id: add.dataset.add, pack: "1", qty: 1 });
    toast(`${flavourById(add.dataset.add).name} added to your bag`);
    bumpBag();
    return;
  }
  const addB = e.target.closest("[data-add-bundle]");
  if (addB) {
    liftToBag(addB);
    addToCart({ type: "bundle", id: addB.dataset.addBundle, qty: 1 });
    toast(`${BUNDLES.find((b) => b.id === addB.dataset.addBundle).name} added to your bag`);
    bumpBag();
  }
});

/* prices follow the currency switch without rebuilding the cards */
let shownCur = getCurrency();
onChange(() => {
  if (getCurrency() === shownCur) return;
  shownCur = getCurrency();
  ITEMS.forEach((i) => {
    const out = nodes.get(i.id)?.querySelector(".nt-price strong");
    if (out) out.textContent = formatMoney(priceOf(i, shownCur), shownCur);
  });
  if (state.sort.startsWith("price")) render();
});

/* ---------- start ---------- */
readUrl();
qEl.value = state.q;
render({ animate: false });
if (motionOn()) {
  const cards = [...grid.children].filter((el) => el.style.display !== "none");
  const tl = window.gsap.timeline({ delay: 0.15 });
  tl.from(cards, { y: 70, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.06 })
    .from(cards.map((c) => c.querySelector(".nt-tile-bottle")).filter(Boolean),
      { yPercent: 35, rotation: 22, autoAlpha: 0, duration: 0.9, ease: "back.out(2.2)", stagger: 0.06, clearProps: "transform" }, 0.3);
}
