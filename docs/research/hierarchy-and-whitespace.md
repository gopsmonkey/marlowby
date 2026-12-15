# Hierarchy and whitespace

This file goes deep on the two things the site owner asked to actually learn: how visual hierarchy
is built, and how whitespace and density are controlled on purpose instead of by accident. It assumes
`visual-hierarchy.md` and `typography-and-layout.md` as background and does not repeat their line-length,
squint-test, or F-pattern summaries except where a new source adds depth those files do not have.

**Evidence legend**, used throughout: **[strong]** peer-reviewed or large-sample research with a traceable
original source. **[practitioner]** guidance from a named design organization or practitioner based on
their own testing or long observation, not an academic study. **[opinion]** a convention that is widely
followed but is really a design preference, not a finding. Anything that could not be traced to an actual
source is marked **[unverified, commonly repeated]** and is flagged rather than presented as fact.

---

## 1. Spatial grouping and proximity

### The law of proximity

Gestalt psychology's law of proximity says elements positioned close together read as one group, and
elements placed farther apart read as separate groups, regardless of whether the elements themselves are
similar. This goes back to Max Wertheimer's early-1920s work on perceptual organization, with Irvin Rock
and Stephen Palmer extending it later in the century **[strong, foundational and widely replicated]**.

- [Wikipedia: Principles of grouping](https://en.wikipedia.org/wiki/Principles_of_grouping)
- [IxDF: Gestalt Principles](https://ixdf.org/literature/topics/gestalt-principles)

The important part for a marketing site is *why* this works, not just that it does: grouping by proximity
happens pre-attentively, before a viewer consciously reads anything. A visitor does not have to think "these
three lines belong together." The spacing itself does that work. This is why proximity is the cheapest and
most honest grouping tool available: it needs no visual decoration to do its job.

### Common region (the thing that gets overused)

Stephen Palmer's 1992 work named a second, separate grouping principle: common region. Elements inside the
same bounded area (a box, a background tint, a card) are read as one group even if the spacing inside that
boundary is identical to the spacing between items that are *not* grouped. IxDF's own example is useful
because it is exactly the pattern that shows up on most template-feeling sites: a Facebook post's likes and
comments read as belonging to that post because they sit inside its boundary, not because they are spaced
differently from the next post's likes and comments **[practitioner summary of a named academic principle]**.

- [IxDF: Gestalt Principles (common region)](https://ixdf.org/literature/topics/gestalt-principles)
- [Wikipedia: Principles of grouping](https://en.wikipedia.org/wiki/Principles_of_grouping)

The reason this matters for a competition brief about "spacing, not borders or cards": common region is a
*real* grouping principle, not a myth. The problem is that it is the lazy version of grouping. A border or a
tinted card will group content even when the designer has not actually thought about rhythm, because the box
does the organizing instead of the spacing. That is why boxed, card-heavy layouts can look organized while
still having no real spatial hierarchy underneath: the cards hide the fact that the spacing inside them is
uniform and arbitrary. Proximity forces a designer to make an actual decision about how close is close.
Common region lets a designer skip that decision and lean on a rectangle instead.

**What this means in practice:** default to proximity. Reach for a border, rule line, or background tint only
when proximity alone cannot carry the grouping (for example, a pricing table where columns must stay legible
at a glance while scrolling past other content). On a page like Marlowby's home page or unboxing sequence,
every "this belongs with that" decision should be answerable by distance alone, before any box is drawn.

---

## 2. Whitespace: macro vs. micro, and the comprehension number that is not real

### Two different things called "whitespace"

- **Macro whitespace**: the space between sections, between a hero and the content below it, between distinct
  content blocks. This is what sets apart "this is a new topic" from "this is still the last topic."
- **Micro whitespace**: leading (line-height), letter spacing (tracking), padding inside a component, the gap
  between a label and its value. This is what makes a single block of content legible rather than clumped.

Both matter, but they do different jobs, and a page can get one right while getting the other wrong. A page
can have generous macro whitespace between sections (so it "feels" spacious) while still cramming micro
whitespace so tight inside each section that nothing in it is actually easy to read. That combination is
common on marketing sites that got an outside note to "add more whitespace" and respond by padding the outside
of a section without touching anything inside it.

### The "20% comprehension" number: traced, and it is false

This is the single most repeated whitespace statistic in web design writing, and it is worth being explicit
about why it should not be repeated again.

The claim, in its common form: "whitespace between paragraphs and in margins increases comprehension by
almost 20%," attributed to a study by Lin, 2004. UX researcher Carl Myhill traced this back to its root and
published what he found **[practitioner investigation, directly confirmed by the original author]**:

- The claim first appears in Galitz's 2007 interface design guide, which states: *"use of whitespace between
  paragraphs and in the left and right margins increased comprehension by almost 20% (Lin, 2004)"*.
- The actual Lin (2004) study tested 24 older adults, aged 62 to 80, comparing their retention across
  different hypertext presentation formats **in Chinese**. It was not a study about margins or paragraph
  spacing, and it did not produce a general comprehension figure about whitespace at all.
- When Myhill contacted Professor Lin directly and asked about the citation, Lin's reply was unambiguous:
  *"The said publication of mine has nothing to do with whitespace, not to mention the so-called increase of
  comprehension by 20%."*
- Myhill's conclusion: the number has been "laundered through secondary citation" for roughly two decades,
  because writers kept citing Galitz's summary of Lin instead of reading Lin.

- [Carl Myhill: "No, Lin (2004) did not discover that margins and white space increase comprehension by
  20%"](https://www.linkedin.com/pulse/lin-2004-did-discover-margins-white-space-increase-20-carl-myhill)

This is worth including in a competition entry specifically because getting it wrong (repeating "studies
show whitespace increases comprehension by 20%") is exactly the kind of unverified, laundered claim that a
judge checking sources would flag. The honest version is weaker but true: generous whitespace *can* help
comprehension and reduce the feeling of clutter, but there is no solid general-purpose percentage to cite for
it, and any citation you see for one is very likely built on the Lin/Galitz chain above.

### What whitespace research is actually solid

The defensible research on spacing is narrower and more specific than "more whitespace is better":

- Line-height (leading) and measure (line length) affect reading speed and comfort in ways that are
  independently tested and replicated; `typography-and-layout.md` already covers the character-count
  research (Bringhurst's 45-75 range, Baymard's 50-75ch testing) and that material is not repeated here.
- The Gestalt proximity research above **is** about spacing and grouping, and it is solid; it is just not
  phrased in terms of "comprehension percentage," it is phrased in terms of what a viewer perceives as one
  group versus two.

The honest summary for this brief: whitespace's real, defensible job is *organizing perception* (proximity,
common region) and *protecting legibility* (leading, measure). Treat any specific comprehension-boost
percentage attached to whitespace as unverified unless it names a study you can actually open and read.

---

## 3. Spacing systems: why a ratio beats arbitrary values

### The 4pt / 8pt grid: a real technical reason, not just a style preference

The reasoning for basing spacing on multiples of 4 or 8 is concrete and comes from how screens render at
different pixel densities, not from taste **[practitioner, but the underlying math is verifiable]**:

- Standard screens, Retina/2x displays, and 3x or 4x mobile displays all scale cleanly from a base-8 (or
  base-4) unit: 8 x 1, 1.5, 2, 3, 4 all land on whole pixels at common device scale factors.
- A base-10 value does not: 10 x 1.5 = 15, which lands on a half pixel at 1.5x scaling and has to be rounded,
  which is what produces the faint blur or inconsistent edge rendering designers sometimes notice without
  knowing why.
- The practical split used in most systems: 4pt for small, internal adjustments (icon padding, tight spacing
  inside a component) and 8pt for everything above that (gaps between components, section padding).

- [LS.Graphics: "Why 8pt Grid? The Math Behind Clean UI"](https://www.ls.graphics/ideas/why-8pt-grid-the-math-behind-clean-ui)

This is a constraint, not a design philosophy: it exists to stop a project from accumulating one-off values
like 13px, 18px, 22px that do not relate to each other and do not render identically across devices. It does
not by itself create hierarchy. A grid of allowed values is necessary but not sufficient; the next section is
what actually produces hierarchy from that grid.

### Modular scales: a ratio applied consistently, not a fixed list

A modular scale is a sequence of numbers generated by multiplying a base value by a chosen ratio repeatedly,
the same idea used for musical intervals, applied to type size or spacing instead of pitch
**[practitioner tool built directly on this reasoning]**:

- [Modularscale.com](https://www.modularscale.com/)

Common ratios, by name and value: minor third (1.2), major third (1.25), perfect fourth (1.333), augmented
fourth (1.414), perfect fifth (1.5), golden section (1.618). A base value times the ratio gives the next
step; that step times the ratio again gives the one after. The entire scale is controlled by exactly two
numbers (the base, and the ratio), which is the actual advantage over picking sizes by eye: changing the
feel of an entire system is one edit, not a search-and-replace across a dozen unrelated values.

**Why a ratio beats picking sizes by eye:** arbitrary spacing values (one gap at 18px, another at 22px,
another at 30px because "it looked right") have no relationship to each other, so a viewer's eye cannot learn
a pattern from them. A geometric step (each value roughly N times the last) is what produces a scale that
*feels* like it is accelerating, because each jump is proportionally bigger than the one before it, not just
additively bigger. That accelerating feel is exactly what makes "space above a new topic" read as clearly
bigger than "space inside that topic," instead of just a little bigger.

### Building a scale where the step size grows

Combine both ideas: pick values that land on the 4/8 grid (for clean rendering) that also approximate a
single ratio (for a scale that visibly accelerates). In practice this means rounding a pure geometric
sequence to the nearest 4 or 8, which is an honest compromise, not a contradiction: the ratio determines
*which* multiples of 4/8 to use, the grid determines that every value renders cleanly.

A sequence like 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192 is close to a 1.5 ratio (perfect fifth) once past
the smallest steps, while staying on 4pt/8pt values throughout. The ratio is what guarantees that the gap
between "space inside a card" (say, 16-24) and "space between sections" (say, 96+) is not just bigger, it is
multiple steps bigger, which is what actually reads as a different *kind* of space rather than more of the
same space.

---

## 4. Optical vs. mathematical spacing

### Overshoot: the clearest, most concrete example of "equal numbers look unequal"

Typography has a long-standing, well-documented fix for exactly the problem of equal measurements looking
unequal: overshoot **[strong, standard practice in type design with a specific documented magnitude]**.

- A round letterform (O, C) or a pointed one (A, V) that is drawn at *exactly* the same height as a flat
  letterform (X, H, I) looks visibly smaller, because the eye judges the visible mass of a shape, not its
  mathematical bounding box.
- The fix is to draw the round or pointed letter slightly taller (and slightly lower, past the baseline) than
  the flat letter it is meant to match. Typical magnitude: roughly 1-3% of cap height for a rounded letter
  like O, and closer to 5% for a pointed letter like A.
- This is optical compensation on purpose, not sloppy measurement. Forcing every letterform onto the exact
  same mathematical guideline is what makes rounded and pointed letters look short and makes a typeface feel
  mechanical.

- [Wikipedia: Overshoot (typography)](https://en.wikipedia.org/wiki/Overshoot_\(typography\))

### Why this generalizes past letterforms

The same perceptual gap between "measures the same" and "looks the same" shows up at every scale of a
layout, for the same reason: human perception of size and balance is shape-dependent, not ruler-dependent.
A few concrete places it shows up on a typical marketing page:

- A circular icon centered in the same box as a square icon will look slightly smaller even at identical
  pixel dimensions, for the same reason an O looks smaller than an H at equal height.
- Padding that is "equal" on all four sides of a text block rarely *looks* equal, because text has visual
  weight concentrated differently than a photo or a solid color fill does; a block of body text often needs
  a little more space above it than below it to look centered, because the cap height and ascenders create an
  optical top edge that sits lower than the literal top of the line box.
- A button's label rarely looks centered when it is mathematically centered, especially with an icon on one
  side; the icon's visual weight needs the text nudged slightly to compensate.

**Why "every padding is 24px" reads as machine-made:** a single fixed number, applied everywhere regardless
of what is inside the box, guarantees these optical mismatches never get corrected, because nobody ever looks
again once the number is set. It also removes the one signal (relative spacing) that a hierarchy needs to
work at all: if the padding around a hero headline and the padding around a footnote are both exactly 24px,
nothing about the spacing tells a viewer which one matters more. Uniform spacing is efficient to implement
and is often the first thing that makes a layout look templated, because templated tools (and inexperienced
use of design systems) default to one spacing token everywhere out of convenience, not judgment.

---

## 5. Density and information: when dense is correct, when generous is correct

There is no single correct density. The decision depends on who is reading, how often, and for what purpose
**[practitioner consensus, consistent across the sources checked]**:

- [NN/g: Information density topic page](https://www.nngroup.com/topic/information-density/)

High-density layouts (dashboards, data tables, trading screens) exist for repeat users who already know what
they are looking at and want to see as much of it as possible per screen, minimizing navigation and scrolling.
Low-density, generous layouts (marketing pages, editorial longform) exist for first-time or occasional
visitors who are being persuaded or told a story one idea at a time, where cramming more onto the screen
competes directly with getting any single idea to land.

The useful reframe for a marketing site specifically: **density is not the opposite of whitespace, it is the
opposite of disorder.** A dense interface can still have a clear hierarchy if size, contrast, position, and
spacing are used deliberately to show what matters first. A sparse interface can still feel disordered if its
generous whitespace is applied uniformly instead of being used to separate ideas. The failure mode on a
marketing site is almost never "too dense"; it is "evenly dense," meaning every block of content gets the
same amount of air regardless of whether it is the page's main point or a supporting detail.

**Practical takeaway for Marlowby:** this is a marketing/editorial site (a story about a service, not a
tool used daily by returning power users), so the default should be generous macro whitespace between
sections. The place density is earned is inside a single component that is explicitly comparison- or
reference-oriented (a pricing table, a plan comparison grid), where a visitor's goal shifts from "be told a
story" to "compare numbers quickly." Those components can and should be tighter internally than the sections
around them; that contrast (tight inside the table, generous around it) is itself a hierarchy signal, not a
contradiction of "add whitespace."

---

## 6. Scan patterns: what the research actually says, and where it gets over-applied

### The F-pattern, in NN/g's own words

The F-shaped scanning pattern comes from NN/g's 2006 eye-tracking study and has been retested since
**[strong for what it specifically claims, but the claim is narrower than it is usually quoted]**:

- [NN/g: "F-Shaped Pattern of Reading: Misunderstood, But Still
  Relevant"](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)

Fetching NN/g's own article directly surfaces the caveat that gets dropped nearly every time this pattern is
cited elsewhere: the F-pattern is not a universal law of how people read pages. NN/g states the pattern
specifically applies to users reading **unformatted** content with no subheadings or bullets, while trying to
be efficient rather than reading carefully. Their own framing is blunt: "good design can prevent F-shape
scanning." In other words, the F-pattern is what happens when a page gives a visitor nothing to scan *except*
raw text. It is a description of a failure mode, not a template to design toward.

### The actual taxonomy NN/g uses now: four patterns, and the one worth designing for

A more recent NN/g eye-tracking article breaks scanning into four distinct patterns, not just the F-shape
**[strong, directly fetched and quoted]**:

- [NN/g: "Text Scanning Patterns: Eyetracking Evidence"](https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/)

- **F-pattern**: happens "in the absence of subheadings and bullets," when users fixate on the start of lines
  and the top of the page because there is nothing else to orient on.
- **Spotted pattern**: users fixate on words that are visually distinct (links, bold, bullets) or that match
  a specific term they are hunting for.
- **Layer-cake pattern**: users scan mainly the headings and subheadings, skimming past the body text between
  them until a heading signals relevance, at which point they drop in and read. NN/g calls this "by far the
  most effective way in which users can scan pages," short of reading everything.
- **Commitment pattern**: users read nearly everything, because they are highly motivated (following
  instructions, studying, or deeply trusting the source). This gives the best comprehension but takes the
  most time, and a marketing page should not expect it.

The design implication is specific and actionable: visually distinct, well-written subheadings are what
produce the layer-cake pattern, which is the pattern worth designing toward on a page nobody is obligated to
read in full. A page that relies on the F-pattern being "handled" by left-aligning text has not actually
designed anything; it has just accepted the default failure mode NN/g describes.

### The Z-pattern: weaker footing, worth naming honestly

The Z-pattern (top-left to top-right, diagonal down, bottom-left to bottom-right) is repeated constantly in
design writing, particularly for simple, mostly-graphic pages with one CTA. It is worth being direct about
its evidence: it does not appear anywhere in NN/g's eye-tracking-based taxonomy above, which only lists F,
spotted, layer-cake, and commitment. That is a meaningful absence, not proof the Z-pattern is false, but it
means the Z-pattern's usual citation (implied eye-tracking support) does not hold up against NN/g's own
published results. Treat the Z-pattern as **[unverified, commonly repeated]**: a plausible description of how
a very sparse, mostly-visual layout with a single clear CTA might get scanned, but not something to cite as
"eye-tracking proven" the way the F-pattern legitimately can be.

**The caveat that matters most for this brief:** both the F- and Z-pattern conversations are entirely about
*text-heavy pages being scanned for words*. A page built mostly of large images, one clear CTA, and short
labels (which describes a lot of Marlowby's marketing pages) is not the situation either pattern was studied
under. For a page like that, the squint test and the focal-point rules in the next section matter more than
either scanning pattern, because the design problem is "what is seen first," not "in what order are the
words read."

---

## 7. Focal point: building one dominant element without making everything big

### The squint test, applied correctly

`visual-hierarchy.md` already cites NN/g's squint test (blur your vision; whatever still reads is what users
will see first). The deeper point worth adding here: the squint test is a *diagnostic*, not a design method.
It tells you whether a hierarchy exists; it does not tell you how to build one. Building one requires picking,
deliberately, which levers create dominance, and using exactly one of them hard enough that it wins.

### The levers, and why isolation is the cheapest one

The reliable levers for visual weight are size, contrast (against its background), color/saturation,
position, and isolation (surrounding space). The lever most relevant to a brief about whitespace control is
isolation, and it has real psychological backing: the Von Restorff effect, documented by Hedwig von Restorff
in 1933, found that an item which differs from a set of otherwise similar items is disproportionately more
likely to be noticed and remembered **[strong, a long-standing and widely replicated memory-research
finding]**.

- [Wikipedia: Von Restorff effect](https://en.wikipedia.org/wiki/Von_Restorff_effect)

The direct design consequence: an element does not need to be the biggest thing on the page to dominate it.
Surrounding one element with disproportionately more empty space than everything else around it makes that
element distinct from its neighbors by context, the same mechanism the Von Restorff effect describes, rather
than by raw size. This is the single most useful, most whitespace-specific tool in this entire document:
**isolation by space is a hierarchy tool, equal in strength to making something bigger, and it is free.**

### Why "make everything big" fails

Scaling up every competing element to make it "stand out" cancels itself out: if every card, every heading,
and every button is enlarged to compete for attention, nothing wins, because dominance is relative, not
absolute. A hierarchy is a *ranking*, and a ranking requires some things to visibly lose. The correct fix for
"nothing stands out" is almost never "make the important thing bigger"; it is "make everything else quieter,"
usually by giving the one dominant element more isolating space than its neighbors get, and by reducing the
weight (size, color saturation, contrast) of everything that is not supposed to lead.

---

## Concrete numeric rules for Marlowby

These are meant to be implemented directly, not interpreted. They assume the existing token names already in
`css/styles.css` (`--r-lg`, `--r-md`, `--r-sm`, `--gutter`, `--max`) and add a spacing scale, which does not
currently exist as a named system: the live CSS uses one-off values (`.cards { gap: 20px }`, `.grid12 { 
column-gap: 24px }`, `.section { padding: clamp(72px, 9vw, 120px) 0 }`) that do not relate to each other by
any ratio. That inconsistency is itself the most common hierarchy problem described in Section 4 above.

### The spacing scale (add as tokens, e.g. `--sp-1` through `--sp-10`)

| Token | Value | Approx. ratio to prior step |
|---|---|---|
| `--sp-1` | 4px | base |
| `--sp-2` | 8px | 2x |
| `--sp-3` | 12px | 1.5x |
| `--sp-4` | 16px | 1.33x |
| `--sp-5` | 24px | 1.5x |
| `--sp-6` | 32px | 1.33x |
| `--sp-7` | 48px | 1.5x |
| `--sp-8` | 64px | 1.33x |
| `--sp-9` | 96px | 1.5x |
| `--sp-10` | 128px | 1.33x |

This alternates close to 1.33 and 1.5 (perfect fourth / perfect fifth) rather than a single pure ratio,
because a pure geometric sequence from a 4px base does not land on clean 4/8 multiples at every step; this is
the rounding compromise described in Section 3. Every value stays on the 4pt grid. No value outside this list
should be used for spacing anywhere on the site; if a gap does not fit, round to the nearest token rather than
inventing a new number.

### Section rhythm: the rule that "above" must exceed "within"

- Space between items inside a tight group (icon + label, stat + its unit): `--sp-1` to `--sp-2` (4-8px).
- Space between related elements inside one component (card padding, gap between a heading and its one
  supporting line): `--sp-4` to `--sp-5` (16-24px).
- Space between distinct components inside the same subsection (between cards in a row, between a block of
  text and its CTA): `--sp-6` (32px).
- Space between a subsection's heading block and the content under it: `--sp-7` (48px).
- Space between subsections inside one page section: `--sp-8` (64px).
- Space between major page sections (replacing the current `clamp(72px, 9vw, 120px)`): `--sp-9` to `--sp-10`
  (96-128px), scaling up with viewport width via `clamp(96px, 9vw, 160px)` rather than starting as low as
  72px, so the smallest section gap is still clearly larger than the largest within-section gap (64px).

The concrete check for any page: find the largest spacing value used *inside* a section's content, and
confirm the space *above* that section is at least 1.5x that value. On Marlowby's current CSS, a 24px
`grid12` gap sitting under a 72px minimum section padding is only a 3x ratio at the low end of the clamp,
which is acceptable, but the 20px `.cards` gap and the 44px max `.tile` padding are not on the scale at all
and should be converted to `--sp-5` (24px) and `--sp-6` (32px) respectively.

### Measure caps

- Body copy: cap at 66ch, consistent with the typography doc's existing rule; do not widen this for any
  full-width text block.
- Lead paragraphs: cap at 52ch, which the current CSS already does (`.lead { max-width: 52ch }`); keep this
  number, it already matches the tighter end of the measure research.

### The ratio to standardize on

Use **1.5 (perfect fifth)** as the named ratio for the spacing scale, rounding to the nearest 4px multiple at
each step as shown in the table above. If new type sizes are added beyond the existing fixed `h1`/`h2`/`h3`
clamps, use **1.25 (major third)** for those, which keeps type increments smaller and more numerous than
spacing increments, matching how the two are actually used (many close type sizes, few widely-spaced layout
gaps).

### Optical corrections to apply by hand, not by formula

- Any circular or icon-based element placed next to a square or rectangular one at the "same" size should be
  nudged 2-4% larger, the same logic as letterform overshoot.
- A heading's padding box should carry slightly more space above the cap line than below the baseline when
  "centering" it against another element, because the visual top of a heading sits below its literal
  bounding box top.
- Never apply a single spacing token to every side of every box by default; check each box against its
  neighbor and adjust by eye within one token step (e.g. 24px vs. 32px) if the mathematically equal spacing
  looks unequal.

### Density rule for this site specifically

- Marketing and editorial sections (hero, story sections, the unboxing sequence): generous, following the
  section-rhythm numbers above. Default to more space, not less.
- Comparison or reference components only (plan/pricing tables, spec comparisons): allowed to use `--sp-2` to
  `--sp-3` (8-12px) internally, tighter than the marketing sections around them. The tightness itself should
  be visually bounded (one shared background tint or rule line for that component only), so the contrast
  between "tight inside the table" and "generous around the table" reads as intentional, not inconsistent.

---

## Summary of claims flagged as weak or unverifiable

For transparency: the following commonly repeated claims were checked against this research and are
deliberately **not** used as support anywhere above, because they could not be verified against a real
source during this research pass:

- Any specific percentage for "whitespace increases comprehension by X%" (the only traceable version of this
  claim, the 20% figure, is confirmed false by the study's own author; see Section 2).
- The Z-pattern as an eye-tracking-proven scanning behavior (absent from NN/g's own published taxonomy; see
  Section 6).
- Tufte's data-ink ratio as something NN/g's own information-density material currently discusses (checked
  directly against NN/g's information-density topic page; it was not present there, so it is omitted here
  rather than attributed to a source that does not actually say it).
