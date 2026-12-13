# Attention and perceived quality

`visual-hierarchy.md` already covers the squint test, the 2006 NN/g F-pattern finding, and
prominence-interpretation theory. This file covers what that one doesn't: the follow-up research on how
reliable scan patterns actually are, Gestalt grouping as a mechanism (not just a name), saliency as a
computational idea, and the research specifically on what separates a "professional-looking" interface
from an "amateur" one.

## Attention: what's solid, what's folklore

**The F-pattern is a symptom, not a target.**
NN/g's own 2017 follow-up to its 2006 study makes a point that gets lost when people cite "the F-pattern" as
design advice: the F-shape appears specifically when a page offers nothing but undifferentiated blocks of
text and the reader is skimming, not committed. It is what scanning looks like when a page has *failed* to
give the eye anything else to do. The same research also describes other scan shapes that show up once a
page actually has structure: a "layer-cake" pattern (eyes hit only headings), a "spotted" pattern (jumping to
specific visual targets), and a "commitment" pattern (near-complete reading) for content someone really
wants. NN/g's explicit caution: design *against* the F-pattern with real headings, bolded key phrases, and
front-loaded sentences — don't design *for* it by assuming the first two lines are all anyone reads.
- Evidence strength: large-scale eye-tracking, revisited over multiple studies (NN/g, 2006 and 2017).
- [NN/g: F-Shaped Pattern of Reading: Misunderstood, But Still Relevant](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)

**The Z-pattern is folklore. Flag it as such.**
Unlike the F-pattern, the Z-pattern has no comparable eye-tracking study behind it. It traces back to the
older Gutenberg diagram, a print-design heuristic about how the eye crosses a mostly empty page, and it
circulates today as a rule of thumb for sparse layouts (a hero banner, one headline, one CTA) rather than a
measured finding. It is reasonable advice for a very sparse screen, but it should never be cited as if it
were evidence on the level of NN/g's F-pattern work.
- Evidence strength: practitioner heuristic with no eye-tracking study behind it. Weak.

**Banner blindness: people learn to not-see things that look like ads, including real ones.**
Benway & Lane's 1998 study (Rice University) found that participants searching a page for specific
information missed links inside banner-style placements even when those links held the exact answer they
were looking for — including after researchers made the banners larger and more colorful. The effect is
about *shape and position* reading as "ignorable," not about actual visual salience. A promo block, a
trust-badge row, or an announcement strip that visually resembles an ad gets the same treatment, whether it
carries useful information or not.
- Evidence strength: single academic study, frequently cited and broadly consistent with later eye-tracking
  work, though not a large modern replication.
