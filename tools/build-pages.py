# Generates every page of the Nature's Treat site from one shared shell.
# Run from the site folder: python tools/build-pages.py .   (or: npm run pages)
import json, re, sys, html
from pathlib import Path

SITE = Path(sys.argv[1])
WA = "2347033566520"
WA_DISPLAY = "+234 703 356 6520"

# ---------- product data (read from products.js so nothing is duplicated by hand) ----------
src = (SITE / "js/store/products.js").read_text(encoding="utf-8")
def objs(block):
    out = []
    for m in re.finditer(r"\{\s*id: \"([a-z-]+)\"(.*?)\n  \}", block, re.S):
        body = m.group(2)
        g = lambda k: (re.search(k + r': "([^"]*)"', body) or [None, None])[1]
        ings = re.search(r"ingredients: \[([^\]]*)\]", body)
        liquid = re.search(r'liquid: "([^"]+)"', body)
        contents = re.findall(r'\["([a-z-]+)", (\d+)\]', body)
        out.append(dict(
            id=m.group(1), name=g("name"), status=g("status"), tagline=g("tagline"), badge=g("badge"),
            note=g("note"), crate=g("crate"), lifestyle=g("lifestyle"), bottle=g("bottle"), word=g("word"),
            soft=(re.search(r'soft: "(#\w+)"', body) or [None, "#effaf1"])[1],
            ink=(re.search(r'ink: "(#\w+)"', body) or [None, "#2c6e37"])[1],
            story=(re.search(r'story:\s*"([^"]*)"', body) or [None, ""])[1],
            ingredients=[s.strip().strip('"') for s in ings.group(1).split(",")] if ings else [],
            liquid=liquid.group(1) if liquid else "#40974d",
            contents=[(a, int(b)) for a, b in contents],
            gbp=float(re.search(r"price: \{ GBP: ([\d.]+)", body).group(1)) if "price: { GBP" in body else None,
        ))
    return out
prod_block = src[src.index("export const PRODUCTS"):src.index("export const BUNDLES")]
bund_block = src[src.index("export const BUNDLES"):src.index("export const flavourById")]
PRODUCTS = objs(prod_block)
BUNDLES = objs(bund_block)
BYID = {p["id"]: p for p in PRODUCTS}
LIVE = [p for p in PRODUCTS if p["status"] == "live"]
SOON = [p for p in PRODUCTS if p["status"] == "soon"]
e = lambda s: html.escape(s or "", quote=True)

ICON = {
    "plus": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "check": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "bag": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    "close": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "menu": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h16M4 16h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "wa": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 19.5 5.6 16A7.5 7.5 0 1 1 8.4 18.6l-3.9.9Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 9.3c.3 1.9 2 3.8 4.4 4.6l1-1.1 1.6.8c-.1 1-1 1.7-2 1.6-3-.3-5.9-3.1-6.2-6.1-.1-1 .6-1.9 1.6-2l.8 1.6-1.2.6Z" fill="currentColor"/></svg>',
    "truck": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="17.5" r="1.8" stroke="currentColor" stroke-width="1.7"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="9.5" r="2.5" stroke="currentColor" stroke-width="1.7"/></svg>',
    "globe": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z" stroke="currentColor" stroke-width="1.7"/></svg>',
    "search": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    "filter": '<svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2" stroke="currentColor" stroke-width="2"/></svg>',
    "minus": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "pause": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    "play": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>',
    "drop": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    "snow": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "label": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    "bottle": '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 3h4v3.2c0 .7.4 1.3 1 1.7 1.3.8 2 2 2 3.5V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7.6c0-1.5.7-2.7 2-3.5.6-.4 1-1 1-1.7V3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 13h10" stroke="currentColor" stroke-width="1.7"/></svg>',
}
MARK = ('<svg class="nt-logo-mark" viewBox="0 0 64 64" aria-hidden="true">'
        '<path d="M27.5 52C13 43 12.5 22 31 7c10 14 9.5 33-3.5 45Z" fill="#40974d"/>'
        '<path d="M27.8 49.5 30.4 12" stroke="#effaf1" stroke-width="2.2" stroke-linecap="round" fill="none"/>'
        '<path d="M30 52c4.5-13 14-20 27.5-18.5C53 46 43 52.5 30 52Z" fill="#2c6e37"/>'
        '<path d="M31.5 50.5 54 36" stroke="#effaf1" stroke-width="2" stroke-linecap="round" fill="none"/></svg>')

NAV = [("shop", "./shop.html", "Shop"), ("boxes", "./shop.html?type=bundle", "Mixed boxes"),
       ("story", "./story.html", "Our story"), ("delivery", "./delivery.html", "Delivery"), ("faq", "./faq.html", "FAQ")]
MENU_NAV = NAV + [("contact", "./contact.html", "Contact")]

def head(title, desc, extra=""):
    return f"""<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{e(title)}</title>
    <meta name="description" content="{e(desc)}" />
    <meta name="theme-color" content="#effaf1" />
    <meta property="og:title" content="{e(title)}" />
    <meta property="og:description" content="{e(desc)}" />
    <meta property="og:type" content="website" />
    <link rel="icon" href="./favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="./favicon-32.png" sizes="32x32" type="image/png" />
    <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
    <link rel="manifest" href="./site.webmanifest" />
    <link rel="preload" href="./assets/fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="./assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin />
    <script>document.documentElement.classList.add("js")</script>
    <link rel="stylesheet" href="./css/tokens.css" />
    <link rel="stylesheet" href="./css/store.css" />
    <script defer src="./js/vendor/gsap/gsap.min.js"></script>
    <script defer src="./js/vendor/gsap/ScrollTrigger.min.js"></script>
    <script defer src="./js/vendor/gsap/SplitText.min.js"></script>{extra}
  </head>"""

def header(cur, skip="Skip to content"):
    links = "".join(
        f'<a href="{h}"{" aria-current=\"page\"" if k == cur else ""}>{t}</a>' for k, h, t in NAV)
    mlinks = "".join(f'<a href="{h}">{t}{ICON["arrow"].replace("<svg ", "<svg width=\"24\" height=\"24\" ")}</a>' for k, h, t in MENU_NAV)
    return f"""
  <body class="nt-page{' nt-page--home' if cur == 'home' else ''}">
    <a class="nt-skip" href="#main">{skip}</a>

    <header class="nt-header">
      <div class="nt-wrap nt-header-inner">
        <a class="nt-logo" href="./index.html" aria-label="Nature’s Treat home">
          {MARK}
          <span class="nt-logo-text"><span class="nt-logo-word">Nature’s Treat</span><span class="nt-logo-tag">Nature’s wellness</span></span>
        </a>
        <nav class="nt-nav" aria-label="Main">{links}</nav>
        <div class="nt-header-actions">
          <div data-currency-switch></div>
          <button type="button" class="nt-bag-btn" data-cart-open aria-label="Open bag">
            {ICON["bag"]}<span class="nt-bag-label">Bag</span>
            <span class="nt-bag-count" data-cart-count hidden>0</span>
          </button>
          <button type="button" class="nt-menu-btn" data-menu-open aria-haspopup="dialog" aria-label="Open menu">{ICON["menu"]}</button>
        </div>
      </div>
    </header>

    <dialog class="nt-menu" id="store-menu" aria-label="Menu">
      <div class="nt-menu-inner">
        <div class="nt-menu-top">
          <a class="nt-logo" href="./index.html">{MARK}<span class="nt-logo-text"><span class="nt-logo-word">Nature’s Treat</span></span></a>
          <button type="button" class="nt-icon-btn" data-menu-close aria-label="Close menu">{ICON["close"]}</button>
        </div>
        <nav aria-label="Mobile">{mlinks}</nav>
        <div class="nt-menu-foot">
          <p>Prices in pounds or naira.</p>
          <div data-currency-switch></div>
          <a class="nt-wa-link" href="https://wa.me/{WA}" target="_blank" rel="noopener">{ICON["wa"]}WhatsApp us on {WA_DISPLAY}</a>
        </div>
      </div>
    </dialog>
"""

GAME = f"""
      <div class="nt-game-wrap"><div class="nt-wrap"><section class="nt-game" id="play-zone" aria-labelledby="game-title">
        <canvas id="slice-canvas" aria-hidden="true"></canvas>
        <div class="nt-game-ui">
          <div>
            <h2 class="nt-display" id="game-title">Slice the <span>good stuff.</span></h2>
            <p>Sweep your cursor or swipe across the fruit. Every slice is a point.</p>
          </div>
          <div class="nt-game-bar">
            <div class="nt-game-controls">
              <p class="nt-game-score" aria-live="polite">Score <span id="slice-score">0</span></p>
              <button type="button" class="nt-btn nt-btn-ghost" id="slice-freeze" aria-pressed="false">Freeze</button>
              <button type="button" class="nt-btn nt-btn-ghost" id="slice-play" hidden>Play</button>
            </div>
            <a class="nt-btn nt-btn-primary" href="./shop.html">Shop the flavours</a>
          </div>
        </div>
      </section></div></div>"""

