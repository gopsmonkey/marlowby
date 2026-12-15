"""Builds the Marlowby site (v2, logo-matched design). Usage: python3 build2.py <site folder>"""
import os, sys, pathlib, html as H

OUT = pathlib.Path(sys.argv[1])
VER = "179"  # bump to make browsers reload css/js

# ------------------------------------------------------------------ helpers
PIN = ('<svg class="wm-o" viewBox="0 0 50 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" '
       'd="M25 63S5 41 5 24a20 20 0 0 1 40 0c0 17-20 39-20 39zm0-46.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z"/></svg>')

def wm(cls=""):
    """The Marlowby wordmark, with the map-pin "o" from the logo."""
    return (f'<span class="wm {cls}"><span class="visually-hidden">Marlowby</span>'
            f'<span aria-hidden="true">Marl{PIN}wby</span></span>')

def lines(*parts):
    """Heading text split into lines that slide up one at a time."""
    return "".join(f'<span class="line"><span>{p}</span></span>' for p in parts)

NAV = [("how-it-works.html", "How it works"), ("plans.html", "Plans"), ("cities.html", "Cities"),
       ("about.html", "About"), ("faq.html", "FAQ")]
CUR = ' aria-current="page"'

TICKER_ITEMS = ["Free shipping in the lower 48", "Box No. 01 ships January 1, 2027",
                "Skip or pause any month", "Every item from an independent local shop", "Gift plans never auto-renew",
                "Love your first box or your money back"]
_dot = '<svg viewBox="0 0 50 64" aria-hidden="true"><path fill="currentColor" d="M25 63S5 41 5 24a20 20 0 0 1 40 0c0 17-20 39-20 39z"/></svg>'
_run = "".join(f"<span>{_dot}{t}</span>" for t in TICKER_ITEMS)
TICKER = f'''  <div class="ticker">
    <p class="visually-hidden">{". ".join(TICKER_ITEMS)}.</p>
    <div class="ticker-track" aria-hidden="true"><div>{_run}</div><div>{_run}</div></div>
    <button class="ticker-toggle" type="button" aria-pressed="false" aria-label="Pause the scrolling messages">
      <svg class="tt-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1"/><rect x="9.5" y="3" width="3" height="10" rx="1"/></svg>
      <svg class="tt-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.4-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z"/></svg>
    </button>
  </div>'''

def header(active):
    items = "\n".join(f'          <li><a href="{h}"{CUR if h == active else ""}>{t}</a></li>' for h, t in NAV)
    return f'''  <a class="skip-link" href="#main">Skip to main content</a>
{TICKER}
  <header class="site-header">
    <div class="container">
      <nav class="nav" aria-label="Main">
        <a class="logo" href="index.html"><img src="img/mark.svg" alt="" width="40" height="43">{wm()}</a>
        <ul class="nav-links" id="nav-links">
{items}
          <li class="drawer-promo"><a href="join.html"><small>Box No. 01 &middot; ships Jan 1</small><strong>Savannah, Georgia</strong><span class="link">Save me a box</span></a></li>
        </ul>
        <div class="nav-end">
          <a class="nav-search" href="search.html" aria-label="Search Marlowby"{CUR if active == "search.html" else ""}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
          </a>
          <a class="btn btn--primary btn--sm" href="join.html"{CUR if active == "join.html" else ""}>Join</a>
          <button class="nav-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Open menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="t1" d="M4 9h16"/><path class="t2" d="M4 15h16"/></svg>
          </button>
        </div>
      </nav>
    </div>
  </header>'''

FOOTER = f'''  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div>
          <p style="color:#fff;font-family:var(--display);font-weight:800;font-size:1.5rem;line-height:1.2;max-width:18ch">Explore your city, one box at a time.</p>
          <p>First box ships January 1, 2027.</p>
        </div>
        <div>
          <h3>Shop</h3>
          <ul>
            <li><a href="plans.html">Plans</a></li>
            <li><a href="plans.html#gifts">Gifts</a></li>
            <li><a href="join.html">Reserve a box</a></li>
          </ul>
        </div>
        <div>
          <h3>Learn</h3>
          <ul>
            <li><a href="how-it-works.html">How it works</a></li>
            <li><a href="cities.html">2027 route</a></li>
            <li><a href="guide-savannah.html">Savannah field guide</a></li>
            <li><a href="about.html">About us</a></li>
          </ul>
        </div>
        <div>
          <h3>Help</h3>
          <ul>
            <li><a href="search.html">Search</a></li>
            <li><a href="accessibility.html">Accessibility</a></li>
            <li><a href="faq.html">FAQ</a></li>
            <li><a href="faq.html#contact">Contact</a></li>
            <li><a href="about.html#makers">For makers</a></li>
            <li><a href="credits.html">Works cited</a></li>
          </ul>
        </div>
      </div>
      <span class="footer-wm" aria-hidden="true">{wm()}</span>
      <div class="footer-bottom">
        <span>&copy; 2026 Marlowby. A concept site made for a student web design competition.</span>
        <a href="credits.html">Works cited &amp; AI use</a>
      </div>
    </div>
  </footer>'''

# Fonts and libraries are served from this repo, not a CDN. NLC provides no
# internet on site, and a dropped CDN would take the 3D scenes, every product
# image and all motion with it.
FONTS = "vendor/fonts/fonts.css"
MOTION_JS = '''
  <script src="vendor/js/gsap.min.js"></script>
  <script src="vendor/js/ScrollTrigger.min.js"></script>
  <script src="vendor/js/lenis.min.js"></script>'''
DEV = os.environ.get("MARLOWBY_DEV") == "1"
DEV_JS = '\n  <script src="js/dev-reload.js?v={VER}" defer></script>' if DEV else ""



THREE_JS = '''
  <script defer src="vendor/js/three.min.js"></script>
  <script defer src="vendor/js/RoundedBoxGeometry.js"></script>
  <script defer src="vendor/js/RoomEnvironment.js"></script>
  <script defer src="js/skyline-kit.js?v={VER}"></script>
  <script defer src="js/skylines.js?v={VER}"></script>
  <script defer src="js/scene.js?v={VER}"></script>'''


SITE = "https://gopsmonkey.github.io/marlowby/"

def _esc(t):
    return H.escape(t, quote=True)

def seo_tags(filename, title, desc, jsonld="", robots="index, follow"):
    """Canonical URL, social cards and structured data for one page."""
    url = SITE + ("" if filename == "index.html" else filename)
    img = SITE + "img/social-card.png"
    block = f"""
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Marlowby">
  <meta property="og:locale" content="en_US">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{_esc(title)}">
  <meta property="og:description" content="{_esc(desc)}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="The Marlowby logo on a blue sky, with the line: a new U.S. city in a box, every month.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{_esc(title)}">
  <meta name="twitter:description" content="{_esc(desc)}">
  <meta name="twitter:image" content="{img}">
  <meta name="robots" content="{robots}">"""
    return block + (jsonld or "")

def jsonld(obj):
    import json
    return '\n  <script type="application/ld+json">' + json.dumps(obj, separators=(",", ":")) + "</script>"

def crumbs(*pairs):
    """BreadcrumbList: pass (name, filename) in order, Home first."""
    return jsonld({"@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n,
            "item": SITE + ("" if fn == "index.html" else fn)} for i, (n, fn) in enumerate(pairs)]})

def page(filename, title, desc, body, extra_css="", three=False, seo="", robots="index, follow"):
    doc = f'''<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#14234F">
  <link rel="icon" href="img/mark.svg" type="image/svg+xml">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" href="img/apple-touch-icon.png">{seo_tags(filename, title, desc, seo, robots)}
  <link rel="preload" href="vendor/fonts/Gabarito-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="vendor/fonts/InstrumentSans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="vendor/fonts/InstrumentSerif-latin-9.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="vendor/fonts/InstrumentSerifi-latin-7.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{FONTS}">
  <link rel="stylesheet" href="css/styles.css?v={VER}">{extra_css}
  <link rel="stylesheet" href="css/type.css?v={VER}">
</head>
<body>
{header(filename)}
  <main id="main">
{body}
  </main>
{FOOTER}{MOTION_JS}
  <script src="js/main.js?v={VER}"></script>
  <script src="js/motion.js?v={VER}"></script>{DEV_JS}{THREE_JS if (three and any(m in body for m in ('class="gl-zone"', 'class="open-zone', 'data-shot='))) else ""}
</body>
</html>
'''
    (OUT / filename).write_text(doc.replace("{VER}", VER))

def page_head(title_lines, lead, aside=""):
    """The shared page opening.

    Nine pages use it, which is a design system rather than a template so long
    as at least one page has a reason to open differently. `aside` is that
    escape hatch: a page with something better to put beside the heading than
    a paragraph says so here.
    """
    if aside:
        return f'''    <section class="page-head page-head--aside">
      <div class="container">
        <div>
          <h1 data-lines>{lines(*title_lines)}</h1>
          <p class="lead" data-rise>{lead}</p>
        </div>
        {aside}
      </div>
    </section>'''
    return f'''    <section class="page-head">
      <div class="container grid12">
        <h1 data-lines>{lines(*title_lines)}</h1>
        <p class="lead" data-rise>{lead}</p>
      </div>
    </section>'''

import os as _os
# Product photos are rendered by our own three.js code. tools/render-shots.sh
# runs that code once in a headless browser and saves the results to img/shots/,
# so visitors get ordinary image files: faster, and they still appear on
# devices without WebGL. Set MARLOWBY_LIVE_SHOTS=1 to emit the live version
# (which is what the render script reads).
LIVE_SHOTS = _os.environ.get("MARLOWBY_LIVE_SHOTS") == "1"

def _baked(key):
    return not LIVE_SHOTS and (OUT / "img" / "shots" / f"{key}.webp").exists()

def skyline_img(key, alt):
    """A baked city skyline, or nothing if it has not been rendered yet."""
    f = OUT / "img" / "skylines" / f"{key}.webp"
    if not f.exists():
        return ""
    return (f'<img src="img/skylines/{key}.webp?v={{VER}}" alt="{H.escape(alt)}"'
            f' width="960" height="720" loading="lazy" decoding="async">')


def item_img(key, alt):
    """A baked studio render of one of the goods."""
    f = OUT / "img" / "items" / f"{key}.webp"
    if not f.exists():
        return ""
    return (f'<img src="img/items/{key}.webp?v={{VER}}" alt="{H.escape(alt)}"'
            f' width="768" height="1080" loading="lazy" decoding="async">')


def shot(name, alt, cls="", loading="lazy"):
    """A product photo of one of our boxes. Baked file if present, live render otherwise."""
    c = f' class="{cls}"' if cls else ""
    if _baked(name):
        return f'<img{c} src="img/shots/{name}.webp" alt="{alt}" width="960" height="800" loading="{loading}" decoding="async">'
    return f'<img{c} data-shot="{name}" src="img/mark.svg" alt="{alt}" width="960" height="800">'

CTA = '''    <section class="section section--tight">
      <div class="container">
        <div class="tile tile--navy cta" data-rise>
          <h2 data-lines><span class="line"><span>The first boxes</span></span><span class="line"><span>are being packed.</span></span></h2>
          <div>
            <p class="lead">Join this month and the price you start at is the price you keep. Your card is charged the day your box leaves the shop.</p>
            <div class="box-factory" aria-hidden="true"><span class="factory-caption">Packing in Savannah</span><div class="factory-belt"><i></i><i></i><i></i><b></b></div></div>
            <div class="cta-btns">
              <a class="btn btn--light" href="join.html">Save me a box</a>
              <a class="btn btn--ghost" href="plans.html#gifts">Send one as a gift</a>
            </div>
          </div>
        </div>
      </div>
    </section>'''


def _route_truck(i):
    return f'''<svg class="route-truck" style="--truck-i:{i}" viewBox="0 0 124 58" aria-hidden="true">
      <rect class="truck-cargo" x="4" y="10" width="71" height="32" rx="2"/>
      <path class="truck-cab" d="M75 20h19l16 15v7H75z"/>
      <path class="truck-window" d="M82 24h10l10 10H82z"/>
      <path class="truck-detail" d="M12 18h54M12 24h54"/>
      <circle class="truck-wheel" cx="25" cy="44" r="7"/><circle class="truck-wheel" cx="78" cy="44" r="7"/><circle class="truck-wheel" cx="101" cy="44" r="7"/>
      <circle class="truck-hub" cx="25" cy="44" r="2.5"/><circle class="truck-hub" cx="78" cy="44" r="2.5"/><circle class="truck-hub" cx="101" cy="44" r="2.5"/>
      <path class="truck-light" d="M108 36h3"/>
    </svg>'''

CITY_FLEET = f'''<div class="city-convoy" aria-hidden="true"><span class="city-convoy-caption">Boxes on the road</span><div class="city-road"></div>{"".join(_route_truck(i) for i in range(6))}</div>'''
CITY_CTA = CTA.replace('<section class="section section--tight">', '<section class="section section--tight city-shipment">', 1).replace(
    '<span>are being packed.</span>', '<span>are on the move.</span>', 1).replace(
    '<div class="box-factory" aria-hidden="true"><span class="factory-caption">Packing in Savannah</span><div class="factory-belt"><i></i><i></i><i></i><b></b></div></div>', CITY_FLEET, 1)

# ------------------------------------------------------------------ data
US_PATH = "M 59 66 C 78 50 103 43 137 43 L 444 43 C 456 42 462 31 474 31 C 487 33 495 45 510 49 L 548 53 C 567 58 582 67 602 70 L 638 77 C 650 80 663 87 672 96 L 682 111 L 712 110 L 744 104 C 759 102 769 91 783 88 L 810 88 C 820 80 834 63 846 57 C 860 51 875 55 884 66 C 897 79 902 95 897 109 L 885 123 L 870 135 L 875 151 C 879 162 870 172 857 178 L 835 187 C 822 194 815 208 810 222 L 802 242 L 793 255 L 796 271 C 794 282 784 289 773 296 L 759 306 C 751 319 746 331 748 346 L 758 374 C 764 390 771 408 765 420 C 760 430 750 429 742 421 C 731 409 727 392 718 376 L 701 346 C 691 329 676 319 659 313 L 638 306 L 620 312 L 599 305 L 578 313 L 557 306 L 536 302 L 522 311 L 502 306 L 485 313 L 467 306 L 450 303 L 435 316 L 418 331 L 403 343 L 391 345 L 379 333 L 366 316 L 353 310 L 340 322 L 325 320 L 311 305 L 295 296 L 277 297 L 259 305 L 242 312 L 225 308 L 207 300 L 192 288 L 177 280 L 164 268 L 149 263 L 137 248 L 122 237 L 114 220 L 101 211 L 94 194 L 82 184 L 77 167 L 65 150 L 64 132 L 57 114 L 60 96 L 53 81 Z"

CITIES = [  # key, x, y, city, month, year, status, desc
  ("sav", 688, 332, "Savannah, Georgia", "Jan", "2027", "now", "Lowcountry pralines, a candle poured by a shop on Broughton Street, small-batch hot sauce and a walking map of the historic squares."),
  ("sf", 304, 267, "Santa Fe, New Mexico", "Feb", "2027", "soon", "Red and green chile blends, a hand-thrown mug from a local studio, piñon coffee and a pass to an online gallery walk on Canyon Road."),
  ("det", 659, 149, "Detroit, Michigan", "Mar", "2027", "soon", "A screen-printed tote, small-batch coffee, a soul-food spice rub and a playlist picked by neighborhood musicians."),
  ("pme", 856, 123, "Portland, Maine", "Apr", "2027", "soon", "Sea-salt caramels, wild blueberry jam, hand-dyed wool coasters and a lighthouse trail guide."),
  ("ash", 665, 269, "Asheville, North Carolina", "May", "2027", "soon", "Wildflower honey, a hand-forged bottle opener, herbal tea from a mountain farm and a trail map."),
  ("tuc", 226, 330, "Tucson, Arizona", "Jun", "2027", "soon", "Mesquite cookie mix, prickly-pear syrup, a beaded keychain by a local artist and a stargazing guide."),
  ("msp", 499, 100, "Minneapolis, Minnesota", "Jul", "2027", "soon", "Wild rice soup mix, a lake-life enamel pin, cardamom cookies and a Chain of Lakes bike map."),
  ("boi", 144, 125, "Boise, Idaho", "Aug", "2027", "soon", "Huckleberry chocolate, a river-float field guide, locally roasted coffee and a leather bookmark."),
  ("hdr", 55, 89, "Hood River, Oregon", "Oct", "2027", "soon", "Pear butter from a Columbia Gorge orchard, dried-apple chips, a hand-turned maple spoon and a fruit-loop trail map."),
  ("lou", 616, 222, "Louisville, Kentucky", "Nov", "2027", "soon", "Modjeska caramels from a candy maker on Frankfort Avenue, a Benedictine spread mix, a stoneware mug and a shotgun-house postcard set."),
  ("lan", 765, 190, "Lancaster, Pennsylvania", "Dec", "2027", "soon", "Hand-twisted pretzels from a Lititz bakery, apple butter, a quilt-block pot holder and a winter market map."),
]
VOTES = [("nola", 549, 371, "New Orleans, Louisiana", 412), ("kc", 479, 206, "Kansas City, Missouri", 318),
         ("btv", 811, 109, "Burlington, Vermont", 264), ("sat", 418, 381, "San Antonio, Texas", 351)]

