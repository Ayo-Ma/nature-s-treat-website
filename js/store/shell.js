/* ==========================================================
   Shared page chrome for every page: bag drawer, bag count,
   currency switch, mobile menu (store pages) and toasts.
   Hooks (data attributes) so pages stay plain HTML:
     [data-cart-open]       opens the bag
     [data-cart-count]      shows the item count
     [data-currency-switch] becomes a £ / ₦ toggle
     [data-menu-open]       opens #store-menu (store pages)
   ========================================================== */
import { CURRENCIES } from "./config.js";
import {
  getCart, getCurrency, setCurrency, formatMoney, cartCount, cartSubtotal,
  setQty, removeItem, keyOf, onChange,
} from "./state.js";
import { unitPrice, itemTitle, flavourById, bundleById, productUrl, packById } from "./products.js";

export const ICONS = {
  bag: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sprout: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M31 56V33" stroke="#2c6e37" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M31 36C18 37 9 29 8 14c14-1 23 7 23 22Z" fill="#40974d"/><path d="M33 31c1-14 10-22 24-21-1 14-10 21-24 21Z" fill="#2c6e37"/></svg>',
};

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- toast ---------- */
let toastEl;
export function toast(message) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "nt-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  toastEl.innerHTML = `<span class="nt-toast-icon">${ICONS.check}</span><span>${esc(message)}</span>`;
  toastEl.classList.remove("is-on");
  void toastEl.offsetWidth;
  toastEl.classList.add("is-on");
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
}

/* ---------- currency switch ---------- */
function renderCurrencySwitches() {
  const current = getCurrency();
  document.querySelectorAll("[data-currency-switch]").forEach((host) => {
    host.classList.add("nt-currency");
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", "Currency");
    host.innerHTML = Object.values(CURRENCIES)
      .map(
        (c) =>
          `<button type="button" data-cur="${c.code}" aria-pressed="${c.code === current}">${c.label}</button>`,
      )
      .join("");
  });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cur]");
  if (b) setCurrency(b.dataset.cur);
});

/* ---------- bag drawer ---------- */
let drawer;
function buildDrawer() {
  drawer = document.createElement("dialog");
  drawer.className = "nt-drawer";
  drawer.setAttribute("data-lenis-prevent", "");
  drawer.setAttribute("aria-labelledby", "nt-drawer-title");
  drawer.innerHTML = `
    <div class="nt-drawer-panel">
      <header class="nt-drawer-head">
        <h2 id="nt-drawer-title">Your bag <span class="nt-drawer-count"></span></h2>
        <button type="button" class="nt-icon-btn" data-cart-close aria-label="Close bag">${ICONS.close}</button>
      </header>
      <div class="nt-drawer-body"></div>
      <footer class="nt-drawer-foot"></footer>
    </div>`;
  document.body.appendChild(drawer);
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer || e.target.closest("[data-cart-close]")) closeCart();
    const step = e.target.closest("[data-step]");
    if (step) {
      const item = getCart().find((i) => keyOf(i) === step.dataset.key);
      if (item) setQty(step.dataset.key, item.qty + Number(step.dataset.step));
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) removeItem(rm.dataset.key);
  });
  drawer.addEventListener("close", () => {
    document.documentElement.classList.remove("nt-locked");
    window.__lenis?.start();
  });
}

export function lineThumb(item) {
  const p = item.type === "bundle" ? flavourById(bundleById(item.id).contents[0][0]) : flavourById(item.id);
  return p?.image ?? "";
}

