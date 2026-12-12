/* ==========================================================
   NATURE'S TREAT — store settings
   Everything a shop owner is likely to change lives here or in
   products.js. No other file needs editing for prices or shipping.
   ========================================================== */

// WhatsApp line that receives orders (international format, digits only).
// +234 703 356 6520
export const WHATSAPP_NUMBER = "2347033566520";

export const BRAND = "Nature's Treat";

// Prices are set per currency (not converted live): local pricing in the UK
// and Nigeria differs from the exchange rate, and shoppers see round numbers.
export const CURRENCIES = {
  GBP: { code: "GBP", symbol: "£", label: "£ GBP", locale: "en-GB", minor: 2 },
  NGN: { code: "NGN", symbol: "₦", label: "₦ NGN", locale: "en-NG", minor: 0 },
};
export const DEFAULT_CURRENCY = "GBP";

// Delivery. Fresh juice travels chilled, so UK and Nigeria get fixed rates and
// everywhere else is quoted personally on WhatsApp after the order arrives.
export const SHIPPING = {
  GB: {
    label: "United Kingdom",
    options: [
      {
        id: "uk-standard",
        name: "Chilled standard",
        eta: "2–3 working days",
        price: { GBP: 4.95, NGN: 9900 },
        freeOver: { GBP: 35 },
      },
      {
        id: "uk-next",
        name: "Chilled next day",
        eta: "Order by 2pm, Mon–Thu",
        price: { GBP: 7.95, NGN: 15900 },
      },
    ],
  },
  NG: {
    label: "Nigeria",
    options: [
      {
        id: "ng-lagos",
        name: "Lagos delivery",
        eta: "Same or next day",
        price: { GBP: 1.5, NGN: 2500 },
        freeOver: { NGN: 40000 },
      },
      {
        id: "ng-national",
        name: "Rest of Nigeria",
        eta: "2–4 working days, chilled courier",
        price: { GBP: 3.5, NGN: 6000 },
      },
    ],
  },
  INTL: {
    label: "Rest of the world",
    options: [
      {
        id: "intl-quote",
        name: "International chilled shipping",
        eta: "Quoted on WhatsApp before you pay",
        price: null,
      },
    ],
  },
};

// Countries offered at checkout. GB and NG map to their own zones; every other
// country uses INTL.
export const COUNTRIES = [
  ["GB", "United Kingdom"],
  ["NG", "Nigeria"],
  ["IE", "Ireland"],
  ["US", "United States"],
  ["CA", "Canada"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["NL", "Netherlands"],
  ["ES", "Spain"],
  ["IT", "Italy"],
  ["GH", "Ghana"],
  ["KE", "Kenya"],
  ["ZA", "South Africa"],
  ["AE", "United Arab Emirates"],
  ["AU", "Australia"],
  ["OTHER", "Another country"],
];

export const zoneFor = (country) =>
  country === "GB" || country === "NG" ? country : "INTL";
