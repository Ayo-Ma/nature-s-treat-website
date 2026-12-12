---
name: Nature's Treat
description: Cold-pressed juice for the UK and Lagos, told as a playful, sunny story on mint pages and deep forest chapters.
colors:
  paper: "#effaf1"
  mist: "#ddf0e1"
  mist-deep: "#c9e6cf"
  white: "#ffffff"
  ink: "#17301c"
  ink-2: "#2b4631"
  ink-3: "#43594a"
  hairline: "rgba(33, 69, 38, 0.26)"
  field-stroke: "#c9d4cb"
  leaf: "#40974d"
  leaf-ink: "#2c6e37"
  leaf-hover: "#235a2d"
  forest: "#214526"
  forest-deep: "#14331f"
  coral: "#ff8355"
  coral-hover: "#ff6d38"
  coral-ink: "#b4441a"
  hero-cream: "#fff7ee"
typography:
  hero-display:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(3.4rem, 1rem + 10vw, 10rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 1.5rem + 5vw, 6rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.4rem + 3vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  statement:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.2rem + 3.6vw, 4.75rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.1rem + 0.9vw, 1.875rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.005em"
    fontFeature: "\"cv11\", \"ss01\""
  label:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1
  caption:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  field: "0.75rem"
  card: "1.5rem"
  tile: "1.75rem"
  pill: "980px"
spacing:
  gutter-sm: "1.25rem"
  gutter-md: "2rem"
  gutter-lg: "2.5rem"
  section: "clamp(4.5rem, 3rem + 6vw, 9rem)"
  container: "1200px"
  wide: "1440px"
components:
  button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.forest-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.6rem 1.4rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.coral-hover}"
    textColor: "{colors.forest-deep}"
  button-dark:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.6rem 1.4rem"
    height: "2.875rem"
  button-dark-hover:
    backgroundColor: "{colors.leaf-ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.forest}"
    rounded: "{rounded.pill}"
    padding: "0.6rem 1.4rem"
    height: "2.875rem"
  button-ghost-hover:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
  hero-oval:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.forest-deep}"
    rounded: "50%"
    padding: "0 2.25rem"
    height: "4rem"
  hero-tab:
    backgroundColor: "rgba(12, 26, 15, 0.42)"
    textColor: "{colors.hero-cream}"
    rounded: "{rounded.pill}"
    padding: "0 0.95rem 0 0.55rem"
    height: "2.5rem"
  hero-tab-selected:
    backgroundColor: "{colors.hero-cream}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 0.9rem"
    height: "2.25rem"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 1rem"
    height: "3.25rem"
  product-tile:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0.6rem"
  quick-add:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 1.1rem"
    height: "2.6rem"
  badge-soon:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.pill}"
    padding: "0 0.7rem"
    height: "1.6rem"
  ticker:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.forest-deep}"
    padding: "0.95rem 0"
  ticker-leaf:
    backgroundColor: "{colors.leaf-ink}"
    textColor: "{colors.paper}"
    padding: "0.95rem 0"
  forest-chapter:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    padding: "{spacing.section}"
  footer:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.paper}"
---

# Design System: Nature's Treat

## Overview

**Creative North Star: "The Fridge-Door Storybook"**

This is the brand's own world, restored from the owner's original site and made readable and grounded. Pages are cool mint, chapters drop into deep forest green, and every page is a short story that ends at the fridge: flavour first, what's inside, press to fridge, real days, plain answers. Coral does two jobs only, buying and underlining, and it does both loudly. Leaf-sprig and orange stickers drift on the corners of photos the way magnets sit on a fridge door. The energy and storytelling take their cue from playful drink brands (vibebevvy.com as inspiration, never copied): big confident type, ticker strips, a cheeky mascot, scroll moments that reward attention.

Density is generous. Sections breathe on a fluid section rhythm, headlines are large and tight, body copy is a comfortable 17px Manrope. Everything is soft-cornered (pills and 1.5 to 1.75rem cards); depth comes from mint-to-white layering and long, soft green-tinted shadows, never from borders boxing things in. Photography is always real: lifestyle shots of people with the bottles, and product cut-outs.

