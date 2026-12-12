# Nature's Treat: product context

## What it is
Cold-pressed juice in 300ml bottles: fruit, roots and spices, no artificial sweetener, best served chilled. Made in the UK (for UK orders) and in Lagos (for Nigerian orders). Online shop for both markets equally, with international orders quoted case by case. Founders stay unnamed for now.

## Who it's for
- **UK buyers** (default currency GBP) who want premium chilled juice delivered.
- **Nigerian buyers**, Lagos first (currency NGN, picked automatically for the Africa/Lagos timezone).
- Gifting and repeat buyers through the mixed boxes.

## How ordering works (confirmed)
- A full shop (search, sort and filter), product pages, a bag and checkout.
- **Checkout sends the order to WhatsApp**: +234 703 356 6520 (`js/store/config.js`). The team confirms stock and the delivery slot, then sends payment details. Nothing is charged on the site.
- Built so Stripe can replace `placeOrder()` in `js/pages/checkout.js` later. The order object is already complete.
- GBP and NGN, each with its own set prices; there is no live conversion.

## Catalogue
- **Live:** Apple Ginger, Melapine, Beetfire, GlowMix. Mixed boxes: The Discovery Four and The Orchard Twelve.
- **Coming soon:** Greenrush, Zobo Bloom, Sunzest and Cocolime. These are proposed flavours that show "Notify me" until the owner confirms them. To launch one, set `status: "live"` in `js/store/products.js`.

## Assumptions to confirm (not yet product truth)
- **Prices are launch estimates** based on market research (December 2026):
  - Single: £3.95 / ₦3,500.
  - 6-pack: £21 / ₦19,500.
  - 12-pack: £39 / ₦36,000.
  - Discovery Four: £15 / ₦13,500.
- **Delivery rates:**
  - UK chilled standard: £4.95, free over £35.
  - UK next day: £7.95.
  - Lagos: ₦2,500, free over ₦40,000.
  - Rest of Nigeria: ₦6,000.
  - International: quoted.
- Delivery times shown on product and checkout pages.
- The four new flavour recipes.
- Problems reported within 48 hours with a photo are replaced or refunded; perishable bottles that arrived in good condition can't be returned.
- Legal entity and address for the privacy notice and terms, and a legal review of both.

## Content rules
- No invented testimonials, reviews, ratings or press.
- No health or medical claims (UK/EU nutrition-claim rules). Use only "100% natural", "no artificial sweetener" and "best served chilled".
- Hide links and sections until the thing behind them is real.

## Design
The brand's own world, as in the original site (git commit 8697873), made readable and grounded:
- Mint pages, deep forest chapters, coral buttons and hand-drawn coral underlines, leaf and orange stickers.
- Bricolage Grotesque for headlines (700, normal spacing), Manrope for text.
- Real lifestyle photography; product cards are photos with a cut-out bottle standing on the corner.
- The homepage tells a story: a flavour carousel hero, ticker strips, chapters from "flavour first" to "press to fridge".
- Inspiration: vibebevvy.com (playful, story-led drink brand), never copied.
- Rejected directions: "The Sunlit Orchard", "The Market Stall" crates, and a clean white Apple-style restyle.
DESIGN.md still describes the Sunlit Orchard and needs refreshing.
