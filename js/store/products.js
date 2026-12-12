/* ==========================================================
   NATURE'S TREAT — product catalogue
   ----------------------------------------------------------
   PRICES: launch estimates set from market research (Dec 2026):
   premium UK cold-pressed juice sells at roughly £3–£4.75 a bottle;
   Lagos small-batch cold-pressed at roughly ₦3,000–₦4,000 a bottle,
   6-packs around ₦17,000–₦20,000. Confirm before launch.

   COMING SOON flavours (status: "soon") are proposals: they show in
   the shop and can be viewed, but cannot be added to the bag until
   you change status to "live".

   Images: bottle shots live in assets/images/products/. New-flavour
   shots, when generated, go to assets/images/generated/bottles/
   (see assets/images/generated/MANIFEST.md).
   ========================================================== */

export const BOTTLE_ML = 300;

// Pack sizes shared by every single-flavour product.
export const PACKS = [
  { id: "1", label: "Single", count: 1, price: { GBP: 3.95, NGN: 3500 } },
  { id: "6", label: "6-pack", count: 6, price: { GBP: 21.0, NGN: 19500 }, note: "Save 11%" },
  { id: "12", label: "12-pack", count: 12, price: { GBP: 39.0, NGN: 36000 }, note: "Save 18%" },
];

// Filter vocabularies (labels shown in the shop).
export const TASTES = ["Zesty", "Tropical", "Earthy", "Warming", "Fresh", "Floral", "Citrus"];
export const MOMENTS = ["Morning", "Desk break", "After a workout", "Sunshine", "With food"];

