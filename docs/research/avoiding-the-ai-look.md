# Avoiding the "AI look"

Generated sites rarely look *bad*. They look like the average of every site. Models produce the median of
their training data, and starter kits and default palettes reinforce it. The fix is deliberate, specific
choices that could not be swapped onto another brand.

Sources (practitioner opinion, not research):
- [Kosta Canatselis: Spot the slop](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c)
- [21st.dev: How to make a website not look AI-generated](https://21st.dev/blog/website-not-look-ai-generated)
- [dev.to: How to fix the AI-generated look](https://dev.to/alanwest/how-to-fix-the-ai-generated-look-in-your-frontend-1ahh)
- [dev.to: Why every AI-built website looks the same](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p)

These line up with the research on prototypicality and complexity in
[consumer-psychology.md](consumer-psychology.md). Familiar *structure* is good; generic *content* is not.

## The tells, and the fix for each

| Tell | Fix |
| --- | --- |
| Purple-to-blue gradients as decoration | Use color for meaning (the action, the state). Derive the palette from one real source. Ours is the logo. |
| Default palette (indigo, slate) | Replace it outright with brand tokens (`--navy`, `--blue`, `--amber`, `--cream`). |
| Inter or another default face, untuned | A chosen display face plus a body face, with tuned tracking and leading. |
| Centred hero, three equal feature cards, the same section order | Break symmetry once per page, and show real, uneven weight. |
| The same radius, shadow and padding on everything | One radius vocabulary. Borders and contrast instead of shadows. Vary spacing on purpose. |
| Generic copy ("Unlock", "Seamless", "Your all-in-one…") | Specific claims only this product could make, with numbers. Use the cover-the-logo test. |
| Stock and illustrative imagery, the same picture repeated | The real product, at real relative scale. Never the same image three times. |
| Everything fades in with the same timing, or decorative loops | Motion only where it explains. Vary timing by distance. No marquees. |
| Icons on every card | Use icons only where they carry meaning. |
| No empty, error or loading states | Design the unhappy paths, with human error copy. |
| Everything shown at once | Progressive disclosure. Detail on demand. |

## Checklist before shipping a section

- [ ] Cover the logo. Could this section belong to another subscription box? If yes, make it specific
      (city, maker names, numbers, dates).
- [ ] Is any image or card repeated identically? Make them differ in a way that carries information.
- [ ] Does any motion loop or run without explaining something? Remove it.
- [ ] Squint test: does exactly one thing lead?
- [ ] Is anything clipped, overlapping or hidden under the nav at 1280×800, 768×1024 and 375×812?
- [ ] Do the copy's numbers agree across the site (item counts, prices, dates)?
