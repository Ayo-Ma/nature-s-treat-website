/* ==========================================================
   CHECKOUT: details, address, delivery zone + options, totals,
   validation, and order hand-off to WhatsApp.
   (Swap placeOrder() for a Stripe Checkout call later; the
   order object it builds is already payment-ready.)
   ========================================================== */
import { SHIPPING, COUNTRIES, WHATSAPP_NUMBER, zoneFor } from "../store/config.js";
import { getCart, getCurrency, formatMoney, cartSubtotal, clearCart, onChange, keyOf } from "../store/state.js";
import { unitPrice, itemTitle, packById, flavourById, bundleById } from "../store/products.js";
import { initShell, esc, lineThumb, ICONS } from "../store/shell.js";

initShell();

const $ = (id) => document.getElementById(id);
const FORM_KEY = "nt-checkout-form";
const form = $("checkout-form");

/* ---------- country + delivery ---------- */
const countryEl = $("f-country");
countryEl.innerHTML = COUNTRIES.map(([code, name]) => `<option value="${code}">${esc(name)}</option>`).join("");

let shipId = null;

function deliveryFor(country, cur, subtotal) {
  const zone = SHIPPING[zoneFor(country)];
  return zone.options.map((o) => {
    const free = o.freeOver?.[cur] != null && subtotal >= o.freeOver[cur];
    return { ...o, cost: o.price ? (free ? 0 : o.price[cur]) : null, free };
  });
}

function renderAddressRules() {
  const zone = zoneFor(countryEl.value);
  const label = $("f-postcode-label");
  const input = $("f-postcode");
  if (zone === "GB") {
    label.textContent = "Postcode";
    input.required = true;
    input.autocomplete = "postal-code";
    $("f-postcode-error").textContent = "Enter a full UK postcode, like SW1A 1AA.";
  } else if (zone === "NG") {
    label.textContent = "State";
    input.required = true;
    input.autocomplete = "address-level1";
    $("f-postcode-error").textContent = "Enter your state, like Lagos or Abuja FCT.";
  } else {
    label.innerHTML = 'Postcode or ZIP <span class="nt-opt">(optional)</span>';
    input.required = false;
    input.autocomplete = "postal-code";
  }
}

function renderShipping() {
  const cur = getCurrency();
  const opts = deliveryFor(countryEl.value, cur, cartSubtotal(cur));
  if (!opts.some((o) => o.id === shipId)) shipId = opts[0].id;
  $("ship-options").innerHTML = opts
    .map(
      (o) => `
      <div class="nt-ship">
        <input type="radio" name="ship" id="ship-${o.id}" value="${o.id}" ${o.id === shipId ? "checked" : ""}>
        <label for="ship-${o.id}">
          <span><span class="nt-ship-name">${esc(o.name)}</span><span class="nt-ship-eta">${esc(o.eta)}</span></span>
          <span class="nt-ship-price">${o.cost == null ? "Quoted" : o.free ? "Free" : formatMoney(o.cost, cur)}</span>
        </label>
      </div>`,
    )
    .join("");
  // nudge toward free delivery when it's close
  const std = opts.find((o) => o.freeOver?.[cur] != null);
  if (std && !std.free) {
    const gap = std.freeOver[cur] - cartSubtotal(cur);
    $("ship-options").insertAdjacentHTML(
      "beforeend",
      `<p class="nt-foot-note">Add ${formatMoney(gap, cur)} more for free ${esc(std.name.toLowerCase())}.</p>`,
    );
  }
}

function totals() {
  const cur = getCurrency();
  const subtotal = cartSubtotal(cur);
  const opt = deliveryFor(countryEl.value, cur, subtotal).find((o) => o.id === shipId);
  const delivery = opt?.cost;
  return { cur, subtotal, opt, delivery, total: subtotal + (delivery ?? 0) };
}