def footer(script, game=False):
    return f"""
    <footer class="nt-footer">{GAME if game else ""}
      <div class="nt-wrap nt-footer-main">
        <div class="nt-footer-grid">
          <div class="nt-footer-brand">
            <a class="nt-logo" href="./index.html">{MARK}<span class="nt-logo-text"><span class="nt-logo-word">Nature’s Treat</span><span class="nt-logo-tag">Nature’s wellness</span></span></a>
            <p>Cold-pressed fruit, roots and spices in 300ml bottles. Made in the UK and in Lagos, delivered chilled.</p>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              <li><a href="./shop.html">All flavours</a></li>
              <li><a href="./shop.html?type=bundle">Mixed boxes</a></li>
              <li><a href="./shop.html?avail=soon">Coming soon</a></li>
              <li><a href="./checkout.html">Checkout</a></li>
            </ul>
          </div>
          <div>
            <h2>Help</h2>
            <ul>
              <li><a href="./delivery.html">Delivery and returns</a></li>
              <li><a href="./faq.html">FAQ</a></li>
              <li><a href="./contact.html">Contact</a></li>
              <li><a href="https://wa.me/{WA}" target="_blank" rel="noopener">WhatsApp us</a></li>
            </ul>
          </div>
          <div>
            <h2>About</h2>
            <ul>
              <li><a href="./story.html">Our story</a></li>
              <li><a href="./privacy.html">Privacy</a></li>
              <li><a href="./terms.html">Terms of sale</a></li>
            </ul>
          </div>
          <div>
            <h2>Currency</h2>
            <div data-currency-switch></div>
          </div>
        </div>
        <div class="nt-footer-legal">
          <span>© <span data-year>2026</span> Nature’s Treat. All rights reserved.</span>
          <span>Chilled delivery in the UK and Nigeria. International orders by request.</span>
        </div>
      </div>
    </footer>

    <script defer src="./js/dist/{script}"></script>
  </body>
</html>
"""

def page(name, title, desc, cur, main, script, game=False, skip="Skip to content", extra="", plugins=()):
    extra = extra + "".join(f'\n    <script defer src="./js/vendor/gsap/{p}.min.js"></script>' for p in plugins)
    hdr = header(cur, skip)
    if ("nt-banner" in main or "nt-pdp-top" in main) and cur != "home":
        hdr = hdr.replace('<body class="nt-page', '<body class="nt-page nt-page--over', 1)
    out = head(title, desc, extra) + hdr + "\n    <main id=\"main\">" + main + "\n    </main>\n" + footer(script, game)
    (SITE / name).write_text(out, encoding="utf-8", newline="\n")
    print("wrote", name, len(out))

# ---------- crates (server-rendered so the shelf paints before JS; JS re-renders in the shopper's currency) ----------
def money(v): return f"£{v:,.2f}"
CHEVRON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def crate(item, tag="h3", blurb="tagline", eager=False, size=""):
    from urllib.parse import quote
    bundle = bool(item["contents"])
    soon = item["status"] == "soon"
    url = "./shop.html?type=bundle" if bundle else f"./product.html?flavour={item['id']}"
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    sm = lambda b: b.replace(".webp", "-520.webp")
    word = f'<span class="nt-tile-word" aria-hidden="true">{e(item["word"])}</span>' if item["word"] else ""
    if bundle:
        media = word + '<span class="nt-tile-bundle" aria-hidden="true">' + "".join(
            f'<img src="{sm(BYID[i]["bottle"])}" alt="" width="167" height="520" loading="lazy" decoding="async" draggable="false">' for i, _ in item["contents"]) + "</span>"
    else:
        b = item["bottle"]
        media = word + (f'<img class="nt-tile-bottle" src="{sm(b)}" srcset="{sm(b)} 167w, {b} 320w" sizes="(min-width: 1100px) 150px, 130px" '
                        f'alt="{e(item["name"])} bottle" width="167" height="520" decoding="async" draggable="false" {load}>')
    tags = []
    if soon: tags.append('<span class="nt-badge nt-badge--soon">Coming soon</span>')
    elif item["badge"]: tags.append(f'<span class="nt-badge">{e(item["badge"])}</span>')
    if bundle: tags.append(f'<span class="nt-badge">{sum(q for _, q in item["contents"])} bottles</span>')
    if item["note"]: tags.append(f'<span class="nt-badge nt-badge--save">{e(item["note"])}</span>')
    text = ", ".join(item["ingredients"]) if (blurb == "ingredients" and not bundle) else item["tagline"]
    price = money(item["gbp"]) if bundle else money(3.95)
    pnote = "the box" if bundle else ("expected price" if soon else "300ml")
    if soon:
        action = f'<a class="nt-quick nt-quick--soft" href="https://wa.me/{WA}?text={quote("Hi Nature" + chr(39) + "s Treat! Please let me know when " + item["name"] + " launches.")}" target="_blank" rel="noopener" aria-label="Get told on WhatsApp when {e(item["name"])} launches">Notify me</a>'
    elif bundle:
        action = f'<button type="button" class="nt-quick" data-add-bundle="{item["id"]}" aria-label="Add {e(item["name"])} to bag">Add to bag</button>'
    else:
        action = f'<button type="button" class="nt-quick" data-add="{item["id"]}" aria-label="Add one {e(item["name"])} to bag">Add to bag</button>'
    more = "" if bundle else f'<a class="nt-more" href="{url}" data-flavour-link="{item["id"]}" aria-label="Explore {e(item["name"])}">Explore{CHEVRON}</a>'
    juice = "#40974d" if bundle else item["liquid"]
    cls = "nt-tile nt-card" + (f" nt-tile--{size}" if size else "") + (" is-soon" if soon else "") + (" is-bundle" if bundle else "")
    return f"""
          <article class="{cls}" data-item="{'bundle' if bundle else 'flavour'}:{item['id']}" style="--juice:{juice};--bg:{'var(--mist)' if bundle else item['soft']}">
            <div class="nt-tile-media">
              {'<span class="nt-tile-tags">' + ''.join(tags) + '</span>' if tags else ''}
              {media}
            </div>
            <div class="nt-tile-text">
              <{tag} class="nt-tile-name"><a class="nt-card-title" href="{url}">{e(item["name"])}</a></{tag}>
              <p class="nt-card-tag">{e(text)}</p>
              <div class="nt-tile-foot">
                <p class="nt-price"><strong>{price}</strong> <small>{pnote}</small></p>
                <div class="nt-tile-actions">{more}{action}</div>
              </div>
            </div>
          </article>"""

def shelf(kind, items, label, blurb="tagline", eager=False, cls="nt-shelf", tag="h3", size=""):
    return (f'\n        <div class="{cls}" data-shelf="{kind}" data-blurb="{blurb}" aria-label="{e(label)}">'
            + "".join(crate(i, tag=tag, blurb=blurb, eager=eager, size=size) for i in items) + "\n        </div>")

def claims():
    return ('<div class="nt-claims">' + "".join(
        f'<span>{ICON["check"]}{t}</span>' for t in ["100% natural", "No artificial sweetener", "Best served chilled"]) + "</div>")

def photo(src, alt, w, h, cls="nt-photo", cap=None, lazy=True, sizes=None):
    s640 = src.replace(".webp", "-640.webp")
    srcset = f' srcset="{s640} 640w, {src} {w}w" sizes="{sizes or "(min-width: 900px) 50vw, 100vw"}"' if (SITE / s640.lstrip("./")).exists() else ""
    return (f'<figure class="{cls}"><img src="{src}"{srcset} alt="{e(alt)}" width="{w}" height="{h}"{" loading=\"lazy\"" if lazy else ""} decoding="async">'
            + (f"<figcaption>{cap}</figcaption>" if cap else "") + "</figure>")

def auto_scribble(h1):
    if "nt-scribble" in h1: return h1
    head_, _, last = h1.rpartition(" ")
    return (head_ + " " if head_ else "") + scribble(last)

def bottle_img(p, cls, eager=False, sizes="(min-width: 960px) 260px, 180px", extra=""):
    b = p["bottle"]; sm = b.replace(".webp", "-520.webp")
    return (f'<img class="{cls}" src="{b}" srcset="{sm} 167w, {b} 320w" sizes="{sizes}" alt="{e(p["name"])} bottle" '
            f'width="320" height="1000" decoding="async" draggable="false"{" fetchpriority=\"high\"" if eager else ""}{extra}>')

def page_head(h1, lede, extra="", flav=None, word="", bottles=(), size="", tick=None, cls="", hid="", title=None, cue=False):
    """Plain full-bleed flavour colour, a giant word behind, the real bottles, dark type."""
    p = BYID.get(flav) if flav else None
    style = f"--bg:{p['soft']};--juice:{p['liquid']}" if p else "--bg:var(--mist);--juice:var(--leaf)"
    wd = f'<span class="nt-banner-word" aria-hidden="true"><span>{word}</span></span>' if word else ""
    bt = ""
    if bottles:
        n = len(bottles)
        bt = (f'<div class="nt-banner-bottles" aria-hidden="true" style="--n:{n}"><span class="nt-pop-halo"></span>'
              + "".join(bottle_img(BYID[b], "nt-banner-bottle", eager=(i == 0), sizes="(min-width: 960px) 220px, 120px",
                                   extra=f' style="--i:{i};--o:{i - (n - 1) / 2}"').replace(f'alt="{e(BYID[b]["name"])} bottle"', 'alt=""')
                    for i, b in enumerate(bottles))
              + '<span class="nt-pop-shadow"></span></div>')
    kind = " nt-banner--" + size if size else ""
    out = f"""
      <section class="nt-banner nt-banner--stage{kind}{(' ' + cls) if cls else ''}{' has-bottles' if bottles else ''}" style="{style}"{f' aria-labelledby="{hid}"' if hid else ''} data-reveal>
        {wd}
        <div class="nt-wrap nt-banner-grid">
          {bt}
          <div class="nt-banner-copy">
            <h1 class="nt-banner-title"{f' id="{hid}"' if hid else ''}>{title or auto_scribble(h1)}</h1>
            {f'<p class="nt-banner-lede">{lede}</p>' if lede else ''}{extra}
          </div>
        </div>{'<div class="nt-cue" aria-hidden="true">Scroll<i></i></div>' if cue else ''}
      </section>"""
    if tick: out += ticker(tick)
    return out

