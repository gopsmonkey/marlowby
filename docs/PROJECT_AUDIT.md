# Project audit

Verified against the working tree on 8 December 2026, before any changes from this
round. Each line was checked in the code or the built pages rather than assumed.

## What the brief flagged, and what is actually true

| Brief item | Finding | Action |
|---|---|---|
| 5.3 "Route jumps August → October; September missing" | **Not a bug.** September is deliberately a members' vote, not a fixed city: `CITIES` holds 11 cities, and September is its own calendar row linking to a vote with four candidates. 11 + 1 = 12 months. Box numbers follow the month, so the voted box keeps No. 09 | None. Documented here so it is not "fixed" by mistake |
| 5.5 "Maker count may be wrong" | **Real bug, confirmed.** The homepage says *"Six things from six Savannah businesses"*, but the six items come from **five** businesses — the sixth, the walking map, is credited "Drawn for Marlowby", which is us, not an independent business | Fix the count, and fix the cause (see below) |
| 5.1 "Box contents do not map to the tiers" | **Real gap, confirmed.** No plan selector exists anywhere (`grep` for a plan switch in `js/main.js` and `plans.html` returns nothing). The homepage shows one fixed set of six items while the plans advertise 4–5 / 7–9 / 10–12 goods, and nothing connects them | Build the selector, and author enough real content to back every tier |
| 5.2 "Checkout may imply a payment" | **Already honest.** `join.html` states "Nothing is charged" and labels itself a concept site. The flow already shows every charge, the Alaska/Hawaii shipping fee and the renewal terms | Keep; extend rather than rebuild |
| 5.4 "Illustrative content disclosure" | **Already present.** The Works Cited page carries the fictional-company disclosure, and the homepage item list is labelled illustrative | Keep |

**The root cause behind 5.1 and 5.5 is the same:** the Savannah lineup only ever had five
goods. A tier promising "10–12 local goods" cannot be shown honestly from five, and the
sixth tile had to be padded with our own map to reach "six". Fixing the wording alone would
leave the plans unevidenced, which the brief explicitly rules out.

## Architecture as it stands

| Area | State |
|---|---|
| Build | `tools/build.py` generates all 22 pages, the search index, sitemap, manifest and service worker. Pages are never edited directly |
| 3D | three.js r128, self-hosted. `js/scene.js` (falling box, shelf, box-opening), `js/skylines.js` (11 city skylines), `js/carousel.js` (curved item belt) |
| Motion | GSAP + ScrollTrigger + Lenis, all self-hosted |
| Assets | Six studio item renders (`img/items/*.webp`, 92 KB total) from `tools/render-items.py`; box photos baked by `tools/render-shots.sh` |
| Offline | Service worker precaches 85 files; pages network-first, assets cache-first |
| Security | CSP `default-src 'self'` on every page, no third-party requests, no cookies or trackers |
| Docs | Architecture, design system and testing notes already exist in the team vault (`~/marlowby-vault`), not in this repo |

## Tooling actually available

Checked rather than assumed, because the brief asks for honesty here.

| Tool | Status |
|---|---|
| Playwright | **Available** and already used for every browser test in this project |
| ui-craft (rea-skills) | **Available**, used for the Atlas experiment |
| Superpowers, frontend-design, engineering, code-review, claude-mem, obsidian, ponytail, ruflo | **Installed** |
| Chrome DevTools MCP | **Not installed** |
| Context7 MCP | **Not installed** |
| Figma MCP | **Not installed** |
| CodeRabbit | Installed, but its MCP connector is not authenticated this session |

MotionSites references in the brief were checked: `motionsites.co/prompts/travel-website`
exists and does list Switchback, Fah Stays Bangkok, Saipan Side and Hachure Nav.

## Competition position

The official 2026–27 event 365 guidelines are already in hand
(`~/Downloads/365_Website_Design_and_Development_Team.pdf`) and the assigned topic **is**
Marlowby, so there is no topic conflict. AI Policy Level 2 applies; every session is
already cited in MLA on the Works Cited page. Submission is due 1 April 2027.

A full rubric self-assessment already exists in the team vault
(`02 Scorecard/Rubric Self-Assessment.md`) and is not duplicated here.