Rejected and not to be revived: "The Sunlit Orchard", "The Market Stall" crates, the clean white Apple-style restyle set in Inter, and the split colour-panel hero.

**Key Characteristics:**
- Mint page, mist alternate chapters, white cards, deep forest chapters and a forest-deep footer.
- Coral for primary action and hand-drawn underlines; leaf greens for links and accents.
- Bricolage Grotesque 700 headlines at a readable -0.02 to -0.035em; Manrope for everything you read.
- One coral scribble underline per headline, drawn on as the headline reveals.
- Real lifestyle photography; product cards with a cut-out bottle standing on the photo's corner.
- Story devices: flavour carousel hero, tickers, word-lit statements, expanding image, numbered journey, photo marquee, pinned 3D bottle on the story page.
- All motion pauses on hover, focus or tap and switches off under reduced motion.

## Colors

A cool, fresh green family carrying one hot coral accent; the flavour colours of the juices appear only as tints on cards, dots and the story scene.

### Primary
- **Ripe Coral** (coral): Primary buttons (always with forest-deep text, 6.9:1), the hero oval, the bag count, "Coming soon" badges, numbered journey discs, FAQ plus discs, the coral ticker, and every hand-drawn scribble underline. On forest chapters it lights the highlighted statement word and link hovers.
- **Hot Coral** (coral-hover): Hover state of coral buttons and the oval only.
- **Burnt Coral Ink** (coral-ink): The only coral allowed as text on light surfaces: form errors, invalid field borders, the "soon" ring on swatches.

### Secondary
- **Leaf Ink** (leaf-ink): Links, arrow links, focus rings, checked controls, selected pack and shipping options, meter fills, the leaf ticker. 5.6:1 on mint.
- **Leaf** (leaf): Stickers, toast tick disc, the default juice tint on tiles and ingredient dots. Decorative, not for text.
- **Deep Leaf** (leaf-hover): Pressed/hover shade for leaf links.

### Tertiary
- **Forest** (forest): Forest chapters, dark buttons, quick-add buttons, the fruit-game tile, the product band, "Save" badges.
- **Forest Floor** (forest-deep): The footer, text on coral, the oval's outline and drop.
- **Hero Cream** (hero-cream): Warm cream for text set over photography in the hero (headline, line, tabs, header links while transparent). Light text on forest chapters uses the mint paper value instead.

### Neutral
- **Mint Paper** (paper): The page itself, and the light text colour on forest (the `--cream` custom property carries the same value).
- **Mist** (mist): Alternate chapters, icon buttons, steppers, ingredient chips, image placeholders.
- **Deep Mist** (mist-deep): Hover on mist controls, disabled buttons, empty meter segments.
- **White** (white): Cards, tiles, the bag drawer, sheets, inputs.
- **Forest Ink** (ink): Headlines and body, 13:1 on mint; also selected chips and toasts.
- **Moss Ink** (ink-2): Secondary text and ledes, 9:1 on mint.
- **Lichen Ink** (ink-3): Captions, placeholders, counts, 7:1 on mint.
- **Hairline** (hairline): Dividers in lists, FAQ rows, drawer and toolbar edges, chip borders.
- **Field Stroke** (field-stroke): Input, pack and shipping option borders at rest.

### Named Rules
**The Coral Has Two Jobs Rule.** Coral means "buy this" or "this word matters". It fills buttons, badges and discs and draws underlines; it never colours running text, and coral text never sits on coral.

**The Dark Text On Coral Rule.** Anything on coral is forest-deep. White or cream on coral fails contrast and is not used.

