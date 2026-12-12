/* ==========================================================
   The product card: the real bottle on its own flavour colour,
   a giant word behind it, then name, line, price and actions. Shared by the homepage, shop, story and pairings.
   ========================================================== */
import { PACKS, flavourById, productUrl } from "./products.js";
import { getCurrency, formatMoney } from "./state.js";
import { ICONS, esc } from "./shell.js";
import { WHATSAPP_NUMBER } from "./config.js";

const BUNDLE_JUICE = "#40974d";
const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const isBundle = (item) => item.type === "bundle" || item.kind === "bundle";
export const juiceOf = (item) => (isBundle(item) ? BUNDLE_JUICE : item.colors.liquid);

/**
 * @param item   a product or bundle from products.js
 * @param opts.tag      heading element for the name
 * @param opts.blurb    "ingredients" | "tagline"
 * @param opts.eager    load the bottle image eagerly (first viewport)
 * @param opts.size     "" | "lg" (large two-up tiles)
 */
export function crateHtml(item, { tag = "h3", blurb = "tagline", eager = false, size = "" } = {}) {
  const cur = getCurrency();
  const bundle = isBundle(item);
  const soon = item.status === "soon";
  const url = bundle ? `./shop.html?type=bundle` : productUrl(item.id);
  const load = eager ? `fetchpriority="high"` : `loading="lazy"`;

  const small = (src) => src.replace(".webp", "-520.webp");
  const word = item.word ? `<span class="nt-tile-word" aria-hidden="true">${esc(item.word)}</span>` : "";
  const media = bundle
    ? `${word}<span class="nt-tile-bundle" aria-hidden="true">${item.contents
        .map(([id]) => `<img src="${small(flavourById(id).bottle)}" alt="" width="167" height="520" loading="lazy" decoding="async" draggable="false">`)
        .join("")}</span>`
    : `${word}<img class="nt-tile-bottle" src="${small(item.bottle)}" srcset="${small(item.bottle)} 167w, ${item.bottle} 320w" sizes="(min-width: 1100px) 150px, 130px" alt="${esc(item.name)} bottle" width="167" height="520" decoding="async" draggable="false" ${load}>`;

  const tags = [];
  if (soon) tags.push(`<span class="nt-badge nt-badge--soon">Coming soon</span>`);
  else if (item.badge) tags.push(`<span class="nt-badge">${esc(item.badge)}</span>`);
  if (bundle) tags.push(`<span class="nt-badge">${item.contents.reduce((n, [, q]) => n + q, 0)} bottles</span>`);
  if (item.note) tags.push(`<span class="nt-badge nt-badge--save">${esc(item.note)}</span>`);

  const text = blurb === "ingredients" && !bundle ? item.ingredients.join(", ") : item.tagline;
  const price = bundle ? formatMoney(item.price[cur], cur) : formatMoney(PACKS[0].price[cur], cur);
  const priceNote = bundle ? "the box" : soon ? "expected price" : "300ml";

  let action;
  if (soon) {
    const msg = encodeURIComponent(`Hi Nature's Treat! Please let me know when ${item.name} launches.`);
    action = `<a class="nt-quick nt-quick--soft" href="https://wa.me/${WHATSAPP_NUMBER}?text=${msg}" target="_blank" rel="noopener" aria-label="Get told on WhatsApp when ${esc(item.name)} launches">Notify me</a>`;
  } else if (bundle) {
    action = `<button type="button" class="nt-quick" data-add-bundle="${item.id}" aria-label="Add ${esc(item.name)} to bag">Add to bag</button>`;
  } else {
    action = `<button type="button" class="nt-quick" data-add="${item.id}" aria-label="Add one ${esc(item.name)} to bag">Add to bag</button>`;
  }
  const more = bundle
    ? ""
    : `<a class="nt-more" href="${url}" data-flavour-link="${item.id}" aria-label="Explore ${esc(item.name)}">Explore${CHEVRON}</a>`;

  return `
  <article class="nt-tile nt-card${size ? ` nt-tile--${size}` : ""}${soon ? " is-soon" : ""}${bundle ? " is-bundle" : ""}" data-item="${bundle ? "bundle" : "flavour"}:${item.id}" style="--juice:${juiceOf(item)};--bg:${bundle ? "var(--mist)" : item.colors.soft}">
    <div class="nt-tile-media">
      ${tags.length ? `<span class="nt-tile-tags">${tags.join("")}</span>` : ""}
      ${media}
    </div>
    <div class="nt-tile-text">
      <${tag} class="nt-tile-name"><a class="nt-card-title" href="${url}">${esc(item.name)}</a></${tag}>
      <p class="nt-card-tag">${esc(text)}</p>
      <div class="nt-tile-foot">
        <p class="nt-price"><strong>${price}</strong> <small>${priceNote}</small></p>
        <div class="nt-tile-actions">${more}${action}</div>
      </div>
    </div>
  </article>`;
}

/**
 * Signature move: the bottle lifts off its tile and drops into the bag,
 * then a fresh one rises into place. Skipped under reduced motion.
 */
export function liftToBag(trigger, source = null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tile = trigger.closest(".nt-tile");
  const bottle = source || tile?.querySelector(".nt-tile-bottle, .nt-tile-bundle img:nth-child(2)");
  const bag = [...document.querySelectorAll("[data-cart-open]")].find((b) => b.offsetParent !== null);
  if (!bottle || !bag || !bottle.animate) return;
  const from = bottle.getBoundingClientRect();
  const to = bag.getBoundingClientRect();
  if (!from.width) return;

  const ghost = bottle.cloneNode();
  ghost.removeAttribute("loading");
  if (source) { ghost.removeAttribute("class"); ghost.removeAttribute("style"); }
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed", left: `${from.left}px`, top: `${from.top}px`,
    width: `${from.width}px`, height: `${from.height}px`, margin: 0, maxWidth: "none",
    zIndex: 9999, pointerEvents: "none", transformOrigin: "50% 100%",
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height);
  const s = Math.max(0.12, (to.height * 0.9) / from.height);
  ghost
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1, easing: "cubic-bezier(.2,.8,.3,1)" },
        { transform: `translate(0,${-from.height * 0.14}px) scale(1.03)`, opacity: 1, offset: 0.3, easing: "cubic-bezier(.55,0,.25,1)" },
        { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 1, offset: 0.92 },
        { transform: `translate(${dx}px,${dy}px) scale(${s * 0.6})`, opacity: 0 },
      ],
      { duration: 760, fill: "forwards" },
    )
    .finished.then(() => ghost.remove(), () => ghost.remove());

  if (source) return; // stage bottles animate themselves
  bottle.animate(
    [
      { transform: "translateY(18%)", opacity: 0, easing: "cubic-bezier(.16,1,.3,1)" },
      { transform: "translateY(0)", opacity: 1 },
    ],
    { duration: 560, delay: 640, fill: "backwards" },
  );
}
