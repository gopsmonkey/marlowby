# Typographic craft: building one coherent type system

This file extends `typography-and-layout.md` (line length, measure, the "few typefaces used consistently"
rule) and `craft-details.md` (tabular numerals, hanging punctuation, `text-wrap`, real punctuation marks,
icon and shadow consistency). It does not repeat those findings. What follows is the layer underneath:
why type pairing fails by default, what browsers actually do when a design asks for a style the font file
doesn't have, and the numeric rules an implementer needs to build a scale, a tracking table, and a
leading table instead of eyeballing each one.

The site currently ships four type families (Gabarito, Instrument Sans, Instrument Serif, DM Mono) from two
separate systems that don't agree with each other in the cascade. The owner's specific complaint, "a
sans-serif font that's italicized," is not a style preference. It is a rendering defect: a browser faking an
italic it doesn't have. Section 2 covers exactly what's happening when that occurs and how to prove it from
the DOM.

## 1. Type pairing: why most pairings fail, and how many families a site needs

**The mechanism.** A pairing works when the two faces differ enough in structure to read as a deliberate
choice, but agree enough in proportion that they look like they were drawn for the same page. The structural
contrast usually comes from classification: serif against sans, geometric against humanist, high stroke
contrast against low. The proportional agreement comes from matching or near-matching x-height, cap height,
and baseline position between the two faces at the sizes you'll actually use them. If the display face has
a much taller or shorter x-height than the body face, headings and body copy look visually unrelated even
when they're sitting in the same column at a size that should make them feel like siblings.
- [How to pair fonts: a practical font pairing guide](https://connary.com/pairing/) : states the core
  rule as contrast in structure, weight, or size combined with harmony in x-height, width, and mood, and
  recommends comparing both faces on one line against baseline, cap-height, and descender guides before
  committing to a pairing.
- Strength: practitioner guidance, not research. This is design-studio convention repeated consistently
  across font-pairing literature, not something anyone has run a controlled study on. Treat it as a strong
  heuristic, not a law.

**Superfamilies solve the matching problem directly.** A superfamily (for example, a serif and a sans cut by
the same foundry to share skeleton, x-height, and baseline) removes the proportion-matching problem entirely
because the two faces were drawn together. Pairing two unrelated families bought from different places means
doing that matching work by hand, which is exactly the step most AI-assisted or template-driven builds skip:
the model (or the person copying a template) picks two faces that *look* nice individually and never checks
whether their x-heights or baselines agree at the sizes the page actually uses.
- Same source as above (connary.com/pairing).

**Why most AI-built sites either use one default face or pair badly.** A single model trained to predict the
most likely next token in a design brief gravitates toward the statistically safest choice: one widely-used
grotesque sans (Inter and its lookalikes are the most common example, already named as a tell in
`avoiding-the-ai-look.md`) for everything, because that avoids the pairing decision altogether. When a build
does reach for two faces, it often picks them from a "trending pairs" list without checking x-height or
baseline agreement, because the check requires actually looking at both faces set at real sizes side by side,
which is a design step, not a generation step. The result is either monotony (one face, no hierarchy signal
beyond size and weight) or a mismatch that reads as slightly wrong without most viewers being able to say why.
- This paragraph is my own synthesis connecting the font-pairing guidance above to the documented AI-tell
  pattern in `avoiding-the-ai-look.md` ("Inter or another default face, untuned" / the Tailwind-indigo
  argument already cited there). It is reasoning from verified sources, not itself a new citation.

**How many families a site needs.** Practitioner guidance converges on two to three: one for headlines and
display, one for running text, and optionally a third reserved for a narrow functional role (captions, code,
numerals, UI labels) rather than for general use.
- [Font Pairing Guide: Combine Typefaces That Work](https://madegooddesigns.com/font-pairing-guide/) :
  "Avoid using more than two or three fonts in a single piece: headlines, text, and optionally
  captions/user interface elements." Also recommends either two complementary families, or one family used
  across multiple weights, as the two safe patterns.
- Strength: practitioner convention repeated across pairing guides, not an experimental finding. The
  consistency of the two-or-three number across independent sources is worth something, but it's agreement
  among designers about a craft rule, not a measured outcome.

**What this means for a four-family site.** Four families is already past the point where any single pairing
decision is doing real work. Each additional family is either redundant with one already shipped (two sans
faces competing for the same "body text" role, as Instrument Sans and Gabarito effectively do here) or
filling a role so narrow (one mono face for tags) that the weight of shipping, loading, and maintaining a
whole family isn't earning its cost. See section 7 for the loading cost specifically, and the final rules
section for the concrete two-or-three-family recommendation.

## 2. Synthetic (faux) styles: what the browser does when the file isn't there

This is the section that explains the owner's specific complaint directly, because "a sans-serif font that's
italicized" is almost always a synthetic italic, not a designed one.

**What synthesis is.** When a page asks for `font-style: italic` or `font-weight: bold` and the active
`@font-face` for that family has no matching italic or bold file loaded, the browser does not fail or fall
back to roman. It fabricates the missing style from the regular file it does have:

- **Synthetic oblique ("faux italic"):** the browser takes the upright glyphs and applies a geometric shear
  (a slant transform) to them. The letterforms themselves are unchanged. Per the CSS spec behavior documented
  on MDN: "When the specified style is not available, both italic and oblique faces are simulated by
  artificially sloping the glyphs of the regular face."
  - [MDN: font-style](https://developer.mozilla.org/en-US/docs/Web/CSS/font-style)
- **Synthetic bold ("faux bold"):** the browser thickens the stroke of the regular glyphs, typically by
  applying an emboldening algorithm (effectively over-stroking the outline), rather than substituting
  glyphs that were actually drawn thicker.
  - [MDN: font-synthesis](https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis)

**Why it looks cheap, specifically.** A designed italic is a separate set of drawings (more on this in
section 3): different stroke modulation, different spacing, often a different structure for several letters.
A designed bold is also drawn separately: type designers adjust counters (the enclosed white space inside
letters like "o" and "e") so they don't close up as the stroke thickens, and they often narrow the letterform
slightly to keep the bold from reading as simply "bigger." A sheared or thickened regular weight does none of
this. The shear leaves stroke contrast unchanged in the wrong places (a vertical stroke that was thick stays
thick along the new diagonal, producing uneven, stretched-looking weight at the slant), and the thickening
pass applies uniformly in a way a type designer wouldn't, so counters choke up and the letters look slightly
swollen rather than genuinely bolder. The result reads as subtly wrong to most viewers even when they can't
name the mechanism: it's the same uncanny-valley effect as a photo filter versus an actual different photo.
- This paragraph is my own technical synthesis from the MDN `font-style` and `font-synthesis` documentation
  above; it is not itself a separate citation, but every mechanical claim in it (shear transform for oblique,
  stroke-thickening for bold) is drawn directly from those two pages plus the Wikipedia `Oblique_type`
  description of "fake italics" below.

**Confirming this from an independent source.** Wikipedia's article on oblique type separately describes the
same mechanism from the type-design side rather than the CSS side: "Computer programs sometimes generate
automatic 'fake italics' by simply tilting the regular font when no oblique style exists, a shortcut that may
produce inferior results," and notes that professional obliques (Helvetica's, for instance) involve
deliberate corrections such as making curve widths more consistent, which a mechanical shear skips entirely.
- [Wikipedia: Oblique type](https://en.wikipedia.org/wiki/Oblique_type)
- Strength: encyclopedia synthesis of type-design convention, not a primary study, but it independently
  corroborates the MDN spec-level description from the design-craft side.

**How to detect it, in a live page, with certainty.** Three checks, from fastest to most conclusive:

1. **Visual check.** Look at the lowercase "a." If the "italic" is just the roman "a" (double-story, the
   version with a bowl and a hood) tilted sideways, it's synthetic. A true italic "a" is normally a different,
   single-story shape (see section 3). This is a necessary-but-not-sufficient check: some genuine italics in
   some type families keep a two-story "a," so treat this as a strong signal, not final proof.
2. **`document.fonts` enumeration (conclusive).** The CSS Font Loading API exposes every `FontFace` the page
   has actually loaded, with its real `family`, `style`, and `weight`. Run this in the console:
   ```js
   [...document.fonts].map(f => ({ family: f.family, style: f.style, weight: f.weight, status: f.status }))
   ```
   Find the family in question. If there is no entry with `style: "italic"` (or `"oblique"`) and
   `status: "loaded"` for that family, but a computed style on the page shows `font-style: italic`, the browser
   is synthesizing it. There is no real italic file backing what's on screen.
   - [MDN: CSS Font Loading API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Font_Loading_API)
3. **`font-synthesis: none` as a forcing function.** Set `font-synthesis: none` on the element (or test it
   live in devtools). If the text snaps back to upright, non-bold rendering, the italic or bold you were
   seeing was synthetic; the browser had nothing real to fall back to once synthesis was disabled. If the text
   stays styled, a real face was loaded and synthesis wasn't the mechanism.
   - [MDN: font-synthesis](https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis)

**How to prevent it.** Two complementary controls:
- `font-synthesis: none;` globally, or at minimum on any element using `font-style: italic` or
  `font-weight: bold`, forces the browser to fail visibly (silently render upright/regular) rather than fake
  a style, which turns a subtle defect into an obvious one you'll catch in review instead of shipping it.
- Only request `italic` or a bold weight on a family that has an actual `@font-face` block for that
  style/weight loaded. If a family in the system has no italic file, don't italicize it: use case, weight, or
  color for the same emphasis instead (see section 6).
- `font-synthesis` defaults to allowing all synthesis (`weight style small-caps position`), so this is opt-out,
  not opt-in: a page says nothing and gets faux styles for free whenever a requested style/weight is missing.
  - [MDN: font-synthesis](https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis)

## 3. True italics vs. obliques: construction and when a real italic belongs in UI

**The letterform difference, precisely.** A true italic is not the roman face tilted; it is a separate
drawing, historically descended from a distinct source. Aldus Manutius introduced italic type in Venice
around 1500, modeling it on the humanist cursive handwriting of Niccolò de' Niccoli rather than on the upright
roman letterforms it was paired with. Because it comes from a cursive, handwritten model, true italic commonly
differs from its roman counterpart in actual letter structure, not just angle: a single-story "a" (versus
roman's two-story "a"), a tailed "f," narrower set width, and in some designs, swash capitals, all inherited
from calligraphic practice rather than from geometrically skewing the upright letters.
- [Wikipedia: Italic type](https://en.wikipedia.org/wiki/Italic_type)

**Oblique, by contrast, keeps the roman structure and just rotates it.** Oblique faces use "the same glyphs
as roman type, except slanted," preserving features a true italic would normally change, such as a
non-descending "f" and a double-story "a." Grotesque and geometric sans families (Helvetica, Univers, Futura)
favor obliques over true italics because their visual identity is built on mechanical, geometric regularity;
a cursive, calligraphic italic would contradict the design logic of the rest of the family. Humanist sans
faces (Gill Sans, FF Meta) more often do carry a true italic, because their design logic already has room for
some calligraphic warmth.
- [Wikipedia: Oblique type](https://en.wikipedia.org/wiki/Oblique_type)

**Why italicizing a geometric or neo-grotesque sans tends to look wrong.** This is the direct answer to the
owner's complaint. A geometric or neo-grotesque sans (think Futura-like or Helvetica-like construction) is
built from a small set of consistent, nearly mechanical strokes: circles, straight verticals, uniform corner
treatment. Slanting that construction (whether as a genuine designed oblique or, far more often in web builds,
a synthetic shear per section 2) fights the face's own visual logic: geometric sans faces read as precise and
engineered, and a slant reads as handwritten or hurried, so the two signals contradict each other. Practitioner
convention states this almost as a rule of thumb: "if you're using a sans serif font, skip italic and use bold
for emphasis" instead, because "most sans serif italic fonts just have a gentle slant that doesn't stand out,"
making the italic version barely distinguishable from the roman one even when it is a real design rather than
a shear, and the shear case (far more common on the web, since most sans families are shipped as a single
static weight with no italic cut at all) is strictly worse.
- [Matthew Butterick, Practical Typography: Bold or italic](https://practicaltypography.com/bold-or-italic.html)
- Strength: practitioner opinion from a widely cited, long-running typography reference (Butterick is a
  lawyer-typographer whose book is standard reading in the type community), not a controlled study. Treat the
  underlying mechanism (contradiction between mechanical letterforms and a slant) as my synthesis connecting
  this guidance to the construction facts above; the "skip italic on sans, use bold instead" rule itself is
  Butterick's stated recommendation, not something I derived.

**When a real italic belongs in UI, and when it doesn't.** A genuine italic, loaded as its own file, earns a
place for: a single accent phrase or pull quote where the calligraphic warmth is the point (which is exactly
how this site already uses Instrument Serif italic, a serif family that ships a real italic cut); a citation
or foreign/borrowed term, following the same light-emphasis convention print typography has used for
centuries; or book-style emphasis within long-form body copy, used sparingly. It does not belong on: a
geometric or grotesque sans used for UI chrome (buttons, nav, labels), where there typically is no real italic
cut to begin with and the slant either comes out synthetic or, even when real, looks structurally wrong per
the paragraph above; or on any text set in all caps, where slanting capitals (which have no ascenders or
descenders to carry the cursive cues that make lowercase italic read correctly) just looks like skewed roman
regardless of whether the italic is real.
- Practitioner synthesis building on Butterick's rule above and the construction facts from the Wikipedia
  `Italic_type` / `Oblique_type` pages; not an independent citation.

## 4. Type scale: ratios, fluid sizing, and when a scale beats hand-picked numbers

**What a modular scale is.** A modular scale is a sequence of sizes generated by repeatedly multiplying a
base value by a fixed ratio, the same logic as musical intervals, so that every size in the system has a
defined mathematical relationship to every other size rather than being picked independently.
- [Tim Brown, A List Apart: More Meaningful Typography](https://alistapart.com/article/more-meaningful-typography/)

**Common ratios and where each one fits.** Named ratios in circulation (several borrowed from musical interval
names): the golden ratio (1.618), used historically and still popular for strong, dramatic size jumps between
a small number of roles; the Perfect Fourth (1.333), commonly cited as the most-used ratio for web body-copy
systems because it produces a noticeable but not extreme step between adjacent sizes; and the Major Third
(1.25), described as "balanced" and the most common web default, producing tighter, more numerous steps
suited to systems with many intermediate roles (body, small, caption, label) rather than just a few dramatic
jumps.
- [Tim Brown, A List Apart: More Meaningful Typography](https://alistapart.com/article/more-meaningful-typography/)
- Strength: this is design convention and a widely used generator tool (modularscale.com, built by Brown and
  Scott Kellum), not an experimental result. Brown himself frames it as "tools, not magic": he documents
  improvising a size (15px) that falls outside his own scale when it's what the design needs, and combining
  scale values through what he calls "comment math" rather than treating the ratio as a hard constraint. The
  right way to read this evidence: a ratio-based scale is a discipline that prevents arbitrary, incoherent
  sizing, not a law of visual perception that a hand-picked size violates.

**When a ratio-based scale beats hand-picked sizes.** A scale earns its keep specifically when a system has
more than three or four distinct text roles (eyebrow label, body, lead paragraph, H3, H2, H1, display) because
at that count, hand-picking each size independently reliably produces values that are almost-but-not-quite
related (19px next to 21px next to 24px, with no discernible logic), which reads as slightly off even to
viewers who can't say why. Below that role count, or at the extremes of the scale (the very largest display
size, the very smallest caption size), hand-tuning against the ratio is not just acceptable but often
necessary. Brown's own practice of stepping outside the scale when the generated number doesn't serve the
design is the direct source for that caveat.

**Fluid type with `clamp()`.** `clamp(MIN, PREFERRED, MAX)` resolves to `max(MIN, min(PREFERRED, MAX))`: the
browser uses the preferred value (commonly a `vw`-based expression) as long as it falls between the minimum
and maximum, and locks to the bound otherwise. This replaces discrete breakpoint jumps in font-size with
continuous scaling, so a heading doesn't visibly "snap" to a new size at an arbitrary viewport width.
- [MDN: clamp()](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp)
- One documented accessibility constraint worth enforcing as a rule, not a suggestion: MDN's own example
  recommends keeping the max value at least double the min value, specifically so users who set browser zoom
  to 200% (a WCAG 1.4.4 baseline requirement) still get meaningfully larger text rather than text that's
  already pinned near its ceiling. A `clamp()` with a narrow min-to-max range (for example, 1rem to 1.1rem)
  technically works but silently defeats zoom for that element.

## 5. Optical and metric detail

**Tracking (letter-spacing) by optical size.** `letter-spacing` accepts positive values (characters pushed
apart) and negative values (pulled together), and MDN documents that legible tracking is "determined
case-by-case" because "very large positive values make words appear as disconnected letters" and "very large
negative values cause overlapping," with no single safe value across all fonts and sizes.
- [MDN: letter-spacing](https://developer.mozilla.org/en-US/docs/Web/CSS/letter-spacing)
- The *direction* convention (negative at display sizes, positive at small caps/label sizes) is craft
  practice rather than a documented spec rule: at large sizes, letters are already visually far apart relative
  to their size, so tight or negative tracking reads as confident and designed rather than cramped; at small
  sizes (especially all-caps labels, where letters have no ascenders/descenders to help the eye separate
  them), positive tracking keeps the word from reading as a single dense block. This reasoning is my synthesis;
  see section 6 for the specific numeric trend (tight tracking at heavy weight) that corroborates the "negative
  at large sizes" half of this directly from current practice.

**Leading (line-height) as a function of measure and size.** MDN frames the recommended authoring pattern as
a unitless multiplier (`line-height: 1.5`) rather than a fixed length or percentage, specifically because a
unitless value is recomputed per element from that element's own font-size and inherits as a ratio rather
than a frozen pixel value, which avoids line-height breaking when a child element changes size.
- [MDN: line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/line-height)
- The W3C's own accessibility guidance (cited on that MDN page) sets a normative floor: "use a minimum value
  of 1.5 for line-height for main paragraph content," framed explicitly as a low-vision and dyslexia
  accommodation.
- Strength: the unitless-value recommendation and the 1.5 floor are both documented, citable guidance (MDN
  plus the underlying WCAG Understanding doc), not folklore. The broader craft convention that tighter leading
  suits short display lines and looser leading suits long body lines at a wide measure is practitioner
  tradition layered on top of that floor, consistent with the already-cited Bringhurst/Baymard measure
  guidance in `typography-and-layout.md`.

**Optical sizing (`opsz`).** The optical-size axis in a variable font lets the same family render with
thicker strokes and more generous spacing at small sizes (improving legibility where there's little room per
letter) and with finer, higher-contrast strokes at large display sizes (where that same thickness would look
clumsy and the detail reads fine at scale). `font-optical-sizing: auto` (the default for fonts that support
the axis) adjusts this automatically based on the rendered `font-size`; `none` locks the design to a single
optical size regardless of how large or small the text is set.
- [MDN: font-optical-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/font-optical-sizing)
- This directly operationalizes the same display-vs-text distinction Brown's scale discussion assumes: a
  variable font with a real `opsz` axis gets the "different drawing at different sizes" behavior that
  letterpress type used to get from physically different punches, for free, instead of needing a separate
  display-cut static face.

**True small caps vs. faked.** `font-variant-caps: small-caps` requests the OpenType `smcp`/`c2sc` features: a
font with real small-caps glyphs substitutes purpose-drawn small capital forms (correct stroke weight at that
size, correct spacing). A font without those glyphs gets synthesized small caps instead, which MDN describes
plainly: "if the font doesn't support the OpenType value, then it synthesizes the glyphs," which in practice
means scaling down the regular capital letters, producing capitals that look visibly thinner and lighter than
the surrounding lowercase text because a capital letterform scaled down keeps its original (too-light-for-its-
new-size) stroke weight, the same class of problem as synthetic oblique in section 2.
- [MDN: font-variant-caps](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-caps)
- Detection follows the same pattern as section 2's italic check: a small-caps run that looks thin and
  slightly undersized relative to the lowercase around it is very likely faked; confirm with
  `document.fonts` the same way, checking whether the active font actually ships `smcp` glyph coverage
  (OpenType feature support isn't exposed directly through `document.fonts`, so the practical test is visual
  comparison against known-correct small caps, or checking the foundry's own feature list for that family).

**Lining vs. oldstyle, and tabular vs. proportional numerals.** These are two independent axes, not one
choice. Lining numerals (`lining-nums` / OpenType `lnum`) sit uniformly on the baseline at cap height, reading
as formal and modern, suited to UI, tables, and headlines set in caps. Oldstyle numerals (`oldstyle-nums` /
`onum`) vary in height, with some digits (3, 4, 7, 9 in most designs) dropping below the baseline the way
lowercase letters with descenders do, which reads as more book-like and blends into running lowercase text
more quietly. Independently, proportional numerals (`proportional-nums` / `pnum`) give each digit its natural
width (a "1" narrower than an "8"), while tabular numerals (`tabular-nums` / `tnum`) force every digit to the
same width specifically so columns of numbers align, which `craft-details.md` already covers for prices and
counts. The choice that's new here: body copy mixed with inline numbers (dates, quantities in a sentence)
generally reads better with oldstyle, proportional numerals, because they sit quietly among lowercase letters
instead of standing up like little capitals in the middle of a sentence; headlines, labels, and any numeral
set in or near all-caps text should use lining numerals, because oldstyle numerals next to true caps look like
a mismatch in height.
- [MDN: font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric)

**Hanging punctuation, `text-wrap: balance`/`pretty`, widows and orphans: already covered, extended here only
where new.** `craft-details.md` covers hanging punctuation and `text-wrap`. One addition: the CSS `widows` and
`orphans` properties exist for exactly the widow/orphan problem (a lone first or last line of a paragraph
stranded at a column or page break), but MDN's own compatibility note states this is "NOT Baseline" and that
Firefox does not support `widows`, behaving as if it were always set to 1. For web layout (as opposed to print
stylesheets), `text-wrap: pretty` is the practical, supported tool for the body-text version of this problem;
`widows`/`orphans` are relevant mainly for a print or PDF-export stylesheet, not the live page.
- [MDN: widows](https://developer.mozilla.org/en-US/docs/Web/CSS/widows)

## 6. Weight and hierarchy: using more than color

A hierarchy built on color alone (a lighter gray for "secondary" text, a brand color for "important" text)
fails under grayscale printing, fails for colorblind users without a second independent signal, and fails the
moment two colors happen to compute to similar perceived weight on a given screen. Size, weight, and case are
structural signals that survive all of that: a heavier weight or a larger size reads as more important
regardless of color rendering, and research on reading and typography consistently treats weight/size/case
contrast as the primary hierarchy tools, with color as a secondary reinforcement rather than the mechanism
itself. (This general principle is already implicit in the existing codebase rules in `typography-and-layout.md`
around tracking and spacing signaling importance; this section makes the weight/case half of that explicit.)

**Heavy weight plus tight tracking is itself a recognizable, dateable trend, not a neutral "strong" choice.**
Design-trend coverage of 2025 to 2026 typography identifies "brutalist" display type as a specific, named
movement: "too tight tracking, oversized weights, raw industrial proportions," with a documented tracking
range of roughly 0.05em to 0.15em *positive* tracking paired with generous line-height for the luxury/
restrained variant of the trend, set against a separate, more aggressive brutalist variant defined by
deliberately cramped, negative-leaning spacing at heavy weight. The practical implication: a heavy weight with
tight or negative tracking is a legible, currently-fashionable style choice, but it is a style choice with a
name and a moment, not a default-safe "make it look premium" move, and an implementer should know they're
opting into a trend (and that it can look dated the way any trend-driven choice eventually does) rather than
treating it as the one objectively correct way to set a bold headline.
- [madegooddesigns.com: Font Trends 2026](https://madegooddesigns.com/font-trends-2026/)
- Strength: trend-commentary/opinion blog, not research. Cited here specifically to label the "heavy weight,
  tight tracking" look as a trend with a name, per the task's requirement to flag this, not as evidence that
  the trend is good or bad typography.

## 7. Variable fonts: practical benefit and the cost of shipping faces you don't use

**The benefit.** A variable font packs a continuous range of a design axis (commonly weight, width, slant,
italic, and optical size, the five currently-registered axes) into a single file, rather than requiring a
separate static file per weight/width/style combination. For a system that genuinely uses many weights (a
magazine-style layout moving through 10 to 15 weight/width combinations, the example MDN gives), one variable
file is typically smaller than the equivalent set of static files and eliminates the extra HTTP requests
each static file would cost, while also enabling true interpolation (smooth weight transitions on hover or
scroll) that discrete static weights can't do at all.
- [MDN: Variable fonts guide](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_fonts/Variable_fonts_guide)

**The cost, specifically.** The same source is explicit about the other side of the trade: a variable font
file is larger than any single static weight, and the breakeven point is "when you need multiple variants of a
font." If a design actually uses two weights (say, a regular body weight and one bold for emphasis), shipping
the full variable file to get those two weights can easily cost more bytes than shipping the two static files
it's replacing, because the variable file is paying for interpolation data across a weight range (and
potentially width, slant, and optical-size ranges) the page never touches. MDN's own recommendation given that
trade-off: use the standard `font-weight`/`font-stretch`/`font-style` properties (which work on both variable
and static fonts) rather than reaching for `font-variation-settings` by default, and choose variable only when
the number of variants actually used justifies the larger single file.
- Same source as above.
- Applied directly to this site: a family shipped today at a single static weight, with no plan to use a
  range of weights, gains nothing from being variable and should stay static; a family where the page
  legitimately uses four or more weights or needs smooth weight transitions is the case variable format
  earns its cost.

## 8. Web font loading: `font-display`, FOUT vs. FOIT, preloading, subsetting, measuring use

**`font-display` and the FOIT/FOUT trade-off.** The descriptor controls what happens in the window between
"page requested" and "font file arrived," split into a block period (during which text using that font is
invisible if not yet loaded) and a swap period (during which a fallback font is shown and swapped out once
the real font arrives):
- `block`: short invisible period, then swaps forever once loaded (classic FOIT: Flash of Invisible Text).
- `swap`: effectively no invisible period; fallback text shows immediately and swaps in the real font whenever
  it arrives (classic FOUT: Flash of Unstyled Text).
- `fallback`: a very short block period, then a short (not infinite) swap window; if the font hasn't arrived
  by the end of that window, the fallback is used for the rest of the page's life, even once the real font
  finishes loading.
- `optional`: effectively no block period, and the browser may choose not to swap at all if the connection is
  slow, favoring stability over eventually showing the custom font.
- [MDN: font-display](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display)
- The practical trade-off: `block` protects a brand-critical display face from ever being seen in the wrong
  font, at the cost of a moment of invisible text on a slow connection; `swap` guarantees text is always
  visible, at the cost of a visible reflow/restyle when the real font lands. For body text, `swap` is the
  safer default because invisible body copy is a worse outcome than a brief font swap; for a small number of
  display-only glyphs where the brand identity is the point, `block` or `fallback` is defensible.

**Preloading.** Fonts are a documented common target for `rel="preload"` specifically because they are
usually discovered late: the browser has to parse the HTML, then the linked CSS, before it even learns a font
file exists, which delays the request relative to other assets referenced directly in HTML. MDN's own warning
is as important as the technique itself: "specifying preloading for multiple types of the same resource is
discouraged," meaning a preload should be reserved for the font file(s) that will actually render for most
visitors, not every weight or format the system theoretically supports; preloading a file nobody ends up using
spends bandwidth and delays other render-blocking requests for nothing. Font preloads also specifically require
the `crossorigin` attribute even for same-origin files, because font fetches are always subject to anonymous-
mode CORS by spec.
- [MDN: rel=preload](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)

**Subsetting.** Subsetting strips a font file down to only the glyphs a site actually uses (dropping unused
scripts, ligature variants, and in many default font exports, hinting and metadata the page doesn't need),
and `unicode-range` lets a single `@font-face` declaration be split into several files by character range so
the browser only fetches the range it needs for the text actually on the page. Reported real-world reductions
from this technique are large: one documented example took a font from roughly 145 KB down to about 24 KB as
a subsetted TTF, and to roughly 11 KB as WOFF2.
- [web.dev: Reduce web font size](https://web.dev/articles/reduce-webfont-size)
- The vendor fonts already shipped on this site (`vendor/fonts/fonts.css`) already use this technique: each
  family is split into `latin` and `latin-ext` unicode-range files per weight/style, which is the correct
  pattern; the opportunity is in which families and weights get subsetted and shipped in the first place; see
  below.

**Measuring whether a shipped face is actually used.** web.dev's own font-optimization checklist states the
principle plainly: "audit and monitor your font use: don't use too many fonts on your pages, and, for each
font, minimize the number of used variants," recommending Lighthouse (or an equivalent coverage check) to
confirm the audit rather than assuming. The practical version of this check for this site: open devtools,
load every page template, and inspect `document.fonts` (section 2's detection snippet works for this too,
listing every family/weight/style actually requested) against the full list of `@font-face` declarations in
`vendor/fonts/fonts.css`. Any weight or style declared in that file but never appearing in the live
`document.fonts` list for any page is dead weight: it was fetched or at minimum declared for nothing, and it
should either start being used deliberately or be removed from the font file and the CSS that references it.
- [web.dev: Reduce web font size](https://web.dev/articles/reduce-webfont-size)

## Evidence strength summary

| Claim | Strength |
| --- | --- |
| Synthetic oblique = mechanical shear of regular glyphs; synthetic bold = stroke thickening | Verified technical fact, MDN spec documentation |
| `document.fonts` + `font-synthesis: none` reliably detect synthetic styles | Verified technical fact, MDN API documentation, directly testable |
| True italic is a separate drawing (single-story "a," cursive origin); oblique is a geometric shear of roman | Encyclopedic synthesis of type history (Wikipedia), widely corroborated, not a primary study |
| "Skip italic on sans, use bold instead" | Practitioner opinion (Butterick), long-standing but not experimentally tested |
| Font pairing needs contrast of structure + matched x-height/baseline | Practitioner/design-studio convention, consistent across independent sources, not research |
| Two to three families per site | Practitioner convention, consistent across sources |
| Modular scale ratios (1.25, 1.333, 1.618) | Design convention and tooling (Tim Brown/modularscale.com), explicitly "tools, not magic" per its own author |
| `clamp()` min should be ≥ half of max for 200% zoom | Verified accessibility guidance tied to WCAG 1.4.4, documented on MDN |
| Line-height ≥ 1.5 for body text | Normative accessibility guidance (WCAG Understanding doc, cited via MDN) |
| Unitless line-height preferred over em/% | Verified technical recommendation, MDN |
| Optical sizing axis (`opsz`) improves legibility at small sizes, refines at display sizes | Verified technical mechanism, MDN; mirrors long-standing print practice (physically distinct punches per size), which is craft tradition, not a cited study here |
| True small caps vs. scaled-down fake | Verified technical mechanism, MDN |
| Heavy weight + tight tracking is a named, dateable trend | Trend/opinion commentary, not research; explicitly flagged as such |
| Variable fonts cheaper only past a weight-count breakeven | Verified technical guidance, MDN, with the breakeven stated qualitatively, not as a universal byte count |
| `font-display: swap` for body text, `block`/`fallback` only for brand-critical display glyphs | Practitioner trade-off reasoning built on verified MDN mechanics |
| Subsetting + `unicode-range` cut font payload substantially | Verified technique with a documented real-world example (web.dev), not a universal percentage |

## Concrete rules for Marlowby

**1. Family count: ship two families, not four.**
- One **display/headline family**: used for H1–H3, the hero, and any large accent moment. Must have a real
  weight range (either a variable file spanning at least regular through bold, or 2–3 static weights actually
  used). No italic unless a real italic file is loaded for it; if it has none, do not request `italic` on it
  anywhere.
- One **text family**: used for body copy, UI labels, buttons, nav, and numerals (lining, tabular, via
  `font-variant-numeric: lining-nums tabular-nums` for any numeral that sits in UI chrome or stacks in a
  column; oldstyle, proportional for numerals inline in body prose, if the family has those OpenType features;
  otherwise lining/proportional is an acceptable fallback).
- **One optional accent, used for exactly one narrow role and nothing else** (for example, a single italic
  serif accent phrase, matching how Instrument Serif italic is already used here) is acceptable *because* it
  has a real italic file and a single, deliberate job. It must not become a second general-purpose face. A
  fourth family whose only job is rendering a handful of numeric tags does not meet this bar: fold that role
  into the text family's tabular-lining numeral variant instead of loading a separate mono face.
- Set `font-synthesis: none` globally, then re-enable per-property only where a tested, deliberate synthetic
  effect is wanted (there should be none on this site: every italic or bold in use should come from a real
  loaded file).

**2. Type scale (base 17px, ratio 1.25, hand-adjusted at the top per Brown's own practice):**

| Role | Size | Notes |
| --- | --- | --- |
| Caption / label | 13px | all-caps tags, meta text |
| Body | 17px | matches existing `typography-and-layout.md` rule |
| Lead / subhead | 21px | 17 × 1.25 |
| H3 | 27px | 21 × 1.25 |
| H2 | 33px | 27 × 1.25 |
| H1 | 42px | 33 × 1.25 |
| Display / hero | 56–72px, fluid | hand-tuned above the scale; see `clamp()` row below |

Fluid versions for the three largest roles (min = mobile floor, max = desktop ceiling, both ≥ 2× apart per
the zoom-safety rule in section 4):
- H1: `clamp(1.75rem, 1.4rem + 2vw, 2.625rem)` (28px → 42px)
- Display: `clamp(2.25rem, 1.5rem + 4vw, 4.5rem)` (36px → 72px)
- Lead: `clamp(1.0625rem, 1rem + 0.4vw, 1.3125rem)` (17px → 21px)

**3. Tracking by size band:**

| Band | Tracking |
| --- | --- |
| Display / H1 (42px+) | −0.02em to −0.03em |
| H2 / H3 (27–33px) | −0.01em to −0.015em |
| Body (17px) | 0 (normal) |
| UI labels, buttons (13–15px, mixed case) | 0 to +0.01em |
| All-caps small labels / eyebrows (11–13px) | +0.06em to +0.1em |

**4. Leading by role:**

| Role | Line-height |
| --- | --- |
| Display / hero headline | 1.05–1.1 |
| H1 / H2 | 1.15–1.25 |
| H3 / lead | 1.3 |
| Body paragraph | 1.55 (matches existing rule; never below the 1.5 WCAG floor) |
| Caption / label | 1.3–1.4 |
| Single-line UI (buttons, nav items) | 1 |

**5. No face gets `font-style: italic` or a synthesized bold unless a real file backs it.** Before shipping,
run the `document.fonts` check from section 2 on every page template and confirm every italic/bold visible on
screen has a matching `status: "loaded"` entry for that exact style and weight.

**6. `font-display: swap` for the text family (body copy must never be invisible); `font-display: optional`
or `fallback` acceptable for the display family if its presence is treated as a progressive enhancement
rather than load-bearing for comprehension.**

**7. Preload only the text family's primary weight and the display family's primary weight actually used
above the fold, each with `crossorigin`. Do not preload italic, tag, or rarely-used weights.**

**8. Before shipping, audit `document.fonts` against every `@font-face` block in `vendor/fonts/fonts.css`.
Any declared weight/style that never appears in the live `document.fonts` list on any page gets deleted from
both the font files and the CSS.**
