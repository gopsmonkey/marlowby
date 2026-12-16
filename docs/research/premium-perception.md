# Premium perception and subscription psychology

This file extends `consumer-psychology.md` and `trust-and-credibility.md` rather than repeating them.
Those two files already cover: the 50ms first-impression research (Lindgaard), the Google
complexity/prototypicality study, Reinecke & Gajos on complexity vs colorfulness, the Stanford Web
Credibility study, Reber/Schwarz/Winkielman on processing fluency, the aesthetic-usability effect, the
NN/g ecommerce trust report's four credibility factors, Baymard's payment-form trust-badge research,
Baymard's consumables-subscription "what/when/skip" findings, anchoring (Tversky & Kahneman), the decoy
effect (Ariely's *Economist* demonstration), choice overload (Iyengar & Lepper), and Baymard's SaaS
pricing-comparison usability research. Read those first. What follows adds: a second, independently
verified look at the beauty-usability link; a direct study of real premium commerce sites (not vibes,
quoted copy and structure); subscription-specific psychology beyond what/when/skip; a more rigorous
replication comparison between the compromise effect and the decoy effect; and the central problem of
this project, building trust for a brand that does not exist, without fake reviews or press logos.

Every source below was fetched directly (via WebFetch or WebSearch, both of which retrieve real pages
with real URLs) during this research pass. Where a figure could not be independently confirmed beyond a
single secondary summary, it is marked "unverified, commonly repeated" rather than stated as fact.

**A note on method.** Section 2 and parts of section 6 describe real, currently live commerce sites
(Everlane, Away, Parachute Home, Diaspora Co., Trade Coffee, Who Gives A Crap, Apple) fetched directly
during this pass. A text fetch converts a page to readable content; it does not expose pixel measurements,
hex colors, or exact font files, so claims about those sites are restricted to what is actually verifiable
from fetched content: navigation structure, information architecture, categorization choices, and copy,
quoted verbatim where possible. No claim below asserts a specific color, typeface, or spacing value for a
site that was not independently confirmed from that site's own fetched content.

## 1. Perceived quality and craft: the beauty-usability halo, and where it actually comes from

**The beauty-usability correlation holds even after people have used the thing, not just at first
glance.**
Tractinsky, Katz & Ikar (2000) tested ATM-style interfaces, asking people to rate aesthetics and usability
both before and after they actually used the system. The strong correlation between "looks good" and
"works well" that showed up in the pre-use ratings was still present after use. That is a stronger and
more specific claim than the general aesthetic-usability effect already noted in `consumer-psychology.md`:
it is not just that attractive things get a one-time benefit of the doubt before anyone has tried them. The
researchers themselves were careful not to claim the beauty causes the usability judgment; the correlation
could run in either direction, or both could share a common cause (overall quality of execution).
- Evidence strength: peer-reviewed, a specific controlled study (not a large-sample survey).
- [Tractinsky, Katz & Ikar 2000, *Interacting with Computers* 13, 127-145 (field notes summary)](https://www.pixelcharmer.com/fieldnotes/2004/what-is-beautiful-is-usable/)
- [Paper listing](https://www.semanticscholar.org/paper/What-is-beautiful-is-usable-Tractinsky-Katz/be4555171f460b8a095a6158075864ac11f13403)

**Processing fluency is not one trick, it is a family of unrelated-looking manipulations that all move the
same dial.**
Alter & Oppenheimer's 2009 review (building on the fluency research already cited via Reber, Schwarz &
Winkielman in `consumer-psychology.md`) pulls together experiments that manipulate fluency through visual
clarity, semantic priming, phonological simplicity (how easy a word is to pronounce), and several other
unrelated channels. Despite having nothing in common on the surface, all of them shift the same downstream
judgments: perceived truth, liking, and perceived risk. The point for Marlowby is that fluency is not just
"make the layout clean." Anything that makes a sentence, a number, or a name easier to process (a short
plan name instead of a cryptic one, a price written the way people actually say it, a short word instead of
a longer synonym) rides the same mechanism as visual simplicity.
- Evidence strength: peer-reviewed synthesis/review article across many primary studies, widely cited.
- [Alter & Oppenheimer 2009, *Personality and Social Psychology Review* 13(3), 219-235](https://www.semanticscholar.org/paper/Uniting-the-Tribes-of-Fluency-to-Form-a-Nation-Alter-Oppenheimer/df92275a52769767d097aab26df5e14533b17112)

**What this means for "looks templated" vs "looks crafted."**
Neither study says beauty causes trust in a vacuum. Read together with the aesthetic-usability effect
already in `consumer-psychology.md`, the honest summary is: a polished look buys goodwill and forgiveness
for small issues, but the correlation is real and bidirectional, meaning actual defects (a broken flow, a
confusing plan name, a price that doesn't parse at a glance) eventually show up in the usability rating too,
not just the aesthetic one. Craft has to be real in both directions, not just applied as a finish coat.

## 2. Premium commerce visual language: what real sites actually do

This section is based on directly fetching the live homepages below and reading their actual structure and
copy, not on general reputation. Because a text fetch does not expose pixel-level CSS, the claims here are
about information architecture, categorization choices, and copy, which are the parts that are directly
verifiable and also the parts most transferable to Marlowby without touching this repo's code.

**Everlane (everlane.com): transparency is stated as a mechanism, not a mood.**
The homepage's core line is "Responsibly crafted, effortless style, and designed to last. At prices that
make sense," paired with "Sustainability Is Better With Receipts" and "Materials, factories,
certifications. All verified, traceable, and third-party backed." The technique: instead of asserting
quality as an adjective ("premium materials"), the copy names the verification mechanism itself (receipts,
certifications, third-party backing). A claim with a named mechanism behind it reads as more credible than
the same claim stated flatly, independent of whether the reader checks the mechanism.
- [everlane.com](https://www.everlane.com/)

**Away (awaytravel.com): confident, short, declarative headlines; physical presence as a legitimacy
signal.**
Headlines run short and flat: "Built for modern travel," "Designed for the journey ahead," "A system for
the way you actually travel." None of them use an exclamation point or a superlative ("the best," "the
only"). The navigation also surfaces a store locator citing a specific count of physical locations. A
real, countable number of physical stores functions as a trust anchor that a web-only brand cannot borrow
the same way, which is a reason Marlowby, being fictional, cannot copy this exact technique (there are no
real Marlowby locations) and needs a substitute (see section 5).
- [awaytravel.com](https://www.awaytravel.com/)

**Parachute Home (parachutehome.com): categorizing by material turns a commodity into a point of view.**
Rather than organizing by product type alone, the navigation groups bedding by fabric: "Percale, Linen,
Brushed Cotton, Sateen." That is a deliberate choice: sheets are a commodity category, and grouping by
material signals that the brand has opinions about materials worth knowing, not just products to move. The
explicit tagline "A more considered palette" states restraint itself as the value proposition, rather than
leaving restraint implicit in the layout.
- [parachutehome.com](https://www.parachutehome.com/)

**Diaspora Co. (diasporaco.com): the closest real-world structural analog to Marlowby's "a different city
each month" premise, and worth studying closely for that reason.**
Diaspora sells spices sourced from named farms, and its homepage builds credibility in a specific sequence:
a mission statement ("By working directly with 150+ small, family farms...") narrows to a specific count
("Sourced from 150+ farms across India & Sri Lanka"), narrows further to one named individual ("Prabhu
Kasereni, the Pragati Turmeric farm partner, holding freshly plucked turmeric roots"), and then adds a
comparison table contrasting Diaspora's practices against "Conventional Grocery Store" and "Other Spice
Companies." The structural move, broad claim, specific number, one named real person, a comparison that
makes the specificity visible, is directly reusable for a city-of-the-month structure. It does not depend
on reviews or press logos; it depends on naming real, checkable things (a real place, a real person's role,
a real comparison).
- [diasporaco.com](https://www.diasporaco.com/)

**Two cautionary counter-examples: real premium-feeling subscription brands that hide the price.**
Trade Coffee (drinktrade.com) frames itself as an expert curator ("We match your tastes with precision,"
"500+ unique coffees") and backs that tone with concrete numbers (1,400 reviews at 4.8/5, 435,000+ coffee
drinkers, 13M+ matches made), which is a strong specificity technique. But its homepage never states a
price; a shopper has to complete a quiz and reach checkout to learn what it costs. Who Gives A Crap
(us.whogivesacrap.org) uses a distinctive, confident, humor-forward voice and backs its mission with an
exact, un-rounded donation figure ("$14,427,960 donated to date"), which is a good specificity technique,
but it also keeps box contents, delivery cadence, and price off the homepage, pushing shoppers to a
calculator or cart before they learn the basics. Both are real, successful, premium-feeling brands, and
both violate the exact subscription-transparency finding already documented in `trust-and-credibility.md`
(Baymard: cancel/skip, what arrives, and when should be visible without clicking through). That these two
brands get away with it on reputation and existing trust is not something Marlowby, a fictional brand with
no reputation to lean on, can borrow. This is a direct, observed counter-example to keep in mind rather
than a technique to copy.
- [drinktrade.com](https://drinktrade.com/)
- [us.whogivesacrap.org](https://us.whogivesacrap.org/)

**Apple (apple.com/airpods-pro): every superlative is paired with a specific, footnoted number.**
The hero headline is a plain superlative ("The world's best in-ear Active Noise Cancellation"), which on
its own would be exactly the kind of vague claim both `trust-and-credibility.md` and this file warn
against. What makes it read as credible rather than as marketing filler is what sits right next to it:
"Up to 2x more than AirPods Pro 2," "Up to 8 hours of listening time with Active Noise Cancellation on a
single charge," "67% more battery life in Transparency," each one attached to a superscript footnote
pointing to a testing methodology. The technique is not "use big claims" or "use small claims," it is
pairing every claim that could sound vague with an adjacent, specific, falsifiable number and naming that
the number came from a defined test. Section order also matters: the page moves from an emotional
benefit statement to the specific number that backs it, then on to the next benefit, repeating that pairing
rather than front-loading all the specs in one block or burying them all in a spec sheet at the bottom.
- [apple.com/airpods-pro](https://www.apple.com/airpods-pro/)

## 3. Subscription commerce psychology, beyond what/when/skip

**People prefer flat-rate pricing for reasons that are not purely economic, and that preference is itself
a design asset for a subscription box.**
Lambrecht & Skiera's analysis of real telecom tariff choices found a persistent "flat-rate bias": people
systematically choose flat pricing over cheaper metered pricing that would suit their actual usage better,
and the bias doesn't fade with experience. They attribute part of it to a "taximeter effect" (the anxiety of
watching a cost accumulate with every use, which a flat fee removes) and an "insurance effect" (certainty
has its own value, independent of the expected cost). For a subscription box, this means the flat monthly
price itself is not just a billing mechanic; the fact that it is flat and the same every month is a felt
benefit worth stating directly ("one price, every month, no surprises"), not just a background fact of the
business model.
- Evidence strength: peer-reviewed field analysis of real consumer tariff choices (not a lab demonstration).
- [Lambrecht & Skiera, "Paying Too Much and Being Happy About It," *Journal of Marketing Research* 43, 212-223, 2006](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=911624)

**Effort that completes successfully builds attachment; effort that stalls or fails builds nothing.**
Norton, Mochon & Ariely's IKEA-effect studies found that people value things more after putting labor into
them (assembling furniture, folding origami), but only when the task is actually finished; when the
creation is destroyed or left incomplete, the extra valuation disappears. The direct implication for any
subscription with a quiz, a preference step, or a "build your box" moment: letting someone personalize
their plan can genuinely deepen their attachment to it, but only if that step feels like it worked and
finished cleanly. A confusing or broken customization flow does not just fail neutrally, it likely produces
the opposite of the intended effect, which lines up with the aesthetic-usability warning already in
`consumer-psychology.md` about visible defects costing more than they seem to.
- Evidence strength: peer-reviewed, four controlled studies, moderately cited.
- [Norton, Mochon & Ariely, "The IKEA effect: When labor leads to love," *Journal of Consumer Psychology* 22(3), 453-460, 2012](https://dash.harvard.edu/bitstreams/7312037d-2473-6bd4-e053-0100007fdf3b/download)

**A cancellation flow that is harder than the signup flow is now a named, tracked failure mode, not a
clever retention trick.**
Baymard's writeup on deceptive patterns names the specific pattern of frictionless signup paired with
deliberately complex cancellation as a "roach motel" pattern, and notes two separate costs beyond the
obvious ethical one: it generates disproportionate chargebacks and support disputes, and it is now the
subject of actual regulation in the US, UK, and EU requiring cancellation to be at least as easy as signup.
Baymard's broader figure, in the same piece, is that a notable share of checkout abandonment (they cite 40%)
happens specifically when unexpected fees appear late in the process, which is the same underlying problem
(a cost or commitment that was hidden until the moment it becomes binding) showing up at signup instead of
at cancellation.
- Evidence strength: large-scale usability testing and pattern synthesis (Baymard cites 200,000+ hours of
  UX research across their work generally); the specific 40% figure is Baymard's own reported statistic,
  not an independently replicated academic number.
- [Baymard: Dark Patterns in UX](https://baymard.com/blog/dark-deceptive-patterns-ecommerce-ux)

**Why this matters more for a fictional, competition-judged brand than for a real company.**
A real company with an actual customer base can survive one bad cancellation story because it has other
signals of legitimacy (history, existing customers, a real support line). Marlowby has none of those. If
judges test the cancel/skip flow (likely, since both research files flag it as the single highest-anxiety
moment in this category) and find it buried, inconsistent with the signup flow, or simply absent, that reads
as the site being unfinished rather than as an acceptable business tradeoff.

## 4. Pricing presentation: which effects replicate, and which don't

**The compromise effect (middle option gets chosen more often just for being the middle) has notably
stronger replication evidence than the decoy effect already flagged as weak in `trust-and-credibility.md`,
and the two are not the same claim.**
Simonson's original 1989 study tested choices among apartments, calculators, televisions and other products
across 372 students, finding shares were roughly 17.5% larger on average when a given option occupied the
middle position, with a camera experiment showing the clearest single result: adding a premium third option
raised the mid-priced camera's share from 50% to 72%. A secondary summary describes two further, more
convincing pieces of support beyond the 1989 lab study: a 2016 meta-analysis aggregating 142 experimental
observations, and a field analysis of 88,113 real restaurant orders where dishes gained roughly five
percentage points in share specifically when repositioned as the middle option on a menu. The same summary
notes real limits: the effect is weaker or absent for price-sensitive shoppers and for people choosing alone
rather than for someone else, and effect size varies by as much as 3x depending on methodology. We have not
independently verified the 2016 meta-analysis or the restaurant dataset beyond this secondary source, so
those two specific figures should be treated as reported-by-summary rather than independently confirmed.
Even with that caveat, this is meaningfully better-evidenced than the decoy effect, which rests mainly on
one popularized demonstration (Ariely's *Economist* subscription replication, already flagged as weak
evidence in `trust-and-credibility.md`). The practical distinction: a decoy needs an asymmetrically
dominated option to exist at all (an option strictly worse than another on every dimension); the compromise
effect does not require a "fake" option, it just means whichever plan sits in the visual middle of three
real, honestly different plans gets a structural boost from that position alone. For Marlowby's three-tier
layout, this is the more defensible effect to design around, because it works with three genuinely
different, honest plans rather than requiring a plan that exists only to be rejected.
- Evidence strength: original study is peer-reviewed and foundational; the meta-analysis and field-data
  figures are only as verified as the secondary source reporting them, which is a real limitation of this
  specific pass of research.
- [Simonson, "Choice Based on Reasons: The Case of Attraction and Compromise Effects," *Journal of Consumer Research* 16(2), 158-174, 1989](https://ideas.repec.org/a/oup/jconrs/v16y1989i2p158-74.html)
- [Secondary summary with replication/field-data figures](https://conyso.com/biases/bias/compromise-effect/)

**The left-digit effect is real and mechanistic, but it has a brand-positioning cost worth naming
explicitly.**
Thomas & Morwitz's research found that people encode multi-digit prices partly by their leftmost digit, so
a price change from $X.00 to $X-1.99 (where the leftmost digit actually drops) reads as a bigger discount
than the one-cent difference justifies, more so than a price change that doesn't cross a leftmost-digit
boundary. The mechanism is specific and well-documented; the magnitude depends on whether the comparison
crosses that digit boundary, which the source material does not reduce to one universal percentage, so no
single number should be quoted as "the" size of the effect.
This research doesn't say when brands should avoid charm pricing. That is this document's own observation,
not a cited finding: across the sites actually examined in section 2, prices and thresholds were stated in
round or whole terms in the copy we fetched (Everlane's "$75" free-shipping line, for instance), not as
$74.99. Charm pricing ($X.99) is strongly associated with discount and promotional retail in most shoppers'
prior experience, which works against a "reads as premium, not cheap" goal even where the left-digit
mechanism would otherwise help conversion. This is our own inference from the sites we looked at, not a
peer-reviewed claim, and is flagged as opinion/practitioner-level reasoning, not research.
- Evidence strength: peer-reviewed, well-cited, specific mechanism confirmed; the "premium brands avoid
  charm pricing" conclusion above is this document's own reasoning, not a cited study.
- [Thomas & Morwitz, "Penny Wise and Pound Foolish: The Left-Digit Effect in Price Cognition," *Journal of Consumer Research* 32(1), 54-64, 2005](https://www.eurekalert.org/news-releases/545204)

**"Pennies-a-day" reframing works, with a boundary condition, and the specific percentages commonly quoted
for it should not be trusted at face value.**
Gourville's original study found that reframing a cost from one aggregate number ("$300 a year") to a small
recurring one ("85 cents a day") increased purchase intent across several categories (charitable giving,
phone service, gym memberships) via a two-step process: people first retrieve a comparison for the small
number, then evaluate the transaction against that comparison instead of the large aggregate number. The
boundary condition matters for Marlowby: Gourville's own finding is that this reframing stops working, and
can even reverse, once the base cost gets large enough that a "per day" framing starts to feel evasive
rather than helpful. For a mid-priced monthly box (not a $1,000+ annual commitment), "$X a month" is almost
certainly the right-sized frame already; breaking it down further to "a few dollars a day" risks reading as
a trick rather than a clarity aid, especially for a brand trying to read as premium rather than as a
budget-reframing sales tactic. Specific lift percentages for this strategy circulate widely online (figures
like "52% vs 30%" or "10 to 40% more effective") but we could not trace these to a single verifiable
primary-source number during this pass; treat any specific percentage attached to pennies-a-day framing as
unverified, commonly repeated, and cite only the direction and boundary condition of the effect, not a
magnitude.
- Evidence strength: peer-reviewed, laboratory studies across multiple product categories; the commonly
  quoted lift percentages are unverified, commonly repeated.
- [Gourville, "Pennies-a-Day: The Effect of Temporal Reframing on Transaction Evaluation," *Journal of Consumer Research* 24(4), 395-408, 1998](https://econpapers.repec.org/RePEc:oup:jconrs:v:24:y:1998:i:4:p:395-408)

**Per-unit framing: splitting a bundle into per-item value is not neutral, and the "free" framing people
reach for by instinct is the weaker option.**
Sinha's research on promotional price framing found that at the identical per-unit discount, a "buy one get
one free" framing was perceived as less attractive than the economically identical plain percentage or
flat-amount discount framing, even though both deliver exactly the same value per unit. Separately, retail
research on mandatory unit-price display (price per 100g, price per item) found that showing the per-unit
number shifts choice toward the genuinely cheaper option and reduces the mental effort of comparing package
sizes, which is a usability finding (it reduces cognitive load), not strictly a persuasion finding. Put
together for a monthly box with several items inside: stating "6 local finds, about $X each" is defensible
and can genuinely help a shopper judge value, but framing it as "get N items free" when some items are
effectively bundled at no extra charge is the weaker, more suspicious-sounding version of the same real
value, because "free" framing on a paid subscription reads as a markup trick rather than a straightforward
value statement.
- Evidence strength: peer-reviewed for the promotional-framing finding (Sinha, *Psychology & Marketing*
  17(3), 257, 2000); the unit-pricing-display research is retail-economics literature on mandatory
  disclosure rules, not a persuasion study, so it supports clarity rather than persuasion.
- [Sinha, "Consumers' perceptions of promotional framing of price," *Psychology & Marketing* 17(3), 257, 2000](https://onlinelibrary.wiley.com/doi/abs/10.1002/(SICI)1520-6793(200003)17:3%3C257::AID-MAR4%3E3.0.CO;2-P)

## 5. Trust in a fictional brand: this is the real design problem, not a footnote

Marlowby cannot use fabricated testimonials, review counts, or press logos. That rules out the two easiest
trust shortcuts in commerce design. What's left is harder and more interesting: specificity, transparency
about mechanism, and showing real, checkable things.

**Authenticity is assessed through two distinct kinds of cues, and a fictional brand can only honestly use
one of them.**
Grayson & Martinec's semiotic framework (adapting Peirce) distinguishes "indexical" authenticity, a direct,
causal, physical connection to the real thing it claims to represent (this is literally the place, this
actually happened), from "iconic" authenticity, something that merely resembles or evokes the real thing
convincingly (it looks and feels like the real thing, whether or not it has any actual causal link to it).
Their research, based on two real tourist attractions, found these two cue types lead to different
assessments and different kinds of consumer benefit. The direct implication for Marlowby: because the brand
itself is invented, it cannot honestly claim indexical authenticity for itself ("this actually happened to
a real customer"), but it can and should lean hard on indexical authenticity for the one part of the concept
that is real, the cities. A specific, correct, checkable detail about an actual place (a real neighborhood
name, a real geographic fact, a real small business category that exists in that city) is indexical in a
way that a generic "curated local favorites" claim never can be, because the city itself is not fictional
even though the box and company are.
- Evidence strength: peer-reviewed, empirical (two field sites), widely cited within consumer research.
- [Grayson & Martinec, "Consumer Perceptions of Iconicity and Indexicality...," *Journal of Consumer Research* 31(2), 296-312, 2004 (Kellogg summary)](https://www.kellogg.northwestern.edu/academics-research/research/detail/2004/consumer-perceptions-of-iconicity-and-indexicality-and-their-influence)

**The structural technique observed directly in section 2 (Diaspora Co.) is the clearest transferable
answer to "how does a brand with no reviews and no press earn trust."**
Broad claim, specific count, one named real thing, comparison that makes the specificity visible. Applied
to Marlowby: instead of "we partner with local makers in [city]," the stronger (and still honest, since it
can describe a real feature of a real city without inventing a fake person or company) version names an
actual real, checkable fact about the featured city: a real street, a real industry the city is actually
known for, a real geographic or civic detail. This is verifiable in the sense that it is true information
about a real place, which is categorically different from an invented review or an invented company. It
does not require pretending Marlowby itself has a history; it requires the cities to be handled with the
same specificity discipline a real researched product would use.

**Showing the process, rather than asserting the outcome, is a trust technique several of the sites examined
in section 2 use and that does not depend on claiming a track record.**
Everlane's "verified, traceable, and third-party backed" framing, Diaspora's comparison table against
conventional sourcing, and Parachute's material-level categorization all describe a process or a basis for
the claim rather than just stating a conclusion ("high quality," "ethically made"). A fictional brand can
describe its own stated process (how a theoretical month's box is assembled, what the stated selection
criteria are, how shipping and skip/cancel actually function) in exactly the same way, because describing a
process is a claim about mechanism, not a claim about history or social proof. It is also the one kind of
specificity Marlowby can make entirely honestly, since it describes what the product and service actually
do, not what other people supposedly said about it.

**What this section deliberately does not do: invent a workaround for the review/press-logo ban.**
There isn't a legitimate substitute that recreates the exact effect of third-party social proof, and
treating one as equivalent would be its own kind of dishonesty. The research above (Grayson & Martinec,
Diaspora's structural pattern, the NN/g credibility factors already cited in `trust-and-credibility.md`)
points toward specificity and process-transparency as the strongest honest substitute available, not as a
full replacement for what real social proof would do for a real company.

## 6. Editorial and storytelling commerce: giving a product a point of view

**Narrative transportation is a documented mechanism for why a story changes belief, not just attention.**
Green & Brock's research defines "transportation" as absorption into a narrative, involving imagery, affect,
and focused attention, and found that the more transported a reader was into a story, the more their
beliefs shifted to match the story and the fewer "false notes" (implausibilities) they noticed. This gives a
concrete reason editorial framing works beyond simply being more interesting to read: a reader who is
absorbed in a city's story is, in the same moment, less critically evaluating whether the premise holds up.
That cuts both ways for Marlowby. Good, specific, well-told city content can genuinely make the fictional
company recede into the background of the reader's attention. But it also means a story with a visible
false note (an inaccurate claim about the real city) will be noticed far more by a reader who is not
transported, which raises the cost of the specificity errors flagged in section 5; a specific wrong fact is
worse than a vague true one.
- Evidence strength: peer-reviewed, multiple experiments, foundational paper in its subfield.
- [Green & Brock, "The role of transportation in the persuasiveness of public narratives," *Journal of Personality and Social Psychology* 79(5), 701-721, 2000](https://psycnet.apa.org/record/2000-00920-003)

**The structural pattern across the editorial-feeling sites examined is the same sequence, every time: a
point of view stated as a position, not a feature list.**
Parachute's "a more considered palette" is a stated aesthetic position, not a spec. Diaspora's "the spice
trade has long been rooted in inequality... we're on a mission to radically reimagine that" is a stated
political/ethical position before any product is mentioned. Everlane's "prices that make sense" is a stated
position on value before a single garment is shown. None of these open with a product description; all of
them open with a claim about what the brand believes, and let the product arrive afterward as the proof of
that belief. For Marlowby, the structural equivalent is to let the city of the month be introduced by what
Marlowby believes is interesting or worth noticing about it (a point of view about the place), with the box
contents following as evidence of that point of view, rather than opening with a contents list and treating
the city as backdrop.

## What the six sections add up to

Three different threads in this file point at the same underlying mechanism from different angles, and
it's worth naming the mechanism directly rather than leaving it implicit across six separate sections.
Fluency (section 1) says ease of processing is read as quality. Specificity and indexicality (sections 2
and 5) say a checkable, concrete detail is read as more credible than an equally positive vague one. The
Apple pairing technique (section 2) and the "roach motel" cancellation research (section 3) both say that
the gap between a claim and the proof behind it is exactly where trust is won or lost. All three are the
same underlying test applied at different points on the page: does this specific sentence or number
survive someone actually checking it, or was it written to sound good without anyone checking it. A
template-feeling commerce site is, under this lens, mostly a site made of sentences that were written to
sound good rather than to survive checking (generic "curated," unverifiable "best," a cancel link that
turns out not to be one click). A site that reads as real and premium is one where enough of its claims,
especially the checkable ones about the cities, would still hold up if someone actually looked.

## Rules for Marlowby

1. State the mechanism behind any quality or sourcing claim, not just the adjective ("here's how a city is
   chosen and what's verified about it" beats "curated, premium local picks").
2. Treat the flat monthly price as a stated benefit, not a silent billing detail: say plainly that it is the
   same price every month, no metering, because certainty itself is part of what people are paying for.
3. If there's a personalization or preference step anywhere in the flow, it must complete cleanly and
   confirm success explicitly. A stalled or confusing customization step is worse than not having one.
4. Design the cancel/skip flow to be at least as easy to find and use as signup, and actually test it,
   because this is now a named, regulator-recognized failure pattern (the "roach motel"), not a
   defensible tradeoff.
5. For the three-tier pricing layout, rely on the compromise effect (an honestly different, genuinely
   useful middle plan) rather than a decoy plan that exists only to be rejected. The middle-position boost
   is better-evidenced and doesn't require a dishonest option.
6. Avoid charm pricing ($X.99) on the plan tiers. It is mechanistically real but reads as discount retail,
   which actively works against "premium, not cheap." State whole numbers.
7. Keep price framing at the monthly-cost scale ("$X/month"), not broken down to a "cents a day" framing;
   that reframing is evidenced for larger annual costs, not for an already-modest monthly price, and risks
   reading as a sales trick on a brand trying to read as premium.
8. Because fake reviews and press logos are off-limits, replace them with specific, checkable, indexical
   facts about the real featured city (a real street, a real local industry, a real geographic detail),
   following the broad-claim to specific-count to one-named-real-thing to comparison structure observed on
   Diaspora Co.'s homepage.
9. Open each city/month section with a stated point of view about the place, not a contents list; let the
   box contents arrive as evidence of that point of view, the way Parachute, Diaspora, and Everlane each
   open with a stated position before showing any product.
10. Treat every specific factual claim about a real city as load-bearing: a reader absorbed in the story
    notices false notes less in the moment but the cost of being wrong is higher, not lower, because
    specificity is exactly what is being used to earn trust in place of reviews.
11. When a page makes a superlative or benefit claim ("the best way to discover a city," "handpicked"),
    pair it with one adjacent, specific, checkable number or fact, the way Apple pairs every superlative
    with a footnoted spec. A superlative alone is exactly the vague-claim pattern this research warns
    against; a superlative next to a specific fact is the same claim made defensible.
12. If box contents are ever described as "N items" or bundled value, state it as plain per-item value
    ("6 local finds, about $X of value each") rather than "get items free," since the free-item framing
    tests as less convincing than an equivalent plain discount framing and reads as a markup trick on a
    paid subscription.