def us_map():
    pins = []
    for k, x, y, city, mo, yr, status, desc in CITIES:
        color = "#F7B731" if status == "now" else "#3F6FD1"
        open_at = f"{yr}-{_MONTHS.index(mo) + 1:02d}-01T00:00:00"
        number = _MONTHS.index(mo) + 1
        pins.append(f'''          <g class="pin{" active" if status == "now" else ""}" data-key="{k}" data-box="{number:02d}" tabindex="0" role="button" aria-label="{city}, {mo} {yr} box" data-city="{city}" data-month="{mo}" data-year="{yr}" data-desc="{H.escape(desc)}" data-open-at="{open_at}">
            <circle class="pin-hit" cx="{x}" cy="{y}" r="25" fill="transparent"/>
            <circle class="dot-ring" cx="{x}" cy="{y}" r="14"/>
            <circle class="dot" cx="{x}" cy="{y}" r="9" fill="{color}"/>
            <text class="pin-number" x="{x}" y="{y + 3}" text-anchor="middle">{number:02d}</text>
            <text class="pin-label" x="{x}" y="{y - 22}" text-anchor="middle">{city.split(",")[0]}</text>
          </g>''')
    for k, x, y, city, _ in VOTES:
        pins.append(f'          <circle class="pin-vote" cx="{x}" cy="{y}" r="8" fill="#fff" stroke="#5B6585" stroke-width="2.5" stroke-dasharray="4 3" aria-hidden="true"><title>{city} &#8211; up for the September vote</title></circle>')
    return f'''<svg class="us-map" viewBox="0 0 930 470" role="group" aria-label="Illustrated 2027 Marlowby route map. Select a numbered stop to see that city's box.">
          <defs>
            <linearGradient id="route-ocean" x2="0" y2="1"><stop stop-color="#e9f1fb"/><stop offset="1" stop-color="#dce8f6"/></linearGradient>
            <linearGradient id="route-land" x2=".8" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#f2e5cf"/></linearGradient>
            <filter id="route-shadow" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#233966" flood-opacity=".16"/></filter>
            <clipPath id="route-land-clip"><path d="{US_PATH}"/></clipPath>
          </defs>
          <rect class="map-field" x="4" y="4" width="922" height="462" rx="18" fill="url(#route-ocean)"/>
          <g class="map-grid" aria-hidden="true"><path d="M 20 112 H 910 M 20 207 H 910 M 20 302 H 910 M 20 397 H 910"/><path d="M 210 15 V 455 M 400 15 V 455 M 590 15 V 455 M 780 15 V 455"/></g>
          <path class="map-land-shadow" d="{US_PATH}" transform="translate(0 7)"/>
          <path class="map-land" d="{US_PATH}" filter="url(#route-shadow)"/>
          <g class="map-relief" clip-path="url(#route-land-clip)" aria-hidden="true">
            <path d="M 70 120 C 160 78 230 142 315 108 S 478 76 565 116 S 720 146 874 102"/>
            <path d="M 55 145 C 150 104 230 170 320 136 S 475 102 564 142 S 735 169 884 127"/>
            <path d="M 50 170 C 145 130 232 194 325 164 S 477 128 568 169 S 743 194 891 151"/>
            <path d="M 70 220 C 180 176 275 243 365 208 S 530 181 612 220 S 752 242 854 208"/>
            <path d="M 82 246 C 190 204 285 270 374 235 S 538 207 620 246 S 756 270 844 236"/>
            <path d="M 120 302 C 215 266 310 320 402 291 S 554 266 634 301 S 744 318 814 294"/>
            <path d="M 173 340 C 248 315 322 360 399 335 S 544 310 610 342 S 700 354 765 337"/>
            <path d="M 228 110 C 242 180 222 234 248 300 M 392 52 C 412 121 385 199 410 272 M 544 60 C 565 128 542 196 565 270 M 684 108 C 700 160 682 211 707 267"/>
          </g>
          <g class="map-borders" clip-path="url(#route-land-clip)" aria-hidden="true"><path d="M 146 46 V 254 M 201 45 V 283 M 252 44 V 295 M 302 43 V 293 M 352 43 V 308 M 404 43 V 318 M 456 45 V 303 M 507 49 V 306 M 558 55 V 309 M 608 70 V 308 M 657 83 V 315 M 704 109 V 345 M 756 104 V 312 M 805 88 V 271 M 72 134 H 879 M 83 185 H 839 M 106 238 H 813 M 143 286 H 765 M 221 322 H 700"/></g>
          <!--ROUTE-->
{chr(10).join(pins)}
          <g class="map-compass" transform="translate(874 394)" aria-hidden="true"><circle r="22"/><path d="M0-16 5 0 0 16-5 0Z"/><text y="-27" text-anchor="middle">N</text></g>
        </svg>'''

def mini_map():
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{16 if s == "now" else 11}" fill="{"#F7B731" if s == "now" else "#3F6FD1"}" stroke="#14234F" stroke-width="5" class="{"is-now" if s == "now" else "is-route"}"/>'
                   for _, x, y, _, _, _, s, _ in CITIES)
    return (f'<svg viewBox="0 0 930 470" aria-hidden="true"><path d="{US_PATH}" fill="#f7f0e3" stroke="#14234F" '
            f'stroke-width="7" stroke-linejoin="round"/>{dots}</svg>')

# Cloud layer for the sky: soft shapes roughened with SVG noise, so they read as clouds, not blobs
CLOUDS = '''<svg class="clouds" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-parallax="-8">
          <defs>
            <filter id="cloud" x="-50%" y="-150%" width="200%" height="400%">
              <feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="5" seed="7" result="noise"/>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="90"/>
              <feGaussianBlur stdDeviation="7"/>
            </filter>
            <filter id="cloud-soft" x="-50%" y="-150%" width="200%" height="400%">
              <feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="4" seed="3" result="noise-soft"/>
              <feDisplacementMap in="SourceGraphic" in2="noise-soft" scale="120"/>
              <feGaussianBlur stdDeviation="14"/>
            </filter>
          </defs>
          <g filter="url(#cloud-soft)" fill="#fff" opacity=".55">
            <ellipse cx="160" cy="150" rx="190" ry="34"/>
            <ellipse cx="840" cy="110" rx="150" ry="26"/>
          </g>
          <g filter="url(#cloud)" fill="#fff">
            <ellipse cx="120" cy="540" rx="240" ry="70" opacity=".95"/>
            <ellipse cx="300" cy="590" rx="210" ry="60" opacity=".9"/>
            <ellipse cx="760" cy="470" rx="170" ry="46" opacity=".85"/>
            <ellipse cx="900" cy="560" rx="200" ry="66" opacity=".95"/>
            <ellipse cx="560" cy="660" rx="380" ry="70"/>
          </g>
        </svg>'''

# ================================================================== HOME
_ROT_CITIES = CITIES[1:]
ROT = "".join(f'<span class="rot-word{" is-on" if i == 0 else ""}">{c[3].split(",")[0]}.</span>' for i, c in enumerate(_ROT_CITIES))

def product(slug, name, tag, price, kicker, meta):
    return f'''          <a class="product" href="plans.html#{slug}">
            <div class="product-img">
              <span class="p-tag">{tag}</span><span class="p-price">${price}/mo</span>
              {shot(slug, f"The {name} box", "main")}{shot(slug + "-b", "", "alt")}
            </div>
            <p class="p-kicker">{kicker}</p>
            <h3 class="p-name">The {name}</h3>
            <p class="meta">{meta}</p>
          </a>'''


# ---------------------------------------------------------------- box items
# Each item in Box No. 01, drawn here as flat SVG in the logo's palette so the
# site still ships zero stock photography.
ITEM_SVG = {
 # class names hook the animations in home.css ("ani-*"); --k staggers repeats
 "praline": """<path d="M34 46h52l-5 44a8 8 0 0 1-8 7H47a8 8 0 0 1-8-7z" fill="#FCEAD6"/>
   <circle class="ani-drop" style="--k:2" cx="52" cy="66" r="7" fill="#F7B731"/><circle class="ani-drop" style="--k:0" cx="70" cy="78" r="7" fill="#F7B731"/>
   <circle class="ani-drop" style="--k:1" cx="68" cy="60" r="5" fill="#F7B731"/>
   <path class="ani-lid" d="M30 34h60v12H30z" fill="#F7B731"/>""",
 "candle": """<circle class="ani-glow" cx="60" cy="34" r="18" fill="#F7B731" stroke="none" opacity="0"/>
   <path d="M38 56h44v38a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6z" fill="#AFCBF3"/>
   <path d="M38 56h44" /><path d="M60 56V40" />
   <path class="ani-flame" d="M60 22c7 7 10 12 10 17a10 10 0 0 1-20 0c0-5 3-10 10-17z" fill="#F7B731"/>""",
 "sauce": """<g class="ani-shake"><path d="M50 30h20v12l8 12v44a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6V54l8-12z" fill="#FCEAD6"/>
   <path d="M52 20h16v10H52z" fill="#3F6FD1"/>
   <rect x="46" y="64" width="28" height="24" rx="3" fill="#F7B731"/></g>""",
 "grits": """<path d="M36 44h48v52a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#FCEAD6"/>
   <path d="M36 44l6-16h36l6 16" fill="#E4EDFB"/>
   <path class="ani-write" style="--k:0" d="M48 62h24"/><path class="ani-write" style="--k:1" d="M48 74h24"/><path class="ani-write" style="--k:2" d="M48 86h16"/>""",
 "coaster": """<g class="ani-wind"><circle class="ani-ring" style="--k:2" cx="60" cy="64" r="34" fill="#FDE9BC"/>
   <circle class="ani-ring" style="--k:1" cx="60" cy="64" r="23" fill="none"/><circle class="ani-ring" style="--k:0" cx="60" cy="64" r="12" fill="#F7B731"/>
   <path d="M26 64h68M60 30v68" stroke-width="2.2" opacity=".55"/></g>""",
 "guide": """<g class="ani-lid"><path d="M30 30h30v64H30z" fill="#3F6FD1"/><path d="M38 44h14" stroke="#FCEAD6"/></g>
   <path d="M60 30h30v64H60z" fill="#FCEAD6"/>
   <path class="ani-write" style="--k:0" d="M67 46h16"/><path class="ani-write" style="--k:1" d="M67 58h16"/><path class="ani-write" style="--k:2" d="M67 70h10"/>""",
 "card": """<path d="M28 34h64v56H28z" fill="#fff"/>
   <circle class="ani-ring" style="--k:0" cx="46" cy="54" r="9" fill="#F7B731"/>
   <path class="ani-write" style="--k:0" d="M62 50h20"/><path class="ani-write" style="--k:1" d="M62 60h14"/>
   <path class="ani-write" style="--k:2" d="M38 76h44"/>""",
 "recipe": """<path d="M32 26h56v68H32z" fill="#FCEAD6"/>
   <circle class="ani-drop" style="--k:0" cx="48" cy="44" r="6" fill="#F7B731"/><circle class="ani-drop" style="--k:1" cx="62" cy="40" r="6" fill="#F7B731"/><circle class="ani-drop" style="--k:2" cx="74" cy="46" r="6" fill="#F7B731"/>
   <path class="ani-write" style="--k:0" d="M42 64h36"/><path class="ani-write" style="--k:1" d="M42 76h26"/>""",
 "workshop": """<path d="M24 32h72v48H24z" fill="#E4EDFB"/><path d="M48 92h24M60 80v12"/>
   <circle class="ani-ring" style="--k:0" cx="60" cy="56" r="14" fill="#F7B731"/>
   <path class="ani-pin" d="M56 49v14l11-7z" fill="#14234F"/>""",
 "dish": """<g class="ani-wind"><path d="M20 70c0-16 18-28 40-28s40 12 40 28c0 10-18 16-40 16S20 80 20 70z" fill="#E4EDFB"/>
   <path d="M30 68c6-10 18-16 30-16s24 6 30 16" /></g>
   <path class="ani-ring" style="--k:0" d="M44 60c6-5 14-7 22-5" />""",
 "coffee": """<path d="M34 40h46v36a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z" fill="#FCEAD6"/>
   <path d="M80 50h8a10 10 0 0 1 0 20h-8" />
   <path class="ani-drop" style="--k:0" d="M48 24c4 6 4 10 0 16" /><path class="ani-drop" style="--k:1" d="M60 22c4 6 4 10 0 16" /><path class="ani-drop" style="--k:2" d="M72 24c4 6 4 10 0 16" />""",
 "soap": """<g class="ani-shake"><path d="M28 48h64v34a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8z" fill="#FDE9BC"/>
   <path d="M28 60h64" /></g>
   <path class="ani-ring" style="--k:0" d="M44 36c8-6 24-6 32 0" fill="none"/>
   <circle class="ani-drop" style="--k:1" cx="60" cy="28" r="5" fill="#AFCBF3"/>""",
 "preserve": """<path d="M38 44h44v48a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" fill="#F7B731"/>
   <path class="ani-lid" d="M34 30h52v14H34z" fill="#FCEAD6"/>
   <path d="M38 66h44" />
   <circle class="ani-drop" style="--k:0" cx="54" cy="80" r="5" fill="#FDE9BC"/><circle class="ani-drop" style="--k:1" cx="68" cy="84" r="4" fill="#FDE9BC"/>""",
 "print": """<path d="M24 24h72v72H24z" fill="#FCEAD6"/>
   <path d="M60 86V58" />
   <path d="M60 58c-14 0-23-9-23-18S46 24 60 24s23 7 23 16-9 18-23 18z" fill="#AFCBF3"/>
   <path class="ani-wind" d="M48 44c4-5 9-8 12-12M72 44c-4-5-9-8-12-12" />
   <path d="M40 86h40" />""",
 "brittle": """<g class="ani-wind"><path d="M24 54l20-14 20 10 18-12 16 14-8 30H30z" fill="#F7B731"/></g>
   <circle class="ani-drop" style="--k:0" cx="48" cy="64" r="5" fill="#FCEAD6"/>
   <circle class="ani-drop" style="--k:1" cx="66" cy="60" r="4" fill="#FCEAD6"/>
   <circle class="ani-drop" style="--k:2" cx="78" cy="70" r="5" fill="#FCEAD6"/>""",
 "salt": """<path d="M44 34h32l6 20v38a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6V54z" fill="#E4EDFB"/>
   <path class="ani-lid" d="M42 24h36v10H42z" fill="#AFCBF3"/>
   <circle class="ani-drop" style="--k:0" cx="54" cy="16" r="3" fill="#14234F"/>
   <circle class="ani-drop" style="--k:1" cx="64" cy="12" r="3" fill="#14234F"/>
   <circle class="ani-drop" style="--k:2" cx="72" cy="17" r="3" fill="#14234F"/>""",
 "map": """<g class="ani-unfold"><path d="M24 38l24-10 24 10 24-10v56l-24 10-24-10-24 10z" fill="#E4EDFB"/>
   <path d="M48 28v56M72 38v56" /></g>
   <path class="ani-pin" d="M78 46c6 0 10 4 10 9 0 7-10 17-10 17S68 62 68 55c0-5 4-9 10-9z" fill="#F7B731"/>""",
}

# Box No. 01 in full. `tier` is the smallest plan that includes the item, so one
# list drives the homepage, the plan selector and the city page: 0 = Postcard,
# 1 = Neighborhood, 2 = Grand Tour. Postcard gets 5 goods, Neighborhood 8,
# Grand Tour all 12, which is what the three plans actually advertise.
BOX_ITEMS = [
 ("praline",  "Benne pralines",      "Tybee Sugarworks",      "Sweets",  0),
 ("candle",   "Saltmarsh candle",    "Broughton Candle Co.",  "Home",    0),
 ("sauce",    "Pepper sauce",        "Ogeechee Pepper Co.",   "Pantry",  0),
 ("grits",    "Stone-ground grits",  "Red Mill Stoneground",  "Pantry",  0),
 ("coaster",  "Sweetgrass coaster",  "Harbor Light Weavers",  "Craft",   0),
 ("dish",     "Oyster-shell dish",   "Thunderbolt Clayworks", "Craft",   1),
 ("coffee",   "Chicory coffee",      "Bull Street Roasters",  "Pantry",  1),
 ("soap",     "Spanish moss soap",   "Isle of Hope Soapery",  "Home",    1),
 ("preserve", "Peach preserve",      "Wormsloe Preserves",    "Sweets",  2),
 ("print",    "Live oak linocut",    "Starland Print Shop",   "Art",     2),
 ("brittle",  "Pecan brittle",       "Tybee Sugarworks",      "Sweets",  2),
 ("salt",     "Marsh salt",          "Ogeechee Pepper Co.",   "Pantry",  2),
]

# Plans, in the same order as the tier numbers above.
PLAN_TIERS = [
 ("Postcard",     29, "4\u20135 local goods"),
 ("Neighborhood", 49, "7\u20139 local goods, plus an at-home experience"),
 ("Grand Tour",   79, "10\u201312 local goods, plus a live maker workshop"),
]

def tier_items(t):
    """Everything a given plan receives: its own tier and every tier below."""
    return [it for it in BOX_ITEMS if it[4] <= t]

def maker_count(t):
    return len({it[2] for it in tier_items(t)})

def box_item(i, key, name, maker, cat, tier=0, h="h3", media="svg"):
    """One item card.

    `media="photo"` is a studio render of the very object that is modelled
    inside the box, so the plan selector and the unboxing show the same thing.
    js/scene.js draws it on the live-shots build and tools/render-shots.sh
    bakes the result to img/items/<key>.webp; visitors get the file. `svg` is
    the flat line drawing, which the small How it works cards still use.
    """
    if media == "photo":
        if LIVE_SHOTS:
            art = f'''<img data-good="{key}" src="img/mark.svg" width="768" height="1080"
                   alt="{H.escape(name)} from {H.escape(maker)}">'''
        elif (OUT / "img" / "items" / f"{key}.webp").exists():
            art = f'''<img src="img/items/{key}.webp?v={{VER}}" width="768" height="1080"
                   loading="lazy" decoding="async"
                   alt="{H.escape(name)} from {H.escape(maker)}">'''
        else:                      # not rendered yet: fall back to the drawing
            art = f'''<svg viewBox="0 0 120 120" role="img" aria-label="{H.escape(name)}">
                <g fill="none" stroke="#14234F" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
                  {ITEM_SVG[key]}
                </g>
              </svg>'''
    else:
        art = f'''<svg viewBox="0 0 120 120" role="img" aria-label="{H.escape(name)}">
                <g fill="none" stroke="#14234F" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
                  {ITEM_SVG[key]}
                </g>
              </svg>'''
    return f'''          <li class="bx-item" data-tier="{tier}" style="--i:{i}">
            <div class="bx-art">
              {art}
            </div>
            <p class="bx-cat">{cat}</p>
            <{h} class="bx-name">{name}</{h}>
            <p class="bx-maker">{maker}</p>
          </li>'''