def faq_item(q, a):
    return f"""
          <details>
            <summary>{q}</summary>
            <div class="nt-answer">{a}</div>
          </details>"""


SPRIG = ('<svg class="nt-sticker" style="{st}" viewBox="0 0 120 120" fill="none" aria-hidden="true">'
         '<path d="M25 94C49 67 57 43 58 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'
         '<path d="M58 41C37 38 27 24 26 10C44 12 57 23 58 41Z" fill="currentColor"/>'
         '<path d="M56 62C78 51 94 56 104 70C85 78 69 75 56 62Z" fill="currentColor"/></svg>')
ORANGE = ('<svg class="nt-sticker" style="{st}" viewBox="0 0 100 100" fill="none" aria-hidden="true">'
          '<circle cx="50" cy="54" r="29" stroke="currentColor" stroke-width="5"/>'
          '<path d="M49 25C51 15 59 10 70 10" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'
          '<path d="M50 25C41 17 33 16 25 20" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>')
SPRIG_ICON = ('<svg viewBox="0 0 120 120" fill="none" aria-hidden="true"><path d="M25 94C49 67 57 43 58 18" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>'
              '<path d="M58 41C37 38 27 24 26 10C44 12 57 23 58 41Z" fill="currentColor"/><path d="M56 62C78 51 94 56 104 70C85 78 69 75 56 62Z" fill="currentColor"/></svg>')
def sticker(kind, st): return (SPRIG if kind == "sprig" else ORANGE).replace("{st}", st)

def scribble(text, strike=False):
    return (f'<span class="nt-scribble{" nt-strike" if strike else ""}">{text}'
            '<svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">'
            '<path d="M4 16C83 5 159 20 239 10C301 2 342 8 396 5" pathLength="1" stroke="currentColor" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/></svg></span>')

def ticker(items, cls="", reverse=False):
    ul = "<ul>" + "".join(f"<li>{t}{SPRIG_ICON}</li>" for t in items) + "</ul>"
    return (f'\n      <div class="nt-ticker {cls}"{" data-reverse" if reverse else ""}>'
            f'<div class="nt-ticker-track"><div class="nt-visually-hidden">{" · ".join(items)}</div>'
            f'<div aria-hidden="true" style="display:flex">{ul}{ul}</div></div></div>')

def lineup(items, label, eager=False):
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<div class="nt-lineup" aria-label="{e(label)}">' + "".join(
        f'<a href="./product.html?flavour={p["id"]}" style="--i:{i}"><img src="{p["crate"]}" alt="{e(p["name"])}" width="260" height="640" {load}></a>'
        for i, p in enumerate(items)) + "</div>")

def words(text, cls="w"):
    # split a headline into word spans for the intro animation
    return " ".join(f'<span class="{cls}" style="--i:{i}">{w}</span>' for i, w in enumerate(text.split(" ")))

def features(items):
    return '<div class="nt-features">' + "".join(
        f'<div class="nt-feature" data-reveal style="--d:{i*80}ms">{ICON[ic]}<h3>{t}</h3><p>{d}</p></div>' for i, (ic, t, d) in enumerate(items)) + "</div>"

def expand(src, alt, w, h):
    s640 = src.replace(".webp", "-640.webp")
    return (f'<div class="nt-expand" data-expand><figure><img src="{src}" srcset="{s640} 640w, {src} {w}w" sizes="100vw" '
            f'alt="{e(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async"></figure></div>')

# ======================================================================
# HOME
# ======================================================================
recipes = "".join(
    f'<li style="--juice:{p["liquid"]}"><i aria-hidden="true"></i><a href="./product.html?flavour={p["id"]}">{e(p["name"])}</a><span>{e(", ".join(p["ingredients"]))}</span></li>'
    for p in LIVE)

FAQ_CORE = [
    ("What does cold-pressed mean?",
     "<p>The fruit, roots and spices are crushed and then pressed to squeeze the juice out, without heat. It’s slower than spinning fruit in a fast juicer, and it’s how every Nature’s Treat bottle is made.</p>"),
    ("Do you add sweeteners?",
     "<p>No artificial sweeteners. The ingredients on the front of each label are the whole recipe: Apple Ginger, for example, is apple, ginger and lemon.</p>"),
    ("Where do you deliver?",
     "<p>Across the UK and across Nigeria, chilled. Lagos orders arrive the same or next day. Anywhere else, check out as normal and we’ll quote chilled shipping on WhatsApp before you pay. <a href=\"./delivery.html\">Delivery rates and times</a>.</p>"),
    ("How do I pay?",
     "<p>Checkout sends your order to our team on WhatsApp. We confirm stock and your delivery slot, then send secure payment details (a card link or bank transfer). Nothing is charged until you approve.</p>"),
    ("How should I store it?",
     "<p>In the fridge, from the moment it arrives. Fresh juice is perishable, so drink it by the date on the bottle. It’s best served chilled.</p>"),
]

MASCOT = (
    '<svg class="nt-mascot" viewBox="0 0 160 170" fill="none" aria-hidden="true">'
    '<path d="M118 18l6 14M138 30l-12 8M140 54l-14-2" stroke="#ff8355" stroke-width="5" stroke-linecap="round"/>'
    '<path d="M80 40c-6-14-2-26 10-32" stroke="#14331f" stroke-width="5" stroke-linecap="round"/>'
    '<path d="M86 30c10-14 28-16 40-8-10 14-26 16-40 8Z" fill="#40974d" stroke="#14331f" stroke-width="4" stroke-linejoin="round"/>'
    '<circle cx="78" cy="100" r="56" fill="#ff8355" stroke="#14331f" stroke-width="5"/>'
    '<path d="M44 84c4-14 14-24 28-28" stroke="#ffc2a8" stroke-width="7" stroke-linecap="round"/>'
    '<g class="eye"><ellipse cx="62" cy="96" rx="11" ry="14" fill="#fff7ee" stroke="#14331f" stroke-width="4"/><circle cx="65" cy="99" r="5" fill="#14331f"/></g>'
    '<g class="eye"><ellipse cx="96" cy="96" rx="11" ry="14" fill="#fff7ee" stroke="#14331f" stroke-width="4"/><circle cx="99" cy="99" r="5" fill="#14331f"/></g>'
    '<path d="M62 124c10 9 26 9 36 0" stroke="#14331f" stroke-width="5" stroke-linecap="round"/>'
    '</svg>')
POP = [("apple-ginger", "zingy"), ("melapine", "juicy"), ("beetfire", "bold"), ("glowmix", "golden")]
first = BYID[POP[0][0]]
pop_bottles = "".join(
    bottle_img(BYID[fid], "nt-pop-bottle" + (" is-on" if i == 0 else ""), eager=(i == 0),
               extra=f' data-pop-bottle="{fid}"' + ("" if i == 0 else ' aria-hidden="true"'))
    for i, (fid, w) in enumerate(POP))
pop_thumbs = "".join(
    f'<button type="button" role="tab" class="nt-pop-thumb" data-pop-tab="{i}" aria-selected="{"true" if i == 0 else "false"}" aria-controls="pop-panel" style="--dot:{BYID[fid]["liquid"]}">'
    f'<img src="{BYID[fid]["crate"]}" alt="" width="260" height="640" loading="lazy"><span>{e(BYID[fid]["name"])}</span><b></b></button>'
    for i, (fid, w) in enumerate(POP))
pop_data = json.dumps([dict(id=fid, word=w, name=BYID[fid]["name"], line=BYID[fid]["tagline"], ings=BYID[fid]["ingredients"],
                            bg=BYID[fid]["soft"], ink=BYID[fid]["ink"], juice=BYID[fid]["liquid"]) for fid, w in POP], ensure_ascii=False)

days = [("lady-holding", 1024, 1536, "A smiling woman holding a bottle of Beetfire towards the camera"),
        ("man_holding", 1198, 1313, "A man in sunglasses at a café table holding up a bottle of Melapine"),
        ("lady_with_laptop", 1086, 1448, "A woman laughing at her laptop with a bottle of juice in her hands"),
        ("lady_on_the_beach", 1086, 1448, "A woman on a beach lounger with a bottle of Apple Ginger"),
        ("ladies_holding_in_up", 1536, 1024, "Three friends laughing under a blue sky, raising their juice glasses")]
def days_set(hidden):
    return "".join(f'<figure><img src="./assets/images/lifestyles/{n}-640.webp" alt="{"" if hidden else e(a)}" width="640" height="800" loading="lazy" decoding="async"></figure>' for n, w, h, a in days)

