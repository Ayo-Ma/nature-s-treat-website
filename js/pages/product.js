/* ==========================================================
   PRODUCT: the real bottle on its own colour (swipe it or use the
   arrows for the next flavour), pack + quantity, add to bag (the
   bottle flies into the bag), swatches, pairings, bundle upsell.
   ========================================================== */
import { PRODUCTS, PACKS, BUNDLES, flavourById, productUrl } from "../store/products.js";
import { getCurrency, formatMoney, addToCart, onChange } from "../store/state.js";
import { initShell, esc, toast, bumpBag, openCart } from "../store/shell.js";
import { crateHtml, liftToBag } from "../store/crate.js";
import { WHATSAPP_NUMBER } from "../store/config.js";
import { initMotion, gsapReady } from "./motion.js";

initShell();
initMotion();

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
let product = flavourById(params.get("flavour")) || PRODUCTS[0];
let packId = PACKS.some((p) => p.id === params.get("pack")) ? params.get("pack") : "1";
let qty = 1;
const g = gsapReady() && !reduced ? window.gsap : null;
const stage = $("stage");
const pdpTop = $("pdp-top");
const stageBottle = $("stage-bottle");
const stageWord = $("stage-word");
const stageIngs = $("stage-ings");
let swapTl = null;
let float = null;

/* ---------- render ---------- */
function renderStatic() {
  const p = product;
  document.title = `${p.name} — Nature's Treat`;
  $("crumb-name").textContent = p.name;
  $("p-name").textContent = p.name;
  $("p-tag").textContent = p.tagline;
  $("p-story").textContent = p.story;

  const badges = [];
  if (p.status === "soon") badges.push('<span class="nt-badge nt-badge--soon">Coming soon</span>');
  if (p.badge) badges.push(`<span class="nt-badge">${esc(p.badge)}</span>`);
  p.tastes.filter((t) => t.toLowerCase() !== (p.badge || "").toLowerCase()).forEach((t) => badges.push(`<span class="nt-badge">${esc(t)}</span>`));
  $("buy-badges").innerHTML = badges.join("");

  $("p-ingredients").innerHTML = p.ingredients
    .map((i, n) => `<li style="--dot:${n % 2 ? p.colors.accent : p.colors.liquid}">${esc(i)}</li>`)
    .join("");
  const meter = (label, v) =>
    `<div class="nt-meter"><span>${label}</span><span class="nt-meter-bar" role="img" aria-label="${label}: ${v} out of 5">${[1, 2, 3, 4, 5]
      .map((i) => `<i class="${i <= v ? "on" : ""}"></i>`)
      .join("")}</span></div>`;
  $("p-profile").innerHTML = meter("Sweetness", p.profile.sweet) + meter("Zing", p.profile.zing) + meter("Depth", p.profile.depth);

  $("swatches").innerHTML = PRODUCTS.map(
    (f) => `<li><button type="button" class="nt-swatch" style="--swatch:${f.colors.liquid}" data-flavour="${f.id}"
      aria-current="${f.id === p.id}" ${f.status === "soon" ? "data-soon" : ""}
      aria-label="${esc(f.name)}${f.status === "soon" ? " (coming soon)" : ""}" title="${esc(f.name)}"><span></span></button></li>`,
  ).join("");

  // pairings: two live flavours that share a taste or moment, then fill up
  const others = PRODUCTS.filter((f) => f.id !== p.id);
  const score = (f) =>
    (f.status === "live" ? 4 : 0) +
    f.tastes.filter((t) => !p.tastes.includes(t)).length + // contrast is the point of a pairing
    f.moments.filter((m) => p.moments.includes(m)).length * 2;
  const picks = others.sort((a, b) => score(b) - score(a)).slice(0, 3);
  $("pairs").innerHTML = picks.map((f) => crateHtml(f, { blurb: "tagline" })).join("");
}

