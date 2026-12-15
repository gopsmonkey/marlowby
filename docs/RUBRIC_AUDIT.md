# BPA 365 Website Design and Development Team: rubric audit

**Source:** user-supplied 2026–27 event rubric, `365_Website_Design_and_Development_Team (2).pdf` (pages 1–5). This is a project checklist; it does not authorize submitting forms, entering a team roster, or signing releases for anyone.

## Website scoring criteria

| Rubric area | Current evidence | Status / next step |
|---|---|---|
| Topic and required content | Home, plans/pricing, cities/boxes, maker/product stories, reservation CTA, and About/mission pages cover the Marlowby local-city subscription brief. | Present. Confirm final copy and product quantities against the team's final concept. |
| Page layout (60) | Shared navigation, type and design tokens are generated from `tools/build.py`; pages use the same responsive system. The Cities page carries the Atlas-inspired editorial structure; plans compare three subscription levels. | Implemented. A complete visual sweep of every route at final submission size remains to be done. |
| Graphic media (60) | Locally authored 3D scenes, illustrations, maps, item renders and cited photography are listed in Works Cited. Atlas and Apple are cited as layout references. | Implemented with attribution. Verify the final asset list and permissions before packaging. |
| Content (60) | Subscription details, route, makers, city guide, FAQs, mission and CTAs are present. Makers/products/quotes/vote counts are disclosed as illustrative. | Present. Proofread final text and check all facts against source notes. |
| Technical (60) | Python generator builds all 23 pages, search index and service worker. A source/build pass succeeded; local links, fragments, referenced images and duplicate IDs were checked. | Build and structural checks pass. Independent HTML validation, performance/accessibility scoring and cross-browser checks remain pending. |
| Navigation (50) | Shared header/footer and in-page links; search index has 223 records. Internal page links, fragment targets and local image paths were checked across all HTML files with zero missing targets. | Structural check passes. Exercise keyboard navigation and interactive states in the final browser/device. |
| Responsive/accessibility expectations | Responsive CSS, skip link, visible focus styles, reduced-motion rules, labelled fields, validation/status regions and image fallbacks are present. Accessibility copy now describes these as features, not certification. | Features present; contrast, zoom/reflow, complete keyboard and screen-reader review are not certified yet. |
| Security/performance | Self-hosted assets and content security policy are in the project. | Recheck production headers, offline behavior and load performance on the presentation device. |
| Copyright/fair use/AI policy | Works Cited includes research, software, typefaces, photography, self-created work and AI tools; recent Apple/Atlas layout references and Codex use have been added. | Check every AI session/tool/model and every asset with the full team. Complete the official AI Usage & Documentation Form; do not rely only on this page. |

## Team and submission items outside the website

The rubric also scores the presentation and requires a properly formatted submission package. These cannot be completed accurately from the website alone:

- Replace the working team name and empty `TEAM` list in `tools/build.py` with the registered team name and actual member names/roles, then rebuild. No roster has been invented.
- Assemble the required single PDF with the live URL (and credentials only if the site requires them), Works Cited, BPA release form(s), and completed AI Usage & Documentation Form. Obtain required releases and signatures from the relevant people.
- Save using the assigned team ID and the rubric's required filename. The event document lists the deadline as 1 April 2027, 11:59 p.m. Eastern.
- Rehearse setup (3 minutes maximum), presentation (10 minutes maximum), and judge Q&A; make sure at least two original team members participate and clearly describe their roles.
- Prepare the presentation device and verify the site works on that device without relying on venue internet.

## Verification record

- `python3 tools/build.py .` — passed; generated 23 HTML pages, 223 search records, and a service-worker precache of 106 files.
- `git diff --check` — passed.
- Static pass across all HTML files — 0 broken local page links, missing in-page fragments, missing local image references, or duplicate IDs.
- Browser pass — not completed in this audit. Chrome showed a blank local-file page, and the sandbox blocked starting the local HTTP preview server. Do not present visual, interaction, WCAG, Lighthouse, or cross-browser checks as freshly passed on this basis.

## Current priority

Before calling the entry submission-ready: add the real team roster and roles; reconcile AI/asset records with every team member; complete the official forms and releases; then perform the browser, accessibility, cross-browser, and final proofreading checks on the submission build.