home_main = f"""
      <section class="nt-pop" data-pop style="--bg:{first['soft']};--ink:{first['ink']};--juice:{first['liquid']}" aria-roledescription="carousel" aria-label="Our four flavours">
        <h1 class="nt-visually-hidden">Nature’s Treat cold-pressed juice, in four flavours</h1>
        <div class="nt-pop-word" aria-hidden="true"><span data-pop-word>{POP[0][1]}</span></div>
        <div class="nt-wrap nt-wrap--wide nt-pop-grid">
          <div class="nt-pop-stage" data-pop-stage>
            <span class="nt-pop-halo" aria-hidden="true"></span>
            {pop_bottles}
            <span class="nt-pop-shadow" aria-hidden="true"></span>
            {sticker("orange", "--s:clamp(3rem,2rem + 3vw,5rem);--c:var(--coral);right:6%;top:14%;--r:12deg")}{sticker("sprig", "--s:clamp(3.5rem,2rem + 4vw,6rem);--c:var(--ink);left:4%;bottom:22%;--fd:-2s")}
            <span class="nt-pop-hint" aria-hidden="true">Tap or swipe</span>
          </div>
          <div class="nt-pop-copy" id="pop-panel" aria-live="polite">
            <p class="nt-pop-kicker"><span data-pop-count>01</span> / 0{len(POP)} · Cold-pressed · 300ml</p>
            <h2 class="nt-pop-name" data-pop-name>{e(first["name"])}</h2>
            <p class="nt-pop-line" data-pop-line>{e(first["tagline"])}</p>
            <ul class="nt-pop-ings" data-pop-ings>{"".join(f"<li>{e(i)}</li>" for i in first["ingredients"])}</ul>
            <div class="nt-pop-actions">
              <button type="button" class="nt-oval" data-pop-add aria-label="Add one {e(first['name'])} to bag"><span>Add to bag · <span data-money="3.95/3500">£3.95</span></span>{ICON["bag"]}</button>
              <a class="nt-more" data-pop-link href="./product.html?flavour={first['id']}">Explore <span data-pop-name2>{e(first["name"])}</span>{CHEVRON}</a>
            </div>
          </div>
        </div>
        <div class="nt-wrap nt-wrap--wide nt-pop-nav">
          <button type="button" class="nt-pop-arrow nt-pop-arrow--prev" data-pop-prev aria-label="Previous flavour">{ICON["arrow"]}</button>
          <div class="nt-pop-thumbs" role="tablist" aria-label="Choose a flavour">{pop_thumbs}</div>
          <button type="button" class="nt-pop-arrow" data-pop-next aria-label="Next flavour">{ICON["arrow"]}</button>
          <button type="button" class="nt-pop-pause" data-pop-pause aria-label="Pause the slideshow">{ICON["pause"]}</button>
        </div>
        <script type="application/json" id="pop-data">{pop_data}</script>
      </section>
{ticker(["Cold-pressed", "No artificial sweetener", "Made in the UK and Lagos", "Best served chilled", "Real fruit, real colour", "300ml of the good stuff"])}

      <section class="nt-section" id="why" aria-labelledby="why-title">
        <div class="nt-wrap nt-chapter">
          <div class="nt-chapter-body">
            <h2 class="nt-statement" id="why-title" data-statement>Healthy shouldn’t taste like a <span class="hl">compromise.</span></h2>
            <p class="nt-lede">So we start with flavour. Fruit, roots and spices you already know, put together because they taste good, then pressed cold into bottles as bright as they taste.</p>
            <p>No clinical wellness language and no promises a juice can’t keep. Just the ingredients, in big type, on the front of the bottle.</p>
            {claims()}
            <p><a class="nt-more" href="./story.html">Read our story{CHEVRON}</a></p>
          </div>
          <div class="nt-figure" data-reveal>
            {sticker("orange", "--s:5rem;--c:var(--coral);left:-1.5rem;top:-2rem;--r:-12deg")}
            {photo("./assets/images/lifestyles/product.webp", "Apple Ginger, GlowMix, Beetfire and Melapine bottles standing on coloured blocks with the fruit that goes in them", 1122, 1402, sizes="(min-width: 960px) 45vw, 100vw")}
            {sticker("sprig", "--s:6rem;right:-1.5rem;bottom:-2.5rem;--fd:-3s")}
          </div>
        </div>
      </section>

      <section class="nt-section nt-section--mist" id="flavours" aria-labelledby="flavours-title">
        <div class="nt-wrap">
          <div class="nt-split-head" data-reveal>
            <h2 class="nt-display" id="flavours-title">Pick your {scribble("flavour.")}</h2>
            <p class="nt-lede">Four blends, four personalities. Every one is a short recipe you can read in a breath, from £3.95 a bottle.</p>
          </div>{shelf("live", LIVE, "The four flavours", cls="nt-shelf nt-shelf--four nt-shelf--swipe")}
        </div>
      </section>

      <section class="nt-section nt-section--forest" id="inside" aria-labelledby="inside-title">
        <div class="nt-wrap">
          <div class="nt-split-head" data-reveal>
            <h2 class="nt-display" id="inside-title">Nothing weird. Just {scribble("good things.")}</h2>
            <p class="nt-lede">These are the full recipes. Every ingredient is printed on the front of the label, nothing left off.</p>
          </div>
          <div class="nt-inside-grid">
            {expand("./assets/images/generated/lifestyle/ingredients-flatlay.webp", "Apples, ginger, watermelon, pineapple, beetroot, carrots, oranges, limes, cucumber, turmeric, mint and hibiscus laid out on a pale green table", 2000, 1250)}
            <div data-reveal>
              <ul class="nt-recipes">{recipes}</ul>
              {claims()}
            </div>
          </div>
          <div class="nt-points">
            <div class="nt-point" data-reveal>{ICON["drop"]}<h3>Pressed, not heated</h3><p>Fruit and roots are crushed and pressed to release the juice. No heat at any point.</p></div>
            <div class="nt-point" data-reveal style="--d:80ms">{ICON["label"]}<h3>No artificial sweetener</h3><p>Good flavour doesn’t need extras getting in the way.</p></div>
            <div class="nt-point" data-reveal style="--d:160ms">{ICON["bottle"]}<h3>Four distinct blends</h3><p>Zesty, tropical, earthy or warming, depending on your mood.</p></div>
            <div class="nt-point" data-reveal style="--d:240ms">{ICON["snow"]}<h3>Best served chilled</h3><p>Cold, refreshing and ready to fit into your day.</p></div>
          </div>
        </div>
      </section>
{ticker(["Pressed cold", "Kept cold", "Delivered chilled", "Straight to your fridge"], cls="nt-ticker--leaf", reverse=True)}

      <section class="nt-section" id="journey" aria-labelledby="journey-title">
        <div class="nt-wrap">
          <div class="nt-split-head" data-reveal>
            <h2 class="nt-display" id="journey-title">From the press to your {scribble("fridge.")}</h2>
            <p class="nt-lede">Fresh juice doesn’t sit on a shelf. Here’s the short, cold trip every bottle takes.</p>
          </div>
          <ol class="nt-journey">
            <li data-reveal><figure><img src="./assets/images/lifestyles/product2-640.webp" alt="Apple Ginger, GlowMix and Beetfire bottles with splashes of the fruit inside them" width="640" height="800" loading="lazy"></figure><h3>Pressed from whole fruit</h3><p>Fruit, roots and spices are crushed and pressed, never heated, then bottled in 300ml.</p></li>
            <li data-reveal style="--d:120ms"><figure><img src="./assets/images/generated/lifestyle/delivery-unboxing-640.webp" alt="Hands opening a delivery box packed with ice packs and four Nature’s Treat bottles" width="640" height="480" loading="lazy"></figure><h3>Packed cold, sent chilled</h3><p>Made in the UK for UK orders and in Lagos for Nigerian orders, so the trip to you stays short.</p></li>
            <li data-reveal style="--d:240ms"><figure><img src="./assets/images/generated/lifestyle/fridge-door-640.webp" alt="A fridge door lined with Nature’s Treat bottles in four colours" width="640" height="480" loading="lazy"></figure><h3>Straight into your fridge</h3><p>Fresh juice is perishable. Keep it cold and drink it by the date on the bottle.</p></li>
          </ol>
        </div>
      </section>

      <section class="nt-section nt-section--mist" id="boxes" aria-labelledby="boxes-title">
        <div class="nt-wrap nt-boxes">
          <div class="nt-box-note" data-reveal>
            {sticker("sprig", "--s:4.5rem")}
            <h2 class="nt-display" id="boxes-title">Can’t choose?</h2>
            <p>Take a mixed box. One of each flavour to find your favourite, or three of each to keep the fridge door full.</p>
          </div>
          {"".join(crate(b) for b in BUNDLES)}
        </div>
      </section>

      <section class="nt-section" id="delivery" aria-labelledby="delivery-title">
        <div class="nt-wrap">
          <div class="nt-split-head" data-reveal>
            <h2 class="nt-display" id="delivery-title">Made in the UK and in {scribble("Lagos.")}</h2>
            <p class="nt-lede">We make the juice in both places and deliver chilled from each. Prices in pounds for the UK and in naira for Nigeria.</p>
          </div>
          <div class="nt-routes" data-routes data-reveal></div>
          <p class="nt-elsewhere"><strong>Ordering from somewhere else?</strong> Check out as normal and we’ll quote chilled shipping on WhatsApp before you pay. <a class="nt-more" href="./delivery.html">Delivery details{CHEVRON}</a></p>
        </div>
      </section>

      <section class="nt-section nt-section--mist" aria-labelledby="days-title" style="padding-bottom:calc(var(--section) * 0.6)">
        <div class="nt-wrap nt-split-head" data-reveal>
          <h2 class="nt-display" id="days-title">Made for {scribble("real days.")}</h2>
          <p class="nt-lede">Desk days, beach days, sunny café days. Best served chilled, wherever yours happens.</p>
        </div>
        <div class="nt-days"><div class="nt-days-track">{days_set(False)}<div aria-hidden="true" style="display:contents">{days_set(True)}</div></div></div>
      </section>

      <section class="nt-section" aria-labelledby="story-title">
        <div class="nt-wrap">
          <div class="nt-teaser" data-reveal>
            <img src="./assets/images/lifestyles/ladies_holding_in_up.webp" srcset="./assets/images/lifestyles/ladies_holding_in_up-640.webp 640w, ./assets/images/lifestyles/ladies_holding_in_up.webp 1536w" sizes="(min-width: 960px) 50vw, 100vw" alt="Three friends laughing under a blue sky, raising their juice glasses to the camera" width="1536" height="1024" loading="lazy" decoding="async">
            <div class="nt-teaser-text">
              <h2 class="nt-display" id="story-title">From nature, with {scribble("personality.")}</h2>
              <p>Familiar fruit, roots and spices, put together for flavour first, in bottles as bright as they taste. Here’s how we make them, and the rules we keep.</p>
              <a class="nt-btn nt-btn-primary" href="./story.html">Read our story</a>
            </div>
          </div>
        </div>
      </section>

      <section class="nt-section" id="faq" aria-labelledby="faq-title" style="padding-top:0">
        <div class="nt-wrap nt-split-head" style="align-items:start">
          <div data-reveal>
            <h2 class="nt-display" id="faq-title">Plain {scribble("answers.")}</h2>
            <p class="nt-lede" style="margin-top:1rem">The questions people ask before their first order.</p>
            <p style="margin-top:1.25rem"><a class="nt-more" href="./faq.html">All questions{CHEVRON}</a></p>
          </div>
          <div class="nt-faq">{"".join(faq_item(q, a) for q, a in FAQ_CORE)}
          </div>
        </div>
      </section>"""

