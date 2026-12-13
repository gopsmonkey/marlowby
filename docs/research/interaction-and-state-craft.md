# Interaction and state craft

`motion-and-scroll.md` covers animation purpose, scrolljacking, and the unboxing scene's timing rules. This
file covers the layer below that: what happens when someone's cursor or keyboard actually touches an
element, and the numbers behind motion that feels expensive versus cheap.

## 1. State craft: what templates skip

A generated layout usually only designs one state per element — the resting one. A high-craft interface
designs all of them, and treats the transitions between them as part of the design, not an afterthought.

**The state checklist.** The Web Interface Guidelines project (a practitioner checklist maintained by Vercel
designer Rauno Freiberg, with contributions from other product designers) lists hover, focus, active,
selected, loading, success, and error as the set of states a real interactive element needs, and says each
should carry more visual contrast than the resting state.
- [Rauno Freiberg et al.: Web Interface Guidelines](https://interfaces.rauno.me/) — practitioner checklist,
  widely cited, not a study.

**Disabled is not just gray-and-inert.** Two specific rules worth keeping: disable a submit button after
submission so a slow network does not let someone fire it twice, and never put a tooltip on a disabled
button — a tooltip that only keyboard/screen-reader users could reach via a non-focusable element is
useless to them, so it is an accessibility dead end, not a convenience.
- Source: same Web Interface Guidelines checklist. Practitioner opinion, but the accessibility point follows
  directly from how screen readers handle disabled elements (they are removed from the tab order, so a
  hover-only tooltip never reaches assistive tech).

**Optimistic feedback.** When an action is very likely to succeed (saving a preference, adding to a list),
update the UI immediately and roll the state back with a visible message only if the server rejects it.
Waiting for a round trip before showing any change is what makes an interface feel like it is running on a
server in 2008. This is standard practice at companies like Linear and Vercel, documented in the same
checklist; it is not something with controlled-study backing, but the underlying idea (perceived latency
matters more than actual latency) does have research behind it in NN/g's response-time work.
- [NN/g: Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/) —
  classic, well-supported (Miller 1968, Card et al. 1991): under 0.1s feels instant, under 1s feels
  uninterrupted, under 10s is the point attention is lost.

**Cursor and affordance.** Decorative elements (background glows, gradient blobs) should have
`pointer-events: none` so they never eat a click meant for something underneath. Interactive text should
disable `user-select` so a quick double-click doesn't select a word instead of firing the button. These are
small, but their absence is exactly the kind of thing that makes a site feel assembled rather than built —
the designer never actually clicked around their own page.
- Source: Web Interface Guidelines, practitioner opinion.

**Empty and error states, specifically.** NN/g's guidance on both is more substantial than blog opinion —
it is based on usability testing, not just a preference:
- An empty state's first job is to tell the user what's going on: no content yet, versus still loading,
  versus broken. A blank area with nothing in it reads as "is this broken?" to a real user.
- Error copy should be plain language, name the actual problem, and say what to do next — not apologize,
  not show a code. The best error message is the one prevented by better input constraints in the first
  place.
- [NN/g (Kate Kaplan): Designing Empty States in Complex Applications](https://www.nngroup.com/articles/empty-state-interface-design/) —
  practitioner guidance from a research-based organization.
- [NN/g: Error-Message Guidelines](https://www.nngroup.com/articles/error-message-guidelines/) and
  [10 Design Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/) —
  same.

**Focus, specifically.** Two rules that matter more than they look:
- Use `:focus-visible` rather than suppressing outlines outright — mouse users don't need a ring on click,
  keyboard users absolutely do, and removing the ring for everyone to "clean up" a button is a common and
  damaging shortcut.
- A box-shadow-based focus ring (rather than the default `outline`) can follow a rounded corner; a plain
  outline draws a rectangle over a rounded button and looks like an afterthought.
- [Web Interface Guidelines](https://interfaces.rauno.me/) — practitioner opinion, but well aligned with
  WCAG 2.2's focus-visibility criteria (see `craft-details.md`).

## 2. Easing and timing: real numbers

**Duration bands.** Across sources, the same shape of answer keeps showing up: small, frequent interface
changes should be fast (under ~200 ms), larger or less frequent transitions can run longer (300–600 ms),
and anything past about a second starts to feel like it's wasting the user's time.
- Web Interface Guidelines: "animation duration should not be more than 200ms for interactions to feel
  immediate," and duration should scale with the size of what's moving.
- Material Design 3 formalizes this into duration tokens: short (50–200 ms) for small or frequent
  transitions, medium (250–400 ms), long (450–600 ms), and extra-long (700–1000 ms) for large, full-screen
  transitions. [Material Design 3: Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) —
  design-system documentation, not a controlled study, but internally consistent and widely adopted.
- NN/g's older guidance lands in the same place from a different angle: 100–500 ms for most UI animation,
  shorter the more often a user will see it. [NN/g: Animation duration](https://www.nngroup.com/articles/animation-duration/).

**Why ease-out for entrances.** An element entering the screen should decelerate into place (fast start,
slow finish) — it reads as something settling, arriving under its own motion. An element leaving should do
the reverse and accelerate away. Reversing this (easing in on an entrance) feels like the object is being
forced onto the screen rather than arriving.
- Val Head, a UI-animation specialist who wrote the O'Reilly book *Designing Interface Animation*, frames
  it directly: "entrance should inform the exit," and recommends ease-out curves — slow at the start, fast
  in the middle, slow at the end — for things arriving on screen.
- Apple's Human Interface Guidelines echoes this at the platform level: built-in easing is applied at the
  start and end of layout/appearance animations, and the broader principle is that motion should look
  physically credible — "motion that doesn't make sense or appears to defy physical laws can make people
  feel disoriented."
- [Apple: Human Interface Guidelines — Motion](https://developer.apple.com/design/human-interface-guidelines/motion) —
  platform vendor guidance, strong authority for anything that runs on Apple platforms, otherwise
  practitioner-level for the web.

**Specific curve values**, for reference if hand-tuning cubic-beziers:
- Material's standard easing is `cubic-bezier(0.2, 0, 0, 1)` — 80% of the motion happens in the first 20%
  of the duration, then it decelerates through the rest.
- Material's emphasized-decelerate curve, used for more dramatic entrances, is roughly
  `cubic-bezier(0.05, 0.7, 0.1, 1)`; emphasized-accelerate (dramatic exits) is roughly
  `cubic-bezier(0.3, 0, 0.8, 0.15)`.
- Material's newest ("expressive") system replaces hand-tuned curves with actual spring physics (mass,
  stiffness, damping) rather than cubic-bezier approximations, because a spring responds correctly to being
  interrupted mid-motion — a bezier curve that gets interrupted and reversed can look like it stutters.
- [Material Design 3: Easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) —
  design-system documentation.

**What makes motion feel cheap.** Pulling the threads above together, the recurring failure modes are:
linear (no easing at all, so motion feels mechanical); the same duration and curve used for every element
regardless of size or distance (a tooltip and a full-page transition should not move at the same speed);
animating things no one asked to see (decorative loops, background drift); and motion that keeps running
once the task it signaled is finished (a spinner that outlives the request). Looping animation should pause
once scrolled off-screen, both for cost and because a background element thrashing away is exactly the kind
of "ambient polish" that reads as decorative rather than purposeful once you notice it.
- Source: synthesis of Web Interface Guidelines + Material + NN/g above. This bullet is my own
  synthesis, not a single citation.

## Rules for Marlowby

1. Design every interactive element's hover, focus, active, disabled, loading, and error state before
   calling it done — not just the resting state.
2. Use `:focus-visible`, not a suppressed outline. If the default outline clips a rounded corner, replace it
   with a box-shadow ring that matches the element's radius — never remove focus styling without a
   replacement.
3. Never put a tooltip on a disabled control.
4. Disable submit buttons immediately on submission (checkout form, mailing-list form) to prevent duplicate
   requests, and show a loading state on the button itself, not just a page-level spinner.
5. Any state change the user caused directly (adding to a list, saving a setting) should update the UI
   immediately; only roll back with a visible message if the request actually fails.
6. Keep small, frequent UI motion (button press, tab switch, card hover) under ~200 ms. Reserve 300–600 ms
   for larger transitions (page-section reveal, the unboxing beats already specced in
   `motion-and-scroll.md`).
7. Entrances ease out (decelerate into place); exits ease in (accelerate away). Don't use the same curve for
   both directions.
8. No animation should loop indefinitely once scrolled out of view, and no animation should exist that
   isn't confirming an action, showing a state change, or explaining where something came from.
9. Empty states (no search results, empty cart) must say what's happening and offer a next step — never a
   blank area with no explanation.
10. Error messages name the actual problem in plain language and say what to do next. No "Something went
    wrong" with no path forward.