function renderDrawer() {
  if (!drawer) return;
  const cur = getCurrency();
  const items = getCart();
  drawer.querySelector(".nt-drawer-count").textContent = items.length ? `(${cartCount()})` : "";
  const body = drawer.querySelector(".nt-drawer-body");
  const foot = drawer.querySelector(".nt-drawer-foot");
  if (!items.length) {
    body.innerHTML = `
      <div class="nt-empty">
        <span class="nt-empty-mark">${ICONS.sprout}</span>
        <p class="nt-empty-title">Your bag is empty.</p>
        <p>Four fruit-forward blends are waiting in the shop.</p>
        <a class="nt-btn nt-btn-primary" href="./shop.html">Shop flavours <span class="nt-btn-disc">${ICONS.arrow}</span></a>
      </div>`;
    foot.innerHTML = `<div data-currency-switch></div>`;
    renderCurrencySwitches();
    return;
  }
  body.innerHTML = `<ul class="nt-lines">${items
    .map((i) => {
      const k = keyOf(i);
      const href = i.type === "bundle" ? "./shop.html?type=bundle" : productUrl(i.id);
      const sub = i.type === "bundle" ? "Mixed box" : `${packById(i.pack).count} × 300ml`;
      return `
        <li class="nt-line">
          <a class="nt-line-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(lineThumb(i))}" alt="" width="447" height="558" loading="lazy"></a>
          <div class="nt-line-main">
            <a class="nt-line-title" href="${href}">${esc(itemTitle(i))}</a>
            <span class="nt-line-sub">${sub} · ${formatMoney(unitPrice(i, cur), cur)} each</span>
            <div class="nt-line-row">
              <div class="nt-stepper" role="group" aria-label="Quantity for ${esc(itemTitle(i))}">
                <button type="button" data-step="-1" data-key="${k}" aria-label="One fewer">${ICONS.minus}</button>
                <output aria-live="polite">${i.qty}</output>
                <button type="button" data-step="1" data-key="${k}" aria-label="One more" ${i.qty >= 99 ? "disabled" : ""}>${ICONS.plus}</button>
              </div>
              <button type="button" class="nt-link-btn" data-remove data-key="${k}">Remove</button>
            </div>
          </div>
          <span class="nt-line-total">${formatMoney(unitPrice(i, cur) * i.qty, cur)}</span>
        </li>`;
    })
    .join("")}</ul>`;
  foot.innerHTML = `
    <div class="nt-sum-row"><span>Subtotal</span><strong>${formatMoney(cartSubtotal(cur), cur)}</strong></div>
    <p class="nt-foot-note">Delivery is worked out at checkout. Free chilled UK delivery over £35.</p>
    <a class="nt-btn nt-btn-primary nt-btn-block" href="./checkout.html">Checkout <span class="nt-btn-disc">${ICONS.arrow}</span></a>
    <div class="nt-foot-row"><div data-currency-switch></div><a class="nt-link-btn" href="./shop.html">Keep shopping</a></div>`;
  renderCurrencySwitches();
}

export function openCart() {
  if (!drawer) buildDrawer();
  renderDrawer();
  if (!drawer.open) {
    drawer.showModal();
    document.documentElement.classList.add("nt-locked");
    window.__lenis?.stop();
  }
}
export function closeCart() {
  drawer?.close();
}

function renderCounts() {
  const n = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = n > 99 ? "99+" : String(n);
    el.hidden = n === 0;
  });
  document.querySelectorAll("[data-cart-open]").forEach((el) => {
    el.setAttribute("aria-label", n ? `Open bag, ${n} item${n === 1 ? "" : "s"}` : "Open bag, empty");
  });
}

export function bumpBag() {
  document.querySelectorAll("[data-cart-open]").forEach((el) => {
    el.classList.remove("is-bumped");
    void el.offsetWidth;
    el.classList.add("is-bumped");
  });
}

/* ---------- store-page mobile menu ---------- */
function bindMenu() {
  const menu = document.getElementById("store-menu");
  if (!menu) return;
  document.querySelectorAll("[data-menu-open]").forEach((b) =>
    b.addEventListener("click", () => menu.showModal()),
  );
  menu.addEventListener("click", (e) => {
    if (e.target === menu || e.target.closest("[data-menu-close]") || e.target.closest("a")) menu.close();
  });
}

/* ---------- header scroll state (store pages) ---------- */
function bindHeader() {
  const h = document.querySelector(".nt-header");
  if (!h) return;
  const on = () => h.classList.toggle("is-scrolled", window.scrollY > 8);
  on();
  window.addEventListener("scroll", on, { passive: true });
}

export function initShell() {
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-cart-open]");
    if (opener) {
      e.preventDefault();
      openCart();
    }
  });
  renderCounts();
  renderCurrencySwitches();
  bindMenu();
  bindHeader();
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  onChange(() => {
    renderCounts();
    renderCurrencySwitches();
    renderDrawer();
  });
}