function renderSummary() {
  const items = getCart();
  if (!items.length) return renderEmpty();
  const { cur, subtotal, delivery, total } = totals();
  $("summary-lines").innerHTML = `<ul class="nt-lines">${items
    .map(
      (i) => `
      <li class="nt-line">
        <span class="nt-line-img"><img src="${esc(lineThumb(i))}" alt="" width="447" height="558" loading="lazy"></span>
        <div class="nt-line-main">
          <span class="nt-line-title">${esc(itemTitle(i))}</span>
          <span class="nt-line-sub">Qty ${i.qty} · ${formatMoney(unitPrice(i, cur), cur)} each</span>
        </div>
        <span class="nt-line-total">${formatMoney(unitPrice(i, cur) * i.qty, cur)}</span>
      </li>`,
    )
    .join("")}</ul>`;
  $("summary-totals").innerHTML = `
    <div><dt>Subtotal</dt><dd>${formatMoney(subtotal, cur)}</dd></div>
    <div><dt>Delivery</dt><dd>${delivery == null ? "Quoted on WhatsApp" : delivery === 0 ? "Free" : formatMoney(delivery, cur)}</dd></div>
    <div class="nt-grand"><dt>Total${delivery == null ? " before delivery" : ""}</dt><dd>${formatMoney(total, cur)}</dd></div>`;
  $("place-total").textContent = formatMoney(total, cur);
}

function renderEmpty() {
  $("checkout-root").innerHTML = `
    <div class="nt-empty" style="justify-items:start;text-align:left;padding:1rem 0 4rem">
      <p class="nt-empty-title">Your bag is empty.</p>
      <p>Add a flavour or a mixed box, then come back here to check out.</p>
      <a class="nt-btn nt-btn-primary" href="./shop.html">Shop flavours <span class="nt-btn-disc">${ICONS.arrow}</span></a>
    </div>`;
}

function renderAll() {
  if (!$("checkout-form")) return;
  renderAddressRules();
  renderShipping();
  renderSummary();
}

/* ---------- remember what was typed (this tab only) ---------- */
const FIELDS = ["name", "phone", "email", "country", "line1", "line2", "city", "postcode", "notes"];
function restore() {
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(FORM_KEY)) || {}; } catch {}
  FIELDS.forEach((f) => { if (saved[f] != null) form.elements[f].value = saved[f]; });
  if (!saved.country) countryEl.value = getCurrency() === "NGN" ? "NG" : "GB";
}
function persist() {
  const data = Object.fromEntries(FIELDS.map((f) => [f, form.elements[f].value]));
  try { sessionStorage.setItem(FORM_KEY, JSON.stringify(data)); } catch {}
}

/* ---------- validation ---------- */
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
function check(name) {
  const el = form.elements[name];
  const v = el.value.trim();
  let ok = true;
  if (name === "phone") ok = v.replace(/\D/g, "").length >= 7;
  else if (name === "email") ok = !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  else if (name === "postcode") ok = !el.required || (zoneFor(countryEl.value) === "GB" ? UK_POSTCODE.test(v) : v.length >= 2);
  else if (el.required) ok = v.length > 0;
  const field = el.closest(".nt-field");
  field?.toggleAttribute("data-invalid", !ok);
  el.setAttribute("aria-invalid", String(!ok));
  const err = field?.querySelector(".nt-error");
  if (err) {
    err.id ||= `${el.id}-err`;
    ok ? el.removeAttribute("aria-describedby") : el.setAttribute("aria-describedby", err.id);
  }
  return ok;
}
function validate() {
  const bad = ["name", "phone", "email", "line1", "city", "postcode"].filter((n) => !check(n));
  const consent = $("f-consent").checked;
  $("consent-field").toggleAttribute("data-invalid", !consent);
  if (!consent) bad.push("consent");
  return bad;
}

/* ---------- order ---------- */
function orderRef() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  return `NT-${ymd}-${rand}`;
}