- [Banner blindness, Wikipedia summary of Benway & Lane 1998](https://en.wikipedia.org/wiki/Banner_blindness)

**Saliency is a real, modelable thing — and it competes with, not replaces, intention.**
Itti & Koch's computational saliency model (1998 onward) formalizes what grabs the eye automatically, before
any reading or intent: contrast, color difference, orientation, and motion, combined into a single "saliency
map" that predicts where attention lands first, independent of what the content means. This is the
mechanistic reason the squint test (`visual-hierarchy.md`) works: squinting removes fine detail and leaves
only these low-level cues, which is close to what a saliency model would compute. Practical implication:
something can be salient (bright, high-contrast, moving) while being irrelevant — a loud color used on a
decorative element will out-compete a quiet CTA for first-glance attention regardless of importance.
- Evidence strength: peer-reviewed computational vision research, well established and widely cited,
  but it is a model of early, pre-attentive vision — not a UX usability study. Use it as a mechanism, not a
  checklist.
- [Itti & Koch, "A Model of Saliency-Based Visual Attention for Rapid Scene Analysis," 1998](https://ilab.usc.edu/publications/doc/Itti_etal98pami.pdf)

**Gestalt grouping: proximity usually beats color and shape when they conflict.**
NN/g's applied-Gestalt research notes that when grouping cues disagree — say, items are close together but
different colors, versus items far apart but the same color — proximity tends to win; people read the
close-together items as one group despite the color mismatch. This is a specific, checkable tie-breaker rule,
not just "use whitespace."
- Evidence strength: practitioner synthesis of century-old Gestalt psychology applied to interface examples;
  the grouping principles themselves (proximity, similarity, common region, figure-ground) are long-standing
  perceptual psychology, but NN/g's interface examples are illustrative, not a controlled study.
- [NN/g: Proximity: Gestalt Principle for UI Design](https://www.nngroup.com/articles/gestalt-proximity/)

## Perceived quality and craft

**"Craftsmanship" is a measurable dimension of how a site looks, separate from simplicity or color.**
Moshagen & Thielsch (2010) built and validated a scale for website aesthetics (VisAWI) across seven studies
and over 2,000 respondents. They found visual aesthetic judgment breaks into four separable facets:
simplicity, diversity (visual richness), colorfulness, and craftsmanship — the last one specifically capturing
how current, sophisticated, and professionally made a design looks. This matters for Marlowby because it
means "looks professional" is not just "looks simple" or "looks modern" — it's a distinct, if related,
judgment people make, closer to noticing consistent execution than noticing any single stylistic choice.
- Evidence strength: peer-reviewed, well-validated psychometric instrument (*International Journal of
  Human-Computer Studies*, 2010), one of the more rigorous sources in this file.
- [Moshagen & Thielsch 2010, "Facets of visual aesthetics" (PDF)](http://www.thielsch.org/download/paper/moshagen_2010.pdf)

**Aesthetics change what people believe about usability, not just what they like.**
Kurosu & Kashimura's 1995 study (the original aesthetic-usability study, separate from the Reber/Schwarz/
Winkielman fluency work already in `consumer-psychology.md`) tested 26 ATM interface variants with identical
functionality, varying only how attractive the layout looked, on 252 participants. People's ratings of how
easy the interface would be to use tracked the interface's attractiveness far more closely than its actual
(identical) functionality. The effect isn't "pretty things work better" — it's "pretty things are *believed*
to work better," before anyone has tried them.
- Evidence strength: peer-reviewed, foundational (CHI '95), small by modern standards (one ATM-style task)
  but widely replicated in spirit since.
- [Kurosu & Kashimura 1995, "Apparent usability vs. inherent usability," CHI '95](https://dl.acm.org/doi/10.1145/223355.223680)

**Prototypicality and the MAYA principle: novelty has a ceiling before it reads as unprofessional, not
innovative.**
Separate from the Tuch/Google prototypicality finding already in `consumer-psychology.md` (familiar designs
get better first-impression scores), industrial designer Raymond Loewy's "Most Advanced Yet Acceptable"
(MAYA) idea gives the reason why: people are pulled toward novelty but also resist anything that feels too
unfamiliar at once. The best-performing designs sit at the edge of what an audience can accept, not past it.
For a site, this means one unexpected, well-executed idea (Marlowby's 3D unboxing scene) reads as polish;
five unrelated unexpected ideas on one page reads as disorientation, because each one spends down the
audience's tolerance for the unfamiliar.
- Evidence strength: a design-practice principle from Loewy's own writing (1951 autobiography), not an
  experiment. Treat it as a well-known heuristic, consistent with but not proof added on top of the
  Tuch/Reinecke prototypicality findings, which are the actual measured evidence.
- [IxDF: What is the MAYA Principle?](https://ixdf.org/literature/topics/maya-principle)

**Symmetry and complexity are part of the same instant judgment already covered, not a separate one.**
We looked for additional, separate research specifically isolating symmetry's effect on perceived
professionalism and did not find a strong independent study beyond what Reinecke & Gajos 2013 already
measures as part of visual complexity (already cited in `consumer-psychology.md`). Flagging this so the
project doesn't treat "symmetry" as a separately-proven lever — the evidence we have bundles it into
complexity and regularity, not a standalone finding.
- Evidence strength: not separately established in what we found; folded into the complexity research
  already cited.

## Rules for Marlowby

1. Don't design *for* the F-pattern (don't assume only the top-left gets read) — design *against* it: real
   headings, bolded key phrases, front-load the important word in a sentence. If a block of plain,
   unstructured text appears, treat that as the bug, not the scanning pattern.
2. Never cite the Z-pattern as research-backed. If a sparse hero layout happens to read left-to-right then
   diagonally, that's fine as a layout choice, but don't justify it as "proven."
3. Anything that visually resembles an ad banner (a bright rectangular promo strip, a badge row with a drop
   shadow and a ribbon) will get ignored even if it carries real information (the cancel-anytime line, a
   real guarantee). Keep trust and policy information typographically integrated into the page, not boxed
   like an ad.
4. When two elements compete for attention, assume the higher-contrast, more saturated, or moving one wins
   regardless of actual importance (saliency). If a decorative element is louder than the CTA, fix the
   decoration, not the CTA.
5. When two grouping cues conflict, lean on proximity to settle it, not color.
6. Treat "looks professional" as a craftsmanship dimension of its own: consistent execution of small details
   (spacing, alignment, no leftover placeholder behavior) rather than a single flashy feature.
7. Spend novelty deliberately. One genuinely new idea per page, fully resolved, reads as polish. Several
   novel ideas competing on the same page read as disorientation (MAYA).
