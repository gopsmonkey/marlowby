# Applied: audit and changes (12 Dec. 2026)

## Follow-up (15 Dec. 2026)

- Removed repeated support paragraphs from the home unboxing beats; each beat keeps its short label and
  one headline.
- The step rail now stays hidden for the full product spread, including the settled-label hold at the end.
  Item labels show only the product name, anchor to their final positions, and use wider row spacing.
- Removed the second blue city-name overlay during the door reveal. The postcard remains the city identifier.
- Replaced the hand-drawn continental outline and false interior lines with simplified state boundaries from
  the cited GeoJSON, projected with Albers equal-area; city pins and route arcs now use geographic coordinates.
- Replaced the sideways city strip with a responsive 12-stop grid. All months, including Lancaster in
  December and the September vote, appear in the initial layout.
- Shortened repeated city summaries, removed the duplicate promises block, and tightened the How It Works
  and Join copy. The How It Works flow has one heading, and its steps no longer repeat their own footnotes.
- Added a lower-edge gradient between the dark route selector and the light route-map section.
- Checked generated structure, JavaScript/Python syntax and whitespace. Browser access was unavailable in
  this session, so the animation and responsive layout have not been visually inspected here.

The site was audited frame by frame (desktop 1256×833 and mobile 375×812) against the rules in this folder.

## Scroll animation (home and city pages)

| Problem found | Rule broken | Change |
| --- | --- | --- |
| The pinned scene lasted 8.2 screens on home and 5.6 on city pages | Long scrolljacks disorient (motion-and-scroll #1) | Cut to 6 and 4.3 screens; 3.8 on narrow screens. `css/home.css` |
| The scene lagged behind the scrollbar; on slow devices it trailed by seconds | The scene must track the scroll (#5) | Progress follows on a time basis (~120 ms) instead of 10% per frame. `js/scene.js` render() |
| The camera dropped so close over the open box that the flaps and text were cropped and the back-flap line sat under the nav | Frame the subject (#6), nav clearance (hierarchy #6) | Camera keyframes 0.27–0.54 pulled back; the whole carton stays in frame |
| The step card covered the box | One focal point; text never covers it | On wide screens the scene slides right while a card is up, and re-centres for the spread and the reveal (`cam.setViewOffset`) |
| Spread items ran off the right edge (field guide cut in half) | Frame the subject | Spread narrowed (720/800 instead of 860/960), and the scene is centred while items are out |
| The final "Savannah, Georgia" heading sat under the fixed nav | Nav clearance | Reveal caption top padding raised to 88–130 px |
| The back flap said "Made by six local shops" while the box holds five | Numbers agree (AI-look checklist) | Now "Made by local shops." |
| Mobile: the spread was washed out by fog and the labels collided | Zero visible defects | Fog distance scales with the camera distance, and mobile labels show only the item name |

## Site-wide

| Problem found | Rule broken | Change |
| --- | --- | --- |
| Home had two plan sections back to back ("Pick your box" and "What each plan actually holds") | Never repeat a section; one job per section | Merged into the plan selector, with a "Compare all three plans" link under it |
| The plan cards repeated one identical box picture three times | Never the same image three times; show real differences | Boxes drawn at relative size: Postcard small, Neighborhood medium, Grand Tour large |
| A scrolling marquee ticker looped forever at the top of every page | No decorative loops (NN/g) | The ticker holds still and shows three facts; one on phones |
| How it works showed four equal pastel tiles | Equal cards read as a template | Restyled as a single timeline with step markers. The last step is marked in amber |

## Entrance animations (13 Dec. 2026, site-wide)

| Problem found | Rule broken | Change |
| --- | --- | --- |
| The three plan cards on Plans sat 48px below where they belonged, permanently, covering the fine print under them | Zero visible defects; one focal point | `gsap.from()` reads the element's current value as the *end* of the tween, so a ScrollTrigger refresh after the start state was applied left them animating 48px to 48px. Rewritten as `gsap.fromTo()` with explicit values, in `js/main.js` |
| The 3D tilt on cards never ran anywhere on the site | Interactive elements need real states (interaction-and-state-craft #1) | A finished GSAP tween leaves its inline transform behind, and inline beats the stylesheet, so `.tilt`'s CSS transform could never apply. The entrance tweens now `clearProps` afterwards and hand the element back |

## Not done yet (next candidates)

- **The 2027 route carousel** shows twelve near-identical box renders. Give each city a distinct visual, such
  as its skyline silhouette (already drawn in `js/skylines.js`) or a local photo with a credit.
- **"From our test boxes" quotes**: the site is fictional, so make sure the credits page states that these
  quotes are illustrative. Otherwise remove them; invented reviews presented as real would undercut trust.
- **Page heroes** all use the same "big heading left, small lead right" template. Break it on at least one
  page, for example Makers or About.
- **Typeface count** (four families) is above the research's "one display plus one body" ideal. It is kept
  for now because the roles are strict and come from the logo (see `css/type.css`).
- Run the checklist in `avoiding-the-ai-look.md` on the Makers, FAQ, Join and field-guide pages.