page("index.html", "Nature’s Treat · Cold-pressed juice, delivered chilled in the UK and Lagos",
     "Four cold-pressed juices: Apple Ginger, Melapine, Beetfire and GlowMix. 300ml bottles from £3.95, made in the UK and Lagos and delivered chilled.",
     "home", home_main, "home.js", game=True, skip="Skip to content", plugins=("Observer",))

# ======================================================================
# SHOP
# ======================================================================
shop_main = f"""
{page_head("Shop the flavours.", "Four flavours now, four on the way, and two mixed boxes. In pounds or naira.",
            word="flavours", bottles=tuple(p["id"] for p in LIVE), size="slim", cls="nt-banner--shop",
            title="Shop the " + scribble("flavours."))}

      <div class="nt-shopbar" id="shopbar">
        <div class="nt-wrap nt-shopbar-row">
          <form class="nt-search" role="search" id="shop-search-form">
            {ICON["search"]}
            <label class="nt-visually-hidden" for="shop-q">Search flavours and ingredients</label>
            <input id="shop-q" name="q" type="search" autocomplete="off" placeholder="Search “ginger”, “tropical”, “beetroot”" />
            <button type="button" class="nt-icon-btn nt-search-clear" id="shop-q-clear" aria-label="Clear search" hidden>{ICON["close"]}</button>
          </form>
          <div class="nt-sort" id="sort">
            <button type="button" class="nt-sort-btn" id="sort-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="sort-list">
              <span class="nt-sort-k">Sort</span><span class="nt-sort-v" id="sort-label">Featured</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <ul class="nt-sort-list" id="sort-list" role="listbox" aria-label="Sort products" tabindex="-1" hidden>
              <li role="option" id="sort-featured" data-sort="featured" aria-selected="true">Featured<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>
              <li role="option" id="sort-price-asc" data-sort="price-asc" aria-selected="false">Price: low to high<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>
              <li role="option" id="sort-price-desc" data-sort="price-desc" aria-selected="false">Price: high to low<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>
              <li role="option" id="sort-name" data-sort="name" aria-selected="false">Name: A to Z<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>
              <li role="option" id="sort-newest" data-sort="newest" aria-selected="false">Newest first<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></li>
            </ul>
          </div>
        </div>
        <div class="nt-wrap nt-shopbar-chips">
          <div class="nt-seg" role="group" aria-label="Show">
            <button type="button" class="nt-chip" data-view="all" aria-pressed="true">All</button>
            <button type="button" class="nt-chip" data-view="flavour" aria-pressed="false">Flavours</button>
            <button type="button" class="nt-chip" data-view="bundle" aria-pressed="false">Mixed boxes</button>
            <button type="button" class="nt-chip" data-view="soon" aria-pressed="false">Coming soon</button>
          </div>
          <span class="nt-shopbar-sep" aria-hidden="true"></span>
          <div class="nt-tastes" role="group" aria-label="Taste">{"".join(f'<button type="button" class="nt-chip" data-taste="{t}" aria-pressed="false">{t}</button>' for t in ["Zesty", "Tropical", "Earthy", "Warming", "Fresh", "Floral", "Citrus"])}</div>
        </div>
      </div>

      <section class="nt-wrap nt-shop-results" id="results" aria-label="Products">
        <div class="nt-results-head">
          <p class="nt-result-count" id="result-count" aria-live="polite"></p>
          <button type="button" class="nt-link-btn" id="shop-clear" hidden>Clear all</button>
        </div>
        <div class="nt-grid" id="shop-grid"></div>
        <div class="nt-no-results" id="shop-empty" hidden>
          <h2 class="nt-display">Nothing matches that yet.</h2>
          <p>Try another word, or search an ingredient like ginger, pineapple or citrus.</p>
          <button type="button" class="nt-btn nt-btn-ghost" data-clear-all>Show everything</button>
        </div>
      </section>"""
page("shop.html", "Shop all flavours · Nature’s Treat",
     "Shop Nature’s Treat cold-pressed juice: Apple Ginger, Melapine, Beetfire, GlowMix and mixed boxes. Chilled delivery across the UK and Nigeria, international orders on request.",
     "shop", shop_main, "shop.js", skip="Skip to products", plugins=("Flip",))

# ======================================================================
# PRODUCT
# ======================================================================
product_main = f"""
      <div class="nt-pdp-top" id="pdp-top">
      <span class="nt-pdp-word" id="stage-word" aria-hidden="true"></span>
      <div class="nt-wrap">
        <nav class="nt-crumbs" aria-label="Breadcrumb">
          <a href="./shop.html">Shop</a><span aria-hidden="true">/</span><span id="crumb-name" aria-current="page"></span>
        </nav>

        <section class="nt-pdp">
          <div class="nt-stage-col">
            <div class="nt-pstage" id="stage" data-pstage>
              <span class="nt-pop-halo" aria-hidden="true"></span>
              <img class="nt-pstage-bottle" id="stage-bottle" src="./assets/images/bottles/apple-ginger.webp" srcset="./assets/images/bottles/apple-ginger-520.webp 167w, ./assets/images/bottles/apple-ginger.webp 320w" sizes="(min-width: 1024px) 280px, 200px" alt="" width="320" height="1000" fetchpriority="high" draggable="false" />
              <span class="nt-pop-shadow" aria-hidden="true"></span>
              <ul class="nt-pstage-ings" id="stage-ings" aria-hidden="true"></ul>
              <button type="button" class="nt-pop-arrow nt-pop-arrow--prev nt-pstage-prev" id="stage-prev" aria-label="Previous flavour">{ICON["arrow"]}</button>
              <button type="button" class="nt-pop-arrow nt-pstage-next" id="stage-next" aria-label="Next flavour">{ICON["arrow"]}</button>
              <span class="nt-pop-hint" aria-hidden="true">Swipe for another flavour</span>
            </div>
          </div>

          <div class="nt-buy" id="buy">
            <div class="nt-buy-head">
              <h1 class="nt-display" id="p-name"></h1>
              <p class="nt-buy-tag" id="p-tag"></p>
              <div class="nt-buy-tags" id="buy-badges"></div>
            </div>

            <div class="nt-buy-price" aria-live="polite">
              <strong id="p-price"></strong><span id="p-each"></span>
            </div>

            <fieldset class="nt-packs" id="packs">
              <legend>Choose your pack · 300ml bottles</legend>
            </fieldset>

            <div class="nt-buy-row">
              <div class="nt-stepper" role="group" aria-label="Quantity">
                <button type="button" id="qty-minus" aria-label="One fewer">{ICON["minus"]}</button>
                <label class="nt-visually-hidden" for="qty">Quantity</label>
                <input id="qty" type="number" inputmode="numeric" min="1" max="99" value="1" />
                <button type="button" id="qty-plus" aria-label="One more">{ICON["plus"]}</button>
              </div>
              <button type="button" class="nt-btn nt-btn-primary" id="add-btn">
                <span id="add-label">Add to bag</span>
                {ICON["bag"]}
              </button>
            </div>
            <div class="nt-buy-alt">
              <a class="nt-wa-link" id="wa-quick" target="_blank" rel="noopener">{ICON["wa"]}<span id="wa-quick-label">Order this on WhatsApp</span></a>
            </div>

            <section class="nt-walk" aria-labelledby="walk-title">
              <div class="nt-walk-head">
                <h2 id="walk-title">Try another flavour</h2>
                <p>Or swipe the bottle.</p>
              </div>
              <ul class="nt-swatches" id="swatches"></ul>
            </section>

            <ul class="nt-perks">
              <li>{ICON["truck"]}<div><strong>Chilled UK delivery in 2–3 working days</strong><span>Free over £35. Next day if you order by 2pm, Monday to Thursday.</span></div></li>
              <li>{ICON["pin"]}<div><strong>Lagos same or next day</strong><span>Across Nigeria in 2–4 working days by chilled courier.</span></div></li>
              <li>{ICON["globe"]}<div><strong>Ordering from elsewhere?</strong><span>We quote chilled international shipping on WhatsApp before you pay.</span></div></li>
            </ul>
          </div>
        </section>
      </div>
      </div>

      <section class="nt-pdp-section nt-pdp-section--mist" aria-labelledby="inside-title">
        <div class="nt-wrap nt-inside">
          <div>
            <h2 class="nt-display" id="inside-title">What’s inside.</h2>
            <p class="nt-inside-story" id="p-story"></p>
            {claims()}
          </div>
          <div>
            <ul class="nt-ingredients" id="p-ingredients"></ul>
            <div class="nt-profile" id="p-profile" aria-label="Taste profile"></div>
          </div>
        </div>
      </section>

      <section class="nt-wrap nt-pdp-section" aria-labelledby="pairs-title">
        <h2 class="nt-display" id="pairs-title">Pairs well with.</h2>
        <div class="nt-pairs" id="pairs"></div>

        <div class="nt-band">
          <div>
            <h2 class="nt-display">Can’t pick one?</h2>
            <p>The Discovery Four puts one of every flavour in a box. Find your favourite, then come back for the 12-pack.</p>
            <div class="nt-btns" style="margin-top:1.75rem">
              <button type="button" class="nt-btn nt-btn-primary" id="add-discovery">
                <span>Add the Discovery Four · <span id="discovery-price"></span></span>
              </button>
            </div>
          </div>
          <div class="nt-band-bottles" aria-hidden="true">
            {"".join(f'<img src="{p["crate"]}" alt="" width="260" height="640" loading="lazy" />' for p in LIVE)}
          </div>
        </div>
      </section>"""