PLAN_TABS = "\n".join(
    f'''            <button class="pp-tab{" is-on" if i == 0 else ""}" type="button" role="tab"
                    id="pp-tab-{i}" aria-controls="pp-panel" aria-selected="{"true" if i == 0 else "false"}"
                    data-pp-tab="{i}">{name}<span class="pp-tab-price">${price}</span></button>'''
    for i, (name, price, _extra) in enumerate(PLAN_TIERS))

# Goods that are modelled but sit on no page that runs the unboxing. The bake
# only sees what a page asks for, so the home page asks for these off-screen.
EXTRA_SHOTS = ("" if not LIVE_SHOTS else
  '    <ul hidden>' + "".join(
      f'<li><img data-good="{k}" src="img/mark.svg" width="768" height="1080" alt=""></li>'
      for k in ("map", "guide")) + '</ul>')

# The plan selector: every good, tagged with the smallest plan that includes it.
PLAN_GRID = "\n".join(box_item(n, *it, media="photo") for n, it in enumerate(BOX_ITEMS))

# How it works: Box No. 01 (Savannah) as the example under each part of the box
def sav_example(items):
    cards = "\n".join(box_item(n, *it, h="h4", media="photo") for n, it in enumerate(items))
    return f'''<p class="ex-label">In the Savannah box</p>
          <ul class="bx-grid bx-grid--mini">
{cards}
          </ul>'''
SAV_EXAMPLES = {
 "goods": [it for it in BOX_ITEMS if it[4] == 0][:5],
 "guide": [("guide", "Twenty-two squares, one walk", "Written with Savannah locals", "Field guide", 0)],
 "map": [("map", "Walking map of the squares", "Drawn for Marlowby", "In every box", 0)],
 "cards": [("card", "How the pralines are made", "Tybee Sugarworks", "Maker card", 0),
           ("card", "Pouring a saltmarsh candle", "Broughton Candle Co.", "Maker card", 0)],
 "exp": [("recipe", "Benne wafer recipe", "Neighborhood plan", "Experience", 1),
         ("workshop", "Live sweetgrass weaving class", "Grand Tour plan", "Experience", 2)],
}

ABBR = {"Georgia": "GA", "New Mexico": "NM", "Michigan": "MI", "Maine": "ME", "North Carolina": "NC",
        "Arizona": "AZ", "Minnesota": "MN", "Idaho": "ID", "Oregon": "OR", "Kentucky": "KY",
        "Pennsylvania": "PA"}
STYLE = {  # route card: tile color, sticker color, sticker text color
  "sav": ("amber", "#F7B731", "#14234F"), "sf": ("sky", "#AFCBF3", "#14234F"), "det": ("cream", "#3F6FD1", "#ffffff"),
  "pme": ("sky", "#F7B731", "#14234F"), "ash": ("amber", "#14234F", "#ffffff"), "tuc": ("cream", "#F7B731", "#14234F"),
  "msp": ("sky", "#3F6FD1", "#ffffff"), "boi": ("cream", "#14234F", "#ffffff"),
  "hdr": ("amber", "#3F6FD1", "#ffffff"), "lou": ("sky", "#F7B731", "#14234F"), "lan": ("cream", "#AFCBF3", "#14234F")}

# A box's number is its month (Jan = 01), so September's members'-pick box
# keeps No. 09 even though it has no city yet.
_MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
def box_no(c):
    return f"{_MONTHS.index(c[4]) + 1:02d}"

def city_url(city):
    """city-savannah.html for "Savannah, Georgia"."""
    return "city-" + city.split(", ")[0].lower().replace(" ", "-") + ".html"
def route_card(i, c):
    k, x, y, city, mo, yr, status, desc = c
    tone, acc, ink = STYLE[k]
    name, state = city.split(", ")
    key = f"city-{box_no(c)}"
    sky = OUT / "img" / "skylines" / f"{k}.webp"
    img = (f'<img src="img/skylines/{k}.webp?v={{VER}}" alt="The {name} skyline, drawn for Marlowby"'
           f' width="960" height="720" loading="lazy" decoding="async">'
           if (not LIVE_SHOTS and sky.exists()) else
           f'<img data-skyline="{k}" src="img/mark.svg" alt="The {name} skyline, drawn for Marlowby"'
           f' width="960" height="720" loading="lazy">')
    return f'''          <article class="route-card tile--{tone}">
            <span class="r-pill">{mo} {yr}</span>
            <button class="r-plus" type="button" aria-expanded="false" aria-controls="rc-{k}" aria-label="What is in the {name} box"><span aria-hidden="true"></span></button>
            {img}
            <h3><a class="r-link" href="{city_url(city)}">{name}</a></h3>
            <div class="r-more" id="rc-{k}"><p class="r-state">{state}</p><p>{desc}</p></div>
          </article>'''

import json as _json

def _meta(c):
    k, *_ = c
    tone, acc, ink = STYLE[k]
    name, state = c[3].split(", ")
    return {"city": name, "state": ABBR[state], "num": box_no(c), "accent": acc, "ink": ink}

_MONTH_FULL = dict(zip("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
    "January February March April May June July August September October November December".split()))

# What comes out of the box in the first-person unboxing. Only Savannah's
# contents are announced, so only the home page (Box No. 01) gets labels;
# city pages show the same kinds of things, unlabeled.
# Moved above open_zone(): the unboxing payload is built while the home page
# is assembled, so both of these have to exist by then.
SAV_MAKERS = {
 "Tybee Sugarworks":      ("Tybee Island",     "Confectioner",   "Benne seed, brought to the Lowcountry by enslaved West Africans, is still the backbone of Savannah baking."),
 "Broughton Candle Co.":  ("Broughton Street", "Chandler",       "Poured in small batches above the shop, scented from the saltmarsh that surrounds the city."),
 "Ogeechee Pepper Co.":   ("Starland District","Small-batch kitchen", "Peppers grown along the Ogeechee River, fermented slowly rather than cooked down."),
 "Red Mill Stoneground":  ("Thunderbolt",      "Stone mill",     "Grits ground on a granite burr, coarse enough that the texture survives the pot."),
 "Harbor Light Weavers":  ("Pin Point",        "Basket weaver",  "Sweetgrass coiling is a Gullah Geechee craft carried down the coast for three centuries."),
 "Thunderbolt Clayworks": ("Thunderbolt",      "Potter",         "Thrown from river clay, glazed the colour of an oyster shell pulled from the mud."),
 "Bull Street Roasters":  ("Downtown",         "Coffee roaster", "Chicory stretched the coffee ration in the blockade years and stayed for the taste."),
 "Isle of Hope Soapery":  ("Isle of Hope",     "Soapmaker",      "Cold-pressed, cured six weeks, scented with what grows on the bluff."),
 "Wormsloe Preserves":    ("Isle of Hope",     "Preserver",      "Peaches from inland orchards, set with sorghum instead of refined sugar."),
 "Starland Print Shop":   ("Starland District","Printmaker",     "Cut by hand into lino and pulled on a cast-iron press older than the shop."),
}

# ---------------------------------------------------------------- field guide
# The printed guide folds into Box No. 01. This is the same content, and it is
# the only place on the site that says what to actually do with the things in
# the box, so it is not a restatement of the maker pages.
ITEM_NOTES = {
 "praline":  "Keep them in the tin rather than the fridge. Cold makes the sugar sweat and turn grainy. Best inside two weeks.",
 "candle":   "Burn it three hours the first time, long enough for the melt pool to reach the glass. Do that once and it will never tunnel.",
 "sauce":    "Fermented rather than cooked, so it keeps for months in the fridge. Shake before pouring; the separation is normal.",
 "grits":    "Four parts water to one of grits, forty minutes, stirred. Stone-ground are not instant and will not forgive the shortcut. Freeze what you do not cook, because the germ is still in them, and in a warm cupboard it will go rancid by summer.",
 "coaster":  "Dry sweetgrass is brittle. Wipe it with a damp cloth, never soak it, and keep it out of direct sun.",
 "dish":     "Food safe and dishwasher safe. The fine crazing in the glaze is intended, and it will darken with use.",
 "coffee":   "Chicory is a root, not a bean, and it over-extracts quickly. Grind coarse and pull it a minute shorter than you would plain coffee.",
 "soap":     "Cold-pressed soap softens in standing water. A draining dish roughly doubles how long the bar lasts.",
 "preserve": "Set with sorghum instead of pectin, so it is looser than a supermarket jam. Refrigerate once opened and use it within a month.",
 "print":    "Pulled on cotton rag, which yellows in sunlight. Frame it behind glass and keep it off the south wall.",
 "brittle":  "Humidity is the enemy. An airtight jar keeps it snappy; a paper bag will turn it sticky inside a day.",
 "salt":     "A finishing salt, not a cooking one. It dissolves on contact, so it goes on after the heat rather than into the pot.",
}

FIELD_GUIDE = ("guide", "Savannah field guide", "Written for Marlowby", "In every box")
# The guide and the map have no maker to quote, so they say what they are.
GUIDE_STORY = {
 "guide": "Twenty-two of Oglethorpe\u2019s original twenty-four squares are still standing. "
          "The guide walks them, then works out to the coast, one shop at a time.",
 "map":   "The squares drawn as a route rather than a grid, folded to a pocket, "
          "with the walk marked at 2.1 miles.",
}

def open_steps(c, labeled, anon=False):
    """The cards beside the unboxing.

    With anon the copy never names the city. The home page is built around not
    knowing which city it is until the skyline comes up, and a caption that
    says "five Savannah businesses" three steps earlier gives it away. A city
    page names it freely: you are already on it.
    """
    name = c[3].split(", ")[0]
    no = box_no(c)
    ships = f"Ships {_MONTH_FULL[c[4]]} 1, {c[5]}"
    where = "local" if anon else name
    return [
        {"at": 0.0, "k": ships, "t": f"Box No. {no} is at your door.", "d": "Free shipping in the lower 48. Skip or pause any month."},
        {"at": 0.11, "k": "Slit the tape", "t": "Every item is from a local shop.", "d": f"Independent {where} shops, bakers and makers fill every box. Keep the box: they stack."},
        {"at": 0.29, "k": "Lift the flaps", "t": f"Five shops. One city.", "d": (f"Five things from five {where} businesses, plus the field guide." if labeled
                                                                                   else f"Every item comes from an independent {where} shop, plus a field guide.")},
        {"at": 0.53, "k": "Meet the makers", "t": "Every piece has a name on it.", "d": "Select one to read who made it, where their shop is, and why it made the box."},
        {"at": 0.84, "k": "Next month", "t": "Then the city comes out.", "d": "Next month another city takes its place."},
    ]

