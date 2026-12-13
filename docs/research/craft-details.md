# Craft details, the second layer of tells, and accessibility as craft

`avoiding-the-ai-look.md` already covers the first, obvious layer of "AI-generated" tells: purple
gradients, default palettes, untuned default fonts, symmetric three-card layouts, uniform radius/shadow,
generic copy, stock imagery, uniform fades, decorative icons, and missing empty/error states. This file
covers what's left once a site has already fixed all of that — the finer-grained detail work that separates
"competent and specific" from "actually crafted," and the accessibility criteria that tend to correlate with
real polish rather than checkbox compliance.

## 1. Detail that signals craft

**Optical versus mathematical alignment.** Software places elements by their bounding box; the eye judges
them by perceived weight. A round shape or a punctuation mark sitting exactly on a mathematically-aligned
edge looks like it's drifted outward, because its visual mass is lighter at the edges than a square glyph's.
Hanging punctuation — letting a quote mark or bullet sit slightly outside the text column rather than
exactly on its edge — is the classic fix: the column reads as cleaner because the eye follows the letterforms
instead of tripping on the punctuation.
- [Optical margin alignment (Wikipedia)](https://en.wikipedia.org/wiki/Optical_margin_alignment) and
  [Hanging punctuation (Wikipedia)](https://en.wikipedia.org/wiki/Hanging_punctuation) — well-established
  typographic convention, centuries old in print, implementable on the web with `hanging-punctuation` (Safari
  only, patchy support) or manual negative margins.
- Strength: established craft convention, not a controlled study. Worth doing on pull quotes and
  blockquotes; not worth fighting browser support for everywhere.

**Tabular numerals.** Default proportional numerals have different widths per digit, so a column of prices
or counts jitters and misaligns as values change. `font-variant-numeric: tabular-nums` forces every digit to
the same width. This matters anywhere Marlowby shows numbers that update or stack — item counts, prices,
countdown timers.
- [MDN: font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric) —
  one line of CSS, no real cost, cited by the Web Interface Guidelines checklist as a default to apply.

**Real punctuation.** Straight quotes (`"`) and a hyphen doing duty as an em dash are default-keyboard
artifacts; true curly quotes (`" "` / `' '`), a real em dash (—) for a break in thought, and a real en dash
(–) for a range (pages 3–5, not pages 3-5) are typographer's marks that most visitors won't consciously
notice, but their absence reads as "nobody proofread this at the character level." This is a copy-editing
pass, not a design pass — the content needs an actual find-and-replace before shipping, not a font change.
- [DesignM.ag: Dashes, Quotes and Ligatures](http://designm.ag/typography/dashes-quotes-and-ligatures-typographic-best-practices/) —
  practitioner convention, long-standing, not contested.

**`text-wrap: balance` and `text-wrap: pretty`.** Headlines and short pull quotes look noticeably more
finished when their line lengths are balanced rather than left to default greedy wrapping, which can strand
one or two words alone on the last line (an orphan). `text-wrap: balance` is built for short content (6
lines or fewer in Chromium); `text-wrap: pretty` is the equivalent for body paragraphs, trading a slower
layout pass for fewer orphans. Both are supported in current Chrome, Safari, and Firefox as of late 2026,
with graceful fallback to normal wrap in anything older.
- [MDN: text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap) — a real, shipped CSS
  feature, essentially free to apply, no reason not to use it on headings.

**Icon weight consistency.** Every icon used on the same surface should share stroke width, corner
radius, and level of detail — mixing a 1.5px-stroke icon set with a 2px or filled one is immediately visible
as "assembled from two different icon packs," which is exactly what happens when icons get pulled
ad hoc from different sources during a build instead of chosen from one set up front.
- Practitioner convention (icon-system design guides), not research. Strength: self-evidently checkable —
  either every icon on a page matches or it doesn't.

**Shadow physics: one light source.** Every shadow on the page should point the same direction, as if lit
from one consistent source (conventionally, slightly above). Mixing a drop shadow that implies light from
the upper-left with another that implies light from directly above is a small inconsistency that reads as
"made at different times without checking." Layering a tight, low-opacity contact shadow with a softer,
larger ambient shadow (rather than one single hard shadow) is what makes elevation read as physical rather
than slapped on.
- [Josh Comeau: Designing Beautiful Shadows in CSS](https://www.joshwcomeau.com/css/designing-shadows/) —
  practitioner technique, widely adopted, not a study, but mechanically correct (it mimics how real ambient
  + direct light behaves).

**Border-radius nesting.** A rounded card holding a rounded button inside it looks correct only if the
inner radius is smaller than the outer one by roughly the padding between them (`inner = outer − gap`,
with some floor so very small elements aren't given a radius of zero). Using the same radius on both the
outer card and an inner element sitting flush against its edge makes the inner corner look like it's
colliding with the outer one rather than nesting inside it.
- Practitioner convention, same category as icon weight: easy to check, no research backing, but
  mechanically sound given how human vision reads concentric curves.

**Refactoring UI's framing, for all of the above.** Wathan and Schoger's general argument is that these
details come *after* hierarchy and layout are settled, not instead of them — "most interface problems are
hierarchy problems," and shadows/icons/micro-details are what make an already-correct layout feel finished,
not what fixes a layout that doesn't work yet. Their shadow-specific advice: shadows should be small and
nearly invisible, present enough to suggest elevation without being consciously noticed; a shadow so heavy
it's the first thing you see is usually covering for a surface that doesn't read as elevated through
contrast and spacing alone.
- [Adam Wathan & Steve Schoger: Refactoring UI](https://www.refactoringui.com/) — practitioner book, widely
  cited among frontend developers, opinion rather than research, but internally consistent and specific
  enough to be checkable.

## 2. The second-layer "generated site" tell list

`avoiding-the-ai-look.md` covers the tells visible from across the room: gradients, default fonts, uniform
cards, generic copy. Once those are fixed, a second layer of tells shows up on closer inspection — the ones
that survive a surface-level cleanup because they live in the execution, not the composition:

| Second-layer tell | What it looks like | The fix |
| --- | --- | --- |
| Metadata nobody finished | Default or missing `<title>`, meta description, alt text, favicon | Write real metadata for every page; this is boring, unglamorous work and it's exactly the part that gets skipped |
| Em dash density in copy | Several em dashes per paragraph, no other dash type, no commas doing the same job | Vary sentence structure; use a comma or period where a human editor would, not a dash as a default connector |
| Hedge words, no commitment | "may help," "could improve," emoji as bullet markers | State claims directly, with a real number or fact backing each one |
| Proof-free claims | No real screenshots, no named people, no verifiable specifics | Every claim should be checkable against something real on the page (see the "cover the logo" test already in `avoiding-the-ai-look.md`) |
| Code that's never been looked at twice | Accessibility and performance issues concentrated in auto-generated sections, inconsistent spacing units, unused CSS | Treat generated code as a first draft, not a final one — read every file before shipping it |
| Plastic imagery | Product or people photography that is slightly too smooth, too symmetrical, too evenly lit | Use real photography of the real product at a real angle, with real, uneven lighting |
| Uniform confidence everywhere | Every section asserts with the same weight; nothing admits a tradeoff or a limit | Real products have real constraints; naming one (shipping window, box size, a specific sourcing limit) reads as more credible than claiming no limits exist |

- [Utsubo: The "Built with AI" Tell — 12 Signals That Drop Trust (2026)](https://www.utsubo.com/blog/built-with-ai-trust-signals-2026) —
  practitioner/marketing-agency blog post, opinion, but it lines up with the same underlying idea as the
  research on prototypicality already cited in `avoiding-the-ai-look.md`: familiar structure is fine, but
  anything that signals *no decision was made* reads as synthetic. Treat this table as a checklist, not
  proof, same caveat as the first-layer tells.

## 3. Accessibility as craft

Most WCAG criteria are binary pass/fail and don't distinguish a polished site from a merely-compliant one.
A handful of 2.2-era criteria are different: they track almost exactly onto the difference between "checked
the box" and "actually cared," because they're easy to satisfy technically while still feeling bad, or easy
to skip while still passing an automated scanner.

**2.5.8 Target Size (Minimum) — Level AA, new in WCAG 2.2.** Pointer targets need to be at least 24×24 CSS
pixels, or have enough surrounding spacing that a 24px circle centered on the target doesn't overlap a
neighboring target. This is the AA floor; the older AAA version of the same idea (2.5.5) asks for 44×44.
Small icon-only buttons placed close together (a close "x" next to a tight row of filter chips, for
instance) are the most common place this gets missed, and it's invisible on a scan unless someone actually
tries to tap it on a phone.
- [W3C: Understanding Success Criterion 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) —
  normative standard, Level AA, directly testable.

**2.4.13 Focus Appearance — Level AAA.** A visible focus indicator must be at least as thick as a 2px
outline around the whole component and have at least 3:1 contrast against the unfocused state. This is AAA,
so it isn't a baseline requirement, but it's a good description of the difference between "there is a focus
ring" (checkbox-level compliance) and "the focus ring is actually easy to see" (craft). A thin 1px outline
in a color close to the background technically has *a* focus state; it fails this criterion and fails the
"can someone tabbing through actually tell where they are" test at the same time.
- [W3C: Understanding Success Criterion 2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) —
  normative standard, Level AAA.

**1.4.11 Non-text Contrast — Level AA.** Anything that isn't text but still needs to be seen — input
borders, focus rings, icons that carry meaning on their own (not decorative ones), toggle states, chart
lines — needs 3:1 contrast against its background. This is the criterion that catches the pale gray outline
on an input field that looks fine to the designer on a bright monitor and is nearly invisible to someone
with lower contrast sensitivity or in direct sunlight on a phone.
- [W3C: Understanding Success Criterion 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html) —
  normative standard (introduced in 2.1, still Level AA in 2.2).

**Reduced motion.** There isn't a single WCAG success criterion that simply says "respect
`prefers-reduced-motion`" — the relevant criterion, 2.3.3 Animation from Interactions, is Level AAA and
specifically about motion triggered by user interaction (as opposed to autoplay, which 2.2.2 covers at
Level A). In practice, honoring the `prefers-reduced-motion: reduce` media query is the standard way to
satisfy the intent of 2.3.3, and it's cheap: wrap any transform-heavy entrance or parallax effect in
`@media (prefers-reduced-motion: no-preference)` and provide a simple crossfade or instant-cut fallback
instead of simply deleting the motion. Up to a third of adults over 40 have some form of vestibular
sensitivity, which is the actual reason this matters beyond compliance.
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) —
  documents the mechanism; the vestibular-health rationale is widely repeated in accessibility literature
  but I did not verify the "35% of adults over 40" figure against a primary epidemiological source, so treat
  it as a plausible estimate, not a hard number.
- This is already implemented for the unboxing scene per `motion-and-scroll.md` rule 7; the point here is
  that it should extend to every transform-based entrance on the site, not just the hero scene.

**Why these four specifically.** Color contrast on *text* (1.4.3) is checked by every automated scanner and
gets fixed early almost everywhere. Target size, focus appearance, non-text contrast, and reduced motion are
the ones that survive a scanner pass because they require either measuring something (target size, contrast
ratios on non-text elements) or making a judgment call (is this focus ring actually visible, does this
motion need a reduced variant) that a human has to do on purpose. That's why they correlate with craft: they
are, specifically, the accessibility work that's easy to skip and hard to notice is missing until someone
who needs it hits the gap.
- This paragraph is my own synthesis of the four citations above, not itself a citation.

## Rules for Marlowby

1. Apply `font-variant-numeric: tabular-nums` to any number that updates or stacks in a column (prices,
   counts, a timer).
2. Run a real find-and-replace pass on all copy: straight quotes to curly quotes, hyphen-as-dash to real em
   dash (—) or en dash (–) as appropriate. Do this once, at the content layer, not per-component.
3. Apply `text-wrap: balance` to headings and pull quotes, `text-wrap: pretty` to body paragraphs, with
   plain `wrap` as the fallback.
4. Pick one icon set and one stroke weight for the whole site. Audit for any icon that doesn't match before
   shipping.
5. Pick one light direction for every shadow on the site. Use a two-layer shadow (tight contact + soft
   ambient) rather than one hard shadow, and keep shadows small enough that they read as elevation, not as
   a visible graphic.
6. When nesting rounded elements (a button inside a card), set the inner radius to roughly the outer radius
   minus the padding between them — never the same radius on both.
7. Before shipping, re-read every generated or scaffolded section of copy for em-dash density, hedge words
   ("may," "could," "seamless"), and any claim that isn't checkable against something real on the page.
8. Audit metadata per page: real `<title>`, real meta description, real alt text on every image. No
   defaults left in place.
9. Every tap target (icon buttons, chips, nav items) must be at least 24×24 CSS pixels, or have enough
   surrounding space to reach that effective size.
10. Focus rings must be clearly visible: at least a 2px-equivalent outline with real contrast against both
    light and dark backgrounds the site uses — check this on the actual palette, not just a Tailwind
    default ring color.
11. Any non-text UI element that carries meaning (input borders, toggle state, icon-only button) needs at
    least 3:1 contrast against its background — check this with a contrast tool, don't eyeball it on a
    bright monitor.
12. Wrap every transform-based entrance and the unboxing scene's motion in
    `prefers-reduced-motion: no-preference`, with a crossfade or instant-cut fallback — not a hard cut to
    nothing, and not skipped on any component added after the initial build.
