# Typography and layout

## Findings

**Line length.** Bringhurst's classic range for a single column is 45–75 characters, with 66 as the ideal.
Baymard's testing puts body text at 50–75 characters, and a 2005 review found 50–70 easiest to read on
screens. Novice readers do better with shorter lines.
- [Baymard on line length](https://baymard.com/blog/line-length-readability)
- [Wikipedia: Line length](https://en.wikipedia.org/wiki/Line_length)
- [UXPin summary](https://www.uxpin.com/studio/blog/optimal-line-length-for-readability/)

**Contrast and fluency.** Higher legibility raises processing fluency, which readers experience as beauty and
trust.
- [Reber, Schwarz & Winkielman 2004](https://pages.ucsd.edu/~pwinkielman/reber-schwarz-winkielman-beauty-PSPR-2004.pdf)

**Few typefaces, used consistently.** The AI-look guides list "one default face, default spacing" as a tell.
The fix they give is one display face with character plus one readable body face, with tuned line-height and
tracking. ([see avoiding-the-ai-look.md](avoiding-the-ai-look.md))

## Rules for Marlowby

1. Body copy: 17 px or larger, line-height around 1.55, measure capped at about 66ch (`max-width: 66ch` or
   less on lead paragraphs).
2. Roles stay strict, as already set in `css/type.css`:
   - Nunito for headings and numbers
   - Figtree for text
   - Instrument Serif italic only for the accent phrase
   - DM Mono only for tiny tags

   No new faces.
3. Headings get negative tracking (−0.02em). Small uppercase labels get positive tracking (+0.08em).
4. Spacing signals importance: more space above a new topic than between its parts. Avoid identical padding
   everywhere.
5. One radius vocabulary: 24 / 16 / 10 px (`--r-lg / --r-md / --r-sm`). No other values.
