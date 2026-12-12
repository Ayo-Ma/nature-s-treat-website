/* ==========================================================
   Shared behaviour for every content page: product tiles
   (Add + lift-to-bag), prices that switch currency in place,
   delivery route tiles, and the scroll-led motion (reveals,
   statements that light up word by word, images that open
   out to the edges).
   ========================================================== */
import { PACKS, BUNDLES, flavourById, bundleById } from "../store/products.js";
import { SHIPPING } from "../store/config.js";
import { addToCart, onChange, formatMoney, getCurrency } from "../store/state.js";
import { initShell, toast, bumpBag, esc } from "../store/shell.js";
import { liftToBag } from "../store/crate.js";
import { initMotion } from "./motion.js";

// "£35.00" reads fussier than "£35" in a sentence; keep pence only when there are some.
const roundMoney = (v, cur) => formatMoney(v, cur).replace(/\.00$/, "");

/* ---------- prices: update the numbers, never rebuild the crates ---------- */
function updatePrices() {
  const cur = getCurrency();
  document.querySelectorAll("[data-item]").forEach((el) => {
    const [kind, id] = el.dataset.item.split(":");
    const price = kind === "bundle" ? bundleById(id)?.price[cur] : PACKS[0].price[cur];
    const out = el.querySelector(".nt-price strong");
    if (out && price != null) out.textContent = formatMoney(price, cur);
  });
  document.querySelectorAll("[data-money]").forEach((el) => {
    const [gbp, ngn] = el.dataset.money.split("/").map(Number);
    el.textContent = formatMoney(cur === "NGN" ? ngn : gbp, cur);
  });
}

/* ---------- delivery route boards (UK in pounds, Nigeria in naira) ---------- */
const ROUTES = [
  { zone: "GB", title: "United Kingdom", cur: "GBP", note: "Made in the UK" },
  { zone: "NG", title: "Nigeria", cur: "NGN", note: "Made in Lagos" },
];
function renderRoutes() {
  document.querySelectorAll("[data-routes]").forEach((host) => {
    host.innerHTML = ROUTES.map(({ zone, title, cur, note }) => {
      const z = SHIPPING[zone];
      const rows = z.options
        .map((o) => {
          const free = o.freeOver?.[cur];
          return `<div class="nt-rate"><strong>${esc(o.name)}</strong><span>${esc(o.eta)}${free ? ` · free over ${roundMoney(free, cur)}` : ""}</span><b>${formatMoney(o.price[cur], cur)}</b></div>`;
        })
        .join("");
      return `<div class="nt-route">
        <div class="nt-route-head"><h3>${title}</h3><span>${note}</span></div>
        <div class="nt-route-body">${rows}</div>
      </div>`;
    }).join("");
  });
}

/* ---------- Add from any crate ---------- */
function bindAdd() {
  document.addEventListener("click", (e) => {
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
}

/* ---------- scroll-led motion ---------- */
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function initReveal() {
  const els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    }),
    { rootMargin: "0px 0px -12% 0px" },
  );
  els.forEach((el) => io.observe(el));
}

// Wrap every word of a statement in a span so it can light up as it passes.
function splitWords(el) {
  const out = [];
  const walk = (node, hl) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span");
          w.className = hl ? "w hl" : "w";
          w.textContent = part;
          frag.append(w);
          out.push(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        walk(child, hl || child.classList.contains("hl"));
      }
    });
  };
  walk(el, false);
  return out;
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function initScrollScenes() {
  const statements = [...document.querySelectorAll("[data-statement]")].map((el) => ({ el, words: splitWords(el) }));
  const expands = [...document.querySelectorAll("[data-expand]")];
  if (!statements.length && !expands.length) return;
  if (reducedMotion()) {
    statements.forEach(({ words }) => words.forEach((w) => w.classList.add("is-lit")));
    expands.forEach((el) => el.style.setProperty("--p", "1"));
    return;
  }
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    statements.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      // starts lighting as the block's top reaches 85% of the screen, done when its middle reaches the centre
      const t = clamp01((vh * 0.85 - r.top) / (vh * 0.35 + r.height / 2));
      const n = Math.round(t * words.length);
      words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
    });
    expands.forEach((el) => {
      const r = el.getBoundingClientRect();
      const t = clamp01((vh - r.top) / (vh * 0.75));
      el.style.setProperty("--p", t.toFixed(3));
    });
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
}

// Moving strips stop on hover, and a tap or click stops (or restarts) them for touch and keyboard users.
function initTickers() {
  document.querySelectorAll(".nt-ticker, .nt-days").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      el.classList.toggle("is-paused");
    });
  });
}

export function initSite() {
  initShell();
  initTickers();
  bindAdd();
  // GSAP runs the reveals when it can; the CSS fallback covers the rest
  if (!initMotion()) initReveal();
  initScrollScenes();
  renderRoutes();
  updatePrices();
  let cur = getCurrency();
  onChange(() => {
    if (getCurrency() === cur) return;
    cur = getCurrency();
    updatePrices();
  });
}
