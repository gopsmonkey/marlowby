# Trust, credibility, and pricing psychology

This file covers two things the other research files don't: (1) what specifically raises or lowers
perceived trustworthiness in e-commerce and subscription checkouts, beyond the general first-impression
and credibility findings already in `consumer-psychology.md`; and (2) the psychology of how people read a
price and a plan list, which is a different problem from "does this page look legitimate."

## Trust and credibility signals

**People distrust a site mainly at the moment they're asked to pay, not before.**
Baymard's checkout research finds a cluster of abandonment reasons tied specifically to payment: a notable
share of shoppers who abandon an order say they didn't trust the site with their card details. This is a
narrower claim than "the site looks untrustworthy" — it's trust that spikes right at the card form, which
means the signal has to be there, not just somewhere on the page.
- Evidence strength: large-scale commercial usability testing (Baymard runs testing across many sites, not
  a single controlled study).
- [Baymard: Perceived Security of the Payment Form](https://baymard.com/research-articles/perceived-security-of-payment-form)

**Which trust badge people pick is about recognition, not actual security.**
In a Baymard survey of several thousand responses asking which badge gave people the strongest sense of
trust, a single well-known antivirus-brand seal (Norton) was picked far more than any other, including real
SSL certificate seals from other vendors. A plain, made-up "secure checkout" seal with no vendor backing it
at all still beat most of the real security-vendor seals. The seals people trust are not the ones that carry
the most actual cryptographic meaning; they're the ones they've seen before.
- Evidence strength: large-scale usability testing (Baymard), not a peer-reviewed study. Treat the exact
  percentages as Baymard's internal numbers, not an independently replicated figure.
- [Baymard: Perceived Security of the Payment Form](https://baymard.com/research-articles/perceived-security-of-payment-form)

**Badge placement matters more than badge choice.**
Baymard's guidance is to visually box in the card number field and put one or two trust marks inside or right
next to that box — not in the footer. A badge the user never scrolls to see does nothing for the moment of
hesitation.
- Evidence strength: practitioner synthesis of usability testing (Baymard), not an independent experiment.
- [Baymard: Perceived Security of the Payment Form](https://baymard.com/research-articles/perceived-security-of-payment-form)

**Four things keep a site's credibility over repeated visits, not just the first one.**
NN/g's ecommerce trust research names design quality, saying things up front (price, fees, how to contact
someone, policies — without making the visitor hunt or fill out a form to find them), content that's
current and complete, and visible connections to the rest of the web (real contact info, a real address,
links that go where they say). A page can win the first-glance test described in `consumer-psychology.md`
and still lose trust on page three if it hides the price or the cancellation policy.
- Evidence strength: large-scale usability testing, 350+ sites, 53 design recommendations.
- [NN/g: Trust and Credibility in Ecommerce (report)](https://www.nngroup.com/reports/ecommerce-ux-trust-and-credibility/)

**For subscription boxes specifically, three facts remove most of the hesitation: what arrives, when, and
how to get out.**
Baymard's consumables-subscription research (1,200+ hours of testing, 100+ test sessions) found that sites
which put the cancel/skip answer on the homepage — not three clicks deep — measurably reduce the "is this a
trap" reaction. Testing also found a common failure: the primary call-to-action takes users somewhere other
than where they expected, and that mismatch causes outright abandonment, independent of whether the product
itself looked good.
- Evidence strength: large-scale usability testing (Baymard).
- [Baymard: 3 UX Best Practices for Consumables Subscription Services](https://baymard.com/blog/new-research-consumables-subscription-services)
- [Baymard: Consumables Subscription Services CTA pitfall](https://baymard.com/blog/consumables-subscriptions-cta)

**A claim worth flagging as folklore: "X reviews increases conversion by Y%."**
Vendor and agency blogs widely repeat specific multipliers for review counts (we already flagged one such
figure, attributed to Northwestern's Spiegel Research Center, in `consumer-psychology.md`, as unverified).
We did not find the original underlying study during this pass either. Treat any single review-count
percentage as marketing copy, not evidence. What is better supported is the qualitative point from both
Baymard and NN/g: *some* visible, specific, dated feedback outperforms *none*, and vague claims
("thousands of happy customers") read as filler rather than evidence, matching NN/g's point about generic
content being discounted by visitors.
- Evidence strength: weak / contested for the specific numbers; moderate for the qualitative point.

## Pricing and plan-comparison psychology

**Anchoring: the first number shown shifts every number that follows.**
Tversky & Kahneman's 1974 paper is the origin of this effect, but their actual experiment wasn't about
prices — it was a classic demonstration that an arbitrary starting number (spun on a wheel) measurably
shifted people's numeric estimates afterward, by about 20 points. The mechanism — people adjust from a
starting value instead of estimating fresh — is why a pricing page that shows the most expensive plan first,
or that crosses out a higher "was" price, changes how cheap the real price feels, even though no new
information was given.
- Evidence strength: peer-reviewed, founding paper of the heuristic; widely replicated since, though note
  the original experiment used arbitrary numbers, not real prices.
- [Tversky & Kahneman 1974, *Science*](https://www.science.org/doi/10.1126/science.185.4157.1124)

**The decoy effect: an option nobody buys can double the share who buy the plan you want.**
The best-documented demonstration is Dan Ariely's replication of a real *Economist* subscription page, which
offered web-only, print-only, and print-plus-web at the same price as print-only. With all three options
present, most people chose the bundle; the print-only option itself was almost never picked. When Ariely
removed the pointless print-only option and left only two choices, the share choosing the bundle dropped
sharply. The decoy didn't need to be bought — it only needed to exist, to make the bundle look like the
obvious win by comparison.
- Evidence strength: a single well-known experiment (100 MIT students) popularized in a trade book
  (*Predictably Irrational*), not a large or recent academic study. The direction of the effect
  (asymmetric dominance / decoy effect) is separately well established in the marketing and judgment
  literature, but treat Ariely's specific percentages as one demonstration, not a guaranteed multiplier.
- [Wikipedia: Decoy effect](https://en.wikipedia.org/wiki/Decoy_effect) (secondary summary; original is
  in Ariely's *Predictably Irrational*, 2008)

**Choice overload: more plans can mean fewer sign-ups, not more.**
Iyengar & Lepper's 2000 field and lab experiments found that a smaller assortment (6 options) produced more
purchases than a larger one (24–30 options) in several settings, including a jam-tasting table. The effect
doesn't say "always offer the minimum" — it says that past a certain point, more options raise the cognitive
cost of choosing faster than they raise the chance of finding a better match, and some people choose not to
choose at all.
- Evidence strength: peer-reviewed, widely cited (*Journal of Personality and Social Psychology*, 2000).
  Also widely contested in follow-up research — later meta-analyses find the effect is real but smaller and
  less consistent than the original jam study suggested, depending on how meaningfully the options differ.
  Treat "more choice always hurts" as an overstatement; treat "three clearly different plans beats eight
  similar ones" as the defensible version.
- [Iyengar & Lepper 2000, *JPSP*](http://bear.warrington.ufl.edu/brenner/mar7588/Papers/iyengar-lepper-jpsp2000.pdf)

**In real plan-comparison tables, the failure is usually translation, not choice count.**
Baymard's SaaS pricing-page benchmark (10 B2B and 10 B2C sites) found that most test users needed help
understanding at least one row in a plan-comparison table, and the recurring cause was internal product
language instead of a plain outcome — "Priority routing tier 2" instead of "faster support." Usability
testing supported: letting users hide identical rows, grouping related features, keeping column headers
(plan name, price) stuck to the top while scrolling, and alternating row shading. These fixed real
comprehension failures independent of how many plans were on offer.
- Evidence strength: large-scale usability testing (Baymard), not peer-reviewed research, but testing across
  multiple real sites rather than a single study.
- [Baymard: Digital Subscriptions & SaaS UX research](https://baymard.com/research/digital-subscriptions)
- [Baymard: 4 Ways to Optimize the Comparison Feature for Scanning](https://baymard.com/blog/user-friendly-comparison-tools)

## Rules for Marlowby

1. Put the cancel/skip answer and what arrives, when, somewhere the visitor sees without clicking —
   homepage or plan page, not buried in an FAQ. This is already partly covered in `consumer-psychology.md`;
   the subscription-specific research adds that the CTA must actually lead where it claims to.
2. If the site ever collects a card number (even as a fictional demo flow), put any trust mark directly next
   to that field, not in the footer, and don't claim a seal that doesn't exist.
3. Do not invent review-count percentages or specific "N% more likely to buy" claims. State plan facts
   plainly instead of leaning on a borrowed statistic.
4. Plan selector: three plans, genuinely different in what's inside, not just price. If a "decoy" plan
   exists to make the Neighborhood plan look best, its difference from the Grand Tour plan must be real
   (size, not a fake restriction), never a dummy option that exists only to manipulate.
5. Keep the plan comparison to features a subscriber actually cares about ("ships monthly," "5–6 local
   items," "skip anytime") — never internal product jargon in a comparison row.
6. If the most expensive plan is shown first, that's an anchoring choice, not a neutral one — be aware it
   changes how the cheaper plan reads, and decide on purpose, not by accident of layout.