function renderPrice() {
  const cur = getCurrency();
  const p = product;
  const soon = p.status === "soon";
  const pack = PACKS.find((x) => x.id === packId);
  $("p-price").textContent = formatMoney(pack.price[cur] * qty, cur);
  $("p-each").textContent =
    `${soon ? "Expected price · " : ""}${qty > 1 ? `${qty} × ` : ""}${pack.label}${pack.count > 1 ? ` · ${formatMoney(pack.price[cur] / pack.count, cur)} a bottle` : ""}`;

  const packsEl = $("packs");
  const legend = packsEl.querySelector("legend").outerHTML;
  packsEl.innerHTML =
    legend +
    PACKS.map(
      (k) => `
      <div class="nt-pack">
        <input type="radio" name="pack" id="pack-${k.id}" value="${k.id}" ${k.id === packId ? "checked" : ""}>
        <label for="pack-${k.id}">
          <span class="nt-pack-name">${k.label}</span>
          <span class="nt-pack-price">${formatMoney(k.price[cur], cur)}</span>
          ${k.note ? `<span class="nt-pack-note">${k.note}</span>` : `<span class="nt-pack-each">1 bottle</span>`}
        </label>
      </div>`,
    ).join("");

  const add = $("add-btn");
  add.disabled = soon;
  $("add-label").textContent = soon ? "Coming soon" : "Add to bag";
  $("qty").value = qty;
  $("qty-minus").disabled = qty <= 1;
  $("qty-plus").disabled = qty >= 99;

  const msg = soon
    ? `Hi Nature's Treat! Please let me know when ${p.name} launches.`
    : `Hi Nature's Treat! I'd like to order ${qty} × ${p.name} ${pack.label} (${formatMoney(pack.price[cur] * qty, cur)}).`;
  $("wa-quick").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  $("wa-quick-label").textContent = soon ? `Tell me when ${p.name} lands` : "Or order this on WhatsApp";

  const disc = BUNDLES.find((b) => b.id === "discovery-four");
  $("discovery-price").textContent = formatMoney(disc.price[cur], cur);
}

