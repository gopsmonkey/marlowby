# Motion and the scroll animation

## Findings

**Animation must have a job.** NN/g says motion works best as subtle feedback: it confirms an action,
shows a change of state, explains where something came from or went, or signals that an element can be
interacted with. It should not be used for surface-level "delight". NN/g also warns against:
- competing simultaneous animations
- time-filling transitions
- looping decorative motion
- [NN/g: The role of animation and motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)

**Timing.** Most UI animations should run 100–500 ms, scaled to the size of the change and the distance
travelled. The shortest duration that does not feel jarring is best. The more often users see an animation,
the shorter and subtler it should be.
- [NN/g: Animation duration](https://nngroup.com/articles/animation-duration)
- [Material motion: duration & easing](https://m1.material.io/motion/duration-easing.html)

Material's pairing: standard easing with a short duration (about 300 ms) feels functional, while emphasized
easing with a longer duration (about 650 ms) feels expressive. Things entering the screen decelerate; things
leaving accelerate.

**Scrolljacking: usually more pain than benefit.** NN/g's usability testing found:
- most participants were at least mildly disoriented
- long scrolljacks were the worst, and some users thought they were a bug
- short scrolljacks that progressively disclose something valuable worked; BBC's before/after story was the
  positive example
- task-focused users were the most annoyed, especially when they had to read text while the scroll was
  altered
- changing scroll direction, and mobile in general, made everything worse
- a sticky navigation gave users an escape hatch

[NN/g: Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/)

**Parallax** carries the same risks, and a controlled study found no usability or enjoyment gain from it.
- [NN/g: Parallax usability](https://www.nngroup.com/articles/parallax-usability/)

**Implementation quality.** Scroll effects should run smoothly, off the main thread where possible, and
honour `prefers-reduced-motion`. NRK's case study describes moving from janky main-thread JavaScript to
smooth scroll-driven animation.
- [Chrome: scrollytelling guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling)
- [NRK case study](https://developer.chrome.com/blog/nrk-casestudy)

## Rules for the Marlowby unboxing

1. **Short runway.** The pinned scene should last as few screens as possible. The home scene was
   cut from 8.2 to 6 viewport heights and city pages from 5.6 to 4.3. Scroll speed is never altered.
2. **It must tell something.** Each beat discloses one fact:
   - the drop: it comes to your door
   - the tape: local shops
   - the flaps: five shops, one city
   - the spread: every maker named
   - the postcard: the city reveal

   If a beat teaches nothing, cut it.
3. **Always escapable.** The sticky nav, the step rail and the "Skip the unboxing" link stay available.
4. **No reading while scrolling.** Step cards hold at most one heading and one short line.
5. **The scene tracks the scrollbar.** Smoothing is time-based (about 120 ms to catch up), so a slow device
   never leaves the scene seconds behind.
6. **Frame the subject.** The whole box stays in frame at every beat. Text cards never cover it: on wide
   screens the scene slides right while a card is up, and it re-centres for the spread and the reveal.
7. **Reduced motion** jumps between end states with no arcs, tumbles or bobbing. This is already
   implemented in `js/scene.js`.
8. **UI micro-motion** (cards, buttons, tabs): 150–300 ms ease-out going in, 120–200 ms going out. Nothing
   loops except loading signals.

## Reference review (15 Dec. 2026)

[Oryzo](https://oryzo.ai/) and the [Lusion Oryzo project](https://lusion.co/projects/oryzo_ai/)
use a tightly controlled scroll story: each beat has a clear subject, and the surrounding interface stays
quiet. Marlowby can borrow that discipline without borrowing Oryzo's visual treatment or heavier motion.
The site is a product story, so movement should clarify the box and its contents. During the item spread,
keep the step rail out of the way, give product labels a short name-only treatment, and hold each label at
its settled position instead of following a moving object. The dark-to-cream route selector also gets a
soft fade at its lower edge so the background change reads as one section transition.

The user's Designeer inspiration link, `https://designeer.xyz/inspiration`, was not reachable by the
research browser during this review, so no design claims are attributed to that page. Similar city-box
pages such as [Explore Local](https://www.shopexplorelocal.com/) and [Destination Delivered](https://destinationdelivered.net/products/destination-delivered-subscription-box)
were considered for the need to make the city and contents immediately understandable; Marlowby's selector
keeps that information compact rather than adding another long content chapter.