export const PRODUCTS = [
  {
    id: "apple-ginger",
    name: "Apple Ginger",
    status: "live",
    order: 1,
    added: "2026-01-01",
    tagline: "Crisp apple, a warm ginger kick and a bright lemon finish.",
    story:
      "Our first blend and still the one people reach for first. Pressed green apple carries the sweetness, fresh ginger brings the warmth and a squeeze of lemon keeps it bright.",
    ingredients: ["Apple", "Ginger", "Lemon"],
    tastes: ["Zesty", "Warming"],
    moments: ["Morning", "Desk break"],
    profile: { sweet: 3, zing: 4, depth: 2 },
    colors: { liquid: "#e3b62f", accent: "#5f9f2f", ink: "#2c6e37", soft: "#f4efc9" },
    image: "./assets/images/products/product-apple-ginger.webp",
    crate: "./assets/images/crates/apple-ginger.webp",
    bottle: "./assets/images/bottles/apple-ginger.webp",
    word: "zingy",
    lifestyle: "./assets/images/lifestyles/apple-ginger-640.webp",
  },
  {
    id: "melapine",
    name: "Melapine",
    status: "live",
    order: 2,
    added: "2026-01-01",
    badge: "Tropical",
    tagline: "Watermelon, pineapple and ginger for bright, tropical refreshment.",
    story:
      "Summer in a bottle. Juicy watermelon and ripe pineapple make it light and sweet, with a quiet line of ginger underneath so it never tastes flat.",
    ingredients: ["Watermelon", "Pineapple", "Ginger"],
    tastes: ["Tropical"],
    moments: ["Sunshine", "After a workout"],
    profile: { sweet: 4, zing: 2, depth: 1 },
    colors: { liquid: "#ee5a55", accent: "#f2a12e", ink: "#b4441a", soft: "#fbe1dc" },
    image: "./assets/images/products/product-melapine.webp",
    crate: "./assets/images/crates/melapine.webp",
    bottle: "./assets/images/bottles/melapine.webp",
    word: "juicy",
    lifestyle: "./assets/images/lifestyles/melapine-640.webp",
  },
  {
    id: "beetfire",
    name: "Beetfire",
    status: "live",
    order: 3,
    added: "2026-01-01",
    tagline: "Beetroot, apple, lemon, ginger and cucumber in one bold blend.",
    story:
      "Deep, earthy and properly bold. Beetroot gives it that colour and body, apple and cucumber round it out, and ginger with lemon light the fire.",
    ingredients: ["Beetroot", "Apple", "Lemon", "Ginger", "Cucumber"],
    tastes: ["Earthy", "Warming"],
    moments: ["After a workout", "With food"],
    profile: { sweet: 2, zing: 3, depth: 5 },
    colors: { liquid: "#8e1838", accent: "#b3264f", ink: "#8e1838", soft: "#f3dbe2" },
    image: "./assets/images/products/product-beetfire.webp",
    crate: "./assets/images/crates/beetfire.webp",
    bottle: "./assets/images/bottles/beetfire.webp",
    word: "bold",
    lifestyle: "./assets/images/lifestyles/beetfire-640.webp",
  },
  {
    id: "glowmix",
    name: "GlowMix",
    status: "live",
    order: 4,
    added: "2026-01-01",
    tagline: "Carrot, orange and turmeric, warmed with ginger and black pepper.",
    story:
      "Golden and gently spiced. Sweet carrot and orange up front, then turmeric, ginger and a pinch of black pepper for a warm, rounded finish.",
    ingredients: ["Carrot", "Orange", "Turmeric", "Black pepper", "Ginger", "Lemon"],
    tastes: ["Citrus", "Warming"],
    moments: ["Morning", "Sunshine"],
    profile: { sweet: 3, zing: 3, depth: 3 },
    colors: { liquid: "#ef8320", accent: "#e8671a", ink: "#b4441a", soft: "#fde5cc" },
    image: "./assets/images/products/product-glowmix.webp",
    crate: "./assets/images/crates/glowmix.webp",
    bottle: "./assets/images/bottles/glowmix.webp",
    word: "golden",
    lifestyle: "./assets/images/lifestyles/glowmix-640.webp",
  },

  /* ---------- proposed flavours: status "soon" until confirmed ---------- */
  {
    id: "greenrush",
    name: "Greenrush",
    status: "soon",
    order: 5,
    added: "2026-12-01",
    tagline: "Cucumber, apple, spinach, lime and mint. Clean, green and cooling.",
    story:
      "The freshest thing in the fridge. Cucumber and apple keep it light, spinach gives it the green, and lime with fresh mint make it snap.",
    ingredients: ["Cucumber", "Apple", "Spinach", "Lime", "Mint"],
    tastes: ["Fresh", "Zesty"],
    moments: ["After a workout", "Desk break"],
    profile: { sweet: 2, zing: 3, depth: 2 },
    colors: { liquid: "#7fb23f", accent: "#3f8f3a", ink: "#2c6e37", soft: "#e3f1d3" },
    image: "./assets/images/generated/bottles/product-greenrush.webp",
    crate: "./assets/images/crates/greenrush.webp",
    bottle: "./assets/images/bottles/greenrush.webp",
    word: "fresh",
    lifestyle: "./assets/images/generated/lifestyle/greenrush-life-640.webp",
  },
  {
    id: "zobo-bloom",
    name: "Zobo Bloom",
    status: "soon",
    order: 6,
    added: "2026-12-01",
    tagline: "Hibiscus, pineapple, ginger and clove. Our nod to Lagos zobo.",
    story:
      "Inspired by the zobo we grew up with. Tart hibiscus petals steeped deep red, softened with pineapple and spiced with ginger and a little clove.",
    ingredients: ["Hibiscus", "Pineapple", "Ginger", "Clove"],
    tastes: ["Floral", "Warming"],
    moments: ["With food", "Sunshine"],
    profile: { sweet: 3, zing: 3, depth: 4 },
    colors: { liquid: "#7b1230", accent: "#c2185b", ink: "#8e1838", soft: "#f5d7e2" },
    image: "./assets/images/generated/bottles/product-zobo-bloom.webp",
    crate: "./assets/images/crates/zobo-bloom.webp",
    bottle: "./assets/images/bottles/zobo-bloom.webp",
    word: "floral",
    lifestyle: "./assets/images/generated/lifestyle/zobo-bloom-life-640.webp",
  },
  {
    id: "sunzest",
    name: "Sunzest",
    status: "soon",
    order: 7,
    added: "2026-12-01",
    tagline: "Orange, pink grapefruit, lemon and mint. Pure citrus sunshine.",
    story:
      "All citrus, all bright. Sweet orange meets pink grapefruit's gentle bitterness, with lemon for lift and a little mint to cool it down.",
    ingredients: ["Orange", "Pink grapefruit", "Lemon", "Mint"],
    tastes: ["Citrus", "Zesty"],
    moments: ["Morning", "Sunshine"],
    profile: { sweet: 3, zing: 5, depth: 1 },
    colors: { liquid: "#f6a529", accent: "#ef6f45", ink: "#b4441a", soft: "#feebc8" },
    image: "./assets/images/generated/bottles/product-sunzest.webp",
    crate: "./assets/images/crates/sunzest.webp",
    bottle: "./assets/images/bottles/sunzest.webp",
    word: "sunny",
    lifestyle: "./assets/images/generated/lifestyle/sunzest-life-640.webp",
  },
  {
    id: "cocolime",
    name: "Cocolime",
    status: "soon",
    order: 8,
    added: "2026-12-01",
    tagline: "Coconut water, pineapple and lime. Light, tropical and easy.",
    story:
      "The easy-going one. Coconut water makes it light and thirst-quenching, pineapple adds a little sweetness and lime keeps it lively.",
    ingredients: ["Coconut water", "Pineapple", "Lime"],
    tastes: ["Tropical", "Fresh"],
    moments: ["After a workout", "Sunshine"],
    profile: { sweet: 2, zing: 2, depth: 1 },
    colors: { liquid: "#e9e4c6", accent: "#7cb342", ink: "#2c6e37", soft: "#f1f4dc" },
    image: "./assets/images/generated/bottles/product-cocolime.webp",
    crate: "./assets/images/crates/cocolime.webp",
    bottle: "./assets/images/bottles/cocolime.webp",
    word: "cool",
    lifestyle: "./assets/images/generated/lifestyle/cocolime-life-640.webp",
  },
];