function buildMessage(order) {
  const { cur } = order;
  const lines = order.items.map((i) => `• ${i.qty} × ${i.title} — ${formatMoney(i.lineTotal, cur)}`);
  const c = order.customer;
  const addr = [c.line1, c.line2, c.city, c.postcode, c.countryName].filter(Boolean).join(", ");
  return [
    `Hi Nature's Treat! I'd like to place an order.`,
    ``,
    `Order ${order.ref}`,
    ...lines,
    ``,
    `Subtotal: ${formatMoney(order.subtotal, cur)}`,
    `Delivery (${order.delivery.name}): ${order.delivery.cost == null ? "please quote" : order.delivery.cost === 0 ? "Free" : formatMoney(order.delivery.cost, cur)}`,
    `Total: ${formatMoney(order.total, cur)}${order.delivery.cost == null ? " + delivery" : ""}`,
    ``,
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.email ? `Email: ${c.email}` : null,
    `Deliver to: ${addr}`,
    c.notes ? `Notes: ${c.notes}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

function placeOrder() {
  const { cur, subtotal, opt, total } = totals();
  const f = form.elements;
  const country = countryEl.value;
  const order = {
    ref: orderRef(),
    createdAt: new Date().toISOString(),
    cur,
    items: getCart().map((i) => ({
      key: keyOf(i), type: i.type, id: i.id, pack: i.pack ?? null, qty: i.qty,
      title: itemTitle(i), unit: unitPrice(i, cur), lineTotal: unitPrice(i, cur) * i.qty,
      bottles: (i.type === "bundle" ? bundleById(i.id).contents.reduce((n, [, q]) => n + q, 0) : packById(i.pack).count) * i.qty,
    })),
    subtotal,
    delivery: { id: opt.id, name: opt.name, cost: opt.cost },
    total,
    customer: {
      name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(),
      country, countryName: COUNTRIES.find(([c]) => c === country)?.[1] ?? country,
      line1: f.line1.value.trim(), line2: f.line2.value.trim(), city: f.city.value.trim(),
      postcode: f.postcode.value.trim().toUpperCase(), notes: f.notes.value.trim(),
    },
  };
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(order))}`;
  try { localStorage.setItem("nt-last-order", JSON.stringify(order)); } catch {}
  window.open(url, "_blank", "noopener");
  clearCart();
  try { sessionStorage.removeItem(FORM_KEY); } catch {}
  renderDone(order, url);
}

function renderDone(order, url) {
  const bottles = order.items.reduce((n, i) => n + i.bottles, 0);
  $("checkout-title").textContent = `Thank you, ${order.customer.name.split(" ")[0]}.`;
  document.title = "Order sent — Nature's Treat";
  $("checkout-root").innerHTML = `
    <section class="nt-done" aria-labelledby="checkout-title" tabindex="-1" id="done">
      <span class="nt-done-ref">Order ${esc(order.ref)} · ${bottles} bottle${bottles === 1 ? "" : "s"} · ${formatMoney(order.total, order.cur)}${order.delivery.cost == null ? " + delivery" : ""}</span>
      <p class="nt-muted" style="font-size:1.05rem;line-height:1.6">WhatsApp should have opened with your order filled in. Press send there and we’ll take it from here.</p>
      <ol class="nt-next">
        <li><div><strong>Send the message</strong><span>If WhatsApp didn’t open, use the button below. Your order details are already written.</span></div></li>
        <li><div><strong>We confirm</strong><span>We check stock and your delivery slot, usually within a few hours.</span></div></li>
        <li><div><strong>You pay, we press</strong><span>We send secure payment details, then deliver your bottles chilled.</span></div></li>
      </ol>
      <div style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center">
        <a class="nt-btn nt-btn-primary" href="${url}" target="_blank" rel="noopener">Open WhatsApp <span class="nt-btn-disc">${ICONS.arrow}</span></a>
        <a class="nt-link-btn" href="./shop.html">Back to the shop</a>
      </div>
    </section>`;
  $("done").focus();
  window.scrollTo({ top: 0 });
}

/* ---------- events ---------- */
if (getCart().length) {
  restore();
  renderAll();
  form.addEventListener("input", (e) => {
    persist();
    if (e.target.closest(".nt-field[data-invalid]")) check(e.target.name);
  });
  form.addEventListener("focusout", (e) => {
    if (e.target.value && FIELDS.includes(e.target.name)) check(e.target.name);
  });
  countryEl.addEventListener("change", () => {
    persist();
    renderAll();
    if ($("f-postcode").closest("[data-invalid]")) check("postcode");
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "ship") { shipId = e.target.value; renderSummary(); }
    if (e.target.id === "f-consent") $("consent-field").toggleAttribute("data-invalid", !e.target.checked);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = validate();
    const errBox = $("form-error");
    if (bad.length) {
      errBox.textContent = `Please check ${bad.length === 1 ? "one field" : `${bad.length} fields`} below before sending your order.`;
      errBox.classList.add("is-on");
      const first = bad[0] === "consent" ? $("f-consent") : form.elements[bad[0]];
      first.focus();
      return;
    }
    errBox.classList.remove("is-on");
    placeOrder();
  });
  onChange(() => {
    if (!getCart().length) return renderEmpty();
    renderAll();
  });
} else {
  renderEmpty();
}
