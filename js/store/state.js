/* ==========================================================
   Cart + currency state, persisted in localStorage and shared
   across pages (and across tabs via the "storage" event).
   ========================================================== */
import { CURRENCIES, DEFAULT_CURRENCY } from "./config.js";
import { unitPrice, flavourById, bundleById, packById } from "./products.js";

const CART_KEY = "nt-cart-v1";
const CUR_KEY = "nt-currency";
const listeners = new Set();

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: state just won't persist */
  }
};

/* ---------- currency ---------- */
function guessCurrency() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Africa/Lagos") return "NGN";
  } catch {}
  return DEFAULT_CURRENCY;
}

export function getCurrency() {
  const c = read(CUR_KEY, null);
  return CURRENCIES[c] ? c : guessCurrency();
}

export function setCurrency(code) {
  if (!CURRENCIES[code]) return;
  write(CUR_KEY, code);
  emit();
}

const formatters = {};
export function formatMoney(amount, currency = getCurrency()) {
  const c = CURRENCIES[currency];
  formatters[currency] ??= new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: c.code,
    minimumFractionDigits: c.minor,
    maximumFractionDigits: c.minor,
  });
  return formatters[currency].format(amount);
}

/* ---------- cart ---------- */
// Item: { type: "flavour" | "bundle", id, pack?, qty }
const keyOf = (i) => `${i.type}:${i.id}:${i.pack ?? ""}`;

const isValid = (i) =>
  i &&
  i.qty > 0 &&
  (i.type === "bundle"
    ? Boolean(bundleById(i.id))
    : flavourById(i.id)?.status === "live" && Boolean(packById(i.pack)));

export function getCart() {
  return read(CART_KEY, []).filter(isValid);
}

function saveCart(items) {
  write(CART_KEY, items);
  emit();
}

export function addToCart(item) {
  const items = getCart();
  const existing = items.find((i) => keyOf(i) === keyOf(item));
  if (existing) existing.qty = Math.min(99, existing.qty + (item.qty || 1));
  else items.push({ ...item, qty: Math.min(99, item.qty || 1) });
  saveCart(items);
}

export function setQty(key, qty) {
  let items = getCart();
  items = items
    .map((i) => (keyOf(i) === key ? { ...i, qty: Math.max(0, Math.min(99, qty)) } : i))
    .filter((i) => i.qty > 0);
  saveCart(items);
}

export const removeItem = (key) => setQty(key, 0);
export const clearCart = () => saveCart([]);
export { keyOf };

export function cartCount() {
  return getCart().reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(currency = getCurrency()) {
  return getCart().reduce((sum, i) => sum + unitPrice(i, currency) * i.qty, 0);
}

/* ---------- change notifications ---------- */
export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  listeners.forEach((fn) => fn());
}
window.addEventListener("storage", (e) => {
  if (e.key === CART_KEY || e.key === CUR_KEY) emit();
});
