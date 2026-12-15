#!/usr/bin/env python3
"""Check the built site against the tells catalogued in docs/research/ai-tells-2026.md.

Run from the repo root:  python3 tools/slop-check.py

Each check names the tell it implements so a finding can be read back against the
research. This is a static check over the built HTML and the CSS, so it catches the
mechanical tells. The judgement calls (does this eyebrow add information, is this
copy specific) still need a person, and the checks say so where that is the case.

Exit status is 1 if any check reports a finding, so this can gate a build.
"""
import glob
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

PAGES = sorted(p for p in glob.glob("*.html"))
CSS = {f: open(f, encoding="utf-8").read() for f in sorted(glob.glob("css/*.css"))}
HTML = {p: open(p, encoding="utf-8").read() for p in PAGES}

findings = []


def report(tell, title, detail, pages=None, judgement=False):
    findings.append((tell, title, detail, pages or [], judgement))


def strip_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


# --- (b) typography -------------------------------------------------------

def check_spacing_scale():
    """Not a tell from the catalogue: our own hierarchy research (section 3).
    A spacing value that is not on the scale is a value chosen by eye."""
    scale = {4, 8, 12, 16, 24, 32, 48, 64, 96, 128}
    off = Counter()
    for f, css in CSS.items():
        for m in re.finditer(r"(?:margin|padding|gap|row-gap|column-gap)[^:]*:\s*([^;}]+)", strip_comments(css)):
            for tok in re.findall(r"(?<![\w-])(\d+)px", m.group(1)):
                v = int(tok)
                if v and v not in scale:
                    off[v] += 1
    if off:
        worst = ", ".join(f"{v}px x{n}" for v, n in off.most_common(12))
        report("scale", "Spacing values that are not on the scale",
               f"{sum(off.values())} declarations use {len(off)} off-scale values: {worst}")


def check_mono_misuse():
    """b5: monospace on a non-developer product, outside code and tabular figures."""
    allowed = re.compile(r"code|pre|\bprice|amount|tabular|num\b|total")
    hits = []
    for f, css in CSS.items():
        for m in re.finditer(r"([^{}]+)\{[^{}]*font-family:\s*var\(--mono\)[^{}]*\}", strip_comments(css)):
            sel = " ".join(m.group(1).split())
            if not allowed.search(sel.lower()):
                hits.append(f"{f}: {sel[:70]}")
    if hits:
        report("b5", "Monospace used as decoration rather than for figures",
               f"{len(hits)} selectors: " + "; ".join(hits[:6]))


def check_gradient_text():
    """b2: headline text filled with a gradient via background-clip."""
    hits = []
    for f, css in CSS.items():
        for m in re.finditer(r"([^{}]+)\{[^{}]*background-clip:\s*text[^{}]*\}", strip_comments(css)):
            hits.append(f"{f}: {' '.join(m.group(1).split())[:60]}")
    if hits:
        report("b2", "Gradient-filled headline text", "; ".join(hits[:6]))


def check_italic_serif_accent():
    """b3: a short italic serif accent inside an otherwise sans headline.
    The sources name Instrument Serif specifically as 'placeholder elegance'.

    A short <em> in a heading is only the tell if it actually renders as an
    italic or in a second family. Emphasis by colour inside one family is the
    recommended fix, so it must not be reported as the thing it fixed."""
    styled_italic = False
    for css in CSS.values():
        for m in re.finditer(r"([^{}]*\bh[1-6]\b[^{}]*\bem\b[^{}]*)\{([^{}]*)\}", strip_comments(css)):
            body = m.group(2)
            if re.search(r"font-style:\s*italic", body) or re.search(r"font-family:[^;]*serif", body):
                styled_italic = True
    if not styled_italic:
        return
    pages = []
    for p, s in HTML.items():
        for m in re.finditer(r"<h[12][^>]*>(.*?)</h[12]>", s, re.S):
            for em in re.finditer(r"<em[^>]*>(.*?)</em>", m.group(1), re.S):
                if 0 < len(re.sub(r"<[^>]+>", "", em.group(1)).split()) < 4:
                    pages.append(p)
                    break
    if pages:
        report("b3", "Short italic serif accent inside a heading",
               f"{len(pages)} pages wrap a 1-3 word <em> in an h1/h2 that CSS renders "
               "italic or in a serif. The catalogue names this the most reused "
               "'taste' signal of 2025-26.", sorted(set(pages)))


def check_eyebrows():
    """b4: an all-caps eyebrow above a heading that adds nothing the heading lacks.
    Mechanical count only: whether each one adds information needs a person."""
    pages = {p: len(re.findall(r'class="[^"]*eyebrow', s)) for p, s in HTML.items()}
    busy = {p: n for p, n in pages.items() if n >= 2}
    total = sum(pages.values())
    if total:
        report("b4", "Eyebrow labels above headings",
               f"{total} across the site; {len(busy)} pages carry 2 or more. "
               "Keep only those adding something the heading cannot (a date, a box number).",
               sorted(busy), judgement=True)


