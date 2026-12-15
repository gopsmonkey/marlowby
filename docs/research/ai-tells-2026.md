# AI tells, 2026: the catalog

This supersedes [avoiding-the-ai-look.md](avoiding-the-ai-look.md). That file is a short checklist from four
practitioner posts. This file is deeper: more tells, more sources actually fetched, and a runnable detection
heuristic for every entry. Read the short file first for the one-paragraph framing (models produce the
statistical average of their training data). This file does not repeat that table; it replaces it.

## How this was built, and how to read the evidence labels

Every claim below traces to a page that was fetched and read, not to a search-engine snippet. Search result
summaries were used only to find candidate pages; nothing from a summary is asserted here unless the page
itself was then fetched and the claim confirmed in its text. Where a claim could not be confirmed this way,
it is either left out or marked **(unverified claim, cited as opinion)**.

Evidence strength, per the convention in [README.md](README.md):

- **Large-scale study**: one entry in this whole file qualifies (Graphite's AI-writing-tell corpus). It is not
  peer-reviewed, but it is a transparent, statistically-measured comparison at scale. Flagged where used.
- **Practitioner guidance**: a working designer or engineer describing a pattern they see repeatedly across
  real client or client-adjacent work, usually with a named fix.
- **Opinion/blog**: a single author's checklist, with no sample or methodology behind it. This is most of the
  "AI look" writing that exists, including most of what is cited here. Say so plainly: a blog post that lists
  twenty-one tells is twenty-one opinions that happen to agree with each other and with the Hacker News
  threads, not twenty-one measurements.
- **Crowd/opinion (forum)**: a Hacker News or similar thread. Multiple independent commenters converging on
  the same pattern is weaker than a study but stronger than one blogger; it is marked separately because HN
  threads also contain genuine disagreement, which is noted where it occurred.

One honest caveat before the catalog: several of the fetched blog posts (925studios, no-code.supply,
nxtlevelcode, ohhwells, detectvibecode, vibe0, checkvibe, saascity, hustletoai, 77labs, slopdar) are recent,
SEO-shaped posts on competitor-sounding domains with no named, checkable author. Some may themselves be
AI-assisted writing about AI-generated design, which is a small irony worth flagging rather than hiding. Their
claims are treated as opinion/blog regardless of how confidently they're written, and only the ones whose
specific, checkable detail (a CSS variable name, a file path, a concrete behavior) survived a read are used
below.

---

## (a) Layout and structure tells

### a1. The centered hero with a gradient blob behind it
Big centered H1, one-line subhead, two buttons side by side, soft purple-to-indigo glow behind the whole
stack. This is the single most-cited layout tell across every source fetched for this catalog.
- **Why it reads as machine-made**: it is the modal (most statistically common) hero layout in the training
  data for every current model, so an unconstrained prompt reaches for it first. It also happens to be the
  layout every landing-page builder's default template ships with, which reinforces the loop.
- **Fix**: break the symmetry once. Off-center the headline, or put the buttons at different visual weights,
  or replace the blob with the actual product.
- **Detection heuristic**: in the hero section's first screenful, check for `text-align: center` (or a
  flex/grid column with `align-items: center; justify-content: center`) on the heading wrapper AND a
  `radial-gradient` or `linear-gradient` background within 2 ancestor levels of that heading AND exactly two
  `<a>`/`<button>` siblings immediately after the subhead. All three together is the tell; any one alone is
  not.
- **Evidence**: opinion/blog, corroborated by crowd/opinion (HN 48504912, 46956964; dixi.agency; paralect).

### a2. Three identical feature cards: icon on top, two-word title, one filler sentence
- **Why**: triads read as "complete" to a model the way they read as rhetorically satisfying to a human
  copywriter (see copy section); three is also the easiest number to lay out in a 12-column grid without a
  remainder.
- **Fix**: use the real number of things you actually offer. If it's four, show four. Vary card content
  length so they aren't visually interchangeable.
- **Detection heuristic**: `grep` the DOM for 3 (or exactly 3) sibling elements sharing an identical class
  list, each containing one icon/svg element, one heading of the same tag, and one `<p>` within a ±15
  character length of the other two paragraphs. Near-identical child structure plus near-identical text
  length is the signal; three cards with genuinely different content lengths is not a tell.
- **Evidence**: opinion/blog + crowd/opinion (dixi.agency; ralabs.org; multiple HN threads).

### a3. Bento grid of equal-weight tiles used as "a modern layout"
- **Why**: the bento grid became a generic "make it look modern" default after widespread exposure (keynote
  decks, portfolio templates); a model reaches for it the way it reaches for the centered hero, regardless of
  whether the content actually has the asymmetric importance a bento grid is supposed to express.
- **Fix**: only use unequal tile sizes if the underlying content actually has unequal importance. If every
  tile matters the same amount, use a plain grid, not a bento grid pretending otherwise.
- **Detection heuristic**: CSS grid or flex-wrap container with 4+ children, check cell sizes; if a `bento`-
  shaped grid (mixed `grid-column`/`grid-row` spans) has all tiles containing the same three-part structure
  (icon, title, one sentence) copied from a1/a2, the asymmetric layout is cosmetic, not structural.
- **Evidence**: opinion/blog (dixi.agency, confirmed in fetch as one of its documented "giveaways").

### a4. Stats row with round, unverifiable numbers
"10x faster," "99.9% uptime," "10,000+ happy customers," laid out in 3-4 equal columns.
- **Why**: round numbers are the easiest plausible-sounding placeholder a model can generate without a real
  data source, and the column-of-stats layout is a cheap way to fill horizontal space that still looks like
  "proof."
- **Fix**: use your real numbers, including the unglamorous exact ones (not "10,000+" but the actual count),
  or remove the row.
- **Detection heuristic**: grep page text for the regex `\b(10x|99\.9%|100%|24/7|\d{1,3},?000\+)\b` appearing
  inside a repeated card/column structure. One hit isn't a tell; two or more of these specific round-number
  forms in one stats block is.
- **Evidence**: opinion/blog (dixi.agency).

### a5. Logo marquee with no customer story behind it
A horizontally scrolling (or static) row of "as seen in" / "trusted by" logos, none of which link anywhere or
pair with a named result.
- **Why**: borrowed credibility is cheap to generate (logos are easy assets to template) and expensive to
  verify, so it's a common filler block.
- **Fix**: either link each logo to a real case study/quote, or cut the row.
- **Detection heuristic**: a `<marquee>`-equivalent (CSS `animation: scroll` on a flex row of `<img>` tags)
  where none of the images are wrapped in an `<a>` and no adjacent element contains a named person, company
  result, or date.