# credit lines for city photos saved as img/cities/<key>.jpg (printed on the card back)
CITY_PHOTOS = {"sav": "Photo: Jennifer Morrow, “Forsyth Park Fountain,” CC BY 2.0, cropped."}
CITY_PHOTO_META = {
  "sav": ("Forsyth Park Fountain", "Jennifer Morrow", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Forsyth_Park_Fountain_(4351048298).jpg", "img/cities/sav.jpg"),
  "sf": ("Santa Fe, New Mexico", "MARELBU", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Santa_Fe,_New_Mexico,_USA_-_panoramio_(1).jpg", "img/city-photos/sf.jpg"),
  "det": ("Downtown Detroit", "David Tansey", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Downtown_Detroit.jpg", "img/city-photos/det.jpg"),
  "pme": ("Portland Harbor", "RussellStone", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Portland_Harbor.jpg", "img/city-photos/pme.jpg"),
  "ash": ("Downtown Asheville", "mdl70", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Downtown_Asheville.jpg", "img/city-photos/ash.jpg"),
  "tuc": ("Downtown Tucson", "davidpinter", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Downtown_Tucson,_Arizona_16_-_panoramio.jpg", "img/city-photos/tuc.jpg"),
  "msp": ("Minneapolis skyline", "Bobak Ha’Eri", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:061707-MPLSskyline.jpg", "img/city-photos/msp.jpg"),
  "boi": ("Boise, Idaho", "Jyoni Shuler", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Boise,_Idaho.jpg", "img/city-photos/boi.jpg"),
  "hdr": ("Hood River, Oregon", "Travisthurston", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:HoodRiverOregon.jpg", "img/city-photos/hdr.jpg"),
  "lou": ("Louisville Downtown", "Aroun Kesavaraj", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Louisville_Downtown.jpg", "img/city-photos/lou.jpg"),
  "lan": ("Lancaster Pennsylvania downtown", "Randolph Carney", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Lancaster_Pennsylvania_downtown.jpg", "img/city-photos/lan.jpg"),
}
DROP_END = 0.26   # home page: share of the scroll spent bringing the box down from the sky

def open_zone(c, title_html, lead, ask, hid="open-title", intro=None):
    """The first-person unboxing for one city: tape, flaps, tissue, the goods, then the skyline.
    With intro (the home hero), the same box first comes down from the sky on its balloons."""
    m = _meta(c)
    labeled = c is CITIES[0]
    base = [it[:4] for it in BOX_ITEMS if it[4] == 0] + [FIELD_GUIDE]   # what every box holds

    def _card(k, n, mk, cat):
        """Everything the click-through card shows: the thing, then its source."""
        hood, trade, story = SAV_MAKERS.get(mk, ("Savannah", "", ""))
        return {"key": k, "name": n, "maker": mk, "cat": cat,
                "story": story or GUIDE_STORY.get(k, ""),
                "trade": trade, "hood": hood if mk in SAV_MAKERS else "",
                "note": ITEM_NOTES.get(k, "")}

    items = ([_card(k, n, mk, cat) for k, n, mk, cat in base] if labeled
             else [{"key": k} for k, *_ in base])
    steps = open_steps(c, labeled, anon=bool(intro))
    if intro:   # the unboxing starts once the box has landed
        steps = [dict(x, at=round(DROP_END + x["at"] * (1 - DROP_END), 3)) for x in steps]
        steps[0]["at"] = round(DROP_END - 0.07, 3)
    attrs = (f' data-city="{c[0]}" data-num="{m["num"]}" data-name="{m["city"]}" data-state="{m["state"]}"'
             f' data-accent="{m["accent"]}" data-ink="{m["ink"]}"'
             f' data-items="{H.escape(_json.dumps(items), quote=True)}" data-steps="{H.escape(_json.dumps([{"at": x["at"]} for x in steps]), quote=True)}"'
             + (f' data-drop="{DROP_END}"' if intro else '')
             + f' data-statename="{c[3].split(", ")[-1]}"'
             + (f' data-photo="img/cities/{c[0]}.jpg" data-credit="{H.escape(CITY_PHOTOS.get(c[0], ""), quote=True)}"' if (OUT / "img" / "cities" / f"{c[0]}.jpg").exists() else ''))
    head = "" if intro else f'''
      <div class="container">
        <div class="open-head">
          <h2 id="{hid}" data-lines>{title_html}</h2>
          <p class="lead" data-rise>{lead}</p>
        </div>
      </div>'''
    cls = "open-zone open-zone--home" if intro else "open-zone"
    cards = "".join(f'''
            <div class="os-card{' is-on' if i == 0 and not intro else ''}" data-i="{i}">
              <p class="os-k"><span class="os-n">{i + 1:02d}</span>{x["k"]}</p>
              <p class="os-t">{x["t"]}</p>
              <p class="os-d">{x["d"]}</p>
            </div>''' for i, x in enumerate(steps))
    gone = c[3].split(", ")[0]
    return f'''    <section class="{cls}" aria-labelledby="{hid}"{attrs}>{head}
      <div class="open-stage">
        <div class="open-sticky">
          <canvas class="open-canvas" aria-hidden="true"></canvas>{intro or ""}
          <div class="open-grain" aria-hidden="true"></div>
          <div class="open-labels"></div>
          <button class="ol-exit" type="button" data-open-card-close hidden>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"/></svg>
            <span>Back to the box</span>
          </button>
          <div class="ol-card" data-open-card hidden>
            <p class="ol-card-cat" data-card-cat></p>
            <p class="ol-card-name" data-card-name></p>
            <p class="ol-card-story" data-card-story></p>
            <p class="ol-card-note" data-card-note></p>
            <p class="ol-card-src" data-card-src></p>
          </div>
          <div class="open-steps" aria-live="polite">{cards}
          </div>
          <p class="open-hint" aria-hidden="true"><span class="oh-mouse"><i></i></span>{"Scroll to bring it down" if intro else "Scroll to open the box"}</p>
          <div class="open-caption">
            <p class="open-reveal">
              <span class="or-ask">{ask}<span class="or-dots" aria-hidden="true"><i></i><i></i><i></i></span></span>
              <span class="or-city">{c[3]}</span>
            </p>
          </div>
          <a class="open-skip" href="#after-open-{c[0]}">Skip the unboxing</a>
        </div>
        <p class="open-fallback">{"A Marlowby box floats down under a striped hot air balloon, trailing a flag for every city on the route, and lands on the front porch, by the door. " if intro else ""}A Marlowby box being opened: the paper tape is slit, the flaps fold back, the tissue parts, the goods inside come up one at a time, and then the skyline of {gone} rises out of the box.</p>
      </div>
      <span id="after-open-{c[0]}" class="open-after" tabindex="-1"></span>
    </section>'''


HERO_INTRO = f'''
          <div class="open-intro">
            <div class="oi-copy">
              <h1 class="sky-title" id="hero-title" data-lines><span class="visually-hidden">A new U.S. city at your door, every month.</span><span aria-hidden="true">{lines("A new city", "at your door:")}<span class="line"><span class="rotator">{ROT}</span></span></span></h1>
              <p class="oi-lead">Every month, one U.S. city in a box, filled by its independent shops and makers. Keep the boxes. They stack.</p>
            </div>
          </div>'''

home = f'''{open_zone(CITIES[0], "", "", "This month&rsquo;s city is", hid="hero-title", intro=HERO_INTRO)}
    <section class="open-buy" aria-label="January box"><div class="container"><a class="open-buy-button" href="join.html">Buy the January box now <span aria-hidden="true">&rarr;</span></a></div></section>

{EXTRA_SHOTS}
    <section class="section section--tight" aria-labelledby="plan-pick-title">
      <div class="container">
        <div class="section-title">
          <h2 id="plan-pick-title" data-lines>{lines("What each plan", "<em>actually holds.</em>")}</h2>
          <p class="lead" data-rise>The same Savannah box, three sizes. Switch a plan to see exactly which goods arrive.</p>
        </div>

        <div class="plan-pick" data-plan-pick data-rise>
          <div class="pp-tabs" role="tablist" aria-label="Choose a plan">
{PLAN_TABS}
          </div>

          <div class="pp-summary">
            <p class="pp-count"><strong data-pp-goods>{len(tier_items(0))}</strong> local goods from <strong data-pp-makers>{maker_count(0)}</strong> businesses</p>
            <p class="pp-extra" data-pp-extra>{PLAN_TIERS[0][2]}</p>
            <p class="pp-price"><span data-pp-price>${PLAN_TIERS[0][1]}</span><span class="pp-per">/box</span></p>
            <a class="btn btn--primary" href="join.html?plan=postcard" data-pp-cta>Reserve Postcard</a>
          </div>

          <div class="pp-panel" id="pp-panel" role="tabpanel" aria-labelledby="pp-tab-0" tabindex="0">
            <ul class="bx-grid pp-grid" data-pp-grid>
{PLAN_GRID}
            </ul>
          </div>

          <p class="pp-note note-small" role="status" data-pp-live></p>
        </div>
        <a class="btn-mega" href="plans.html" data-rise>Compare all three plans <span aria-hidden="true">&rarr;</span></a>
      </div>
    </section>


    <section class="section statement" aria-labelledby="stmt-title">
      <div class="container">
        <h2 id="stmt-title" class="stmt" data-rise>Local goods, the way they should be:
          <span class="nw"><span class="term-wrap"><button type="button" class="term" aria-describedby="tip1">made in town</button><span class="tip" role="tooltip" id="tip1">Every item is made or sold by an independent business in that month&rsquo;s city. No national brands.</span></span>,</span>
          <span class="nw"><span class="term-wrap"><button type="button" class="term" aria-describedby="tip2">paid up front</button><span class="tip" role="tooltip" id="tip2">We pay makers a fair wholesale price before the box ships, so a small shop never waits on us.</span></span>,</span>
          <span class="nw"><span class="term-wrap"><button type="button" class="term" aria-describedby="tip3">told by locals</button><span class="tip" role="tooltip" id="tip3">The field guide and maker cards are written with people who live there, not copied from travel sites.</span></span>.</span>
        </h2>
      </div>
    </section>

    <section class="section section--tight home-pathways" aria-label="Explore Marlowby">
      <div class="container home-path-links">
        <a class="btn-mega" href="how-it-works.html">See how it works <span aria-hidden="true">&rarr;</span></a>
        <a class="btn-mega" href="cities.html">Explore the cities <span aria-hidden="true">&rarr;</span></a>
      </div>
    </section>

    <section class="section home-truth" aria-labelledby="real-title">
      <div class="container real-grid">
        <div>
          <h2 id="real-title" data-lines>{lines("What&rsquo;s real", "<em>and what isn&rsquo;t.</em>")}</h2>
        </div>
        <dl class="real-list" data-rise>
          <div>
            <dt>The places are real.</dt>
            <dd>Oglethorpe laid out Savannah in 1733 and twenty-two of his squares are still
              standing. Sweetgrass coiling is a Gullah Geechee craft. Chicory went into the
              coffee during the blockade and stayed. Check any of it.</dd>
          </div>
          <div>
            <dt>The shops are not.</dt>
            <dd>Every business, product and price on this site was written for it. Nothing
              ships, nothing is sold, and no card is ever charged.</dd>
          </div>
          <div>
            <dt>The sources are listed.</dt>
            <dd>Every photograph, typeface, library and AI session behind this site is cited
              on the <a class="link" href="credits.html">works cited page</a>.</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="news-title">
      <div class="container">
        <div class="tile tile--navy news" data-rise>
          <div>
            <h2 id="news-title" data-lines>{lines("Hear the next city <em>first.</em>")}</h2>
            <p class="lead">Preview the newsletter sign-up. This demo does not send or store email addresses.</p>
          </div>
          <form class="newsletter inline-form" novalidate>
            <label class="visually-hidden" for="nl-email">Email address</label>
            <input id="nl-email" type="email" placeholder="you@example.com" required autocomplete="email">
            <button class="btn btn--light" type="submit">Preview sign-up</button>
          </form>
          <p class="form-msg" role="status" aria-live="polite"></p>
        </div>
      </div>
    </section>'''
page("index.html", "Marlowby | A new U.S. city in a box, every month",
     "Marlowby is a monthly subscription box of local goods, small businesses and experiences from a different U.S. city each month.",
     home, '\n  <link rel="stylesheet" href="css/home.css?v={VER}">', three=True,
     seo=jsonld({"@context": "https://schema.org", "@graph": [
       {"@type": "WebSite", "@id": SITE + "#website", "url": SITE, "name": "Marlowby",
        "inLanguage": "en-US",
        "description": "A monthly subscription box of local goods, small businesses and experiences from a different U.S. city each month.",
        "publisher": {"@id": SITE + "#org"},
        "potentialAction": {"@type": "SearchAction",
          "target": {"@type": "EntryPoint", "urlTemplate": SITE + "search.html?q={search_term_string}"},
          "query-input": "required name=search_term_string"}},
       {"@type": "Organization", "@id": SITE + "#org", "name": "Marlowby", "url": SITE,
        "logo": SITE + "img/mark.svg", "image": SITE + "img/social-card.png",
        "slogan": "Explore your city, one box at a time.",
        "description": "Marlowby ships a monthly box of local products from a different U.S. city, bought at fair prices from independent businesses."}]}))

# ================================================================== HOW IT WORKS
hiw = f'''{page_head(("A city, packed", "into a box."), "Here is what happens between a city and your front door, and what you will find when you open the lid.")}

    <section class="section section--tight" aria-labelledby="steps-title">
      <div class="container tile tile--sky hiw-flow-card">
      <h2 id="steps-title" class="hiw-flow-title">A city, packed into a box</h2>
      <div class="cards cards--4" data-rise-group>
        <div class="tile tile--sky"><div class="step-img">{shot("neighborhood", "")}</div><span class="num">1</span><h3>Pick a size</h3><p>Postcard, Neighborhood or Grand Tour. Pay monthly, or yearly and save 15%.</p><p class="step-aside">Change size whenever you like. The new size starts with the next box, not this one.</p></div>
        <div class="tile tile--cream"><div class="step-img">{skyline_img("sav", "The Savannah skyline, drawn for Marlowby")}</div><span class="num">2</span><h3>We go to the city</h3><p>Weeks on the ground before anything is bought, and every maker paid in full up front.</p><p class="step-aside">How that works is below.</p></div>
        <div class="tile tile--amber"><div class="step-img">{shot("grandtour-b", "")}</div><span class="num">3</span><h3>It ships on the 1st</h3><p>Free shipping in the lower 48. Arrives in 3 to 6 business days, with tracking.</p><p class="step-aside">Every box ships the same day, so the city is a surprise for everyone at once.</p></div>
        <div class="tile tile--navy"><div class="step-img">{item_img("guide", "The Savannah field guide")}</div><span class="num">4</span><h3>Open it up</h3><p>Taste it, use it, read the stories, then plan a trip if you fall for the place.</p><p class="step-aside">The field guide stays useful after the food is gone.</p></div>
      </div>
      </div>
    </section>

    <section class="section" aria-labelledby="sourcing-title">
      <div class="container sourcing">
        <div class="sourcing-head">
          <h2 id="sourcing-title" data-lines>{lines("How a shop ends up", "<em>in the box.</em>")}</h2>
          <p class="lead" data-rise>The part of step two that takes the longest. It is also the part that decides
            whether a box is worth opening, so it is worth saying out loud.</p>
        </div>
        <figure class="sourcing-photo" data-rise>
          <img src="img/cities/sav.jpg" alt="The fountain in Forsyth Park, Savannah"
               width="800" height="470" loading="lazy" decoding="async">
          <figcaption>{CITY_PHOTOS["sav"]}</figcaption>
        </figure>
        <ol class="sourcing-list" data-rise>
          <li>
            <h3>We go and look</h3>
            <p>Weeks in the city before a single thing is bought: markets, side streets, the counter a
              family has run for forty years. No wholesale catalogue, no broker, no sample pack posted to
              an office.</p>
          </li>
          <li>
            <h3>We buy it outright</h3>
            <p>Every maker is paid in full, up front, at the price they set. Nothing is taken on
              consignment, nothing is paid out after it sells, and nobody is offered exposure instead of
              money.</p>
          </li>
          <li>
            <h3>They approve what we print</h3>
            <p>The card that goes in the box is written with the maker and read back to them before it
              prints. If a recipe is family business, it stays family business.</p>
          </li>
          <li>
            <h3>They keep the customer</h3>
            <p>The card carries the shop&rsquo;s own address and site, not ours. When a box sends someone
              back for a second jar, that order is theirs, and your plan carries a discount on it.</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="dates-title">
      <div class="container">
        <div class="section-title">
          <h2 id="dates-title" data-lines>{lines("Three dates to know")}</h2>
        </div>
        <div class="cards cards--3" data-rise-group>
          <div class="tile"><span class="num">15th</span><h3>Skip or change</h3><p class="muted">Skip a month, pause, switch plans or cancel by the 15th to change the next box.</p></div>
          <div class="tile"><span class="num">20th</span><h3>City reveal</h3><p class="muted">We email next month&rsquo;s city and a first look at the makers.</p></div>
          <div class="tile"><span class="num">1st</span><h3>Box ships</h3><p class="muted">Your box leaves our warehouse and a tracking link lands in your inbox.</p></div>
        </div>
      </div>
    </section>

{CTA}'''
page("how-it-works.html", "How It Works | Marlowby",
     "How Marlowby works: choose a plan, we curate goods from local makers, and your box ships on the 1st of every month.", hiw,
     '\n  <link rel="stylesheet" href="css/home.css?v={VER}">', three=True,
     seo=crumbs(("Home", "index.html"), ("How it works", "how-it-works.html")))

# ---------------------------------------------------------------- makers
# Savannah is the live box, so its businesses carry a neighbourhood and a line
# about the craft. Every other city reuses the three makers already written in
# CITY_INFO. Each entry is a fictional business for a concept site.

# ================================================================== PLANS
def plan_card(name, price, desc, shot_name, goods, featured=False):
    flag = '<span class="plan-flag">Most picked</span>' if featured else ""
    slug = name.replace(" ", "%20")
    return f'''          <article class="plan{" plan--pick" if featured else ""}" id="{shot_name}" data-monthly="{price}">
            {flag}
            <div class="plan-img">{shot(shot_name, "", loading="eager")}</div>
            <h2>The {name}</h2>
            <p class="plan-desc">{desc}</p>
            <div class="plan-stats">
              <div class="plan-stat"><span class="ps-num">{goods}</span><span class="ps-lab">goods per box</span></div>
              <div class="plan-stat"><span class="ps-num"><span class="amount">${price}</span></span><span class="ps-lab">per box</span></div>
            </div>
            <p class="price-note" aria-live="polite"></p>
            <div class="plan-cta">
              <a class="btn btn--primary btn--block" href="join.html?plan={slug}">Choose {name}</a>
              <a class="plan-gift" href="join.html?plan={slug}&amp;gift=1">Give this plan as a gift</a>
            </div>
          </article>'''

def plan_cells(*values):
    names = ("Postcard", "Neighborhood", "Grand Tour")
    cells = []
    for name, value in zip(names, values):
        if value is True:
            cells.append(f'<td class="yes" aria-label="{name}: included">Yes</td>')
        elif value is False:
            cells.append(f'<td class="no" aria-label="{name}: not included"><span aria-hidden="true">&ndash;</span><span class="visually-hidden">No</span></td>')
        else:
            cells.append(f'<td aria-label="{name}: {H.escape(str(value))}">{value}</td>')
    return "".join(cells)

PLAN_SAME = '''<ul class="same-list" data-rise>
          <li>Free shipping in the lower 48</li>
          <li>The field guide and the fold-out map</li>
          <li>A card naming every maker, paid up front</li>
          <li>Skip, pause or cancel any month</li>
        </ul>'''
CTA_PLANS = CTA.replace(
    '<div class="tile tile--navy cta" data-rise>',
    '<div class="tile tile--navy cta cta--plans" data-rise><div class="dispatch-plane" aria-hidden="true"><svg viewBox="0 0 160 72"><path class="plane-wing" d="M69 29 43 5 Q40 3 35 5 L48 29 M69 43 43 67 Q40 69 35 67 L48 43 M29 29 14 17 Q11 15 8 17 L17 30 M29 43 14 55 Q11 57 8 55 L17 42"/><path class="plane-body" d="M10 34 C19 29 34 27 52 27 H123 Q133 27 141 32 L154 34 L154 38 L141 40 Q133 45 123 45 H52 C34 45 19 43 10 38Z"/><path class="plane-window" d="M130 32h7m-11 0h-3m-4 0h-3m-4 0h-3m-4 0h-3m-4 0h-3"/><path class="plane-cockpit" d="M145 34h5"/></svg></div>'
)

plans = f'''{page_head(("One city.", "Three ways in."), "Choose how much of each place you want to bring home. Every plan follows the same route, with a different-sized box.", aside=PLAN_SAME)}

    <section class="section section--tight center" aria-label="Plans">
      <div class="container">
        <div class="billing-toggle" role="group" aria-label="Billing">
          <button type="button" data-billing="monthly" aria-pressed="true">Monthly</button>
          <button type="button" data-billing="annual" aria-pressed="false">Yearly <span class="save">save 15%</span></button>
        </div>
        <div class="plans" data-rise-group>
{plan_card("Postcard", 29, "A small taste of each city, for trying Marlowby or sending as a gift.", "postcard", "4&ndash;5")}
{plan_card("Neighborhood", 49, "Our main box, with room for food, a craft and something to do.", "neighborhood", "7&ndash;9", True)}
{plan_card("Grand Tour", 79, "The whole city, for big households and people who want to explore it all.", "grandtour", "10&ndash;12")}
        </div>
        <p class="note-small plans-note">Reserve before January 1, 2027 and keep this price while subscribed. Ship monthly or every other month. If your first box misses, we&rsquo;ll refund it.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="compare-title">
      <div class="container">
        <div class="tile tile--sky plans-compare-card">
        <div class="section-title cmp-title"><h2 id="compare-title" data-lines>{lines("Compare the boxes")}</h2><p>Every box follows the same city. The extras build as you go.</p></div>
        <div class="table-wrap" data-rise>
          <table class="compare">
            <caption class="visually-hidden">What each Marlowby plan includes</caption>
            <thead><tr><th scope="col">Included</th><th scope="col">Postcard</th><th scope="col">Neighborhood</th><th scope="col">Grand Tour</th></tr></thead>
            <tbody>
              <tr class="cmp-section"><th colspan="4">In every box</th></tr>
              <tr class="cmp-figure"><th scope="row">Local goods per box</th>{plan_cells("4&ndash;5", "7&ndash;9", "10&ndash;12")}</tr>
              <tr><th scope="row"><a class="link" href="guide-savannah.html">Field guide</a> and map</th>{plan_cells(True, True, True)}</tr>
              <tr><th scope="row">Cards introducing each maker</th>{plan_cells(True, True, True)}</tr>
              <tr><th scope="row">Free shipping (lower 48)</th>{plan_cells(True, True, True)}</tr>
              <tr><th scope="row">Skip or pause any month</th>{plan_cells(True, True, True)}</tr>
              <tr class="cmp-section"><th colspan="4">More to explore</th></tr>
              <tr><th scope="row">At-home experience</th>{plan_cells(False, True, True)}</tr>
              <tr><th scope="row">Allergy and diet swaps</th>{plan_cells(False, True, True)}</tr>
              <tr><th scope="row">Live maker workshop</th>{plan_cells(False, False, True)}</tr>
              <tr><th scope="row">Limited-edition item</th>{plan_cells(False, False, True)}</tr>
              <tr class="cmp-section"><th colspan="4">When you shop with a maker</th></tr>
              <tr class="cmp-figure"><th scope="row">Discount on reorders from makers</th>{plan_cells("5%", "10%", "15%")}</tr>
            </tbody>
          </table>
        </div>
        </div>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="quiz-title">
      <div class="container">
        <div class="tile tile--cream split">
          <div>
            <h2 id="quiz-title" data-lines>{lines("Not sure which?")}</h2>
            <p class="lead">Two questions and we&rsquo;ll suggest one.</p>
          </div>
          <form id="plan-quiz">
            <fieldset class="field">
              <legend>Who is it for?</legend>
              <div class="pill-choices">
                <label><input type="radio" name="who" value="me"><span>Just me</span></label>
                <label><input type="radio" name="who" value="two"><span>Two of us</span></label>
                <label><input type="radio" name="who" value="family"><span>A family</span></label>
              </div>
            </fieldset>
            <fieldset class="field">
              <legend>How much do you want?</legend>
              <div class="pill-choices">
                <label><input type="radio" name="how" value="taste"><span>A little taste</span></label>
                <label><input type="radio" name="how" value="explore"><span>A good mix</span></label>
                <label><input type="radio" name="how" value="deep"><span>All of it</span></label>
              </div>
            </fieldset>
            <p id="quiz-result" class="quiz-out" role="status" aria-live="polite">Pick one answer in each row.</p>
          </form>
        </div>
      </div>
    </section>

    <section class="section" id="gifts" aria-labelledby="gift-title">
      <div class="container split">
        <div>
          <h2 id="gift-title" data-lines>{lines("Gift a few months.")}</h2>
          <p class="lead" data-rise>Pay once. The first box arrives gift-wrapped with your note inside, and gift plans never renew on their own.</p>
          <a class="btn btn--primary" href="join.html?gift=1" data-rise>Send a gift</a>
        </div>
        <div>
        <ul class="rule-list gift-list" data-rise-group>
          <li><span><strong>3 months</strong><small>A season of cities</small></span><b>from $87</b></li>
          <li><span><strong>6 months</strong><small>Half a year</small></span><b>from $162</b></li>
          <li><span><strong>12 months</strong><small>All 12 cities, plus a map poster</small></span><b>from $296</b></li>
        </ul>
        <p class="note-small gift-team">Sending boxes to a whole team or client list? <a class="link" href="faq.html#contact">Ask about group pricing</a>.</p>
        </div>
      </div>
    </section>

{CTA_PLANS}'''
PLAN_LD = jsonld({"@context": "https://schema.org", "@type": "ItemList",
  "name": "Marlowby subscription plans",
  "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": {
      "@type": "Product", "name": f"The {n}", "description": d,
      "brand": {"@type": "Brand", "name": "Marlowby"},
      "image": SITE + "img/social-card.png",
      "offers": {"@type": "Offer", "price": f"{p}.00", "priceCurrency": "USD",
                 "availability": "https://schema.org/PreOrder",
                 "url": SITE + "join.html", "category": "Subscription"}}}
    for i, (n, p, d) in enumerate([
      ("Postcard", 29, "A small taste of each city. Four to five local goods, the field guide and map."),
      ("Neighborhood", 49, "Seven to nine local goods, the field guide and map, plus an at-home experience."),
      ("Grand Tour", 79, "Ten to twelve local goods, everything in Neighborhood, plus a live maker workshop.")])]})

page("plans.html", "Plans & Pricing | Marlowby",
     "Compare the Marlowby Postcard, Neighborhood and Grand Tour boxes, with monthly, yearly and gift options.", plans, '<link rel="stylesheet" href="css/plans.css?v={VER}">', three=True,
     seo=PLAN_LD + crumbs(("Home", "index.html"), ("Plans", "plans.html")))

# ================================================================== CITIES

def city_items(desc):
    d = desc.rstrip(".")
    head, _, last = d.rpartition(" and ")
    parts = head.split(", ") + [last]
    return [p[0].upper() + p[1:] for p in parts]

def chips(desc, cls="chips"):
    return f'<ul class="{cls}">' + "".join(f"<li>{i}</li>" for i in city_items(desc)) + "</ul>"

def city_shot(i, c, extra=""):
    k, x, y, city, mo, yr, status, desc = c
    tone, acc, ink = STYLE[k]
    name, state = city.split(", ")
    key = f"city-{box_no(c)}"
    if _baked(key):
        lazy = "" if "loading=" in extra else ' loading="lazy"'
        return f'<img src="img/shots/{key}.webp" alt="The {name} box" width="960" height="800"{lazy} decoding="async"{extra}>'
    return (f'<img data-shot="city" data-city="{name}" data-state="{ABBR[state]}" data-num="{box_no(c)}" data-accent="{acc}" '
            f'data-ink="{ink}" src="img/mark.svg" alt="The {name} box" width="960" height="800"{extra}>')

def city_photo_img(c, extra=""):
    key = c[0]
    title, author, license, source, path = CITY_PHOTO_META[key]
    return f'<img src="{path}" alt="{H.escape(title)}" width="1400" height="900" loading="lazy" decoding="async"{extra}>'

def city_photo_figure(c, hidden=False):
    key = c[0]
    title, author, license, source, path = CITY_PHOTO_META[key]
    return f'''<figure class="md-city-photo" data-key="{key}"{" hidden" if hidden else ""}>
      {city_photo_img(c)}<figcaption><a href="credits.html#photo-{key}">Photo: {author} &middot; {license}</a></figcaption>
    </figure>'''

CITY_BOX_ITEMS = {
  "sav": ["Benne pralines", "Saltmarsh candle", "Pepper sauce", "Sweetgrass coaster", "Savannah field guide", "Fold-out squares map"],
  "sf": ["Red and green chile blends", "Hand-thrown mug", "Piñon coffee", "Canyon Road gallery walk", "Santa Fe field guide", "Fold-out city map"],
  "det": ["Screen-printed tote", "Small-batch coffee", "Soul-food spice rub", "Neighborhood playlist", "Detroit field guide", "Fold-out city map"],
  "pme": ["Sea-salt caramels", "Wild blueberry jam", "Hand-dyed wool coasters", "Lighthouse trail guide", "Portland field guide", "Fold-out harbor map"],
  "ash": ["Wildflower honey", "Hand-forged bottle opener", "Mountain herbal tea", "Blue Ridge trail map", "Asheville field guide", "Maker story cards"],
  "tuc": ["Mesquite cookie mix", "Prickly-pear syrup", "Beaded artist keychain", "Stargazing guide", "Tucson field guide", "Fold-out desert map"],
  "msp": ["Wild rice soup mix", "Lake-life enamel pin", "Cardamom cookies", "Chain of Lakes bike map", "Minneapolis field guide", "Maker story cards"],
  "boi": ["Huckleberry chocolate", "River-float field guide", "Locally roasted coffee", "Leather bookmark", "Boise city guide", "Fold-out river map"],
  "hdr": ["Columbia Gorge pear butter", "Dried-apple chips", "Hand-turned maple spoon", "Fruit Loop trail map", "Hood River field guide", "Maker story cards"],
  "lou": ["Modjeska caramels", "Benedictine spread mix", "Stoneware mug", "Shotgun-house postcards", "Louisville field guide", "Maker story cards"],
  "lan": ["Lititz hand-twisted pretzels", "Apple butter", "Quilt-block pot holder", "Winter market map", "Lancaster field guide", "Maker story cards"],
}

def city_box_list(key, cls="city-goods-grid", limit=None):
    items = CITY_BOX_ITEMS[key][:limit] if limit else CITY_BOX_ITEMS[key]
    return f'<ul class="{cls}">' + "".join(f'<li><span class="goods-check" aria-hidden="true">&bull;</span>{H.escape(item)}</li>' for item in items) + "</ul>"

def route_arcs():
    out = []
    for (k1, x1, y1, *_), (k2, x2, y2, *_) in zip(CITIES, CITIES[1:]):
        dist = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
        cx, cy = (x1 + x2) / 2, min(y1, y2) - dist * 0.22
        out.append(f'<path data-arc="{k1}" d="M{x1} {y1} Q{cx:.0f} {cy:.0f} {x2} {y2}"/>')
    return f'<g class="arcs" fill="none" aria-hidden="true">{"".join(out)}</g>'

def big_map():
    svg = us_map()
    return svg.replace('<!--ROUTE-->', route_arcs())

sav = CITIES[0]
detail_imgs = "".join(city_photo_figure(c, i != 0) for i, c in enumerate(CITIES))

cal_rows = "\n".join(f'''          <li class="cal-row{" is-now" if c[6] == "now" else ""}">
            <div class="cal-when"><span class="cal-mo">{c[4]}</span><span class="cal-yr">{c[5]}</span></div>
            <div class="cal-city"><h3><a href="{city_url(c[3])}">{c[3].split(", ")[0]}</a></h3><p>{c[3].split(", ")[1]} &middot; Box No. {box_no(c)}{" &middot; <b>First box</b>" if c[6] == "now" else ""}</p></div>
            {chips(c[7])}
            <div class="cal-img">{city_shot(i, c, ' loading="lazy"')}</div>
          </li>''' for i, c in enumerate(CITIES))
_vote_row = '''          <li class="cal-row cal-row--vote">
            <div class="cal-when"><span class="cal-mo">Sep</span><span class="cal-yr">2027</span></div>
            <div class="cal-city"><h3>Your pick</h3><p>Members&rsquo; vote &middot; Box No. 09</p></div>
            <ul class="chips"><li>New Orleans</li><li>Kansas City</li><li>Burlington</li><li>San Antonio</li></ul>
            <div class="cal-img"><a class="cal-vote" href="#vote-title" aria-label="Vote for September&rsquo;s city"><span aria-hidden="true">?</span></a></div>
          </li>'''
_rows = cal_rows.split("\n          <li ")
# insert before October's row so the calendar reads straight through the year
_oct = next(i for i, r in enumerate(_rows) if '<span class="cal-mo">Oct</span>' in r)
cal_rows = "\n          <li ".join(_rows[:_oct]) + "\n" + _vote_row + "\n          <li " + "\n          <li ".join(_rows[_oct:])

votes = "\n".join(f'''          <div class="vote-item" data-city="{city}" data-votes="{n}">
            <span><strong>{city}</strong> <span class="pct"></span></span>
            <button type="button" aria-pressed="false">Vote</button>
            <div class="vote-bar" aria-hidden="true"><span></span></div>
          </div>''' for _, _, _, city, n in VOTES)

_route_tabs = []
for i, c in enumerate(CITIES):
    if c[4] == "Oct":
        _route_tabs.append('''          <a class="c-route-tab c-route-tab--vote" href="#vote-title">
            <span>Sep</span><strong>Your pick</strong>
          </a>''')
    _route_tabs.append(
        f'''          <button class="c-route-tab{" is-active" if i == 0 else ""}" type="button"
                  data-route-key="{c[0]}" aria-pressed="{"true" if i == 0 else "false"}">
            <span>{c[4]}</span><strong>{c[3].split(", ")[0]}</strong>
          </button>''')
route_tabs = "\n".join(_route_tabs)

cities = f'''<div class="city-route-page">
    <section class="c-hero">
      <img class="c-hero-photo" src="img/cities/sav.jpg" alt="" width="800" height="400" fetchpriority="high">
      <div class="container c-hero-grid">
        <div class="c-hero-copy">
          <p class="c-eyebrow">Marlowby &middot; The 2027 route</p>
          <h1 data-lines>{lines("Twelve cities.", "Twelve boxes.", "One <em>a month.</em>")}</h1>
          <p class="lead" data-rise>This is where Marlowby goes in 2027. Each box is filled by shops from one city and ships on the 1st.</p>
          <div class="c-actions" data-rise><a class="btn btn--primary" href="join.html">Reserve a box</a><a class="link" href="#journey-title">Explore the route</a></div>
        </div>
        <article class="tile tile--navy c-now" data-rise aria-labelledby="now-title">
          <div class="c-now-top"><span class="pill pill--amber">Box No. 01 &middot; January</span><span class="c-count">Ships in <strong id="countdown" data-launch="2027-01-01T00:00:00">soon</strong></span></div>
          <div class="c-now-img">{city_photo_img(sav, ' loading="eager" fetchpriority="high"')}<span class="burst" aria-hidden="true">First<br>box!</span></div>
          <h2 id="now-title">Savannah, Georgia</h2>
          <p class="route-photo-credit"><a href="credits.html#photo-sav">Photo by Jennifer Morrow &middot; CC BY 2.0</a></p>
          {city_box_list("sav", "chips chips--dark", 3)}
        </article>
      </div>
    </section>

    <section class="c-journey" aria-labelledby="journey-title">
      <div class="container">
        <header class="c-journey-head" data-rise>
          <p class="c-eyebrow">A year of local places</p>
          <h2 id="journey-title">Some cities on the route</h2>
          <p>Choose a stop to see what we&rsquo;re bringing home from that city.</p>
        </header>
        <nav class="c-route-tabs" aria-label="Choose a 2027 city">
{route_tabs}
        </nav>
        <article class="map-detail c-journey-card" id="map-detail" aria-live="polite" aria-labelledby="journey-city" data-rise>
          <div class="c-journey-copy">
            <div class="month"><strong class="m-mo">{sav[4]}</strong> <small class="m-yr">{sav[5]}</small></div>
            <p class="c-journey-kicker">Box No. 01 &middot; The first stop</p>
            <h3 id="journey-city">{sav[3]}</h3>
            <p class="c-journey-description">{sav[7]}</p>
            <div class="city-open-countdown" aria-label="Countdown until this city box opens">
              <span>Box opens in</span>
              <strong id="route-open-countdown" data-open-at="2027-01-01T00:00:00" role="timer">Calculating&hellip;</strong>
              <time id="route-open-date" datetime="2027-01-01">January 1, 2027</time>
            </div>
            <a class="btn btn--light btn--sm" href="join.html">Reserve a box</a>
          </div>
          <div class="md-img">{detail_imgs}</div>
        </article>
      </div>
    </section>

    <section class="c-promises" aria-label="What makes a Marlowby city box">
      <div class="container c-promises-grid">
        <article><span>01</span><h3>One city at a time</h3><p>Each box is built around the places and small shops in one city.</p></article>
        <article><span>02</span><h3>Local makers first</h3><p>We buy directly from the independent businesses we feature.</p></article>
        <article><span>03</span><h3>A guide to go with it</h3><p>Every stop comes with a field guide and a map to explore.</p></article>
        <article><span>04</span><h3>Your pace, your route</h3><p>Skip a month or change your delivery schedule when you need to.</p></article>
      </div>
    </section>

    <section class="section c-route-map" aria-labelledby="map-title">
      <div class="container">
        <div class="c-section-head" data-rise>
          <p class="c-eyebrow">The long way around</p>
          <h2 id="map-title">Follow the route</h2>
          <p>Select a pin to explore a stop on the route.</p>
        </div>
        <div class="map-card" data-rise>
          {big_map()}
          <div class="map-legend"><span class="l-now">First box</span><span class="l-soon">Coming in 2027</span><span class="l-vote">Up for a vote</span></div>
        </div>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="vote-title">
      <div class="container">
        <div class="tile tile--navy vote-tile">
          <div>
            <span class="pill pill--amber">Members vote</span>
            <h2 id="vote-title" data-lines>{lines("You pick", "<em>September.</em>")}</h2>
            <p class="lead">Members choose one city each year. Voting closes June 30 and we announce the winner in the July email.</p>
            <p class="note-small">Your city isn&rsquo;t here? <a class="link" href="faq.html#contact">Nominate it</a>.</p>
          </div>
          <div class="vote-list">
{votes}
          </div>
          <p class="visually-hidden" id="vote-status" role="status" aria-live="polite"></p>
        </div>
      </div>
    </section>

{CITY_CTA}
</div>'''
page("cities.html", "Cities on the 2027 Route | Marlowby",
     "See Marlowby's 2027 city route on an interactive map, preview each month's box and vote for September's city.", cities,
     f'\n  <link rel="stylesheet" href="css/pages.css?v={VER}">', three=True,
     seo=crumbs(("Home", "index.html"), ("Cities", "cities.html")))

# ================================================================== ABOUT
SPLIT = [("Makers", 22, "#F7B731", "Paid to the shops in the box, before it ships"),
         ("Shipping", 8, "#3F6FD1", "Free to you, anywhere in the lower 48"),
         ("Team &amp; scouting", 9, "#14234F", "Weeks on the ground in every city"),
         ("Box, guide &amp; map", 6, "#AFCBF3", "Printed by a shop in that city when we can"),
         ("Kept to grow", 4, "#E7DFD2", "New cities, better boxes")]
bar = "".join(f'<span style="flex:{v};background:{c}" title="{n}: ${v}"></span>' for n, v, c, _ in SPLIT)
legend = "".join(f'<li><i style="background:{c}"></i><div><strong>${v}</strong> {n}<small>{d}</small></div></li>' for n, v, c, d in SPLIT)

JOURNEY = [("Summer 2025", "The trunk", "A road trip through 11 states. We came home with a trunk full of things we couldn&rsquo;t buy anywhere else."),
           ("Spring 2026", "Forty test boxes", "We packed Savannah boxes by hand and mailed them to friends of friends in 19 states."),
           ("Fall 2026", "First makers", "Twelve Savannah shops said yes. Every one was paid before a single box was sold."),
           ("Jan 1, 2027", "Box No. 01 ships", "The first city goes out to founding members. Santa Fe follows in February.")]
journey = "".join(f'<li><span class="j-pin" aria-hidden="true">{PIN}</span><p class="j-when">{w}</p><h3>{t}</h3><p>{d}</p></li>' for w, t, d in JOURNEY)

about = f'''    <section class="a-hero">
      <div class="container a-hero-grid">
        <div>
          <h1 data-lines>{lines("It started with", "a <em>full trunk.</em>")}</h1>
          <p class="lead" data-rise>On a long road trip we kept buying things from small shops: pralines, a mug, a jar of chile. Back home, friends kept asking where to get them. Marlowby is our answer.</p>
        </div>
        <figure class="tile tile--amber a-hero-art" data-rise>
          <span class="burst burst--blue" aria-hidden="true">8 cities<br>in 2027</span>
          {shot("stack", "Three Marlowby boxes stacked")}
          <figcaption>Every box is from one city, and every item in it is from a shop in that city.</figcaption>
        </figure>
      </div>
    </section>

    <section class="section" aria-labelledby="journey-title">
      <div class="container">
        <h2 id="journey-title" data-lines>{lines("How we got here")}</h2>
        <ol class="journey" data-rise-group>{journey}</ol>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="split-title">
      <div class="container">
        <div class="tile split-tile">
          <div class="split-head">
            <h2 id="split-title" data-lines>{lines("Where your $49 goes")}</h2>
            <p class="lead" data-rise>Our planned split for one Neighborhood box. The biggest share goes to the makers.</p>
          </div>
          <div class="money-bar" role="img" aria-label="Of $49: $22 to makers, $8 shipping, $9 team and scouting, $6 box, guide and map, $4 kept to grow.">{bar}</div>
          <ul class="money-legend" data-rise-group>{legend}</ul>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="values">
      <div class="container promise">
        <div class="promise-head">
          <h2 id="values" data-lines>{lines("Four promises")}</h2>
          <p class="lead" data-rise>To the people who make the goods, and to the people who open the box.</p>
        </div>
        <ol class="promise-list" data-rise-group>
          <li><h3>Truly local</h3><p>Every item is made or sold by an independent business in that month&rsquo;s city. No national brands, ever.</p></li>
          <li><h3>Paid before we ship</h3><p>Makers get a fair wholesale price up front, with no exclusive contracts. They keep selling however they like.</p></li>
          <li><h3>The story comes too</h3><p>Every item has a card with who made it and how, written with the maker, plus a link to reorder from them directly.</p></li>
          <li><h3>Light on packaging</h3><p>Recyclable boxes, paper fill, no plastic tape and carbon-offset shipping.</p></li>
        </ol>
      </div>
    </section>

    <section class="section section--tight" id="makers" aria-labelledby="makers-title">
      <div class="container">
        <div class="tile tile--blue maker-tile" data-rise>
          <div>
            <h2 id="makers-title" data-lines>{lines("Run a shop?", "Let&rsquo;s talk.")}</h2>
            <p class="lead">We are choosing partners for 2027 and 2028.</p>
            <a class="btn btn--light" href="faq.html#contact">Become a partner</a>
          </div>
          <ol class="maker-list">
            <li><strong>You&rsquo;re independent</strong>Locally owned, in the city we&rsquo;re featuring.</li>
            <li><strong>You make it, or pick it carefully</strong>Your own goods, or a shop known for what it stocks.</li>
            <li><strong>You can make a batch</strong>Roughly 500 to 3,000 units, with our help planning.</li>
          </ol>
        </div>
      </div>
    </section>'''
page("about.html", "About | Marlowby",
     "How Marlowby started, where your money goes, and what we promise makers and members.", about,
     f'\n  <link rel="stylesheet" href="css/pages.css?v={VER}">', three=True,
     seo=crumbs(("Home", "index.html"), ("About", "about.html")))


# ================================================================== FAQ
FAQS = [
  ("boxes", "What is Marlowby?", "A monthly subscription box. Each month features a different U.S. city, with goods from its independent businesses, a field guide, a fold-out map and, on larger plans, an at-home experience."),
  ("boxes", "Do I get to choose the city?", "Everyone gets the same city each month, so the whole community explores together. Members vote on one city a year, and you can skip any month."),
  ("boxes", "What if I have allergies or a special diet?", "On Neighborhood and Grand Tour you can set a taste profile (vegan, vegetarian, gluten-free, nut-free, dairy-free or no caffeine). We swap food items for something suitable from the same city."),
  ("boxes", "Will I ever get the same item twice?", "No. Every month is a new city with new makers."),
  ("shipping", "When will my box arrive?", "Boxes ship on the 1st and arrive in 3 to 6 business days. We email a tracking link when yours leaves the warehouse."),
  ("shipping", "Where do you ship?", "Free to every address in the lower 48 states. Alaska and Hawaii are a flat $9. International shipping is not available yet."),
  ("shipping", "What if something arrives broken?", "Send us a photo within 14 days and we will replace or refund that item."),
  ("account", "How do I skip a month or pause?", "Choose Skip or Pause in your account before the 15th. You can pause for up to three months at a time, and it never costs anything."),
  ("account", "What if I don't love my first box?", "Tell us within 30 days of it arriving and we refund the whole box. You do not need to send anything back."),
  ("account", "Can I get a box every other month?", "Yes. Choose every other month when you reserve, or switch any time before the 15th. You get six cities a year instead of twelve, and the price per box is the same."),
  ("account", "Can I cancel anytime?", "Yes. Cancel a monthly plan before the 15th to stop the next box. Yearly plans are refunded for any boxes that have not shipped."),
  ("account", "Can I change my plan?", "Yes. Upgrade or downgrade before the 15th and the change starts with your next box."),
  ("gifts", "How do gift subscriptions work?", "Choose 3, 6 or 12 months and pay once. The first box arrives gift-wrapped with your note. Gift plans never renew on their own."),
  ("gifts", "Can a gift start on a certain date?", "Yes. Pick a start month at checkout and we will email the person a digital gift card on the day you choose."),
]
faq_html = "\n".join(f'''          <details data-cat="{c}">
            <summary>{q}</summary>
            <div class="answer"><p>{a}</p></div>
          </details>''' for c, q, a in FAQS)

faq = f'''{page_head(("Questions,", "answered."), "Boxes, shipping, your account and gifts. If your question isn&rsquo;t here, write to us below.")}

    <section class="section section--tight" aria-labelledby="faq-title">
      <div class="container" style="max-width:880px">
        <h2 id="faq-title" class="visually-hidden">Frequently asked questions</h2>
        <div class="faq-tools">
          <label class="visually-hidden" for="faq-search">Search questions</label>
          <input class="faq-search" id="faq-search" type="search" placeholder="Search, e.g. skip, allergies, shipping">
          <div class="faq-filters" role="group" aria-label="Filter by topic">
            <button type="button" data-cat="all" aria-pressed="true">All</button>
            <button type="button" data-cat="boxes" aria-pressed="false">Boxes</button>
            <button type="button" data-cat="shipping" aria-pressed="false">Shipping</button>
            <button type="button" data-cat="account" aria-pressed="false">Account</button>
            <button type="button" data-cat="gifts" aria-pressed="false">Gifts</button>
          </div>
        </div>
        <div class="faq">
{faq_html}
        </div>
        <p class="faq-empty">Nothing matches that. Try another word, or write to us below.</p>
        <p class="visually-hidden" id="faq-count" role="status" aria-live="polite"></p>
      </div>
    </section>

    <section class="section" id="contact" aria-labelledby="contact-title">
      <div class="container">
        <div class="tile tile--sky split">
          <div>
            <h2 id="contact-title" data-lines>{lines("Write to us.")}</h2>
            <p class="lead">Questions, city ideas or maker partnerships. This concept form shows the intended interaction; it does not send or store messages.</p>
            <p><strong>Example address:</strong> hello@marlowby.example</p>
          </div>
          <form id="contact-form" novalidate>
            <div class="field" data-required><label for="c-name">Name</label><input id="c-name" name="name" required autocomplete="name" aria-describedby="e-c-name"><p class="error" id="e-c-name">Please enter your name.</p></div>
            <div class="field" data-required><label for="c-email">Email</label><input id="c-email" name="email" type="email" required autocomplete="email" aria-describedby="e-c-email"><p class="error" id="e-c-email">Please enter a valid email.</p></div>
            <div class="field"><label for="c-topic">Topic</label>
              <select id="c-topic" name="topic"><option>A question</option><option>Nominate a city</option><option>Become a maker partner</option><option>Help with an order</option></select></div>
            <div class="field" data-required><label for="c-msg">Message</label><textarea id="c-msg" name="message" rows="5" required aria-describedby="e-c-msg"></textarea><p class="error" id="e-c-msg">Please write a message.</p></div>
            <button class="btn btn--primary btn--block" type="submit">Send</button>
            <p class="form-msg" role="status" aria-live="polite"></p>
          </form>
        </div>
      </div>
    </section>'''
FAQ_LD = jsonld({"@context": "https://schema.org", "@type": "FAQPage",
  "mainEntity": [{"@type": "Question", "name": q,
                  "acceptedAnswer": {"@type": "Answer", "text": a}} for _, q, a in FAQS]})

page("faq.html", "FAQ & Contact | Marlowby",
     "Answers about Marlowby boxes, shipping, skipping, canceling and gift subscriptions, plus how to contact us.", faq,
     seo=FAQ_LD + crumbs(("Home", "index.html"), ("FAQ", "faq.html")))

# ================================================================== JOIN
STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()
state_opts = "".join(f"<option>{s}</option>" for s in STATES)
interests = ["Sweets", "Savory snacks", "Coffee & tea", "Home goods", "Art & prints", "Music", "History", "Outdoors"]
interest_html = "".join(f'<label><input type="checkbox" name="interests" value="{i}"><span>{i.replace("&", "&amp;")}</span></label>' for i in interests)

join = f'''{page_head(("Preview your", "first box."), "Explore the reservation flow for this concept site. The form does not send or store your information, and no payment is collected.")}

    <section class="section section--tight">
      <div class="container">
        <div class="tile form-card" id="join-wrap">
          <ol class="form-progress" aria-label="Steps">
            <li class="current" aria-current="step">1. Plan</li><li>2. Address</li><li>3. Review</li>
          </ol>
          <form id="join-form" novalidate>
            <div class="form-step active">
              <h2>Choose a plan</h2>
              <fieldset class="field" data-required aria-describedby="e-plan">
                <legend>Box size</legend>
                <div class="choice-grid">
                  <label class="choice"><input type="radio" name="plan" value="Postcard"><span class="choice-body"><strong>Postcard</strong><small>4&ndash;5 goods &middot; $29/mo</small></span></label>
                  <label class="choice"><input type="radio" name="plan" value="Neighborhood" checked><span class="choice-body"><strong>Neighborhood</strong><small>7&ndash;9 goods &middot; $49/mo</small></span></label>
                  <label class="choice"><input type="radio" name="plan" value="Grand Tour"><span class="choice-body"><strong>Grand Tour</strong><small>10&ndash;12 goods &middot; $79/mo</small></span></label>
                </div>
                <p class="error" id="e-plan">Please choose a plan.</p>
              </fieldset>
              <fieldset class="field" id="f-freq">
                <legend>How often</legend>
                <div class="pill-choices">
                  <label><input type="radio" name="freq" value="monthly" checked><span>Every month</span></label>
                  <label><input type="radio" name="freq" value="bimonthly"><span>Every other month</span></label>
                </div>
              </fieldset>
              <fieldset class="field" id="f-billing">
                <legend>Billing</legend>
                <div class="pill-choices">
                  <label><input type="radio" name="billing" value="monthly" checked><span>Monthly</span></label>
                  <label><input type="radio" name="billing" value="annual"><span>Yearly, save 15%</span></label>
                </div>
              </fieldset>
              <fieldset class="field">
                <legend>What do you like? <span class="note-small">(optional)</span></legend>
                <div class="pill-choices">{interest_html}</div>
              </fieldset>
              <div class="field" style="display:flex;gap:10px;align-items:center">
                <input type="checkbox" id="gift" name="gift" value="yes" style="width:auto">
                <label for="gift" style="margin:0;font-weight:500">This is a gift</label>
              </div>
              <fieldset class="field" id="f-giftlen" hidden>
                <legend>Gift length</legend>
                <div class="pill-choices">
                  <label><input type="radio" name="giftlen" value="3" checked><span>3 months</span></label>
                  <label><input type="radio" name="giftlen" value="6"><span>6 months</span></label>
                  <label><input type="radio" name="giftlen" value="12"><span>12 months</span></label>
                </div>
                <p class="note-small" style="margin:8px 0 0">Paid once. A gift ends after its last box and never renews.</p>
              </fieldset>
              <div class="form-nav"><span></span><button type="button" class="btn btn--primary" data-next>Continue</button></div>
            </div>

            <div class="form-step">
              <h2>Where should it go?</h2>
              <div class="field" data-required><label for="j-name">Full name</label><input id="j-name" name="name" required autocomplete="name" aria-describedby="e-name"><p class="error" id="e-name">Please enter your name.</p></div>
              <div class="field" data-required><label for="j-email">Email</label><input id="j-email" name="email" type="email" required autocomplete="email" aria-describedby="e-email"><p class="error" id="e-email">Please enter a valid email.</p></div>
              <div class="field" data-required><label for="j-street">Street address</label><input id="j-street" name="street" required autocomplete="address-line1" aria-describedby="e-street"><p class="error" id="e-street">Please enter a street address.</p></div>
              <div class="field-row">
                <div class="field" data-required><label for="j-city">City</label><input id="j-city" name="city" required autocomplete="address-level2" aria-describedby="e-city"><p class="error" id="e-city">Please enter a city.</p></div>
                <div class="field-row">
                  <div class="field" data-required><label for="j-state">State</label><select id="j-state" name="state" required aria-describedby="e-state"><option value="">Pick</option>{state_opts}</select><p class="error" id="e-state">Pick a state.</p></div>
                  <div class="field" data-required><label for="j-zip">ZIP</label><input id="j-zip" name="zip" required pattern="[0-9]{{5}}" inputmode="numeric" maxlength="5" autocomplete="postal-code" aria-describedby="e-zip"><p class="error" id="e-zip">5-digit ZIP.</p></div>
                </div>
              </div>
              <div class="form-nav"><button type="button" class="btn btn--outline" data-prev>Back</button><button type="button" class="btn btn--primary" data-next>Review</button></div>
            </div>

            <div class="form-step">
              <h2>Check and reserve</h2>
              <div class="summary-box" id="summary"></div>
              <div class="field" data-required style="margin-top:20px;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
                <input type="checkbox" id="terms" name="terms" required aria-describedby="e-terms" style="width:auto;margin-top:5px">
                <label for="terms" id="terms-label" style="font-weight:500;flex:1">I understand my plan renews until I cancel, and nothing is charged until my first box ships.</label>
                <p class="error" id="e-terms" style="flex-basis:100%">Please tick this box to continue.</p>
              </div>
              <div class="form-nav"><button type="button" class="btn btn--outline" data-prev>Back</button><button type="submit" class="btn btn--primary">Preview reservation</button></div>
            </div>
          </form>
        </div>

        <div class="tile form-card success" id="join-success" hidden>
          <img src="img/mark.svg" alt="" width="120" height="130">
          <h2 tabindex="-1">Demo complete, <span class="success-name"></span>.</h2>
          <p class="lead" style="margin-inline:auto">This is a concept demo. No reservation or personal information was sent or saved.</p>
          <a class="btn btn--primary" href="cities.html">See the 2027 route</a>
        </div>
      </div>
    </section>'''
page("join.html", "Reserve a Box | Marlowby",
     "Reserve your Marlowby subscription box in three short steps.", join,
     seo=crumbs(("Home", "index.html"), ("Reserve a box", "join.html")))

import json as _json
# ---------------------------------------------------------------- city pages
# Facts are real and checkable; makers are illustrative (see Works Cited).
CITY_INFO = {
 "sav": dict(
   blurb="Georgia&rsquo;s oldest city was laid out in 1733 around a grid of public squares, and most of them still stand, shaded by live oaks hung with Spanish moss. Box No. 01 is a walk through them.",
   facts=["Founded in 1733, Savannah is Georgia&rsquo;s oldest city.",
          "Twenty-two of the squares in James Oglethorpe&rsquo;s original town plan survive today.",
          "Benne, the West African name for sesame, has flavored Lowcountry baking for centuries."],
   makers=[("Tybee Sugarworks", "Benne praline jar", "Tybee Island"), ("Broughton Candle Co.", "Saltmarsh candle", "Broughton Street"),
           ("Ogeechee Pepper Co.", "Small-batch pepper sauce", "Starland District")]),
 "sf": dict(
   blurb="Santa Fe was founded in 1610, which makes it the oldest state capital in the country, and at about 7,000 feet it is the highest too. Every fall the city smells of green chile roasting in steel drums.",
   facts=["Founded in 1610, Santa Fe is the oldest state capital in the United States.",
          "At about 7,000 feet, it is also the highest state capital.",
          "New Mexico&rsquo;s official state question is &ldquo;Red or green?&rdquo; It is asking which chile you want."],
   makers=[("Alto Mesa Chile Mill", "Red and green chile blends", "Southside"), ("Two Ravens Clayworks", "Hand-thrown mug", "Canyon Road"),
           ("Piñon Hollow Roasters", "Piñon coffee", "Railyard District")]),
 "det": dict(
   blurb="Detroit built the cars, then the sound: Motown started in a house on West Grand Boulevard. Box No. 03 comes from the printers, roasters and cooks bringing its neighborhoods back.",
   facts=["The Renaissance Center&rsquo;s central tower is the tallest building in Michigan.",
          "The Guardian Building, finished in 1929, is known as the &ldquo;Cathedral of Finance&rdquo; for its tiled interior.",
          "Berry Gordy founded Motown Records in Detroit in 1959."],
   makers=[("Corktown Inkworks", "Screen-printed tote", "Corktown"), ("Second Shift Roasting", "Small-batch coffee", "Midtown"),
           ("Grand River Spice Kitchen", "Soul-food spice rub", "Grandmont Rosedale")]),
 "pme": dict(
   blurb="Portland is a working harbor first: fishing boats, ferries to the islands and brick warehouses rebuilt after the fire of 1866. The coast road south leads to the oldest lighthouse in Maine.",
   facts=["Portland Head Light was first lit in 1791 and is the oldest lighthouse in Maine.",
          "Most of the Old Port&rsquo;s brick buildings went up after the Great Fire of 1866.",
          "Maine grows nearly all of the wild blueberries harvested in the United States."],
   makers=[("Casco Bay Confections", "Sea-salt caramels", "Old Port"), ("Back Cove Preserves", "Wild blueberry jam", "Back Cove"),
           ("Munjoy Hill Fiber Co.", "Hand-dyed wool coasters", "Munjoy Hill")]),
 "ash": dict(
   blurb="Asheville sits where the Blue Ridge meets the Smokies, a mountain town of potters, blacksmiths and herb farmers. Box No. 05 brings the honey and the tea from the hollows above it.",
   facts=["The Blue Ridge Parkway, 469 miles long, passes along the edge of the city.",
          "The Jackson Building, finished in 1924, was the first skyscraper in western North Carolina.",
          "The Basilica of St. Lawrence was built with Guastavino tile and has a large freestanding elliptical dome."],
   makers=[("French Broad Apiary", "Wildflower honey", "River Arts District"), ("Lexington Lane Forge", "Hand-forged bottle opener", "Downtown"),
           ("High Gap Herb Farm", "Mountain herbal tea", "Madison County")]),
 "tuc": dict(
   blurb="Tucson has been farmed for more than 4,000 years, and its food still comes from the desert: mesquite flour, prickly pear and tepary beans. The skies are dark enough that the city limits its lights for the observatories.",
   facts=["In 2015 Tucson became the first city in the United States named a UNESCO City of Gastronomy.",
          "Mission San Xavier del Bac was finished in 1797; its east tower never received a dome.",
          "The saguaro cactus grows wild only in the Sonoran Desert, which surrounds the city."],
   makers=[("Mesquite &amp; Mano", "Mesquite cookie mix", "Barrio Viejo"), ("Bajada Syrup Co.", "Prickly-pear syrup", "Fourth Avenue"),
           ("Sonoran Bead Studio", "Beaded keychain", "Mercado District")]),
 "msp": dict(
   blurb="Minneapolis is a city of lakes and long winters, with Scandinavian bakeries, a riverfront of old flour mills and trails that circle the water. July is when everyone is outside.",
   facts=["The IDS Center has been the tallest building in Minnesota since it opened in the 1970s.",
          "The Foshay Tower, finished in 1929, was designed as a tribute to the Washington Monument.",
          "The Chain of Lakes is linked by paved trails for walking and biking."],
   makers=[("Northwoods Pantry Co.", "Wild rice soup mix", "Northeast"), ("Loring Pin Works", "Lake-life enamel pin", "Loring Park"),
           ("Cedar Avenue Bakehouse", "Cardamom cookies", "Cedar-Riverside")]),
 "boi": dict(
   blurb="Boise is a river town under sagebrush foothills, with a greenbelt path along the water and a Basque quarter downtown. In August half the city floats the Boise River on inner tubes.",
   facts=["The Idaho State Capitol is the only state capitol in the country heated with geothermal water.",
          "The Boise River Greenbelt is a tree-lined path of more than 25 miles.",
          "Floating the river through downtown is a summer tradition."],
   makers=[("Owyhee Chocolate Works", "Huckleberry chocolate", "Hyde Park"), ("Table Rock Roasters", "Locally roasted coffee", "Downtown"),
           ("Basque Block Leather", "Leather bookmark", "Basque Block")]),
 "hdr": dict(
   blurb="Hood River sits in the Columbia River Gorge with Mount Hood to the south and orchards in between. October is harvest: pears, apples and farm stands open along the Fruit Loop.",
   facts=["Mount Hood, Oregon&rsquo;s highest peak at 11,249 feet, rises south of town.",
          "The Hood River County Fruit Loop is a 35-mile drive past orchards and farm stands.",
          "Steady winds through the Gorge have made the town a center for windsurfing and kiteboarding."],
   makers=[("Gorge Light Orchard", "Pear butter", "Upper Valley"), ("Odell Valley Drying Co.", "Dried-apple chips", "Odell"),
           ("Oak Street Woodshop", "Hand-turned maple spoon", "Downtown")]),
 "lou": dict(
   blurb="Louisville is a river city of shotgun houses, front porches and its own sweets. November is the quiet season between Derbies, and the best time to eat your way down Frankfort Avenue.",
   facts=["The Kentucky Derby has been run at Churchill Downs every year since 1875.",
          "A 120-foot steel bat leans against the Louisville Slugger Museum &amp; Factory downtown.",
          "Benedictine spread was created by Louisville caterer Jennie Benedict around 1900."],
   makers=[("Crescent Hill Candy Co.", "Modjeska caramels", "Frankfort Avenue"), ("Highlands Pantry", "Benedictine spread mix", "The Highlands"),
           ("Butchertown Pottery", "Stoneware mug", "Butchertown")]),
 "lan": dict(
   blurb="Lancaster County is farm country: red barns, covered bridges and a downtown market that has sold local food since colonial times. December brings the winter markets and fresh pretzels.",
   facts=["Lancaster Central Market dates to the 1730s and is one of the oldest farmers markets in the country.",
          "The Julius Sturgis bakery in nearby Lititz, opened in 1861, was the first commercial pretzel bakery in America.",
          "Lancaster County is home to one of the largest Amish communities in the United States."],
   makers=[("Lititz Twist Bakery", "Hand-twisted pretzels", "Lititz"), ("Conestoga Kitchen", "Apple butter", "Strasburg"),
           ("Paradise Lane Quilters", "Quilt-block pot holder", "Paradise")]),
}



# In walking order out from the squares, which is how the printed guide runs.
SAV_HOODS = [
 ("Downtown",          "The grid James Oglethorpe laid out in 1733. Twenty-two of the original twenty-four squares are still there, and the walk between them is the shortest way to understand the city."),
 ("Broughton Street",  "The main retail street since the nineteenth century, one block north of the squares."),
 ("Starland District", "A former dairy district south of Forsyth Park, now mostly workshops, kitchens and print studios."),
 ("Thunderbolt",       "A fishing village on the Wilmington River five miles east, and still a working shrimp dock."),
 ("Isle of Hope",      "A bluff of moss-hung live oaks above the Skidaway River, south-east of the city."),
 ("Pin Point",         "A Gullah Geechee community founded by freedmen in 1896 on the Moon River marsh."),
 ("Tybee Island",      "The barrier island at the mouth of the Savannah River, eighteen miles out."),
]


def guide_walk():
    """The ten Savannah businesses, grouped by the neighbourhood they work in."""
    by_hood = {}
    for maker, (hood, trade, story) in SAV_MAKERS.items():
        by_hood.setdefault(hood, []).append((maker, trade))
    out = []
    for hood, note in SAV_HOODS:
        makers = sorted(by_hood.get(hood, []))
        if not makers:
            continue
        rows = "".join(
            '<li><b>%s</b> <span class="fg-trade">%s</span></li>' % (m, tr) for m, tr in makers)
        out.append(
            '        <li class="fg-stop">\n'
            '          <h3>%s</h3>\n'
            '          <p>%s</p>\n'
            '          <ul class="fg-makers">%s</ul>\n'
            '        </li>' % (hood, note, rows))
    return "\n".join(out)


def guide_items():
    rows = []
    for key, name, maker, cat, tier in BOX_ITEMS:
        note = ITEM_NOTES.get(key)
        if not note:
            continue
        rows.append(
            '        <div class="fg-item">\n'
            '          <dt>%s<span class="fg-from">%s</span></dt>\n'
            '          <dd>%s</dd>\n'
            '        </div>' % (name, maker, note))
    return "\n".join(rows)


guide_body = page_head(
    ["The field guide", "<em>to Box No. 01.</em>"],
    "A folded copy of this ships inside the January box. It is here as well because paper "
    "gets lost, and because the part people come back for (how to cook the grits, how to "
    "keep the brittle snappy) is worth having on a phone in the kitchen.") + """
    <section class="section section--tight" aria-labelledby="fg-walk">
      <div class="container">
        <div class="section-title fg-title"><h2 id="fg-walk" data-lines><span class="line"><span>Where it comes from</span></span></h2></div>
        <p class="lead fg-lead" data-rise>Ten businesses, seven parts of Savannah. The printed guide runs in
          this order because it is walkable over a weekend, starting from the squares and working out to the coast.</p>
        <ol class="fg-walkthrough" data-rise>
%(walk)s
        </ol>
        <p class="fg-more" data-rise>Open the January box on the
          <a class="link" href="city-savannah.html">Savannah page</a> and select a thing in it to
          read who made it.</p>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="fg-use">
      <div class="container">
        <div class="section-title fg-title"><h2 id="fg-use" data-lines><span class="line"><span>Using what is inside</span></span></h2></div>
        <p class="lead fg-lead" data-rise>Twelve goods go into the Grand Tour box and a subset into the smaller
          plans, so some of these will not apply to yours. The
          <a class="link" href="plans.html">plans page</a> says which goes where.</p>
        <dl class="fg-items" data-rise>
%(items)s
        </dl>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="fg-note">
      <div class="container">
        <h2 id="fg-note" class="visually-hidden">About this guide</h2>
        <p class="fine" data-rise>Marlowby is a student project built for a BPA competition. Every business and
          product named here is illustrative; the neighbourhoods and the history are real. See
          <a class="link" href="credits.html">works cited</a>. Each city&rsquo;s guide is published when that box
          ships, so this one stands until February.</p>
      </div>
    </section>
""" % {"walk": guide_walk(), "items": guide_items()}

page("guide-savannah.html", "Savannah field guide | Marlowby",
     "The digital field guide to Marlowby Box No. 01: the Savannah neighbourhoods the goods come from, and how to use each thing in the box.",
     guide_body, '\n  <link rel="stylesheet" href="css/pages.css?v=' + VER + '">',
     seo=crumbs(("Home", "index.html"), ("Savannah field guide", "guide-savannah.html")))


_MONTH_NAME = dict(zip(_MONTHS, "January February March April May June July August September October November December".split()))

CITY_PAGES = []
for _i, _c in enumerate(CITIES):
    _k, _x, _y, _city, _mo, _yr, _status, _desc = _c
    _name, _state = _city.split(", ")
    _info = CITY_INFO[_k]
    _url = city_url(_city)
    _prev, _next = CITIES[_i - 1], CITIES[(_i + 1) % len(CITIES)]
    _items = city_box_list(_k)
    _photo_title, _photo_author, _photo_license, _photo_url, _photo_path = CITY_PHOTO_META[_k]
    _makers = "\n".join(f'''          <li class="maker"><span class="mk-pin" aria-hidden="true">{PIN}</span><div><h3>{mn}</h3><p>{what} &middot; <span class="muted">{where}</span></p></div></li>'''
                        for mn, what, where in _info["makers"])
    _facts = "\n".join(f"          <li>{f}</li>" for f in _info["facts"])
    _body = f'''    <section class="c-hero city-hero">
      <div class="container c-hero-grid">
        <div class="c-hero-copy">
          <span class="pill pill--amber">Box No. {box_no(_c)} &middot; {_MONTH_NAME[_mo]} {_yr}</span>
          <h1 data-lines>{lines(_name + ",", "<em>" + _state + ".</em>")}</h1>
          <p class="lead" data-rise>{_info["blurb"]}</p>
          <div class="c-actions" data-rise><a class="btn btn--primary" href="join.html">Reserve a box</a><a class="link" href="cities.html#journey-title">See all twelve</a></div>
        </div>
        <figure class="tile tile--navy city-photo-card">
          <img src="{_photo_path}" alt="{_photo_title}" width="1400" height="900" fetchpriority="high">
          <figcaption><span>{_name} in focus</span><a href="credits.html#photo-{_k}">Photo: {_photo_author} &middot; {_photo_license}</a></figcaption>
          <p class="c-count">Ships {_MONTH_NAME[_mo]} 1, {_yr}</p>
        </figure>
      </div>
    </section>

    <section class="section section--tight city-preview" aria-labelledby="inbox-title">
      <div class="container tile tile--sky city-preview-card">
        <div class="city-preview-head">
          <p class="c-eyebrow">Box No. {box_no(_c)} &middot; {_MONTH_NAME[_mo]} {_yr}</p>
          <h2 id="inbox-title" data-lines>Inside the {_name} box</h2>
          <p class="lead">A quick look at six local picks from this stop, including the guide and map.</p>
        </div>
        {_items}
        <p class="note-small city-preview-note">Contents are early previews and may change as makers are confirmed. Plan sizes include different numbers of goods.</p>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="makers-title">
      <div class="container">
        <div class="tile tile--sky">
          <h2 id="makers-title" class="wc-note-h">The makers</h2>
          <ul class="makers">
{_makers}
          </ul>
          <p class="note-small" style="margin:18px 0 0">Makers shown are illustrative for this concept site. See <a class="link" href="credits.html">works cited</a>.</p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="why-title">
      <div class="container split">
        <h2 id="why-title" data-lines>{lines("Why " + _name)}</h2>
        <ul class="rule-list city-facts" data-rise-group>
{_facts}
        </ul>
      </div>
    </section>

    <nav class="section section--tight city-nav" aria-label="Other boxes on the route">
      <div class="container city-nav-row">
        <a class="city-step" href="{city_url(_prev[3])}"><small>&larr; Box No. {box_no(_prev)} &middot; {_prev[4]}</small><strong>{_prev[3].split(", ")[0]}</strong></a>
        <a class="city-step city-step--next" href="{city_url(_next[3])}"><small>Box No. {box_no(_next)} &middot; {_next[4]} &rarr;</small><strong>{_next[3].split(", ")[0]}</strong></a>
      </div>
    </nav>

{CTA}'''
    _ld = jsonld({"@context": "https://schema.org", "@type": "Product",
                  "name": f"Marlowby Box No. {box_no(_c)}: {_city}",
                  "description": _desc, "brand": {"@type": "Brand", "name": "Marlowby"},
                  "image": SITE + f"img/shots/city-{box_no(_c)}.webp",
                  "offers": {"@type": "Offer", "price": "49.00", "priceCurrency": "USD",
                             "availability": "https://schema.org/PreOrder", "url": SITE + "join.html"}})
    page(_url, f"{_name}, {_state} | Box No. {box_no(_c)} | Marlowby",
         f"Marlowby Box No. {box_no(_c)}, {_MONTH_NAME[_mo]} {_yr}: what is in the {_name} box, the local makers behind it, and why {_name}.",
         _body, '\n  <link rel="stylesheet" href="css/pages.css?v={VER}">\n  <link rel="stylesheet" href="css/home.css?v={VER}">', three=True,
         seo=_ld + crumbs(("Home", "index.html"), ("Cities", "cities.html"), (_name, _url)))
    CITY_PAGES.append((_url, _name))


# ================================================================== SEARCH
search_body = f'''{page_head(("Search", "Marlowby."), "Find a plan, a city, a maker or an answer. Results come from every page on this site.")}

    <section class="section section--tight">
      <div class="container" style="max-width:860px">
        <form class="search-form" role="search" action="search.html" method="get">
          <label for="q" class="visually-hidden">Search Marlowby</label>
          <input id="q" name="q" type="search" class="faq-search" autocomplete="off" autofocus
                 placeholder="Try Savannah, gift, allergies or shipping">
          <button class="btn btn--primary" type="submit">Search</button>
        </form>
        <h2 class="visually-hidden">Results</h2>
        <p class="search-count" id="search-count" role="status" aria-live="polite"></p>
        <ol class="search-results" id="search-results"></ol>
        <div class="search-empty" id="search-empty" hidden>
          <h2>Nothing matched that.</h2>
          <p class="muted">Try a shorter word, or start from one of these:</p>
          <ul class="rule-list">
            <li><a class="link" href="plans.html">Compare the three box sizes</a></li>
            <li><a class="link" href="cities.html">See the 2027 city route</a></li>
            <li><a class="link" href="faq.html">Read the FAQ</a></li>
          </ul>
        </div>
      </div>
    </section>'''
page("search.html", "Search | Marlowby",
     "Search every page of the Marlowby site: plans, cities, makers, shipping and gift answers.", search_body,
     seo=crumbs(("Home", "index.html"), ("Search", "search.html")))

# ================================================================== WORKS CITED
# MLA 9, as the BPA Style & Reference Manual requires: alphabetical by first
# significant word, hanging indent, double spaced, "---" for a repeated author.
# AI prompts follow the BPA AI Usage & Citation Policy (2026-27, Level 2):
#   "Prompt description" prompt. Tool, Version, Developer, Date, URL.
TEAM_NAME = "Marlowby Web Design Team"   # team: replace with your team's registered name before submission
TEAM = []   # team: fill in to show a roles table, e.g. [("Page layout", "Jane Doe"), ...]
CC = "<em>Claude Code</em>, {v} version, Anthropic, {d}, claude.com/claude-code."
def photo_license_url(license):
    bits = license.removeprefix("CC ").split()
    kind = "by-sa" if bits[:1] == ["BY-SA"] else "by"
    version = bits[-1]
    return f"https://creativecommons.org/licenses/{kind}/{version}/"
WORKS = [
  # generative AI, in the BPA policy's format
  "“Improve the Marlowby site’s UI, accessibility and functionality to better match the competition prompt” prompt. " + CC.format(v="Claude Opus 5", d="7 Nov. 2026"),
  "“Compare the site with the WSAP rubric, fix validation errors, and add site search, SEO and self-hosted fonts and libraries” prompt. " + CC.format(v="Claude Opus 5", d="14 Nov. 2026"),
  "“Make the box open and show the month’s city skyline popping out, with boxes falling from the skyline” prompt. " + CC.format(v="Claude Opus 5", d="15 Nov. 2026"),
  "“Find sites similar to Marlowby, take their best ideas and fix their worst habits where Marlowby has them” prompt. " + CC.format(v="Claude Opus 5.5", d="25 Nov. 2026"),
  "“Rate the site against the official rubric, fix what is lacking and find ways to exceed it” prompt. " + CC.format(v="Claude Opus 5.5", d="25 Nov. 2026"),
  "“Execute everything needed to take the site above and beyond the rubric” prompt. " + CC.format(v="Claude Opus 5.5", d="26 Nov. 2026"),
  "“Build 3D models of the items in the box and show them in a curved, draggable card carousel” prompt. " + CC.format(v="Claude Opus 5", d="7 Dec. 2026"),
  "“Audit the site against the rubric, fix the box-contents inconsistency and build a plan selector” prompt. " + CC.format(v="Claude Opus 5", d="8 Dec. 2026"),
  "“Build a maker directory and a live-reloading development server” prompt. " + CC.format(v="Claude Opus 5", d="9 Dec. 2026"),
  "“Make a rotating circle that highlights one maker at a time, with the city’s skyline and name in the middle” prompt. " + CC.format(v="Claude Opus 5", d="9 Dec. 2026"),
  "“Build the city discovery map and the interactive box opening from the site overhaul brief” prompt. " + CC.format(v="Claude Opus 5", d="9 Dec. 2026"),
  "“Build the digital city field guide from the site overhaul brief” prompt. " + CC.format(v="Claude Opus 5", d="9 Dec. 2026"),
  "“Open a card on each thing in the box, make the top layer a real map of Savannah, use the realistic box everywhere and model the rest of the goods” prompt. " + CC.format(v="Claude Opus 5", d="9 Dec. 2026"),
  "“Use the transitions.dev library, rebuild the scroll animation as one continuous first-person unboxing, and make the box and products look realistic” prompt. " + CC.format(v="Claude Opus 5.5", d="6 Dec. 2026"),
  "“Bring the Atlas Coffee Club’s editorial structure to the Cities page and refine the item renders to match the box photography” prompt. OpenAI Codex, GPT-6, OpenAI, 14 Dec. 2026, openai.com/codex.",
  "“Review the attached rubric against the entire Marlowby site, fix inaccurate interaction and accessibility claims, and document verification limits” prompt. OpenAI Codex, GPT-6, OpenAI, 14 Dec. 2026, openai.com/codex.",
  # design and market research
  "<em>MotionSites</em>, motionsites.ai. Studied for scroll-animation ideas only. Accessed 6 Dec. 2026.",
  "<em>Transitions.dev</em>, transitions.dev. Interface transition timings and techniques. Accessed 6 Dec. 2026.",
  "<em>Atlas Coffee Club</em>. “Our Coffee.” atlascoffeeclub.com/pages/our-coffee. Studied for page structure and visual direction only. Accessed 14 Dec. 2026.",
  "Apple. “Compare iPhone Models.” <em>Apple</em>, www.apple.com/iphone/compare/. Studied for product comparison layout only. Accessed 14 Dec. 2026.",
  "<em>Bella Kitchenware</em>, bellakitchenware.com. Accessed 7 Nov. 2026.",
  "<em>Bokksu</em>, www.bokksu.com. Accessed 25 Nov. 2026.",
  "<em>Explore Local Box</em>, www.explorelocalbox.com. Accessed 25 Nov. 2026.",
  "<em>Graza</em>, www.graza.co. Accessed 7 Nov. 2026.",
  "“Know the Good and Bad of Subscription Boxes Before Signing Up.” <em>The Penny Hoarder</em>, www.thepennyhoarder.com/save-money/good-and-bad-of-subscription-boxes/. Accessed 25 Nov. 2026.",
  "<em>Mobbin</em>, mobbin.com. Screenshots of the Hims, Graza, Oura and Seed websites. Accessed 7 Nov. 2026.",
  "<em>Olipop</em>, drinkolipop.com. Accessed 7 Nov. 2026.",
  "<em>Omsom</em>, omsom.com. Accessed 7 Nov. 2026.",
  "“10 Costly Secrets Subscription Box Companies Hide.” <em>Billshark</em>, www.billshark.com/blogs/10-dirty-secrets-subscription-boxes-dont-want-you-to-know. Accessed 25 Nov. 2026.",
  "<em>Universal Yums</em>, www.universalyums.com. Accessed 14 Nov. 2026.",
  # photographs
  *[f'<span id="photo-{k}">{author}. “{title}.” <em>Wikimedia Commons</em>, <a href="{url}">{url}</a>. Licensed under <a href="{photo_license_url(license)}">{license}</a>; resized or cropped for web display. Accessed 14 Dec. 2026.</span>' for k, (title, author, license, url, path) in CITY_PHOTO_META.items()],
  # typefaces and code libraries
  "Assis, Leandro, et al. <em>Gabarito</em>. Naipe Foundry, SIL Open Font License, Google Fonts, fonts.google.com/specimen/Gabarito. Accessed 14 Dec. 2026.",
  "Colophon Foundry. <em>DM Mono</em>. SIL Open Font License, Google Fonts, fonts.google.com/specimen/DM+Mono. Accessed 7 Nov. 2026.",
  "Fuenzalida, Rodrigo, and Jordan Egstad. <em>Instrument Serif</em>. SIL Open Font License, Google Fonts, fonts.google.com/specimen/Instrument+Serif. Accessed 7 Nov. 2026.",
  "GreenSock. <em>GSAP and ScrollTrigger</em>. Version 3.12.5, GreenSock Standard License, gsap.com. Accessed 7 Nov. 2026.",
  "Fuenzalida, Rodrigo, and Jordan Egstad. <em>Instrument Sans</em>. SIL Open Font License, Google Fonts, fonts.google.com/specimen/Instrument+Sans. Accessed 14 Dec. 2026.",
  "darkroom.engineering. <em>Lenis</em>. Version 1.1.13, MIT License, github.com/darkroomengineering/lenis. Accessed 7 Nov. 2026.",
  "three.js authors. <em>three.js</em>. Release r128, MIT License, threejs.org. Accessed 7 Nov. 2026.",
]
# Self-created work: one author, so every entry after the first uses "---".
SELF = [
  "“Box-Opening Scene with the Savannah Skyline.” Self-created 3D animation, coded with three.js, with AI assistance as cited. 15 Nov. 2026.",
  "“Unboxing Scene: Balloon Drop, Products and Toaster.” Self-created 3D animation and product models, coded with three.js, with AI assistance as cited. 6 Dec. 2026.",
  "“City Skylines of the 2027 Route.” Self-created 3D models of eleven city skylines from their public landmarks, coded with three.js, with AI assistance as cited. 26 Nov. 2026.",
  "“Box Photographs, Shelf Room and Falling-Box Hero.” Self-created 3D graphics, coded with three.js and rendered to WebP files at build time, with AI assistance as cited. 2026.",
  "“Map of the 2027 Route.” Self-created SVG map plotted from public latitude and longitude points. 2026.",
  "<em>Marlowby</em>. Self-created website: page layout, written content, navigation and code, with AI assistance as cited. 2026, gopsmonkey.github.io/marlowby.",
  "“Marlowby Logo.” Self-created digital design, redrawn as SVG. 2026.",
  "“Social Sharing Card.” Self-created digital image. 25 Nov. 2026.",
  "“What’s Inside Illustrations.” Self-created SVG illustrations, with AI assistance as cited. 15 Nov. 2026.",
  "“Box No. 01 Item Renders.” Self-created 3D models of the twelve Savannah goods, modelled procedurally in three.js inside <em>js/scene.js</em> and rendered by <em>tools/render-shots.sh</em>, with AI assistance as cited. These are the same models the unboxing scene opens, so the plan selector and the box show one object. 9 Dec. 2026.",
  "“Savannah Box Item Illustrations, Second Set.” Self-created SVG illustrations of seven further Savannah goods, with AI assistance as cited. 8 Dec. 2026.",
]

import re as _wre
def _sort_key(entry):
    t = _wre.sub(r"<[^>]+>", "", entry).lstrip("“\"'")
    t = _wre.sub(r"^(the|a|an) ", "", t, flags=_wre.I)
    t = _wre.sub(r"^10\b", "ten", t)          # numbers sort as if spelled out
    return t.lower()

_self_sorted = sorted(SELF, key=_sort_key)
_self_html = [f"{TEAM_NAME}. {_self_sorted[0]}"] + [f"---. {e}" for e in _self_sorted[1:]]
_all = sorted([(TEAM_NAME.lower() + f" {i:02d}", e) for i, e in enumerate(_self_html)]
              + [(_sort_key(e), e) for e in WORKS])
works_html = "\n".join(f"          <li>{e}</li>" for _, e in _all)
roles_html = ("" if not TEAM else
  '\n\n    <section class="section section--tight" aria-labelledby="roles-title">\n      <div class="container" style="max-width:880px">\n'
  '        <h2 id="roles-title">Team roles</h2>\n        <dl class="roles">'
  + "".join(f"<dt>{r}</dt><dd>{n}</dd>" for r, n in TEAM) + "</dl>\n      </div>\n    </section>")

credits = f'''{page_head(("Works", "cited."), "Sources, tools, AI use and self-created work documented for the Marlowby website. Review these records against the full team history before submission.")}

    <section class="section section--tight" aria-labelledby="note-title">
      <div class="container" style="max-width:880px">
        <div class="tile tile--sky">
          <h2 id="note-title" class="wc-note-h">About this site</h2>
          <p>Marlowby is a fictional company, and this website was made for the Business Professionals of America (BPA) 365 Website Design and Development Team event, 2026&ndash;2027. The makers, products, test-box quotes and vote counts are illustrative, not real people or businesses. Apart from one credited photograph of the Forsyth Park fountain (Jennifer Morrow, CC BY 2.0, cropped), no stock photography or third-party images are used: every other picture, map, illustration and 3D scene is drawn by code written for this project. The websites listed were studied for layout and market research only; no text, images, code or branding from them was copied.</p>
        </div>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="wc-title">
      <div class="container" style="max-width:880px">
        <h2 id="wc-title">Works Cited</h2>
        <ol class="works-cited">
{works_html}
        </ol>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="ai-title">
      <div class="container" style="max-width:880px">
        <div class="tile tile--cream">
          <h2 id="ai-title" class="wc-note-h">Generative AI use</h2>
          <p>This event is AI Policy Level 2: generative AI may support the entry, with use disclosed and cited. Claude, made by Anthropic, was used through Claude Code to audit the site against the rubric and the Style &amp; Reference Manual; to write and edit HTML, CSS, JavaScript and the Python build script; to code the 3D box-opening scene and the What&rsquo;s Inside illustrations; to research comparable subscription-box websites; and to draft and edit copy. OpenAI Codex (GPT-6) was used on 14 December 2026 to refine the Cities page and item imagery, review the supplied rubric, correct inaccurate interaction and accessibility claims, and document verification limits. These records are a project citation list; the team must reconcile them with its complete AI history and submit the official AI Usage &amp; Documentation Form, with the required disclosure from each team member.</p>
        </div>
      </div>
    </section>{roles_html}'''
page("credits.html", "Works Cited | Marlowby",
     "Works cited in MLA format for the Marlowby website: research sources, typefaces, code libraries, self-created graphics and generative AI use.", credits,
     seo=crumbs(("Home", "index.html"), ("Works cited", "credits.html")))

# ================================================================== ACCESSIBILITY
A11Y = [
  ("Readable for low vision", "The layout uses responsive type, clear color roles and a darkened image overlay behind the home headline. Contrast and zoom behavior still need a final independent audit."),
  ("Usable without a mouse", "Pages include a skip link and visible keyboard focus styles. Keyboard operation should be checked across every interactive component before submission."),
  ("Clear to screen readers", "The pages use landmarks, headings, labels and live status regions for changing results. A full screen-reader review has not yet been completed."),
  ("Calm motion", "Motion styles include reduced-motion preferences. The route ticker also includes a pause control; these behaviors should be checked on supported browsers."),
  ("Forms that explain themselves", "Form fields have labels and inline validation. The reservation, newsletter and contact flows are concept demos and do not transmit or save entered information."),
  ("Works on more devices", "The site includes responsive layouts, locally hosted assets and image fallbacks for the 3D scenes. Browser and offline behavior should be rechecked on the presentation device."),
]
a11y_items = "\n".join(f'''          <li><h3>{t}</h3><p>{d}</p></li>''' for t, d in A11Y)
a11y = f'''{page_head(("Built for", "everyone."), "Marlowby aims to meet WCAG 2.2 Level AA, the standard behind the ADA guidance for websites. Here is what that means on this site and how we checked it.")}

    <section class="section section--tight" aria-labelledby="a11y-title">
      <h2 id="a11y-title" class="visually-hidden">What we did</h2>
      <div class="container" style="max-width:880px">
        <ul class="rule-list credits">
{a11y_items}
        </ul>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="test-title">
      <div class="container" style="max-width:880px">
        <div class="tile tile--sky">
          <h2 id="test-title" class="wc-note-h">How we checked</h2>
          <p>This page describes the accessibility features built into the site; it does not claim WCAG conformance or a perfect automated score. Contrast, keyboard flow, zoom, screen-reader output and browser compatibility still need to be checked with the final submission build and presentation device.</p>
          <p>Automated tools catch only part of the picture. The site has not yet been reviewed by a person who uses a screen reader every day. The contact form is a concept demo and does not send messages.</p>
        </div>
      </div>
    </section>'''
page("accessibility.html", "Accessibility | Marlowby",
     "Accessibility features in the Marlowby website, with current testing limits and next steps.", a11y,
     seo=crumbs(("Home", "index.html"), ("Accessibility", "accessibility.html")))

# ================================================================== 404
notfound = f'''{page_head(("That page took", "a wrong turn."), "We could not find that page. It may have moved, or the link may have a typo.")}

    <section class="section section--tight">
      <div class="container">
        <div class="tile tile--sky split">
          <div>
            <h2>Try one of these</h2>
            <p class="muted">Everything on the site is a click away from here.</p>
          </div>
          <ul class="rule-list">
            <li><a class="link" href="index.html">Home</a>: the first box and the three sizes</li>
            <li><a class="link" href="how-it-works.html">How it works</a>: city to doorstep, step by step</li>
            <li><a class="link" href="plans.html">Plans</a>: compare Postcard, Neighborhood and Grand Tour</li>
            <li><a class="link" href="cities.html">Cities</a>: the 2027 route, city previews and September vote</li>
            <li><a class="link" href="guide-savannah.html">Savannah field guide</a>: where Box No. 01 comes from and how to use it</li>
            <li><a class="link" href="faq.html">FAQ</a>: skipping, allergies, shipping and gifts</li>
          </ul>
        </div>
        <a class="btn-mega" href="index.html">Back to the home page <span aria-hidden="true">&rarr;</span></a>
      </div>
    </section>'''
page("404.html", "Page not found | Marlowby",
     "That page could not be found. Here are the main pages of the Marlowby site.", notfound,
     robots="noindex, follow")

# A small search index built from the pages just written, so it can never
# drift from the copy. Shipped as JSON and queried in the browser.
import json as _json, re as _re
_INDEX_PAGES = ["index.html", "how-it-works.html", "plans.html", "cities.html",
                "guide-savannah.html", "about.html", "faq.html", "join.html", "credits.html",
                "accessibility.html"]
_LABEL = {"index.html": "Home", "how-it-works.html": "How it works", "plans.html": "Plans",
          "cities.html": "Cities", "about.html": "About", "faq.html": "FAQ",
          "guide-savannah.html": "Savannah field guide",
          "join.html": "Reserve a box", "credits.html": "Works cited", "accessibility.html": "Accessibility"}
_INDEX_PAGES += [u for u, _ in CITY_PAGES]
_LABEL.update({u: n for u, n in CITY_PAGES})
_records = []
for _fn in _INDEX_PAGES:
    _html = (OUT / _fn).read_text()
    _main = _re.search(r"<main id=\"main\">(.*?)</main>", _html, _re.S)
    _body = _main.group(1) if _main else _html
    _body = _re.sub(r"<(script|style|svg)\b.*?</\1>", " ", _body, flags=_re.S | _re.I)
    # split on headings so a hit can point at the right part of the page
    _parts = _re.split(r"<h([23])\b[^>]*>(.*?)</h\1>", _body)
    _lead, _rest = _parts[0], _parts[1:]
    def _clean(t):
        t = _re.sub(r"<[^>]+>", " ", t)
        return " ".join(H.unescape(t).split())
    _intro = _clean(_lead)
    if _intro:
        _records.append({"p": _fn, "s": _LABEL[_fn], "h": _LABEL[_fn], "t": _intro[:420]})
    for _i in range(0, len(_rest), 3):
        _head, _chunk = _clean(_rest[_i + 1]), _clean(_rest[_i + 2] if _i + 2 < len(_rest) else "")
        if not _head and not _chunk: continue
        _records.append({"p": _fn, "s": _LABEL[_fn], "h": _head or _LABEL[_fn], "t": _chunk[:420]})
(OUT / "search-index.json").write_text(_json.dumps(_records, separators=(",", ":")))
print("search index:", len(_records), "records")

PUBLIC = [("index.html", "1.0"), ("how-it-works.html", "0.8"), ("plans.html", "0.9"),
          ("cities.html", "0.8"), ("about.html", "0.7"), ("faq.html", "0.7"),
          ("guide-savannah.html", "0.6"), ("join.html", "0.9"), ("search.html", "0.5"), ("credits.html", "0.3"), ("accessibility.html", "0.3")] + [(u, "0.7") for u, _ in CITY_PAGES]
_today = __import__("datetime").date.today().isoformat()
(OUT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{SITE}{'' if fn == 'index.html' else fn}</loc>"
              f"<lastmod>{_today}</lastmod><priority>{pr}</priority></url>\n"
              for fn, pr in PUBLIC)
    + "</urlset>\n")
(OUT / "robots.txt").write_text(
    "User-agent: *\nAllow: /\n\n"
    f"Sitemap: {SITE}sitemap.xml\n")

(OUT / "img" / "favicon.svg").write_text((OUT / "img" / "mark.svg").read_text())

# ================================================================== OFFLINE
# NLC provides no internet. Everything is already self-hosted; this service
# worker also keeps the site working from its live URL if the connection
# drops after the first visit, and lets it be installed like an app.
(OUT / "manifest.webmanifest").write_text(_json.dumps({
    "name": "Marlowby", "short_name": "Marlowby",
    "description": "A new U.S. city in a box, every month.",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#F7F2EA", "theme_color": "#14234F",
    "icons": [
        {"src": "img/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
        {"src": "img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
        {"src": "img/mark.svg", "sizes": "any", "type": "image/svg+xml"}]}, indent=2))

_assets = set()
for _p in sorted(OUT.glob("*.html")):
    _assets.add(_p.name)
    for _ref in _re.findall(r'(?:src|href)="([^"#:]+)"', _p.read_text()):
        if not _ref.startswith(("mailto", "tel", "//")) and not _ref.endswith(".html"):
            _assets.add(_ref)
_fonts_css = (OUT / "vendor" / "fonts" / "fonts.css").read_text()
_assets |= {"vendor/fonts/" + u for u in _re.findall(r"url\(([^)]+\.woff2)\)", _fonts_css)}
_assets |= {"search-index.json", "manifest.webmanifest", "./"}
_missing = [a for a in _assets if a != "./" and not (OUT / a.split("?")[0]).exists()]
if _missing:
    raise SystemExit(f"service worker would precache missing files: {_missing}")
_sw = (OUT / "tools" / "sw.template.js").read_text()
(OUT / "sw.js").write_text(_sw.replace("__VERSION__", VER)
                              .replace("__PRECACHE__", _json.dumps(sorted(_assets), indent=2)))
print("service worker:", len(_assets), "files precached")
print("built", sorted(p.name for p in OUT.glob("*.html")))