page("product.html", "Apple Ginger · Nature’s Treat",
     "Cold-pressed Nature’s Treat juice in 300ml bottles. Pick a pack, watch your bottle fill, and order for chilled delivery in the UK or Nigeria.",
     "", product_main, "product.js", skip="Skip to product", plugins=("Observer",))

# ======================================================================
# CHECKOUT (form markup unchanged; only the shell and head change)
# ======================================================================
old = (SITE / "checkout.html").read_text(encoding="utf-8")
m = re.search(r'<main id="main" class="nt-wrap">(.*?)</main>', old, re.S)
checkout_inner = m.group(1) if m else None
if checkout_inner is None:
    m = re.search(r'<main id="main">\s*(?:<section class="nt-banner.*?</section>\s*)?<div class="nt-wrap">(.*?)</div>\s*</main>', old, re.S)
    checkout_inner = m.group(1)
checkout_inner = checkout_inner.replace('<h1 class="nt-display" id="checkout-title">Checkout.</h1>', '<h1 class="nt-display" id="checkout-title">Checkout</h1>')
checkout_inner = re.sub(r'\s*<div class="nt-checkout-head">.*?</div>\n', "\n", checkout_inner, count=1, flags=re.S)
CHECKOUT_HEAD = page_head("Checkout", "Check your bag, tell us where it’s going, and we confirm it with you on WhatsApp before anything is charged.", word="nearly", size="slim", hid="checkout-title")
page("checkout.html", "Checkout · Nature’s Treat",
     "Check out your Nature’s Treat order. We confirm it with you on WhatsApp before anything is charged.",
     "", CHECKOUT_HEAD + '\n      <div class="nt-wrap">' + checkout_inner + '</div>', "checkout.js", skip="Skip to checkout")

# ======================================================================
# STORY
# ======================================================================
tint = lambda c: f"color-mix(in oklab, {c} 18%, white)"
chapters = "".join(f"""
            <article class="nt-chapter-step" data-flavour="{p['id']}" data-juice="{p['liquid']}" aria-labelledby="ch-{p['id']}">
              <div>
                <h2 class="nt-display" id="ch-{p['id']}">{e(p['name'])}.</h2>
                <p>{e(p['story'])}</p>
                <div class="nt-ingr" aria-label="Ingredients">{''.join(f'<span>{e(i)}</span>' for i in p['ingredients'])}</div>
                <a class="nt-more" href="./product.html?flavour={p['id']}">Shop {e(p['name'])}{CHEVRON}</a>
              </div>
            </article>""" for p in LIVE)
story_main = f"""
{page_head("", "So we start with flavour. Familiar fruit, roots and spices, pressed cold into bottles as bright as they taste.",
            flav="apple-ginger", word="flavour", bottles=tuple(p["id"] for p in LIVE), size="full", hid="story-h1", cue=True,
            title=words("Healthy shouldn’t taste like a") + ' <span class="w" style="--i:5">' + scribble("compromise.") + "</span>")}

      <section class="nt-scrolly" data-scrolly style="--tint:{tint(LIVE[0]['liquid'])}" aria-label="The four flavours">
        <div class="nt-wrap nt-scrolly-grid">
          <div class="nt-scrolly-stage">
            <div class="nt-sstage" id="story-stage">
              <span class="nt-pop-halo" aria-hidden="true"></span>
              {"".join(bottle_img(p, "nt-sstage-bottle" + (" is-on" if i == 0 else ""), eager=False, sizes="(min-width: 960px) 260px, 150px", extra=f' data-bottle="{p["id"]}"' + ("" if i == 0 else ' aria-hidden="true"')) for i, p in enumerate(LIVE))}
              <span class="nt-pop-shadow" aria-hidden="true"></span>
            </div>
          </div>
          <div class="nt-scrolly-chapters">
            <article class="nt-chapter-step" data-flavour="{LIVE[0]['id']}" data-juice="{LIVE[0]['liquid']}" aria-labelledby="ch-start">
              <div>
                <h2 class="nt-display" id="ch-start">Flavour comes first.</h2>
                <p>Each blend is built around a fruit or root you already know, then given something to push against it. We’d rather you reached for a bottle because it tastes good than because you think you should.</p>
              </div>
            </article>{chapters}
          </div>
        </div>
      </section>

      <section class="nt-section" aria-labelledby="cold-title">
        <div class="nt-wrap nt-head nt-head--center" data-reveal>
          <h2 class="nt-display" id="cold-title">Pressed cold, kept {scribble("cold.")}</h2>
          <p class="nt-lede">The produce is crushed and then pressed to squeeze out the juice, rather than spun at speed or heated. It’s slower, and it’s how every bottle we sell is made.</p>
        </div>
        {expand("./assets/images/generated/lifestyle/fridge-door.webp", "An open fridge door lined with chilled Nature’s Treat bottles", 1600, 1200)}
        <div class="nt-wrap">
          {features([
            ("drop", "No heat", "Crushed and pressed, never heated, from first fruit to sealed bottle."),
            ("bottle", "300ml, every time", "One bottle size for every flavour, single or in packs of 6 and 12."),
            ("snow", "Chilled to your door", "Fresh juice is perishable, so it travels cold and belongs in your fridge."),
          ])}
        </div>
      </section>

      <section class="nt-section nt-section--forest" aria-labelledby="label-title">
        <div class="nt-wrap">
          <h2 class="nt-visually-hidden" id="label-title">What’s on the label</h2>
          <p class="nt-statement nt-statement--center" data-statement>No clinical wellness language. No promises a juice can’t keep. <span class="hl">Just the ingredients, in big type, on the front.</span></p>
        </div>
      </section>

      <section class="nt-section" aria-labelledby="places-title">
        <div class="nt-wrap">
          <div class="nt-head nt-head--center" data-reveal>
            <h2 class="nt-display" id="places-title">Made in the UK and in {scribble("Lagos.")}</h2>
            <p class="nt-lede">We make the juice in both places and deliver from each, so every order travels a short, cold distance.</p>
          </div>
          <div class="nt-places">
            <article class="nt-place" data-reveal>
              <img src="./assets/images/lifestyles/lady_with_laptop.webp" srcset="./assets/images/lifestyles/lady_with_laptop-640.webp 640w, ./assets/images/lifestyles/lady_with_laptop.webp 1086w" sizes="(min-width: 860px) 50vw, 100vw" alt="A woman laughing at her laptop with a bottle of juice in her hands" width="1086" height="1448" loading="lazy" decoding="async">
              <div><h3>United Kingdom</h3><p>Made in the UK for UK orders. Chilled delivery in 2–3 working days, or next day if you order by 2pm, Monday to Thursday. Prices in pounds.</p></div>
            </article>
            <article class="nt-place" data-reveal style="--d:120ms">
              <img src="./assets/images/lifestyles/lady_on_the_beach.webp" srcset="./assets/images/lifestyles/lady_on_the_beach-640.webp 640w, ./assets/images/lifestyles/lady_on_the_beach.webp 1086w" sizes="(min-width: 860px) 50vw, 100vw" alt="A woman relaxing on a beach with a bottle of juice" width="1086" height="1448" loading="lazy" decoding="async">
              <div><h3>Lagos, Nigeria</h3><p>Made in Lagos for orders across Nigeria. Same or next day in Lagos, and 2–4 working days nationwide by chilled courier. Prices in naira.</p></div>
            </article>
          </div>
        </div>
      </section>

      <section class="nt-section nt-section--mist" aria-labelledby="next-title">
        <div class="nt-wrap nt-head nt-head--center" data-reveal>
          <h2 class="nt-display" id="next-title">Four more in development.</h2>
          <p class="nt-lede">Greenrush, Zobo Bloom, Sunzest and Cocolime aren’t on sale yet. Zobo Bloom is our nod to Lagos zobo. Tap Notify me and we’ll message you when one launches.</p>
        </div>{shelf("soon", SOON, "Flavours in development", cls="nt-rail")}
      </section>

      <section class="nt-section" aria-labelledby="rules-title">
        <div class="nt-wrap">
          <div class="nt-head nt-head--center" data-reveal>
            <h2 class="nt-display" id="rules-title">The rules we {scribble("keep.")}</h2>
          </div>
          <ul class="nt-rules">
            <li data-reveal><strong>Taste decides.</strong><span>A recipe makes it into a bottle when it tastes good, not when it sounds virtuous.</span></li>
            <li data-reveal><strong>Everything on the label.</strong><span>Every ingredient is printed on the front of the bottle, in type you can read.</span></li>
            <li data-reveal><strong>No artificial sweeteners.</strong><span>Not in any flavour on sale, and not in the ones in development.</span></li>
            <li data-reveal><strong>Straight answers.</strong><span>We won’t promise what a juice can’t do. Ask us anything on WhatsApp.</span></li>
          </ul>
        </div>
      </section>

      <section class="nt-section nt-cta" aria-labelledby="cta-title">
        <div class="nt-wrap" data-reveal>
          <h2 class="nt-display" id="cta-title">Find your {scribble("flavour.")}</h2>
          <p class="nt-lede">Start with one bottle, or take the Discovery Four and try them all.</p>
          <div class="nt-btns">
            <a class="nt-btn nt-btn-primary nt-btn-lg" href="./shop.html">Shop the flavours</a>
            <a class="nt-more" href="./shop.html?type=bundle">See mixed boxes{CHEVRON}</a>
          </div>
        </div>
        {lineup(LIVE, "The four flavours")}
      </section>"""