**The Flavour Tint Rule.** Juice colours enter only as soft tints (the tile media at 22% juice into mint, the story scene at 18% into white, the hero word's soft colour, the 1.1rem flavour dots). They never become UI colours for buttons or text on light surfaces.

## Typography

**Display Font:** Bricolage Grotesque (with Segoe UI, system-ui), self-hosted, weights 500 to 800, latin and latin-ext.
**Body Font:** Manrope (with Segoe UI, system-ui), self-hosted, weights 400 to 800, latin and latin-ext (the latin-ext subset carries the naira sign).

**Character:** A chunky, characterful grotesque with a little ink-trap swagger for headlines, paired with a clear, friendly geometric sans for reading, prices and controls.

### Hierarchy
- **Hero Display** (800, clamp up to 10rem, 0.9): The homepage hero title only, in hero cream over the photo, max 12ch on desktop.
- **Display** (700, clamp up to 6rem, 1.02): Page titles (inner page heads, the shop head, closing CTAs).
- **Headline** (700, clamp 2.25 to 4rem, 1.02): Section and chapter headlines, usually 14 to 20ch wide, balanced.
- **Statement** (700, clamp up to 4.75rem, 1.02, -0.03em): Word-by-word lit statements, max 16ch.
- **Title** (700, clamp 1.375 to 1.875rem, 1.2): Card and journey titles, FAQ group heads, route and summary heads. Tile names sit at 1.625rem; small feature titles at 1.3125rem.
- **Lead** (Manrope 500, clamp 1.125 to 1.375rem, 1.5): Ledes under headlines, max about 40rem.
- **Body** (Manrope 400, 1.0625rem, 1.55): Everything you read; prose capped at 68ch.
- **Label** (Manrope 600 to 700, 0.875 to 1rem): Buttons (700, 1rem), nav (600, 0.9375rem), chips and tabs (500 to 600, 0.875rem). Sentence case, no tracking.
- **Caption** (Manrope 400, 0.8125rem): Fine print, line subtitles, crumbs.

### Named Rules
**The Readable Swagger Rule.** Headlines are Bricolage 700 (800 only for the hero title and numerals in discs) with letter-spacing between -0.02em and -0.035em. Never the old -0.06em, never a system face for display.

**The Six-Rem Ceiling Rule.** Section and page display type tops out at 6rem. The hero title is the one sanctioned exception, up to 10rem.

**The No Kicker Rule.** No eyebrow or kicker labels above headlines, and no uppercase tracked labels. A headline starts the section on its own.

## Layout

A centred container of 1200px (1440px for the wide header, hero and footer) with a gutter of 1.25rem on phones, 2rem from 768px and 2.5rem from 1280px. Sections stack on a fluid rhythm (clamp 4.5rem to 9rem) and alternate mint, mist and forest so the page reads as chapters. Section heads are either a single stacked headline plus lede (left or centred) or a split head (headline left, lede right from 900px).

Chapters are two-column from 960px (1.05fr / 0.95fr, 5rem gap) and flip sides to zig-zag. Product shelves are auto-fill grids of 16rem minimum tiles (four across from 1100px); on phones under 760px the flavour shelf becomes a horizontal swipe row at 78% width with snap. The journey is three columns from 900px.

The homepage hero fills the viewport (min 34rem, 100svh) behind a transparent header. Desktop (960px and up): copy left-aligned at the bottom, mascot hanging top-left of the copy, tabs bottom-left and the oval bottom-right. Phones: a centred stack of mascot, title, line, tabs and oval. The story page pins a 3D bottle stage (top half on phones, left half from 960px) while chapter cards scroll past.

Breakpoints in use: 640, 768, 900, 960, 1000 (desktop nav), 1024, 1100 and 1280px.

## Elevation & Depth

Depth is tonal first: white cards on mint, mint on mist, cream text on forest. Shadows are long, soft and green-tinted, sitting low under the object so things feel set down on a table, not floating in UI space. Hover lifts tiles 4px and deepens their shadow. Cut-out bottles and lineup bottles use drop-shadow filters so the shadow follows the bottle shape. The hero alone uses a dark gradient shade over its photo and a soft text shadow under the headline.

### Shadow Vocabulary
- **Tile rest** (`box-shadow: 0 1px 0 rgba(33, 69, 38, 0.08), 0 14px 30px -22px rgba(20, 51, 31, 0.45)`): Product tiles.
- **Tile hover** (`box-shadow: 0 1px 0 rgba(33, 69, 38, 0.08), 0 24px 40px -24px rgba(20, 51, 31, 0.5)`): Tiles on hover, paired with a 4px lift.
- **Float** (`box-shadow: 0 18px 40px -18px rgba(21, 36, 26, 0.28)`): Token for floating elements.
- **Sheet** (`box-shadow: 0 24px 60px -20px rgba(21, 36, 26, 0.35)`): Bag drawer and toast.
- **Photo** (`box-shadow: 0 30px 60px -40px rgba(20, 51, 31, 0.6)`): Chapter photos; the marquee cards use `0 20px 40px -28px rgba(20, 51, 31, 0.55)`.
- **Hairline lip** (`box-shadow: 0 1px 0 rgba(33, 69, 38, 0.08)`): Feature and route cards.
- **Bottle drop** (`filter: drop-shadow(0 10px 10px rgba(20, 51, 31, 0.3))`): Cut-out bottles on tiles.

### Named Rules
**The Set-Down Shadow Rule.** Shadows are soft, offset downward and tinted forest green. The hero oval's solid 6px drop is the one hard shadow on the site and belongs to that button alone.

## Shapes

Everything is rounded and friendly. Pills (980px) for buttons, chips, tabs, badges, the currency toggle and search. Cards at 1.5rem, larger tiles, photos and boards at 1.75rem, fields and option cards at 0.75rem; image wells inside cards take the card radius minus their padding. Circles for icon buttons, steppers, swatches, number discs and FAQ discs. The hero button is a true oval (50% radius) tilted -3deg, and the marquee photo cards tilt alternately -2deg and 2.5deg. Hand-drawn curves (the scribble underline, the sticker line art, the mascot) supply the organic counterweight to the clean geometry. Borders are rare: 1px hairlines for dividers and chip edges, 2px forest-deep only on the oval.

## Components

### Buttons
Rounded, bold and tactile.
- **Shape:** Full pill (980px), min height 2.875rem (3.25rem for large and block buttons).
- **Primary:** Coral fill, forest-deep Manrope 700 at 1rem, padding 0.6rem 1.4rem. Hover deepens to hot coral; press scales to 0.98.
- **Dark:** Forest fill with mint text; hover shifts to leaf ink. Used for quick-add on tiles and secondary commits.
- **Ghost:** Transparent with a 1px forest border and forest text; hover fills forest. On forest surfaces the border and text turn cream.
- **Disabled:** Deep mist fill with lichen text.
- **Arrow link:** Leaf-ink text with a trailing arrow that nudges 2px on hover; underlines on hover.
- **Focus:** 2px leaf-ink outline at 3px offset, site-wide.

### Chips
- **Style:** White pill with a hairline border, Manrope 500 at 0.875rem, min height 2.25rem.
- **State:** Selected chips (and selected contact topics, open filter toggles) invert to ink fill with white text. Claims chips use a leaf-ink icon; on forest they become translucent cream with coral icons.

### Cards / Containers
- **Corner Style:** 1.5rem cards; 1.75rem for photos, boards, teasers and the summary.
- **Background:** White on mint or mist; forest for the band, teaser and game tile; coral for the box note.
- **Shadow Strategy:** Tile rest and hover shadows; flat hairline lip on feature and route cards (see Elevation).
- **Border:** None; hairlines only divide rows inside a card.
- **Internal Padding:** 1.5 to 2.25rem (clamped), 0.6rem for photo tiles.

### Inputs / Fields
- **Style:** White, 1px field-stroke border, 0.75rem radius, 3.25rem min height, Manrope 1.0625rem. Search is a white pill with an inset magnifier.
- **Focus:** Border turns leaf ink with a 3px soft leaf ring (rgba(44, 110, 55, 0.22)).
- **Error / Disabled:** Coral-ink border with a 3px coral ring and a coral-ink message; disabled controls drop to 40% opacity.
- **Options:** Pack and shipping options are white option cards that select with a leaf-ink border plus inset ring; checkboxes fill leaf ink with a white tick.

### Navigation
- **Header:** Sticky, 4rem, mint, gaining a hairline bottom border once scrolled. Logo mark plus the wordmark in Bricolage 700 forest. Desktop nav (from 1000px) is Manrope 600 at 0.9375rem in moss ink, darkening to ink on hover and for the current page. Currency toggle (GBP/NGN pill segmented control) and a circular bag button with a coral count disc.
- **See-through header:** Transparent over the home hero and every inner-page banner (`.nt-page--home`, `.nt-page--over`) with hero-cream links and controls, coral link hover; turns solid mint once scrolled.
- **Mobile:** A full-screen mint dialog with large Bricolage links (clamp 1.75 to 2.25rem) rising in with a 30ms stagger.
- **Footer:** Forest-deep, mint text at 78 to 80% opacity, coral link hover, the fruit-slicing game tile above the links.

### Bottle Stage Hero (signature)
The homepage opens on one real bottle at a time (the original packshots, cropped to `assets/images/bottles/`), standing on a plain field of its flavour's soft colour, with the flavour's word ("zingy", "juicy", "bold", "golden") in giant lowercase Bricolage 800 behind it in a softened juice colour. Copy sits left on desktop (kicker, flavour name, tagline, ingredient pills, coral oval "Add to bag · price", Explore link) and below the bottle on phones. Tap the bottle, swipe it (it follows the finger), use the arrows or pick a mini-bottle tab and the next one pops in: the old bottle flies out, the background colour tweens, the giant word's letters drop out and bounce back as the new word. Autoplays every 5.5s with a coral progress bar and a pause button; pauses on hover, focus, off-screen or hidden tab, and never autoplays under reduced motion. The header is see-through over it with dark ink text.

### Product Stage (signature)
The top of the product page is the flavour's soft colour edge to edge (`.nt-pdp-top`, under the see-through header), with the flavour's word in giant lowercase behind the bottle column only, so the buy column stays on clean colour. The real bottle stands in the left column with ingredient pills floating around it and prev/next arrows at the bottom corners. Swipe or the arrows switch flavour: the whole top tweens to the next colour and the bottle pops. Add to bag flies a copy of the bottle into the bag.

### Page Banner (signature)
Every inner page opens with the homepage's plain colour stage (`page_head` in the generator): a flat flavour soft colour edge to edge under the see-through header, a giant lowercase word behind in the juice colour mixed 74% into the background, the real bottles, and dark forest type. No photos and no shade. Story is full-height (apple-ginger, "flavour", all four bottles fanned, the word above their caps); Delivery (melapine, "chilled"), FAQ (glowmix, "asked") and Contact (beetfire, "hello") are 90svh with one or two bottles. On desktop the copy sits left and the bottles right, with the word behind the bottles and clear of the copy; on phones the bottles stand above the copy and the word rides high behind their necks. Slim mint banners (Shop, Checkout "nearly", Privacy, Terms) keep the giant word in a band above the title on phones and to the right on desktop; the Shop one adds four small bottles peeking up from its bottom edge. The headline is Bricolage 800 (clamp 3 to 7rem, 12ch, slim 2.75 to 5.5rem) with the coral scribble on its last word. A coral ticker strip of real claims can follow (Delivery, FAQ). Motion: the word lands and the bottles pop up in turn; on scroll the word slides, the bottles rise and spread and the copy fades.

### Product Tile (signature)
White card (0.6rem padding) holding a 4:5 well of the flavour's soft colour (mint for mixed boxes) with the flavour's word in giant lowercase near the top (30cqi, juice mixed 74%) and the real bottle standing in front of it; mixed boxes fan their four bottles. Hover lifts the card and rocks the bottle back. On Add, the bottle lifts off the tile into the bag. Below: Bricolage name, a one-line tag, price and a forest quick-add pill (coral "Notify me" for coming-soon flavours). Every product carries its `word` in `products.js`.

### Scribble Underline (signature)
A hand-drawn coral SVG stroke under one word of a headline, wiped on left to right with a `clip-path` inset over 1.1s once the headline reveals (on load inside banners). Clip-path, not stroke-dash: the stroke uses `non-scaling-stroke`, which breaks dash lengths on wide words.

### Stickers (signature)
Leaf-sprig and orange line-art stickers (5 to 6rem, 4rem on small phones) hung off the corners of photos and notes, slightly rotated, floating 10px on a 7s loop, decorative and non-interactive.

### Shop Bar
Shop results sit straight under the slim banner and one sticky bar: search plus a custom sort menu on the first row; "All / Flavours / Mixed boxes / Coming soon" (forest when on) and taste chips (coral when on) in one scrolling row, each chip showing how many products it would give. The sort is a button (forest-ink outline, "Sort · Featured") opening a white listbox with a tick on the current choice: arrows, Home/End, Enter/Space, Escape and outside click all work, and it opens with a small GSAP pop. No filter panels or sheets. Cards glide to their new places with GSAP Flip when anything changes; tastes with nothing behind them are disabled.

### Motion (GSAP)
Page scripts are bundled by esbuild into classic scripts in `js/dist/` (`npm run build`), so the site also works opened straight from disk. GSAP 3.15 is self-hosted in `js/vendor/gsap` (core, ScrollTrigger, SplitText on every page; Observer on home and product; Flip on shop) and driven from `js/pages/motion.js`: section headlines split into words that rise and un-tilt, `data-reveal` blocks arrive in staggered batches, shelf tiles rise and their bottles pop with a wobble, photos drift in their frames, banner words slide and bottles rise as you scroll away, stickers spin with the scroll, and the real-days strip leans with scroll speed. Under reduced motion, or if GSAP fails to load, the CSS reveals take over and nothing stays hidden.

### Tickers and Photo Marquee (signature)
Coral (forest-deep text) or leaf-ink (mint text) strips of Bricolage 700 phrases separated by small icons, scrolling 38s, one reversed. The "real days" marquee scrolls tilted white-framed lifestyle photos over 60s. Both pause on hover and tap and stop under reduced motion.

### Story Devices (signature)
- **Lit statement:** A Bricolage statement whose words light from 18% ink to full ink as it scrolls through, with the key word in leaf ink (coral on forest).
- **Expanding image:** A wide photo that opens from inset and rounded to near full width as it scrolls in.
- **Journey:** Three numbered photo steps from press to fridge, numbered with coral discs in Bricolage 800.
- **FAQ:** Hairline-divided disclosures with Bricolage questions and coral plus discs that rotate to a cross when open.
- **Story scrolly:** A pinned three.js bottle that refills with each flavour while the section background tints to 18% of that juice colour.

## Do's and Don'ts

### Do:
- **Do** put exactly one coral scribble underline on one key word per headline, and none in body copy.
- **Do** keep coral buttons and badges on forest-deep text, and use coral-ink when coral must be text on a light surface.
- **Do** alternate mint, mist and forest chapters so a long page reads as a story.
- **Do** use real lifestyle and product photography only, with cut-out bottles standing on the photo's bottom-right corner in product tiles.
- **Do** set hero copy over the dark shade at all times; if a photo changes, the shade stays.
- **Do** hang stickers off photo and card corners where they never cover body text, headlines or controls.
- **Do** give every moving device a pause (hover, focus, tap or a button) and switch it off under reduced motion.
- **Do** keep headlines Bricolage 700 at -0.02 to -0.035em and body Manrope at 1.0625rem.

### Don't:
- **Don't** revive "The Sunlit Orchard", the "Market Stall" crates, the clean white Apple-style restyle with Inter, or a split colour-panel hero.
- **Don't** add eyebrow or kicker labels above headlines.
- **Don't** put coral text on coral, or white text on coral.
- **Don't** set any display type above 6rem except the hero title (10rem ceiling), or tighten tracking past -0.035em.
- **Don't** fill a photo slot (hero, tile, chapter, journey, marquee) with an illustration or vector; the mascot and line-art stickers decorate photos, they never replace them.
- **Don't** invent testimonials, reviews, ratings, press or health claims to fill a section.
- **Don't** reuse the oval's hard drop shadow on other buttons or cards.

### Sanctioned detector exceptions
Recorded in `.impeccable/config.json`: the `marquee` rule is ignored on `*.html` (tickers and the photo strip are an owner-requested brand device that pause on hover and tap and stop under reduced motion); `cramped-padding` is ignored on `product.html` and `shop.html` (false positives from the 3D stage, stepper buttons and clamp() padding); two older `design-system-radius` allowances (1rem, 0.45rem) no longer match the shipped CSS (fields are 0.75rem, the checkbox is 0.4rem).