// Mixed boxes (sold as one item, fixed contents).
export const BUNDLES = [
  {
    id: "discovery-four",
    name: "The Discovery Four",
    status: "live",
    order: 9,
    added: "2026-06-01",
    kind: "bundle",
    word: "four",
    tagline: "One of each flavour. The best way to find your favourite.",
    contents: [
      ["apple-ginger", 1],
      ["melapine", 1],
      ["beetfire", 1],
      ["glowmix", 1],
    ],
    price: { GBP: 15.0, NGN: 13500 },
  },
  {
    id: "orchard-twelve",
    name: "The Orchard Twelve",
    status: "live",
    order: 10,
    added: "2026-06-01",
    kind: "bundle",
    word: "twelve",
    tagline: "Three of every flavour for the fridge door. Twelve bottles.",
    contents: [
      ["apple-ginger", 3],
      ["melapine", 3],
      ["beetfire", 3],
      ["glowmix", 3],
    ],
    price: { GBP: 39.0, NGN: 36000 },
    note: "Save 18%",
  },
];

export const flavourById = (id) => PRODUCTS.find((p) => p.id === id);
export const bundleById = (id) => BUNDLES.find((b) => b.id === id);
export const packById = (id) => PACKS.find((p) => p.id === id);

// One price lookup for anything that can sit in the bag.
export function unitPrice(item, currency) {
  if (item.type === "bundle") return bundleById(item.id)?.price[currency] ?? 0;
  return packById(item.pack)?.price[currency] ?? 0;
}

export function itemTitle(item) {
  if (item.type === "bundle") return bundleById(item.id)?.name ?? item.id;
  const p = flavourById(item.id);
  const pack = packById(item.pack);
  return `${p?.name ?? item.id}${pack ? ` · ${pack.label}` : ""}`;
}

export const productUrl = (id) => `./product.html?flavour=${encodeURIComponent(id)}`;