def check_font_payload():
    """Typography research rule 8: a face that ships but styles almost nothing."""
    faces = set()
    try:
        fonts_css = open("vendor/fonts/fonts.css", encoding="utf-8").read()
        faces = set(re.findall(r"font-family:\s*'([^']+)'", fonts_css))
    except OSError:
        return
    all_css = strip_comments("\n".join(CSS.values()))
    for face in sorted(faces):
        # A face is normally named once, in the custom property that holds it,
        # and used everywhere through that property. Count the property's uses,
        # not the literal name, or every correctly tokenised family looks dead.
        uses = len(re.findall(re.escape(face), all_css))
        for var in re.findall(r"(--[\w-]+):[^;]*" + re.escape(face), all_css):
            uses += len(re.findall(r"var\(" + re.escape(var) + r"\)", all_css))
        if uses <= 1:
            report("type", f"Typeface '{face}' ships but is barely used",
                   f"reachable from {uses} declaration(s) in css/. Every page pays to download it.")


# --- (d) copy -------------------------------------------------------------

BANNED = ["seamless", "elevate", "unlock", "curated", "effortless", "delve",
          "leverage", "harness", "unleash", "transform your", "game-chang",
          "cutting-edge", "best-in-class", "world-class", "revolutioniz"]


def check_copy():
    """d2: banned vocabulary. d4: em dashes."""
    text_of = {p: re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S) for p, s in HTML.items()}
    text_of = {p: re.sub(r"<[^>]+>", " ", s) for p, s in text_of.items()}

    hits = Counter()
    where = {}
    for p, t in text_of.items():
        low = t.lower()
        for w in BANNED:
            n = low.count(w)
            if n:
                hits[w] += n
                where.setdefault(w, []).append(p)
    if hits:
        report("d2", "Banned marketing vocabulary",
               ", ".join(f"'{w}' x{n}" for w, n in hits.most_common()),
               sorted({p for ps in where.values() for p in ps}))

    dash = {p: t.count("—") for p, t in text_of.items()}
    bad = {p: n for p, n in dash.items() if n}
    if bad:
        report("d4", "Em dashes in visible copy",
               f"{sum(bad.values())} across {len(bad)} pages", sorted(bad))


def check_unverifiable_numbers():
    """a4: round, unverifiable claims. Flags for a human to verify, not to delete."""
    pat = re.compile(r"\b(\d{1,3},?\d{3}\+|\d{2,3}%|\d+,\d{3}\+)\s*(happy|subscribers|customers|satisfaction|rating)", re.I)
    hits = []
    for p, s in HTML.items():
        t = re.sub(r"<[^>]+>", " ", s)
        for m in pat.finditer(t):
            hits.append(f"{p}: {m.group(0)}")
    if hits:
        report("a4", "Round, unverifiable social-proof numbers", "; ".join(hits[:6]), judgement=True)


# --- (e) motion -----------------------------------------------------------

def check_infinite_motion():
    """e4: a perpetual, directionless scrolling strip.
    Our own motion-and-scroll.md quotes NN/g against looping decorative motion."""
    hits = []
    for f, css in CSS.items():
        for m in re.finditer(r"([^{}]+)\{[^{}]*animation:[^;}]*\binfinite\b[^{}]*\}", strip_comments(css)):
            sel = " ".join(m.group(1).split())
            hits.append(f"{f}: {sel[:60]}")
    if hits:
        report("e4", "Perpetual looping animation",
               f"{len(hits)} selector(s): " + "; ".join(hits[:6]))


# --- structure ------------------------------------------------------------

def check_hero_template():
    """a-series uniformity: every page announcing itself identically."""
    same = [p for p, s in HTML.items()
            if re.search(r"<h1[^>]*>.*?</h1>.{0,400}?<p[^>]*class=\"[^\"]*\blead\b", s, re.S)]
    if len(same) > len(PAGES) * 0.6:
        report("a-uniform", "Every page opens with the same hero template",
               f"{len(same)} of {len(PAGES)} pages are h1 followed by p.lead. "
               "A silhouette repeated on every page reads as a template.")


def check_lead_density():
    """d7 second-generation: a subhead that paraphrases its heading adds nothing."""
    total = sum(len(re.findall(r'class="[^"]*\blead\b', s)) for s in HTML.values())
    if total:
        report("d7", "Lead paragraphs under headings",
               f"{total} site-wide. Each one needs to earn its place: if it paraphrases "
               "the heading above it, cut it.", judgement=True)


def main():
    for fn in (check_spacing_scale, check_mono_misuse, check_gradient_text,
               check_italic_serif_accent, check_eyebrows, check_font_payload,
               check_copy, check_unverifiable_numbers, check_infinite_motion,
               check_hero_template, check_lead_density):
        fn()

    if not findings:
        print("slop-check: clean")
        return 0

    auto = [f for f in findings if not f[4]]
    human = [f for f in findings if f[4]]
    print(f"slop-check: {len(findings)} finding(s) over {len(PAGES)} pages\n")
    for group, label in ((auto, "MECHANICAL"), (human, "NEEDS A PERSON")):
        if not group:
            continue
        print(f"-- {label} " + "-" * (58 - len(label)))
        for tell, title, detail, pages, _ in group:
            print(f"[{tell}] {title}")
            print(f"    {detail}")
            if pages:
                shown = ", ".join(pages[:5])
                more = f" (+{len(pages) - 5} more)" if len(pages) > 5 else ""
                print(f"    pages: {shown}{more}")
            print()
    return 1


if __name__ == "__main__":
    sys.exit(main())