/* ---------- the stage: real bottle, giant name, ingredient pills ---------- */
const srcsetOf = (b) => `${b.replace(".webp", "-520.webp")} 167w, ${b} 320w`;
function paintColours(p) {
  pdpTop.style.setProperty("--bg", p.colors.soft);
  pdpTop.style.setProperty("--juice", p.colors.liquid);
}
function paintStage(p) {
  stageWord.innerHTML = `<span>${esc(p.word || p.name)}</span>`;
  stageIngs.innerHTML = p.ingredients.slice(0, 5).map((i) => `<li>${esc(i)}</li>`).join("");
  stageBottle.srcset = srcsetOf(p.bottle);
  stageBottle.src = p.bottle;
  stageBottle.alt = `${p.name} bottle`;
}
function startFloat() {
  float?.kill();
  if (!g) return;
  float = g.timeline();
  float.to(stageBottle, { y: -12, rotation: 1.2, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
  [...stageIngs.children].forEach((li, i) =>
    float.to(li, { y: i % 2 ? 8 : -8, duration: 1.8 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0));
}
function swapStage(p, dir) {
  if (!g) { paintColours(p); paintStage(p); return; }
  swapTl?.progress(1);
  float?.kill();
  swapTl = g.timeline({ onComplete: () => { swapTl = null; startFloat(); } });
  swapTl
    .to(stageBottle, { x: 0, xPercent: -80 * dir, rotation: -14 * dir, scale: 0.85, autoAlpha: 0, duration: 0.4, ease: "power3.in" }, 0)
    .to([stageWord, stageIngs], { autoAlpha: 0, y: -20, duration: 0.3, ease: "power2.in" }, 0)
    .to(pdpTop, { "--bg": p.colors.soft, "--juice": p.colors.liquid, duration: 0.7, ease: "power2.inOut" }, 0)
    .call(() => paintStage(p), null, 0.4)
    .fromTo(stageBottle, { y: 0, xPercent: 80 * dir, rotation: 16 * dir, scale: 0.75, autoAlpha: 0 },
      { xPercent: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(1.5)" }, 0.42)
    .fromTo(stageWord, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out" }, 0.45)
    .set(stageIngs, { autoAlpha: 1, y: 0 }, 0.5)
    .add(() => g.fromTo(stageIngs.children, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2.2)", stagger: 0.07 }), 0.55);
}
const neighbour = (step) => PRODUCTS[(PRODUCTS.indexOf(product) + step + PRODUCTS.length) % PRODUCTS.length];

function initStage() {
  paintColours(product);
  paintStage(product);
  $("stage-prev").addEventListener("click", () => switchFlavour(neighbour(-1).id, { dir: -1 }));
  $("stage-next").addEventListener("click", () => switchFlavour(neighbour(1).id, { dir: 1 }));
  if (!g) return;

  // warm the cache so a swap never waits for an image
  addEventListener("load", () => PRODUCTS.forEach((f) => {
    const img = new Image();
    img.sizes = stageBottle.sizes;
    img.srcset = srcsetOf(f.bottle);
    img.src = f.bottle;
  }), { once: true });

  const intro = g.timeline({ delay: 0.1, onComplete: startFloat });
  intro
    .from(stageBottle, { yPercent: 40, rotation: 10, scale: 0.8, autoAlpha: 0, duration: 1.1, ease: "back.out(1.4)" })
    .from(stageWord.children, { yPercent: 60, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 }, 0.1)
    .from(stageIngs.children, { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(2.2)", stagger: 0.08 }, 0.5)
    .from("#buy > *", { y: 30, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity,visibility" }, 0.15);

  if (matchMedia("(pointer: fine)").matches) {
    const wx = g.quickTo(stageWord, "x", { duration: 0.8, ease: "power3" });
    const ix = g.quickTo(stageIngs, "x", { duration: 0.8, ease: "power3" });
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      wx(px * -36);
      ix(px * 24);
    });
  }

  const Observer = window.Observer;
  if (!Observer) return;
  g.registerPlugin(Observer);
  Observer.create({
    target: stage,
    type: "touch,pointer",
    dragMinimum: 4,
    lockAxis: true,
    ignore: "button",
    onPress: () => { float?.pause(); swapTl?.progress(1); },
    onDrag: (self) => { const dx = self.x - self.startX; g.set(stageBottle, { x: dx * 0.5, rotation: dx * 0.04 }); },
    onRelease: (self) => {
      const dx = self.x - self.startX;
      if (Math.abs(dx) > 50) return switchFlavour(neighbour(dx < 0 ? 1 : -1).id, { dir: dx < 0 ? 1 : -1 });
      g.to(stageBottle, { x: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.5)", onComplete: startFloat });
    },
  });
}

/* ---------- actions ---------- */
let adding = false;
async function addSelected() {
  if (adding || product.status !== "live") return;
  adding = true;
  const btn = $("add-btn");
  btn.setAttribute("aria-busy", "true");
  liftToBag(btn, stageBottle);
  if (g) g.fromTo(stageBottle, { yPercent: 0 }, { yPercent: -8, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
  addToCart({ type: "flavour", id: product.id, pack: packId, qty });
  const pack = PACKS.find((x) => x.id === packId);
  toast(`${qty > 1 ? `${qty} × ` : ""}${product.name} ${pack.label.toLowerCase()} added to your bag`);
  bumpBag();
  btn.removeAttribute("aria-busy");
  adding = false;
}

function switchFlavour(id, { push = true, dir = 0 } = {}) {
  const next = flavourById(id);
  if (!next || next.id === product.id) return;
  if (!dir) dir = PRODUCTS.indexOf(next) > PRODUCTS.indexOf(product) ? 1 : -1;
  product = next;
  if (push) history.replaceState(null, "", productUrl(id));
  renderStatic();
  renderPrice();
  swapStage(product, dir);
}

/* ---------- events ---------- */
document.addEventListener("change", (e) => {
  if (e.target.name === "pack") {
    packId = e.target.value;
    renderPrice();
    document.getElementById(`pack-${packId}`)?.focus();
  }
});
$("qty-minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); renderPrice(); });
$("qty-plus").addEventListener("click", () => { qty = Math.min(99, qty + 1); renderPrice(); });
$("qty").addEventListener("change", (e) => {
  const v = parseInt(e.target.value, 10);
  qty = Number.isFinite(v) ? Math.min(99, Math.max(1, v)) : 1;
  renderPrice();
});
$("add-btn").addEventListener("click", addSelected);
$("add-discovery").addEventListener("click", () => {
  addToCart({ type: "bundle", id: "discovery-four", qty: 1 });
  toast("The Discovery Four added to your bag");
  bumpBag();
  openCart();
});
document.addEventListener("click", (e) => {
  const quick = e.target.closest("#pairs [data-add]");
  if (quick) {
    liftToBag(quick);
    addToCart({ type: "flavour", id: quick.dataset.add, pack: "1", qty: 1 });
    toast(`${flavourById(quick.dataset.add).name} added to your bag`);
    bumpBag();
    return;
  }
  const sw = e.target.closest("[data-flavour]");
  if (sw) { switchFlavour(sw.dataset.flavour); document.querySelector(`[data-flavour="${sw.dataset.flavour}"]`)?.focus(); return; }
  const link = e.target.closest("[data-flavour-link]");
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    switchFlavour(link.dataset.flavourLink);
    $("main").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
});

renderStatic();
renderPrice();
let shownCur = getCurrency();
onChange(() => {
  renderPrice();
  if (getCurrency() !== shownCur) { shownCur = getCurrency(); renderStatic(); }
});
initStage();