page("story.html", "Our story · Nature’s Treat",
     "Why Nature’s Treat puts flavour first: cold-pressed juice from familiar fruit, roots and spices, made in the UK and in Lagos.",
     "story", story_main, "story.js")

# ======================================================================
# DELIVERY
# ======================================================================
delivery_main = page_head("Delivery and returns.",
    "Chilled delivery across the UK and Nigeria, with prices in pounds and naira. Anywhere else, we quote on WhatsApp before you pay.",
    flav="melapine", word="chilled", bottles=("glowmix", "melapine"), size="tall",
    tick=["Packed chilled", "UK delivery", "Lagos delivery", "Prices in £ and ₦", "Confirmed on WhatsApp"]) + f"""

      <section class="nt-wrap" style="padding-bottom:var(--section)">
        <div class="nt-two-col">
          <nav class="nt-toc" aria-label="On this page">
            <a href="#rates">Rates and times</a>
            <a href="#international">International orders</a>
            <a href="#arrival">When it arrives</a>
            <a href="#problems">Damaged or missing items</a>
            <a href="#returns">Returns and cancellations</a>
          </nav>
          <div>
            <h2 class="nt-display" id="rates" style="font-size:var(--t-h3);margin-bottom:1.25rem">Rates and times</h2>
            <div class="nt-routes" data-routes></div>
            <div class="nt-prose" style="margin-top:3rem">
              <h2 id="international">International orders</h2>
              <p>We can send chilled orders to other countries on request. Check out as normal and choose your country: instead of a fixed rate, we’ll message you on WhatsApp with a shipping quote and delivery time. Nothing is charged until you approve it.</p>
              <h2 id="arrival">When it arrives</h2>
              <p>Your juice travels chilled. Put it in the fridge as soon as it arrives and drink it by the date on the bottle. It’s best served cold.</p>
              <p>We’ll agree a delivery slot with you on WhatsApp when we confirm your order, so someone can be in to take it.</p>
              <h2 id="problems">Damaged or missing items</h2>
              <p>If a bottle arrives damaged, leaking or warm, or something is missing, message us on WhatsApp within 48 hours of delivery with a photo of the bottle and box. We’ll replace it or refund it.</p>
              <h2 id="returns">Returns and cancellations</h2>
              <p>Fresh juice is perishable, so we can’t take back bottles that arrived in good condition. You can cancel or change your order free of charge any time before we confirm it on WhatsApp.</p>
              <p>This doesn’t affect your legal rights. If anything is faulty or not as described, you’re entitled to a refund or replacement. See our <a href="./terms.html">terms of sale</a>.</p>
              <p><a class="nt-arrow-link" href="https://wa.me/{WA}" target="_blank" rel="noopener">Message us on WhatsApp {ICON["arrow"]}</a></p>
            </div>
          </div>
        </div>
      </section>"""
page("delivery.html", "Delivery and returns · Nature’s Treat",
     "Nature’s Treat delivery rates and times for the UK and Nigeria, international orders, and what to do if something arrives damaged.",
     "delivery", delivery_main, "info.js")

# ======================================================================
# FAQ
# ======================================================================
FAQ_GROUPS = [
    ("The juice", FAQ_CORE[:2] + [FAQ_CORE[4],
        ("What’s in each flavour?", "<p>" + " ".join(f"<strong>{e(p['name'])}:</strong> {e(', '.join(p['ingredients']))}." for p in LIVE) + "</p>"),
        ("I have an allergy. Is it safe for me?", "<p>Every ingredient is listed on the front of the label and on each flavour’s page. If you have an allergy or a medical condition, check the ingredients and ask your doctor if you’re unsure. You can also message us before you order.</p>"),
        ("Is it made in the UK or in Nigeria?", "<p>Both. We make the juice in the UK for UK orders and in Lagos for orders across Nigeria.</p>"),
    ]),
    ("Ordering and paying", [FAQ_CORE[3],
        ("Why are pound and naira prices different from the exchange rate?", "<p>We set prices separately for each market, so you see round, local prices rather than a conversion that changes every day. Switch between £ and ₦ at the top of any page.</p>"),
        ("Can I change or cancel my order?", "<p>Yes, free of charge, any time before we confirm it on WhatsApp. Just reply to our message.</p>"),
        ("Do you sell mixed boxes?", "<p>Yes. The Discovery Four has one of each flavour. The Orchard Twelve has three of each. <a href=\"./shop.html?type=bundle\">See the mixed boxes</a>.</p>"),
    ]),
    ("Delivery", [FAQ_CORE[2],
        ("Is delivery ever free?", "<p>Standard chilled UK delivery is free on orders over £35, and Lagos delivery is free on orders over ₦40,000.</p>"),
        ("What if a bottle arrives damaged?", "<p>Message us on WhatsApp within 48 hours with a photo and we’ll replace or refund it. <a href=\"./delivery.html#problems\">More on damaged items</a>.</p>"),
    ]),
    ("New flavours", [
        ("When are Greenrush, Zobo Bloom, Sunzest and Cocolime coming?", "<p>They’re in development and not on sale yet. Tap Notify me on any of them in the <a href=\"./shop.html?avail=soon\">shop</a> and we’ll message you on WhatsApp when it launches.</p>"),
    ]),
]
faq_main = page_head("Questions, answered plainly.",
    "If yours isn’t here, message us on WhatsApp.",
    f'<div class="nt-btns"><a class="nt-oval" href="https://wa.me/{WA}" target="_blank" rel="noopener">{ICON["wa"]}<span>Ask on WhatsApp</span></a></div>',
    flav="glowmix", word="asked", bottles=("glowmix",), size="tall",
    tick=["Cold-pressed", "100% natural", "No artificial sweetener", "Best served chilled", "Ask us on WhatsApp"]) + """

      <section class="nt-wrap nt-narrow" style="padding-bottom:var(--section)">""" + "".join(
    f"""
        <div class="nt-faq-group">
          <h2>{g}</h2>
          <div class="nt-faq">{"".join(faq_item(q, a) for q, a in items)}
          </div>
        </div>""" for g, items in FAQ_GROUPS) + """
      </section>"""
page("faq.html", "FAQ · Nature’s Treat",
     "Answers about Nature’s Treat cold-pressed juice: ingredients, storage, ordering on WhatsApp, prices in pounds and naira, and chilled delivery.",
     "faq", faq_main, "info.js")