- **Evidence**: opinion/blog (dixi.agency).

### a6. Cards nested inside cards ("nested card inception")
A bordered, shadowed, rounded container, inside another bordered, shadowed, rounded container, often three
levels deep for what is structurally one piece of content.
- **Why**: a model builds hierarchy the only way it reliably knows how to signal "this is a group": wrap it in
  a box. Done repeatedly, every level of nesting gets its own box, because the model has no persistent sense
  of how much visual weight has already been spent.
- **Fix**: use spacing, dividers, and type hierarchy to show grouping. Reserve a card/border for one level of
  containment, not three.
- **Detection heuristic**: walk the DOM for an element with `border-radius` + (`border` or `box-shadow`) whose
  parent, and whose parent's parent, both also carry `border-radius` + (`border` or `box-shadow`). Three in a
  row is the tell.
- **Evidence**: practitioner guidance (dev.to/alanwest #9) + opinion/blog (ralabs.org).

### a7. Colored stripe/bar on the edge of a rounded card used decoratively
A thin vertical or horizontal bar of brand color on one edge of a card, used on every card regardless of
whether that card represents an alert, a status, or just regular content.
- **Why**: the colored-edge-bar is an old convention for "pay attention, something is wrong/notable here." A
  model that has learned the visual shape of "alert box" reuses it as generic decoration, which empties the
  convention of meaning.
- **Fix**: reserve the colored edge for genuine status (warning, error, selected). Plain cards for plain
  content.
- **Detection heuristic**: grep CSS for `border-left: Npx solid var(--*)` (or `border-top`) applied to a class
  used on more than one card type in the stylesheet (i.e., the rule target isn't scoped to `.alert`/`.toast`/
  `.status-*`).
- **Evidence**: opinion/blog (paralect, tell #1).

### a8. A border drawn around every section, then around every item inside it
- **Why**: borders are a one-line way to "finish" a block visually, so a model that isn't sure a section
  reads as separate from its neighbor defaults to drawing a line around it, and then does the same at the
  next level down, producing a grid of boxes inside boxes inside boxes.
- **Fix**: use whitespace and a heading to separate sections. Add a border only where something needs to stand
  apart from a default state (a selected row, a focused input).
- **Detection heuristic**: count elements carrying a visible `border` (not just structural, e.g. `border: 0`
  resets) at both the section level and the card level within that section; if the ratio of "bordered
  elements" to "total visible content blocks" in a section exceeds roughly 1:1, borders are doing no work.
- **Evidence**: opinion/blog (paralect, tell #2).

### a9. Visual metaphors that need a caption to explain themselves
A decorative illustration or abstract shape next to a feature, with a label underneath explaining what it's
supposed to represent, because the image alone doesn't communicate it.
- **Why**: generating a specific, literal screenshot of the actual product is harder (and in a text-to-code
  pipeline, often impossible) than generating a generic illustrative shape, so the model substitutes
  abstraction and compensates with explanatory text.
- **Fix**: show the real product doing the real thing, or write the sentence and skip the illustration
  entirely.
- **Detection heuristic**: an `<svg>`/illustration element immediately followed by a text node whose content
  restates the feature name already given in the adjacent heading (string similarity check between the
  caption and the nearest `<h2>`/`<h3>` text).
- **Evidence**: opinion/blog (paralect, tell #12).

### a10. "Demos" made entirely of text
A features or "how it works" section that describes the product in three paragraphs instead of showing a
screenshot, GIF, or short clip of it.
- **Why**: describing a product in prose is something a text model can do unaided; rendering an accurate
  screenshot of a specific product's actual UI is not something the model that wrote the landing page can
  produce, so when no real asset was supplied, text fills the gap.
- **Fix**: use an actual screenshot, screen recording, or annotated product shot. If none exists yet, say so
  rather than describing around the hole.
- **Detection heuristic**: a "how it works" or "features" section with zero `<img>`, `<video>`, or `<canvas>`
  elements and three or more paragraphs of prose in its place.
- **Evidence**: opinion/blog (paralect, tell #13).

### a11. Frosted-glass ("glassmorphism") cards used as a default surface
`backdrop-filter: blur(...)` plus translucent background on cards that have no actual content behind them to
blur.
- **Why**: it reads as "premium" in isolation (it was fashionable in app UI around 2020-2021) and is a single
  CSS property to apply everywhere, so it gets applied everywhere, including on opaque backgrounds where it
  does nothing but cost a paint operation.
- **Fix**: use blur only where something genuinely overlaps content behind it (a sticky header over scrolling
  content). Flat, opaque surfaces elsewhere.
- **Detection heuristic**: grep CSS for `backdrop-filter: blur(` and check whether the element's parent stack
  actually has layered content behind it (another positioned element with `z-index` lower and overlapping
  bounds); blur with nothing behind it to blur is the tell.
- **Evidence**: opinion/blog (paralect #14; dixi.agency confirms "frosted-glass cards with backdrop blur" as a
  measured giveaway) + opinion/blog (ralabs.org).

### a12. Missing unhappy-path states: empty, loading, partial-failure, permission-denied
The hero, the happy-path demo, and the pricing table exist; nothing exists for "you have no items yet,"
"this failed," or "you don't have access."
- **Why**: a prompt that says "build the dashboard" gets you the dashboard with sample data in it. Nobody
  asked for the empty state, so a model (and often a human working quickly) skips it.
- **Fix**: design the empty, loading, and error states as deliberately as the happy path, with specific,
  human copy, not a generic spinner or "No items."
- **Detection heuristic**: for any component that renders a list/table from data, check whether the
  surrounding code/markup has a conditional branch for zero-length data, a loading indicator tied to a real
  fetch state, and an error branch. Absence of all three in a data-backed component is the tell; this one is
  closer to a code-review check than a markup grep.
- **Evidence**: opinion/blog (ralabs.org) + practitioner guidance (dev.to/alanwest, "meaningless loading
  spinner" entry, which notes a three-dot bounce for forty seconds tells the user nothing).

### a13. A layout that only holds together at the exact demo viewport
Content that looks fine at the screenshot's width and breaks (overlapping, overflowing, or orphaned text) at
real device widths.
- **Why**: a model (or a developer working from a model's output without testing) checks the result at one
  size, usually the preview pane's default, and ships it.
- **Fix**: test at actual breakpoints users hit: roughly 375, 768, 1280, 1440.
- **Detection heuristic**: resize the real rendered page (not a static screenshot) to 375px and 768px widths
  and check for horizontal scroll, clipped text (`overflow: hidden` cutting off visible content), or elements
  overlapping the nav. This one needs a browser, not a grep; it is a dynamic, not static, check.
- **Evidence**: opinion/blog (ralabs.org).

---

## (b) Typography tells

### b1. Inter (or Geist, or Roboto, or "the system sans") as the only typeface, untuned
- **Why**: Inter ships as the default in most component libraries and starter kits (including shadcn's default
  stack), so it is the path of least resistance for both the model and the many templates it was trained on.
  Using it isn't itself wrong; using it with default tracking/leading and no companion display face is the
  tell, because it signals nobody made a typographic decision at all.
- **Fix**: pick a deliberate pairing (a display face for headings, a body face, or one face used with tuned
  tracking/leading), or use Inter but adjust its defaults with intent.
- **Detection heuristic**: grep CSS/`font-family` declarations across the stylesheet; if the entire site uses
  one `font-family` value with no `letter-spacing` or custom `line-height` override anywhere, that is the
  tell. A site using Inter *with* explicit tracking/leading adjustments or a paired display face is not.
- **Evidence**: practitioner guidance + crowd/opinion, cited across nearly every source fetched (sailop,
  dixi.agency, superdesign.dev, multiple HN threads).

### b2. Gradient-filled headline text (one or two words rendered in a color gradient via `background-clip: text`)
- **Why**: it is a single CSS trick (`background: linear-gradient(...); -webkit-background-clip: text; color:
  transparent;`) that reliably reads as "techy" without requiring any actual typographic skill, so it is
  heavily represented in starter templates and therefore in model output.
- **Fix**: use color with meaning (the one actionable word, in your real brand color, solid) or don't use it
  at all.
- **Detection heuristic**: grep CSS for `background-clip: text` or `-webkit-background-clip: text` combined
  with `color: transparent` and a `linear-gradient`/`radial-gradient` background value.
- **Evidence**: opinion/blog (dixi.agency measured "single gradient words in headlines" as a giveaway; funboy322's
  scanner specifically flags "gradient-filled headline text" as a code-detectable tell).

### b3. A slanted/italic serif accent word dropped into an otherwise sans-serif headline for "elegance"
Example pattern: a bold sans-serif headline with one word set in an italic serif face (Instrument Serif is the
specific face named repeatedly in the sources below) to signal taste.
- **Why**: it is a cheap, template-level way to signal "considered typography" without the harder work of an
  actual type system; because it is cheap, it's heavily reused, and reuse is exactly what strips a device of
  its intended effect.
- **Fix**: emphasize by weight, size, or color within one typeface family, or commit to a real second
  typeface used consistently (not once, decoratively).
- **Detection heuristic**: grep HTML for a `<span>`/`<em>` with an inline `font-family` or a utility class
  (e.g. `font-serif italic`) wrapping fewer than 3 words inside an `<h1>`/`<h2>` that is otherwise sans-serif.
- **Evidence**: opinion/blog (ralabs.org, which names Instrument Serif specifically as "placeholder elegance";
  paralect #3 independently names "colored italic text for accent" as the same pattern).

### b4. An all-caps, letter-tracked "eyebrow" label above every section heading
Small label like "FEATURES" or "WHY US" sitting above an `<h2>` that already says the same thing in plain
words.
- **Why**: eyebrows are a real typographic device for adding context a heading can't carry alone (a date, a
  category). Used above every single heading regardless of whether there's anything to add, it becomes
  decoration mimicking structure.
- **Fix**: delete the eyebrow unless it adds information the heading doesn't already have.
- **Detection heuristic**: grep for a small-caps/uppercase text node (`text-transform: uppercase` with a
  smaller `font-size` than the following heading) immediately preceding an `<h2>`/`<h3>` more than twice on
  one page, where the eyebrow text is a near-synonym of the heading text that follows it.
- **Evidence**: opinion/blog (paralect #4) + crowd/opinion (HN 50783703 names "eyebrow text" explicitly in the
  LLM-UI-smells discussion).

### b5. Monospace font applied to labels or inputs on a non-developer product
Form labels, price tags, or nav items set in a monospace face to look "technical."
- **Why**: monospace reads as "engineering-grade" by association (terminals, code editors), so it's used to
  borrow that credibility even on products with nothing to do with code.
- **Fix**: reserve monospace for things that are actually code or actually need fixed-width alignment (prices
  in a table, for instance, can legitimately want it; a nav label does not).
- **Detection heuristic**: grep CSS for `font-family: monospace` (or a named mono stack like `ui-monospace`,
  `'SF Mono'`, `'JetBrains Mono'`) applied to selectors that aren't `<code>`, `<pre>`, or a class clearly
  scoped to code display.
- **Evidence**: opinion/blog (paralect #6).

### b6. Numbers spelled out as words in body copy where a digit would scan faster
"Join over ten thousand subscribers" instead of "Join over 10,000 subscribers."
- **Why**: this is a generic prose-style default (many style guides for formal writing prefer spelled-out
  numbers below a threshold), applied without noticing that a landing page is scanned, not read, and digits
  are what a scanning eye catches.
- **Fix**: use numerals for anything a visitor would scan for (prices, counts, dates).
- **Detection heuristic**: regex the visible text for spelled-out number words (`\b(one|two|three|four|five|
  ten|hundred|thousand)\b`) inside elements that also contain a currency symbol or the word "subscribers,"
  "customers," "members," etc. nearby.
- **Evidence**: opinion/blog (paralect #7).

### b7. Second-order: monospace body copy as the new "terminal" look
Once the purple gradient and Inter-everywhere look were called out often enough to get fixed, a newer default
appeared: setting *body paragraphs*, not just labels, in a monospace face, so the whole page reads like a
terminal window.
- **Why**: this is a direct substitution. The underlying problem (the model reaches for one "safe, distinctive"
  choice instead of a considered one) didn't change; only which choice counts as safe changed, once the old
  safe choice became recognizable.
- **Fix**: the same fix as b1/b5: a real typographic decision, not a different single-move substitute.
- **Detection heuristic**: grep CSS for `font-family: monospace` (or a named mono stack) applied to `body`,
  `p`, or a global text class, not scoped to code.
- **Evidence**: opinion/blog (solodesign.cc, explicitly framed as a second-order tell that replaced the first
  wave once it was named).

### b8. Second-order: an expressive display/serif face, or italics, used for emphasis the content never earned
A long-form serif headline, or italics scattered through body copy, applied as a stylistic flourish rather
than to mark something that's actually different in kind (a quote, a term of art).
- **Why**: once "Inter for everything, no decisions" got called out, the overcorrection is "use an expressive
  face everywhere," which is a different flavor of not thinking about it: the typeface choice still isn't
  tied to what the content needs.
- **Fix**: italics and display faces should mark something (a quotation, a contrast, a single genuinely
  important phrase), once, not as ambient texture.
- **Detection heuristic**: count `<em>`/`font-style: italic` occurrences per 500 words of body copy; more than
  2-3 outside of actual quotations is a flag for "decorative, not semantic" emphasis.
- **Evidence**: opinion/blog (solodesign.cc).

---

## (c) Color and surface tells

### c1. The purple-to-blue/indigo gradient, on the hero, a button, or an icon accent
This is the most frequently named tell across every single source fetched for this file, bar none.
- **Why**: `bg-indigo-500` and its gradient neighbors are Tailwind defaults that show up in nearly every
  tutorial, starter kit, and component-library example a model was trained on; it is the statistical center
  of "web app background color" the same way beige is the statistical center of "neutral wall paint."
- **Fix**: derive the palette from something real (your logo, your product's actual packaging, a photograph
  you control), and use the accent color only where it marks an action or a state.
- **Detection heuristic**: grep CSS/Tailwind class lists for `indigo-` or `violet-` or `purple-` utility
  classes, or raw hue values in the 240-280deg range in any `linear-gradient`/`radial-gradient` declaration,
  especially stacked with a second stop in the 200-230deg (blue) range.
- **Evidence**: opinion/blog + crowd/opinion, essentially unanimous (dixi.agency, sailop, funboy322, paralect
  #20, superdesign.dev, multiple HN threads).

### c2. Untouched shadcn/ui default design tokens
The specific CSS custom properties shadcn's `init` writes into `globals.css` and never gets edited: `--
background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--accent`, `--destructive`, `--muted`,
`--border`, `--input`, `--ring`, built on a slate (`slate-50` through `slate-950`) scale, with a default
corner radius of `0.625rem` and `rounded-lg` applied everywhere.
- **Why**: shadcn ships as copy-pasted source, not an installed dependency, specifically so an agent can drop
  components straight into a project; the tokens are the literal lines of a template, so leaving them
  unedited is the single most mechanical, most detectable form of "didn't make a design decision."
- **Fix**: edit the token values in the CSS file before building on top of them. Everything downstream
  inherits automatically once you do.
- **Detection heuristic**: grep the project's CSS for the exact variable names `--background`, `--primary`,
  `--primary-foreground`, `--card`, `--muted`, `--destructive`, `--ring` all present together with HSL values
  matching shadcn's documented defaults (e.g. `--background: 0 0% 100%;` and `--foreground: 222.2 84% 4.9%;`
  in light mode). All of them present with stock values is close to a fingerprint, not a style preference.
- **Evidence**: practitioner guidance (sailop.com, which lists the exact variable names, slate scale, `cn()`
  utility import pattern, `rounded-lg` radius, and Lucide icon stroke width of 1.5-2px as the fingerprint set).

### c3. Dark background with glowing, blurred color blobs as ambient decoration
A near-black section with one or two large, heavily blurred circles of saturated color floating behind the
content, doing nothing but filling negative space.
- **Why**: it's a fast way to make a plain dark section look "designed" without actually composing anything;
  one CSS blur + one positioned div, repeated.
- **Fix**: let dark sections be dark, or let the glow mark something (a focal callout), not the whole
  background.
- **Detection heuristic**: grep CSS for an absolutely positioned element with `filter: blur(` set to a large
  value (60px+) and a saturated background color, inside a parent with a dark (`#0` to `#222`-range)
  background.
- **Evidence**: opinion/blog (dixi.agency, a measured giveaway in its fingerprint list).

### c4. Light gray text on a white background, below readable contrast
Secondary copy, captions, and metadata set in a gray light enough to fail WCAG contrast minimums.
- **Why**: light gray reads as "quiet, secondary, not shouting" in isolation, so it gets reached for anywhere
  text isn't the main point, without checking whether it's still legible, especially outdoors or on a dim
  screen.
- **Fix**: keep body text at or above 4.5:1 contrast against its background; reserve low contrast for text a
  user is meant to be able to skip entirely, and even then don't drop much below 3:1.
- **Detection heuristic**: for any text node, compute the contrast ratio between its resolved `color` and its
  effective background; flag anything below 4.5:1 for body-sized text (under ~18px) or 3:1 for large text.
  This is the one tell in this file with an objective, standards-based pass/fail (WCAG 2.1 SC 1.4.3), not
  just an aesthetic opinion.
- **Evidence**: opinion/blog (paralect #16) backed by a real accessibility standard, not just taste.

### c5. Colored badges and status dots that don't map to any explained meaning
A green dot here, a blue pill there, a yellow badge somewhere else, with no legend and no single place that
says what the colors mean.
- **Why**: badges and dots are a fast way to add visual "aliveness" to a layout; without a defined meaning
  behind each color, they're applied for texture, not information.
- **Fix**: define what each badge color means once, use it consistently, and only show a badge when there's
  something to report (don't badge a permanently-true state).
- **Detection heuristic**: count distinct background colors used across elements matching a "badge" pattern
  (small, rounded, short text) on one page; if there are 3+ distinct hues and no shared legend/key element
  on the page, the mapping is undefined.
- **Evidence**: opinion/blog (paralect #5) + practitioner guidance (dev.to/alanwest, "fake status badges," which
  specifically argues a perpetual, unchanging state should carry no badge at all).

### c6. Glow, neon, and grid lines overused on dark sections
Grid-pattern backgrounds, neon outlines on buttons, text-shadow "glow" effects, applied broadly rather than to
one focal element.
- **Why**: each effect individually reads as "premium tech product" (SaaS marketing sites popularized this
  look around 2022-2023), so a model trained on that era's templates reproduces it as the default "modern
  tech site" texture.
- **Fix**: pick at most one of these effects, apply it to the one thing that should draw the eye, and leave
  everything else plain.
- **Detection heuristic**: grep CSS for `background-image` with a repeating grid pattern (SVG grid or
  `linear-gradient` stripes) co-occurring with `box-shadow`/`text-shadow` using a saturated color and a blur
  radius, on 3+ distinct elements on one page.
- **Evidence**: opinion/blog (paralect #21).

### c7. Second-order: ban the indigo gradient, the model (or the agent copying its habits) reaches for emerald green instead
Once a project's instructions explicitly forbid purple/indigo, the next "safe, distinctive, inoffensive"
accent color that shows up is a specific shade of emerald/green, used the same decorative way the indigo was.
- **Why**: the underlying mechanism (reach for the statistically safest option available) didn't change; only
  the option at the top of the list changed once the previous one got blocked. This is evidence the fix needs
  to be "make an actual color decision," not "avoid this one specific color."
- **Fix**: don't fix a color, fix the process: derive the palette from something real and specific to the
  product, so there's no "next safest default" to fall into.
- **Detection heuristic**: no static heuristic beyond c1's, applied to green/emerald hue ranges (roughly
  140-160deg) instead of indigo/violet; the real signal is contextual (a project whose instructions explicitly
  forbid one color family and then shows heavy, unexplained reliance on a different single accent).
- **Evidence**: opinion/blog (solodesign.cc).

### c8. Second-order "tasteful" palette swaps: cream + terracotta, or near-black + one acid accent
Once bright gradients got called out, a fashionable-opposite default emerged: a warm, muted, "considered"
palette (cream background, terracotta or rust accent) or a high-contrast monochrome with one acid-green or
vermilion highlight, applied just as unthinkingly as the gradient it replaced.
- **Why**: this is the clearest statement of the "second-order tell" idea in the whole catalog: a cliché
  swapped for its fashionable opposite is still a cliché, because the decision-making process (reach for a
  known-safe combination rather than deriving one from the product) never changed.
- **Fix**: the palette must come from something specific to the brand (a real material, a real photograph, a
  logo), not from "what currently reads as tasteful to people who are tired of purple gradients."
- **Detection heuristic**: no reliable static grep distinguishes an intentional cream/terracotta brand
  identity from a reflexive one; this one needs the same question asked of every choice: does this color
  value trace to something specific about *this* product, or would it look equally at home on a
  dozen unrelated sites launched the same month?
- **Evidence**: opinion/blog, named directly in the repository description for a design-audit tool built to
  catch exactly this pattern (github.com/funboy322/avoid-ai-design, whose own description names "the
  'tasteful' defaults (cream + terracotta, mono chrome)" as a known second-wave pattern it scans for).

---

## (d) Copy and content tells

Most of this section comes from a single comprehensive practitioner reference (a copywriting-skill file on
GitHub) plus one genuinely large-scale study. The reference file is opinion/blog-tier (one author's working
list, no measurement behind individual entries); the study is flagged separately where it applies.

### d1. Banned/generic marketing phrases
"Unlock the power of," "take X to the next level," "the future of X is here," "built for teams who move
fast," "everything you need," "effortless," "game-changer," "say goodbye to X, say hello to Y."
- **Why**: these phrases are generically true of almost any product, which is exactly why they're
  statistically common across marketing copy in general, AI-written or not; a model trained on marketing copy
  reproduces the median phrase, and the median marketing phrase says nothing specific.
- **Fix**: the "cover the logo" test from the existing checklist still applies: if the sentence would read
  equally true with a different product's name substituted in, rewrite it with a number, a name, or a
  specific mechanism only this product has.
- **Detection heuristic**: grep visible copy for a maintained phrase list (`unlock the power of`, `take .* to
  the next level`, `seamless(ly)?`, `effortless(ly)?`, `game.changer`, `all.in.one`, `the future of .* is
  here`). Two or more hits on one landing page is a strong flag.
- **Evidence**: opinion/blog (github.com/coreyhaines31/marketingskills).

### d2. Banned vocabulary ("AI words")
delve, tapestry, testament, realm, embark, beacon, multifaceted, paradigm, synergy, myriad, plethora,
meticulous, intricate, utilize, leverage (as a verb), supercharge, turbocharge, "ever-evolving landscape,"
"plays a crucial role," plus a longer capped list: seamless, robust, streamline, empower, elevate, harness,
foster, enhance, optimize, cutting-edge, revolutionary, transformative, holistic, comprehensive, pivotal,
next-level, world-class, ecosystem, journey.
- **Why**: these words cluster because they're abstract enough to apply to anything and carry positive
  connotation without specific content; they are disproportionately represented in AI output largely because
  they're disproportionately represented in the corporate/marketing training data AI output draws from.
- **Fix**: replace each with a concrete noun or verb specific to what the product actually does.
- **Detection heuristic**: grep for the word list above (case-insensitive, word-boundary matched); flag a
  page at 2+ distinct hits from the "banned" tier, or any single hit from the stricter list (delve, tapestry,
  testament, realm, embark, beacon, synergy, myriad, plethora).
- **Evidence**: opinion/blog (github.com/coreyhaines31/marketingskills).

### d3. Sentence-level structural tics
Specifically named, reproducible patterns:
- **Contrast Reveal**: "Not X. Y." ("Not because they're bad. Because each one needs a developer.")
- **Negation List**: "No X, no Y, no Z" (almost always exactly three negated items).
- **Trailing Pile-On**: a complete sentence, comma, then an "-ing" clause tacked on ("...syncs automatically,
  ensuring nothing slips through").
- **Rhetorical Question Then Answer**: "The result? 3x faster onboarding."
- **Colon Reveal**: "The best part: it learns."
- **Fragment Drumbeat**: stacked sentence fragments for punch ("Simple. Fast. Done.")
- **Reflexive Threes**: everything grouped in exactly three, as a reflex rather than a choice ("fast, secure,
  and scalable").
- **Why**: each of these is a legitimate rhetorical device used sparingly by human writers; the tell isn't the
  device existing, it's the device appearing multiple times per page as a reflex rather than a considered
  choice, because a model reproduces the shape of persuasive writing more reliably than it reproduces
  judgment about when persuasion needs that particular shape.
- **Fix**: use at most one of these devices per section, and only where the content actually earns the
  emphasis.
- **Detection heuristic**: regex scan of body copy for the Contrast Reveal (`Not .*\. [A-Z][^.]*\.`), Negation
  List (`\bno [a-z]+,\s*no [a-z]+,\s*(and\s+)?no [a-z]+\b`), and Colon Reveal (a sentence ending in a colon
  followed by a short clause) patterns; count occurrences per page, flag 3+.
- **Evidence**: opinion/blog (github.com/coreyhaines31/marketingskills).

### d4. Em dash overuse, with a documented model-version caveat
The single most repeated individual claim across every "spot the AI text" source: count em dashes, more than
a few per page/article is a flag.
- **Why/caveat**: a genuinely large-scale study (Graphite, comparing 10,000 pre-2022 human articles against
  90,000 articles generated by nine different model families on matched topics) found this isn't stable
  across models or versions. In that study, one model (GPT-6 Astra, called out by name in the fetched page)
  had an em-dash rate 88% *below* the human baseline, the opposite direction from the popular claim. The
  same study found other, less-discussed tells were far more reliable within specific models (one phrase
  pattern on Claude Opus 5 appeared 105x as often as in human writing; Gemini used intensifiers 13x as often
  as human writers). The practical lesson: a static "count the em dashes" rule expires as models update; a
  rule built on this project's own writing patterns (banning the device outright, as this project's house
  rule already does) is more durable than trying to detect someone else's usage rate.
- **Fix**: for this project specifically, the house rule (no em dashes) sidesteps the whole debate.
- **Detection heuristic**: `grep -cP "\x{2014}"` (the em dash character, Unicode code point 2014 hex) across
  copy files; nonzero is a violation of this project's own house rule regardless of what it implies about AI
  authorship.
- **Evidence**: large-scale study for the caveat (graphite.io/research/ai-tells, methodology: topically-
  matched corpus, Cohen's d and Jensen-Shannon divergence used as statistical measures, scope limited to
  long-form article text, not landing-page copy specifically); opinion/blog for the popular "count the em
  dashes" claim itself (github.com/coreyhaines31/marketingskills, and nearly every other source touching
  copy).

### d5. Fabricated or unverifiable social proof
Testimonials attributed to "Sarah M., CEO" with no company name, stock headshot, or means of verification;
review counts and satisfaction percentages with no linked source.
- **Why**: a model asked to fill a testimonials section with no real customer data available will generate
  plausible-sounding names and quotes, because a blank section looks worse to a quick glance than a filled
  one, even if the fill is fake.
- **Fix**: use real names, real roles, real companies, and a real photo, or cut the section until you have
  them. Every number on the page should be one you could show your source for if asked.
- **Detection heuristic**: grep testimonial blocks for a name pattern of `First Lastinitial\.` (e.g. `Sarah
  M\.`) with no accompanying company name, and no `<img>` with a `src` pointing to anything other than a
  generic avatar service or placeholder path.
- **Evidence**: opinion/blog (paralect #19) + crowd/opinion (HN 49024805, where "trusted by 10,000+
  professionals" contradicted by actual traffic was raised as a specific trust-breaking pattern) +
  practitioner guidance (dev.to/vishall, which also raises that fabricated reviews can run afoul of the FTC's
  rule against fake/unsubstantiated reviews, effective October 2024; that regulatory detail is the article's
  claim, not independently checked here against the FTC's own text, so treat the legal specifics as the
  source's assertion, not this file's verification).

### d6. Leftover placeholder/default metadata
`<title>Create Next App</title>`, a meta description reading "Generated by create next app," an unmodified
framework favicon (the Next.js triangle, the Vite logo, the Create React App spinning logo).
- **Why**: these are the literal defaults a scaffolding tool writes on first run; shipping them unchanged
  means nobody opened `index.html`/the root layout file at all before deploying.
- **Fix**: write a real title, description, and favicon before shipping, every time, regardless of how the
  project was scaffolded.
- **Detection heuristic**: view-source (or fetch the raw HTML) and grep `<title>` and
  `<meta name="description">` for the literal strings "Create Next App," "Vite + React," "React App," or a
  description field that's empty or contains the word "Generated."
- **Evidence**: practitioner guidance/opinion-blog (detectvibecode.com, specifically calling out default
  framework titles, placeholder descriptions, and unmodified favicons as detection signals).

### d7. Second-generation copy tells (what shows up once the obvious ones are banned)
- **Wisdom-Shaped Sentences**: a short, aphorism-style line with no actual content ("Great tools get out of
  the way").
- **Performed Cleverness**: a wordplay-driven tagline standing in for a real value proposition ("Your inbox,
  minus the noise").
- **Perfect Balance**: every section of the page is suspiciously identical in length and structure, as if
  written to a template rather than to what each section actually needed to say.
- **Omniscient Casual**: a relaxed, confident voice that always seems to already know the answer to every
  question a reader might have, without ever sounding like it had to find anything out.
- **Reflexive Specificity**: suspiciously round or suspiciously neat statistics and anecdotes used to simulate
  the texture of real detail without being checkable ("Our beta user cut onboarding from 14 days to 2").
- **Why**: once the obvious tells (banned words, obvious rule-of-three, em dashes) are filtered out of a
  prompt or a review pass, the underlying tendency (produce the statistically safest, most broadly-pleasing
  version of a sentence) doesn't go away; it just surfaces as subtler versions of the same thing.
- **Fix**: the test that catches all five is the same one: could this specific sentence have been written
  about a different, unrelated product with a word swap? If yes, it's still generic, no matter how clever it
  sounds.
- **Detection heuristic**: no reliable grep; this category is explicitly the one that resists static
  detection and needs a human read, which is itself worth stating plainly in a catalog that's otherwise full
  of runnable checks.
- **Evidence**: opinion/blog (github.com/coreyhaines31/marketingskills, its own "second-generation tells"
  section, explicitly framed as what's left once the first-generation list is filtered out).

---

## (e) Motion tells

### e1. Decorative pulse/blink/bounce with nothing to report
A "Live" badge with a pulsing dot that pulses forever and never changes state; a bouncing arrow; a blinking
cursor with no actual text being typed.
- **Why**: a continuous, low-cost CSS animation (`animation: pulse 2s infinite`) is an easy way to make a
  static page feel "alive," independent of whether anything is actually happening that the animation should
  be reporting.
- **Fix**: animate a state change (something happened), not a resting state (nothing is happening and the
  badge is lying about that).
- **Detection heuristic**: grep CSS for `animation:.*infinite` applied to an element whose text content never
  changes across the session (a badge/dot with static sibling text), i.e. motion with no corresponding state
  transition in the surrounding markup/JS.
- **Evidence**: opinion/blog (paralect #17) + practitioner guidance (dev.to/alanwest, "fake status badges,"
  which argues a badge for a permanently-true state shouldn't exist, let alone animate).

### e2. Heavy fade-in/slide-up entrance animation applied to every block, including above the fold
Every section, as it scrolls into view (or even on initial page load, before any scrolling happens),
fades/slides in with the same easing and duration.
- **Why**: a single reusable "reveal on scroll" utility is easy to wire up once and apply everywhere, so it
  gets applied everywhere, including the hero, where it actively delays the first thing a visitor needs to
  read.
- **Fix**: don't animate content the user should see immediately (above the fold). Where you do animate on
  scroll, vary the timing by how far the element has to travel, and keep it well under 300ms for anything
  blocking content legibility.
- **Detection heuristic**: grep for a shared animation/intersection-observer utility class (commonly
  something like `.fade-in`, `.reveal`, `data-aos="fade-up"`) applied to more than 5 distinct sections on one
  page, including the hero/first section.
- **Evidence**: opinion/blog (paralect #18).

### e3. Scroll-driven animation (parallax, scroll-jacked transitions, unmotivated zooms/pans) that distracts rather than explains
- **Why**: scroll-driven CSS animation became technically easy with the Scroll-Driven Animations API and
  frameworks built on it, so it gets used because it's available, not because the content needs it;
  "unmotivated camera movement" is exactly the film-school critique one HN commenter raised about these
  effects.
- **Fix**: motion should explain a relationship (this causes that) or confirm an action (you did this); it
  should not exist just because the API makes it easy to add.
- **Detection heuristic**: grep CSS for `animation-timeline: scroll()` or JS scroll-event listeners that
  mutate `transform`/`opacity` on more than one unrelated section, where the resulting animation has no
  connection to what the user is reading (a decorative rotation, not a reveal tied to content appearing).
- **Evidence**: crowd/opinion (HN 50783703, "LLM UI smells and how to avoid them" thread, which explicitly
  raised "unmotivated zooms and pans (film school reference)" and "over-animated transitions and 3D rotations
  in menus" as commenter-identified smells, with genuine disagreement in that thread about whether motion
  should ever exist purely for delight versus purely for orientation).

### e4. A perpetual, directionless scrolling logo strip or testimonial carousel
Content that scrolls continuously with no stop state and no user control, often paired with a5's unverified
logos.
- **Why**: it packs more "proof" into less vertical space, and continuous auto-scroll is a well-known,
  copy-pasteable component, so it's a cheap way to seem comprehensive.
- **Fix**: a static grid the user can actually read beats a strip they can't pause, especially since
  auto-scrolling content also fights `prefers-reduced-motion` users by default unless specifically handled.
- **Detection heuristic**: grep CSS for an infinite keyframe translate animation on a flex row with duplicated
  child content (the same logo/testimonial set repeated twice in the DOM to fake a seamless loop) and no
  `@media (prefers-reduced-motion: reduce)` override pausing it.
- **Evidence**: this specific fix (no marquees) is carried over from the existing, already-cited
  avoiding-the-ai-look.md checklist; the detection heuristic here is new to this file.

### e5. Auto-scroll that fights the user during streaming content
In a chat/AI-feature UI, new content arriving yanks the viewport back to the bottom even if the user had
scrolled up to reread something.
- **Why**: the simplest implementation of "scroll to show new content" is `scrollTop = scrollHeight` on every
  update, which is also the first thing most generated chat UIs reach for, because it requires no state
  tracking.
- **Fix**: only auto-scroll if the user was already at the bottom; track a "pinned" boolean and respect it.
- **Detection heuristic**: in the relevant JS, check whether a scroll-to-bottom call is unconditional on every
  content update versus gated by a check of current scroll position; this is a code-read check, not a static
  markup grep.
- **Evidence**: practitioner guidance (dev.to/alanwest, "streaming auto-scroll hijacking," with the specific
  CSS fix of `overflow-anchor` or a `ResizeObserver`-based pinned-state check).

### e6. Default shadcn/Radix dialog and dropdown motion left untouched
Every modal, dropdown, and popover on the site fades and zooms with the exact same easing curve because it's
the library default (`fade-out-0`, `fade-in-0`, `zoom-out-95`, `zoom-in-95` Tailwind utility classes) and
nobody adjusted it to feel specific to the product.
- **Why**: it's correct, accessible, and invisible-by-design when used as intended, which is exactly why it's
  also a tell when it's the *only* motion signature on an otherwise heavily customized site: it reveals which
  parts were actually designed and which parts were left at the template default.
- **Fix**: this one is low priority on its own (default motion is fine); it only matters in combination with
  c2. If you've customized the tokens, decide deliberately whether to also touch the motion curves.
- **Detection heuristic**: grep for the literal utility class names `fade-in-0`, `fade-out-0`, `zoom-in-95`,
  `zoom-out-95` co-occurring with the c2 token fingerprint; present together, it confirms the whole
  interaction layer, not just the color tokens, is untouched.
- **Evidence**: practitioner guidance (sailop.com, which names these exact Tailwind utility class names as
  part of the shadcn default fingerprint).

---

## (f) Second-order tells (what appears once the obvious ones are fixed)

Several of these are flagged inline above (c7, c8, b7, b8, d7) because they're easiest to understand attached
to the specific obvious tell they replace. This section adds the two that are structural rather than
stylistic: why the swap keeps happening, and what a reviewer should actually be asking instead of pattern-
matching against a list that will be stale within a year.

### f1. The mechanism: a cliché swapped for its fashionable opposite is still a cliché
Purple gradient banned, replaced by cream + terracotta or near-black + acid-green; Inter-everywhere banned,
replaced by monospace-everywhere or serif-everywhere; obvious triads banned, replaced by "Perfect Balance"
(every section secretly still the same length and shape).
- **Why this is worth naming as its own tell**: a checklist that only bans specific values (this gradient,
  this font, this phrase) will always be one cycle behind, because the thing actually being detected isn't a
  value, it's an absence of a reason. A fixed list of banned colors/fonts/phrases catches this year's defaults
  and will look dated next year; a reviewer who asks "does this choice trace to something specific about this
  product, or would it look equally at home on an unrelated site launched the same month" catches the pattern
  regardless of which specific values are currently fashionable.
- **Fix**: review process, not a value list. Every design and copy decision should be answerable with "because
  of X about our product," not "because it looks considered."
- **Detection heuristic**: there isn't a reliable static one, and that's the point worth stating plainly: this
  is the limit of grep-based detection for this whole catalog. A value-level checklist is a floor, not a
  ceiling.
- **Evidence**: opinion/blog, synthesized across solodesign.cc, superdesign.dev, and the funboy322 repo's own
  framing of a "second-order" scan tier.

### f2. The implementation ceiling: visually striking directions get quietly "rounded off" to whatever is easiest to code
Even when a prompt explicitly asks for something distinctive (a tilted layout, true glassmorphism with real
depth, a 3D element), a coding agent tends to deliver a safer, flatter, easier-to-implement version of it,
because "easy to get working on the first try" and "visually distinctive" are in tension, and the agent is
graded (by whether the build succeeds) on the former.
- **Why**: this reframes the whole catalog's root cause. It isn't only that models default to the statistical
  center of their training data (though they do, see c1); it's that the *coding* step adds a second filter on
  top, one that specifically penalizes anything hard to implement quickly, regardless of how good the design
  intent was.
- **Fix**: separate the three jobs that tend to get collapsed into one prompt: deciding the direction (taste),
  exploring options, and implementing the chosen one. A direction decided deliberately and then implemented
  faithfully survives the agent's bias toward "easy"; a direction decided implicitly by whatever the model
  finds easiest to build does not.
- **Detection heuristic**: compare the stated design brief (if one exists) against the shipped result for any
  place where "tilted," "layered," "custom shape," or similar language in the brief was replaced by a
  rectangular, flat, default-radius equivalent in the output. This is a brief-vs-output diff, not a markup
  grep.
- **Evidence**: opinion/blog (superdesign.dev, which names this explicitly as "a structural default, not a
  model-capability gap," i.e. sharper prompting alone doesn't fix it because the bottleneck is in the
  implementation step, not the design-intent step).

### f3. Technical fingerprints that survive a visual cleanup (code-level, not design-level)
Even a site whose visual design has been carefully de-sloped can still carry leftover evidence in the markup
and network layer: a builder platform's badge or watermark; hosting on a builder-owned subdomain
(`*.lovable.app`, `*.bolt.host`, `*.replit.app`); builder runtime scripts in the page source (a specific one
named in a fetched source is `cdn.gpteng.co`); asset paths named after the builder (`/lovable-uploads/`);
hydration-mismatch errors in the console ("Text content did not match. Server: ... Client: ..."); interactive
elements (buttons, dropdowns, forms) with a visible hover state but zero network activity or console output
when clicked, meaning they were never wired to anything real; and code comments that explain trivial logic
("// Click handler" above an onClick handler that only logs to console) or reference mocked behavior ("//
Mocking a 2-second delay to simulate backend DB API call").
- **Why**: visual polish is relatively cheap to apply after the fact (a design pass, a restyle); these
  markers live in the build output and the interaction layer, which require someone to actually go back and
  finish the wiring, not just restyle the surface. A site can look hand-crafted and still be functionally
  hollow underneath.
- **Fix**: remove builder badges/scripts before shipping, rename asset directories, resolve hydration warnings,
  and make sure every visible interactive element actually does something (or is removed if it's a
  placeholder).
- **Detection heuristic**: view-source and grep for the builder-specific strings above; open the browser
  console and click every visible button/link once, checking for either a console error or zero network/state
  change where one should occur; grep code comments for a pattern of comments that restate what the very next
  line of code already says in plain terms.
- **Evidence**: opinion/blog (vibe0.com.au, naming the specific subdomains and `cdn.gpteng.co` script path;
  detectvibecode.com, independently naming the hydration-mismatch error text, the mocked-delay comment
  pattern, and the "hover works, nothing else happens" interaction gap).

---

## Summary table: evidence strength by claim type

| Claim type in this file | Strength | What that means for how to use it |
| --- | --- | --- |
| Em-dash rate, specific phrase frequencies by model (d4) | Large-scale study (not peer-reviewed) | Trustworthy as a measurement, but scoped to long-form text, not landing-page copy, and already shown to shift across model versions. Don't treat it as permanent. |
| WCAG contrast failure (c4) | Established accessibility standard | This is the one entry in the whole file that is not a style opinion; it is pass/fail against a published spec. |
| Named CSS variables/classes for shadcn, Tailwind color utilities, Lucide stroke widths (c2, b1, e6) | Practitioner guidance | Specific and checkable, but describes one popular stack's defaults, not a universal AI signature; a hand-built site using a different stack won't show these. |
| Everything else (sections a, b, c1/c3/c5/c6, d1-d3/d5-d7, e1-e5, f1-f3) | Opinion/blog or crowd/opinion | Widely repeated across independent authors and several Hacker News threads, which is some corroboration, but none of it is a measurement. Treat the catalog as a well-corroborated checklist, not as proof a given site was AI-made. |

## Sources actually fetched for this file

- [HN 48504912: "Slightly reducing the sloppiness of AI generated front end"](https://news.ycombinator.com/item?id=48504912)
- [HN 46956964: "AI beige slop: why does most auto-generated UI look the same"](https://news.ycombinator.com/item?id=46956964)
- [HN 45622944: "Every vibe-coded website is the same page with different words"](https://news.ycombinator.com/item?id=45622944)
- [HN 46475531: "Why does LLM generated websites feel so 'LLM generated'"](https://news.ycombinator.com/item?id=46475531)
- [HN 49024805: "Are we in the era of AI slop landing pages?"](https://news.ycombinator.com/item?id=49024805)
- [HN 50783703: "LLM UI smells and how to avoid them"](https://news.ycombinator.com/item?id=50783703)
- [dev.to/vishall: "AI-built site smells: 10 tells that a Lovable or v0 site looks generic"](https://dev.to/vishall/ai-built-site-smells-10-tells-that-a-lovable-or-v0-site-looks-generic-and-how-to-fix-them-14nm)
- [dev.to/alanwest: "AI Chat UI Feels Cheap? 10 LLM UI Smells and the CSS to Fix Them"](https://dev.to/alanwest/ai-chat-ui-feels-cheap-10-llm-ui-smells-and-the-css-to-fix-them-1oi4)
- [paralect.com: "Signs of AI slop in design: 21 patterns"](https://www.paralect.com/blog/signs-of-ai-slop-in-design)
- [dixi.agency: "The AI website look, measured: one component kit on 124K sites"](https://www.dixi.agency/blog/why-ai-websites-look-the-same)
- [github.com/funboy322/avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
- [vibe0.com.au: "How to Tell if a Website Is Vibe Coded (7 Signs)"](https://www.vibe0.com.au/blog/how-to-tell-if-a-website-is-vibe-coded)
- [github.com/coreyhaines31/marketingskills: ai-tells.md](https://github.com/coreyhaines31/marketingskills/blob/main/skills/copywriting/references/ai-tells.md)
- [detectvibecode.com: "How to Tell If a Website Is Vibe Coded: Technical Signals"](https://www.detectvibecode.com/blog/how-to-tell-if-a-website-is-vibe-coded)
- [ralabs.org: "AI Design Slop: How to Review an AI-Generated Interface"](https://ralabs.org/blog/ai-design-slop-how-to-review-ai-generated-interfaces/)
- [graphite.io: "AI Tells" research](https://graphite.io/research/ai-tells)
- [sailop.com: "shadcn/ui as Design Monoculture"](https://sailop.com/blog/shadcn-ui-design-monoculture-2026)
- [solodesign.cc: "AI design slop: the tells"](https://solodesign.cc/blog/ai-design-slop-the-tells/)
- [superdesign.dev: "Why AI Design Looks Generic (2026)"](https://superdesign.dev/blog/why-ai-design-looks-generic)

Nineteen sources fetched and read in full (or in the fetched excerpt returned); none of the claims above come
from a search-result snippet alone. Where a search snippet suggested a claim that could not be confirmed on
the actual page (for example, a specific claim about AI stock-photo imagery being "too perfect" and
insufficiently diverse, which turned up in search summaries but not in the text of any page actually fetched
for this project), it has been left out of this file entirely rather than included as cited fact.