# ======================================================================
# CONTACT
# ======================================================================
contact_main = page_head("Talk to us on WhatsApp.",
    f"Orders, delivery, questions about a flavour: it all comes to one WhatsApp line, {WA_DISPLAY}. Write your message here and we’ll open WhatsApp with it ready to send.",
    flav="beetfire", word="hello", bottles=("beetfire",), size="tall") + f"""

      <section class="nt-wrap" style="padding-bottom:var(--section)">
        <div class="nt-contact">
          <form class="nt-board nt-board--pad" id="contact-form" novalidate>
            <fieldset class="nt-topics">
              <legend>What’s it about?</legend>
              <input type="radio" name="topic" id="t-order" value="A question about an order" checked><label for="t-order">An order</label>
              <input type="radio" name="topic" id="t-delivery" value="A question about delivery"><label for="t-delivery">Delivery</label>
              <input type="radio" name="topic" id="t-flavour" value="A question about a flavour"><label for="t-flavour">A flavour</label>
              <input type="radio" name="topic" id="t-other" value="Something else"><label for="t-other">Something else</label>
            </fieldset>
            <div class="nt-field">
              <label for="c-name">Your name</label>
              <input class="nt-input" id="c-name" name="name" autocomplete="name" />
            </div>
            <div class="nt-field">
              <label for="c-ref">Order reference <span class="nt-opt">(optional, starts NT-)</span></label>
              <input class="nt-input" id="c-ref" name="ref" autocomplete="off" />
            </div>
            <div class="nt-field" id="c-msg-field">
              <label for="c-msg">Message</label>
              <textarea class="nt-textarea" id="c-msg" name="message" rows="5" required></textarea>
              <span class="nt-error" id="c-msg-error">Write a short message so we know how to help.</span>
            </div>
            <button type="submit" class="nt-btn nt-btn-primary nt-btn-block">Open in WhatsApp {ICON["wa"]}</button>
          </form>
          <div style="display:grid;gap:1.25rem">
            <div class="nt-board nt-board--pad">
              <h2 style="font-weight:700;font-size:var(--t-lead)">Your message</h2>
              <p class="nt-muted" style="font-size:0.9375rem;margin-top:0.25rem">This is what WhatsApp will open with. You can still edit it there.</p>
              <div class="nt-preview" id="c-preview" aria-live="polite" style="margin-top:1rem"></div>
            </div>
            <div class="nt-board nt-board--pad">
              <h2 style="font-weight:700;font-size:var(--t-lead)">Prefer to message directly?</h2>
              <p style="margin-top:0.5rem"><a class="nt-wa-link" href="https://wa.me/{WA}" target="_blank" rel="noopener">{ICON["wa"]}{WA_DISPLAY}</a></p>
              <p class="nt-muted" style="font-size:0.9375rem;margin-top:0.75rem">Most questions are answered in the <a href="./faq.html">FAQ</a> and on the <a href="./delivery.html">delivery page</a>.</p>
            </div>
          </div>
        </div>
      </section>"""
page("contact.html", "Contact · Nature’s Treat",
     "Message Nature’s Treat on WhatsApp about an order, delivery or a flavour.",
     "contact", contact_main, "contact.js")

# ======================================================================
# PRIVACY
# ======================================================================
UPDATED = "11 December 2026"
privacy_main = page_head("Privacy notice.", "What this website keeps, what we receive when you order, and your rights.",
    f'<p class="nt-updated">Last updated {UPDATED}</p>', word="privacy", size="slim") + f"""

      <section class="nt-wrap" style="padding-bottom:var(--section)">
        <div class="nt-two-col">
          <nav class="nt-toc" aria-label="On this page">
            <a href="#short">The short version</a>
            <a href="#device">Stored on your device</a>
            <a href="#orders">When you place an order</a>
            <a href="#others">Other services</a>
            <a href="#keep">How long we keep it</a>
            <a href="#rights">Your rights</a>
          </nav>
          <div class="nt-prose">
            <h2 id="short" style="margin-top:0">The short version</h2>
            <p>This website has no accounts, no advertising trackers and no analytics. Your bag stays in your own browser. We only receive your details when you choose to send us an order or a message on WhatsApp.</p>
            <p>Nature’s Treat is responsible for the personal information described here. You can reach us on WhatsApp at <a href="https://wa.me/{WA}" target="_blank" rel="noopener">{WA_DISPLAY}</a>.</p>

            <h2 id="device">Stored on your device</h2>
            <p>To make the shop work, your browser keeps a few things in its own storage. They never leave your device unless you send an order:</p>
            <ul>
              <li><strong>Your bag</strong> (the products and quantities you’ve added).</li>
              <li><strong>Your currency</strong> (pounds or naira).</li>
              <li><strong>Your checkout details</strong> while you fill in the form, so they aren’t lost if you go back to the shop. These are cleared when you close the tab.</li>
              <li><strong>Your last order reference</strong>, so the confirmation page can show it.</li>
            </ul>
            <p>We don’t use cookies. You can clear all of this at any time by clearing this site’s data in your browser settings.</p>

            <h2 id="orders">When you place an order</h2>
            <p>Checkout opens WhatsApp with your order written out: your name, WhatsApp number, email if you gave one, delivery address, delivery notes and the items you chose. Nothing is sent until you press send in WhatsApp.</p>
            <p>We use these details to confirm your order, arrange payment and delivery, and contact you about that order. We share your name, address and phone number with the courier who delivers it. We don’t sell your information or use it for marketing.</p>
            <p>Our lawful basis is that we need this information to fulfil the contract you’ve asked us to enter into.</p>

            <h2 id="others">Other services</h2>
            <ul>
              <li><strong>WhatsApp</strong> (Meta Platforms) carries your messages and order. Its own privacy policy applies to how it handles them.</li>
              <li><strong>jsDelivr</strong>, a content delivery network, serves the code for the 3D bottle on product pages. Like any website, it sees your IP address when your browser fetches that file.</li>
              <li>Our fonts and images are hosted with the site itself, so no font service sees your visit.</li>
            </ul>

            <h2 id="keep">How long we keep it</h2>
            <p>We keep order messages and details for as long as we need them to deliver your order and deal with any problem, and afterwards only as long as tax and accounting rules require.</p>

            <h2 id="rights">Your rights</h2>
            <p>Under UK GDPR and Nigeria’s Data Protection Act 2023 you can ask to see the information we hold about you, correct it, have it deleted, or object to how we use it. Message us on WhatsApp and we’ll reply within one month.</p>
            <p>If you’re unhappy with how we handle your information, you can complain to the Information Commissioner’s Office (ico.org.uk) in the UK or the Nigeria Data Protection Commission (ndpc.gov.ng) in Nigeria.</p>
          </div>
        </div>
      </section>"""
page("privacy.html", "Privacy notice · Nature’s Treat",
     "How the Nature’s Treat website handles your information: no trackers, a bag stored in your browser, and orders sent by WhatsApp.",
     "", privacy_main, "info.js")

# ======================================================================
# TERMS
# ======================================================================
terms_main = page_head("Terms of sale.", "The agreement between you and Nature’s Treat when you order.",
    f'<p class="nt-updated">Last updated {UPDATED}</p>', word="terms", size="slim") + f"""

      <section class="nt-wrap" style="padding-bottom:var(--section)">
        <div class="nt-two-col">
          <nav class="nt-toc" aria-label="On this page">
            <a href="#ordering">Ordering</a>
            <a href="#prices">Prices and payment</a>
            <a href="#delivery-terms">Delivery</a>
            <a href="#cancel">Cancelling</a>
            <a href="#faulty">If something is wrong</a>
            <a href="#law">The law that applies</a>
          </nav>
          <div class="nt-prose">
            <h2 id="ordering" style="margin-top:0">Ordering</h2>
            <p>When you check out, your order is sent to us on WhatsApp. That’s a request to buy, not yet a contract. The contract starts when we confirm your order, delivery slot and total on WhatsApp and you pay.</p>
            <p>We may decline an order, for example if a flavour is out of stock or we can’t deliver to your address. If we do, we’ll tell you and you won’t be charged.</p>

            <h2 id="prices">Prices and payment</h2>
            <p>Prices are shown in pounds sterling (£) for the UK and in naira (₦) for Nigeria, and are set separately for each. The price that applies is the one we confirm with you on WhatsApp. Delivery is added at checkout; international shipping is quoted before you pay.</p>
            <p>We take payment after confirming your order, by a secure card payment link or bank transfer. Nothing is charged before you approve the total.</p>

            <h2 id="delivery-terms">Delivery</h2>
            <p>Delivery options, times and charges are on our <a href="./delivery.html">delivery page</a>. Times are estimates. If we can’t deliver within 30 days of confirming your order, you can cancel it for a full refund.</p>

            <h2 id="cancel">Cancelling</h2>
            <p>You can cancel or change your order free of charge any time before we confirm it.</p>
            <p>Our juice is fresh and perishable. Under the UK Consumer Contracts Regulations 2013, the 14-day right to cancel doesn’t apply to goods that are liable to deteriorate or expire rapidly, so we can’t accept returns of bottles that arrived in good condition.</p>

            <h2 id="faulty">If something is wrong</h2>
            <p>If an item arrives damaged, leaking, warm, past its date, or isn’t what you ordered, message us on WhatsApp within 48 hours of delivery with a photo. We’ll replace it or refund you.</p>
            <p>None of this affects your statutory rights. In the UK these come from the Consumer Rights Act 2015; in Nigeria, from the Federal Competition and Consumer Protection Act 2018.</p>

            <h2 id="law">The law that applies</h2>
            <p>For orders delivered in the UK, these terms are governed by the law of England and Wales. For orders delivered in Nigeria, they’re governed by Nigerian law. If you live elsewhere in the UK, you can also bring a claim in your local courts.</p>
            <p>Questions about these terms? <a href="https://wa.me/{WA}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>
          </div>
        </div>
      </section>"""
page("terms.html", "Terms of sale · Nature’s Treat",
     "Nature’s Treat terms of sale: ordering on WhatsApp, prices in pounds and naira, delivery, cancellations and your rights.",
     "", terms_main, "info.js")
