# Goldtag progress

## Now
- Upgrade plan (Sathwik, 2026-12-22): Batch 0 (validate, no code) done on branch `upgrade-b0-validate`, table below. Waiting for his ?diag screenshots and his yes before Batch 1.
- Phase 0 (branch `phase-0-setup`, draft PR https://github.com/Sathwik-0/goldtag/pull/1). Steps 1 to 8 done. Stop A approved 2026-12-19. Phase 0 complete.
- Phase 1 (branch `phase-1-stills`, draft PR https://github.com/Sathwik-0/goldtag/pull/2, based on `phase-0-setup` because main is not merged yet). Done: stills pipeline; visual system, copy, top bar, menu, footer, skip link; home still story (first full pass, shots checked at 1440 x 900 and 390 x 844). Done: inner pages, 404, sitemap, robots, metadata; phone pass (mobile-native), impeccable audit (detector clean, contrast and aria fixes), Lighthouse home mobile 97/96/100/100, desktop 100 performance; review/phase1 shots. Stop B approved 2026-12-19 ("approve at stop b", recommendations taken). Phase 1 complete apart from items that need Sathwik (below).
- Phase 2 (branch `phase-2-engine`, draft PR https://github.com/Sathwik-0/goldtag/pull/3, based on `phase-1-stills`): engine and chapter 1. Step 2 done: frames for s02 to s06 cut (see Frame sizes). Frames re-cut 2026-12-20 after a check by eye found the cleaner leaving pale star shapes in s04 to s06: the large star (1741,899) is a 30% white overlay fixed on every frame, now removed exactly by un-blending its measured alpha map (scripts/cleanup/star_1741_899_alpha.npy, from plain ground in s05 and s06) with the antialiased rim inpainted; the small star (1835,996) is tracked per frame (s02 slides it off to the right) and two faint stretches are placed by eye (s04 end, s06 under the dog). Checked by eye on every 4th to 6th frame of all five clips at 1440: clean. The blocky pixel patches are in the source clips and stay. Sathwik approved the polish on 2026-12-20; phase-1-polish merged in here (new footer, motion fixes, copy). Steps 3 to 5 (chapter 1) working on the canvas, checked in Chrome with software WebGL at 1440x900: lib/story/engine.ts draws the arrival (ditherIn, about 1.5 s, its clock capped at 50 ms a frame so a stall cannot skip it; the hero loop crossfades in only after it), then the SplitText headline reveal; scene 2 breakup with the bowl flash, s02 film then crossfade to s02_last, s03 burn, s03 to s06 films with crossfades, scene 7 pixel flood from the tag to s08, hand over to the still story at s08. Gl class set before paint (desktop, WebGL2, live); webglcontextlost falls back to the still story. Phone: canvas only for scene 2 (768 frames), s02 is 1.6 screens on phones. Phone s02 lines up with the portrait crops (x 0.53 to 0.70). Step 7 done: npm run scrollclip built (scripts/scrollclip.mjs), clips and shots in review/phase2. paperDraw (s13) and the lapis rise (s14) are left for phase-3-terms, where HANDOFF lists them with their frames. Stop C answer 2026-12-20: Sathwik says fix: on his laptop (Chrome) and Android phone scene 2 shows only a still. Checked the deployed preview in Chrome at 1440x900 (dpr 1 and 2) and a Pixel 7 size: every s02 to s06 frame and manifest loads (200), WebGL2 starts, the engine runs and plays; so the files, paths and build are fine. Not yet reproduced: his devices take one of the still story switches (reduced motion or save data, WebGL2 off, shader failure, frames not decoding), which were all silent. Added lib/story/diag.ts: every switch records its reason; dev console error for a missing frame or still; preview builds post the report to /api/diag (runtime log, kept 1 hour on Hobby); ?diag shows it on the page. Fixed: a 404 frame was re-fetched in a loop. Frame budget raise approved by Sathwik 2026-12-20. Item 1 of his five decisions done: crumble mode 6 in the compositor (cells of 30 px desk, 22 px phone; PCG hash delay mixed 62% toward the distance from the bowl rim ellipse RIM_EDGE fitted to s02_last; cells shrink and slide down, Bayer dither into lapis, a thin gold band at the break; the next image shows through), used for s02_last into s03 on desk and phone; film grain made static so nothing shimmers at rest; plain crossfade if reduced motion turns on mid visit (with it on from the start the still story shows, no transitions). Cost per frame, software WebGL so ratios only: 585x1266 crumble 38 ms vs crossfade 41 and burn 50; 2160x1350 crumble 138 vs crossfade 155 and burn 182, so about a crossfade. Shots: review/phase2/before_item1.jpg, review/phase2/after_item1_crumble.jpg (live preview). Item 2 done: the top bar audit button stays on screen and clickable over the footer (only the wordmark, MENU and the hairline step aside); a chapter indicator I to V (components/story/ChapterNav.tsx, a nav with links to s02, s08, s13, s16 and #audit, aria-current on the chapter under the middle of the screen, hidden on the arrival and the footer; laptop bottom left on the base line, phone under the bar at the left); the audit button, same words, under the last words of chapters I to IV (s06, s10, s14 fit, s16 questions; scenes.ts chapterEnd); Skip to the free audit was already the first keyboard stop (checked with Tab). The nav's screen reader name is Chapters (not shown on the page). Also fixed: scene 10 copy was squeezed into a thin column on phones (a laptop width rule had no media query). Item 3 done: on a phone (390x844) the first screen shows the headline (2 lines), the subline and FIND WHAT STOPS MY BUYERS together in the open sky above the woman's head, no scroll; the small print follows on cream. The subline and button moved into hero__top (hero__act) so they stay with the headline; laptop spacing unchanged. The phone headline had been held to 45vw (175 px) by a laptop rule, which made it six lines. Item 4 done: one fluid type scale as Tailwind theme tokens in app/globals.css (@theme: --text-step--2 to --text-step-6, 360 px at ratio 1.2 up to 1440 px at ratio 1.333, step 0 = 16 to 18 px; --text-label 11 to 12 px; --leading-display 1; --tracking-display -0.015em; --tracking-label 0.12em; --measure-body 46ch, about 50 characters). Every font size on every page now uses a token: body step 0 (16 px phone, 17 to 18 px laptop), h-hero step 5, h-section step 4, h-small and questions on phone step 2, questions step 3, page and 404 titles and menu links step 5, long page titles step 4, the inner footer wordmark step 6, small print step -1, all mono labels and buttons the label token (11 to 12 px, 0.1 to 0.12em). Display line height 1 (h-small 1.05), tracking -0.01 to -0.02em. Two exceptions kept on purpose: the footer wordmark (a logo sized to fit its frame) and the gold script word in Asked before starting (1.3em of its heading). The top bar fits at 360 px with labels at 0.1em (below 380 px MENU sits beside the audit button); at 320 px it runs 12 px into the gutter. Phone chapter numerals step aside in the two scenes where words scroll under the bar (s13, s18). HANDOFF.md and docs/assets.md now say the scene 12 sample ads use a made up dog supplement brand (not Zesty Paws or PetLab Co.); A2 no longer calls for a real review quote, since a made up brand has none. Item 5: all 20 scenes stay, none merged. Before and after sheets from the deployed preview: review/phase2/before_item1.jpg and after_item1_crumble.jpg, item2_nav_before_after.jpg, item3_phone_first_screen.jpg, item4_type_before_after.jpg. **Now:** all five decisions built; waiting for Sathwik's ?diag screenshots from his laptop and phone to find why scene 2 shows only a still there, then fix, prove on the live link, Stop C again for Sathwik's ?diag screenshots for the scene 2 cause. Later clips (s09 to s20) also need the 1741,899 star checked before their frames are cut.

- Phase 1 polish (branch `phase-1-polish` from `phase-1-stills`, draft PR https://github.com/Sathwik-0/goldtag/pull/4), Sathwik's brief of 2026-12-19. Phase 2 paused on `phase-2-engine` (pushed, not merged) until he approves the polish. Order: setup (done), pet copy (done), HairlineLayer and header (done: components/HairlineLayer.tsx with rails, ticks, base line, section label on a tick, crop mark frames with gold sparkles per scene from `frame` in lib/story/scenes.ts mapped by cover math in Story.tsx, The Work ruler with counter; static page variant in PageHero; soft solid bar with blur and hairline on every page; .btn is ink with a gold outline, .btn--solid gold only on the audit form send), home scenes (done: text blocks as chip, headline, hairline, body; hero small print on a glass strip under a hairline; s14 fit split by hairlines; Questions without the band, current card sharp on glass in a crop frame, neighbours scaled and blurred, connector with a square marker; audit form fields on glass panes tilted 0.6 to 1.2 degrees, words level, send solid gold; footer see-through in a gold crop frame with four sparkles, measured 7:1 or better behind its text so no backing), 404 (done: dog painting from chat at 2000 px as art/stills/nope.png, star at 1910,1035 inpainted, untouched copy in art/stills/originals/nope.png; full bleed, small 404 on a hairline, headline, ink button home; the plain line is a [TODO] until Sathwik writes it), inner pages (done: PageHero has no box, the words sit on the calm part of each painting via place top, left or right with a soft glow, chip and hairline; phones get a glass panel at the foot; headings with nothing under them (About toolkit and beyond, Creative Strategy columns) show only in development; split grid with a hairline on About, Services, Contact; hairline between body sections; inner footer is the same framed panel as home, wordmark left and the rest right), checks (done: build, lint, check:copy, budget pass; reduced motion and no JavaScript keep the stacked story with the layer hidden; npm run scrollclip is still a Phase 2 stub, so smoothness needs Sathwik's phone), stop: approved by Sathwik 2026-12-20, merged into phase-2-engine. Open for him: the 404 plain line ([TODO] until written). Reference screenshots of pear.no are method only: never in the repo, public/ or the build (reference/ is ignored by git, Vercel and tracing).
- Motion study (2026-12-20, Sathwik's recording of pear.no, method only, frames kept out of git): study, comparison and fix plan in docs/pear-motion-study.md. Sathwik said yes on 2026-12-20; fixing in order, one push per fix. Done: fix 1 (lib/motion.ts holds every shared ease, length and gap, mirrored as --dur-* in globals.css); footer rebuild (his brief of 2026-12-20, below). Done: fix 2 (every scene after the hero: copy waits for the picture, the headline sharpens from an 8 px blur as it rises 14 px in 0.5 s, chip, hairline and body follow 0.22 s later, the block leaves in a 0.3 s blur fade and replays on the way back; Story.tsx). Done: fix 3 (every painting pushes in slowly while on screen, scrubbed: 1.15 on desktop toward the detail its crop frame marks, 1.06 on phones; s08 carries on from s07; one screen scenes now hold their words from top 8% to bottom 45%). Open: s11 (blank parchment) and s17 (empty night) still read as empty, since a push shows nothing on a plain ground; ask Sathwik before shortening them. Sathwik, 2026-12-20: leave them for later. Done: fix 4 (chapter hand overs in lib/motion.ts: s09 settles from 1.12, s13 is uncovered by a soft edge rising from the foot, s15 zooms 1.8x into its tag as s16 arrives, s17 night sweeps in from the left; all other scenes crossfade; mask and scale only, Phase 2 shaders can replace them). Done: fix 5 (s18 chain, scrubbed: the Herald rises in from the left (desktop), Sirius flares, the other stars light outward from it, the lines draw; then the headline blurs in, body and glass fields drift in from the right, once, replaying on the way back). Done: fix 6 (Questions: "starting" writes on left to right in 0.9 s as the heading lands, the card strip grows from 0.78 with the scroll, each answer waits 0.32 s for its card then sharpens from a blur; the existing sideways step with blurred neighbours stays). Done: fix 7 (hero on load, CSS so it starts with the first paint: painting sharpens from a 12 px blur in 0.7 s, then the headline, the button settles at 0.52 s, the small print at 0.68 s; on leaving, the hero words clip away to the left in 0.45 s before the picture changes and come back on the way up). Done: fix 8 (crop frames draw out of their corners 0.75 s after a scene settles and the sparkles turn in after them; the footer painting rises over the night with a feathered top edge, then the thin frame draws down, the wordmark sharpens from a blur, the tagline and the bottom row follow, replaying on the way back). All eight fixes done; Sathwik to check smoothness on his phone.
- Footer, scene 20 (2026-12-20): the painting fills the screen (drawn at 189% width so the woman, tree and man fill it, tree on the centre line; phones upright use the portrait crop from the woman through the tree to the dog, phones sideways use the wide crop), one thin ink frame round the centre column, no panel and no ruler ticks, wordmark very large above the tree, tagline small on two lines, one mono row along the foot (stacked on phones). Top bar and hairline layer fade out while the footer is on screen, on every page. The AI credit line and Last updated are gone from every footer and from HANDOFF.md and docs/build.md: never add them back without asking Sathwik. Contrast under every footer letter measured 8.5:1 or better at 1440x900, 1920x875, 1024x768, 390x844 and 844x390. Sharpness: 1.06x of the 2560 still at 1440, 1.4x at 1920 wide (slightly soft; only a wider painting would fix it). Also fixed: the Questions strip widened the home page past the screen on phones (the page zoomed out); .story now clips sideways.

- Polish round 2 (Sathwik, 2026-12-20: form scene and no frosted glass). Done: every backdrop blur and glass box removed. Top bar has no ground, one hairline; a feathered fade rises behind it only where words scroll under it (flowing home scenes, inner pages once scrolled), and on a dark inner hero it turns cream. Text sits on the paintings; a feathered radial glow only behind the current question and the hero small print; phone copy, page hero and 404 copy get a feathered fade from the foot, not a panel. Measured with ink text: questions 13.6 desk, 14.2 phone, hero small print 8.4. Form fields: label above, one thin line under, gold on focus, no panes or tilt. Scene 18: desktop intro left and fields right inside the right two thirds; Canis Major moved into the open sky up and right of the fingertip, lines quieter (0.38 opacity, thinner), Sirius brightest. Phone: the Herald stands in a feathered band at the foot of the screen for the whole scene (portrait crop, hand and constellation in view), the form scrolls full width above him with 20 px margins, focused fields scroll clear of the band. "within a week.." not found anywhere in code or build; likely a star dot sitting after the full stop on his phone, now impossible since no star overlaps text. WAITING: Sathwik's pick on which form field to drop (recommended: Brand website), and approval of the polish.

- Glass (Sathwik, 2026-12-20: "glassmorphism same like Pear, check the screenshot for each page"). In his reference shots glass appears only on the form fields and the small section labels; the header, the questions and the text on paintings sit straight on the art, so those stay as in the round above. Done: audit form fields are panes of clear glass (faint fill brighter top left, blur 3 px with a slight lift, hairline edge bright where the light hits, soft shadow under), pills for one line fields and a rounded pane for the question, label inside with a small line icon, panes tilted 0.7 to 1.6 degrees with the words level, gold edge on focus; name and email side by side from 600 px, stacked on phones. Chips are small tabs of milky glass. Same on /contact.

- Form fields (Sathwik, 2026-12-20: "Remove the what do people ask the Optional one"). Done: the optional question is gone from the form, the API and copy.ts; the form is Name, Work email, Brand website. HANDOFF.md line 244 still lists the old field; his message wins. Glass decision (Sathwik, 2026-12-20): glass stays only on the form fields and section labels, like the reference; header, questions and text on paintings have none. Polish approved 2026-12-20.

## Upgrade plan, Batch 0: validation (2026-12-22, no code changed)

Checked against `phase-2-engine` at 28ba8f3 and its deployed preview, in cloud Chrome with software WebGL (1440 x 900, 390 x 844). CONFIRMED = seen in code and reproduced or visible on the preview. CODE ONLY = seen in code, not reproduced. PARTLY = some of the claim no longer matches. Sheets: review/phase2/b0_desk.jpg, b0_phone.jpg.

### Scene 2 still bug
| Test on the preview | s02 frames loaded | Real frames drawn | Result |
| --- | --- | --- | --- |
| Laptop, wait 14 s at the top, then scroll | 72 of 72 | 212, 0 stills | plays |
| Laptop, scroll to scene 2 within about 1 s | 0, no frame requested in 12 s | 0, 210 stills | STILL ONLY |
| Laptop, reload while in scene 2 | 0, no frame requested in 12 s | 0, 185 stills | STILL ONLY |
| The two failing visits, after going back to the top for 9 s | 72 | 47 to 48 | recovers |
| Laptop, reduced motion on | 0 | 0 | still story, reason shown by ?diag |
| Laptop, WebGL2 off | 0 | 0 | still story, reason shown by ?diag |
| Laptop window 880 px wide | 72 | 347 | plays (phone path) |
| Phone size, normal and early scroll | 72 | 478 and 701 | plays |

- CONFIRMED: the arrival gate is a real bug that shows only a still on laptops. `loader.start()` runs only after the arrival, which only advances at the top of the page. The hero picture also stays hidden on those visits.
- HYPOTHESIS: that this is what Sathwik saw on his laptop. His ?diag screenshot decides it.
- NOT EXPLAINED: his phone. The gate does not exist on the phone path and the phone tests all play.

| Candidate cause | What ?diag shows if it is the one |
| --- | --- |
| Arrival gate (laptop) | html has `live gl` without `arrived`; s02 ok 0, missing 0, still count rising |
| Reduced motion or Save Data | `reduced motion: true` or `save data: true`; engine off |
| No WebGL2 | webgl2 line says null; engine off. chrome://gpu says WebGL2 disabled |
| Missing or stale cached file | missing or bad above 0. A missing frame URL is also cached for a year (404 with the immutable header, seen) |
| Old frames from cache | ?diag cannot show it: frames look wrong but count as ok. Compare with a private window |
| Window under 900 px | screen line under 900; engine says phone |
| Shader failure or context loss | engine off with that reason |
| Slow network (phone) | s02 ok below 72 and climbing, missing 0 |

### P0
| Item | Result | Evidence |
| --- | --- | --- |
| P0-01 frames start only after arrival | CONFIRMED | table above |
| P0-02 no fail safe if the script fails | CONFIRMED | scripts blocked for 9 s: pictures of s03 to s19 stay hidden and the hero picture is hidden |
| P0-03 one year cache on unversioned files | CONFIRMED | manifest, frames and even a missing frame (404) all send max-age 31536000, immutable |
| P0-04 form fails without keys | CONFIRMED in part | no variable is set in Vercel for this project; the 503 itself is CODE ONLY, no test was sent. Previews fail too (NODE_ENV is production there) |
| P0-05 no privacy text | CONFIRMED | hidden TODO in AuditForm.tsx |
| P0-06 Turnstile on client navigation | CODE ONLY | cannot be tested until keys exist |
| P0-07 gold focus ring | CODE ONLY | 2 px gold; form fields remove the outline; ratios are the plan's |
| P0-08 send hover | CODE ONLY | cream on gold deep |
| P0-09 no pause on the hero loop | CONFIRMED | no control on the page; nothing pauses it when scrolled away |
| P0-10 copy over busy paint | CONFIRMED for s04 and s06 | s06 headline and body run across the man; s04 body runs across leaves and tags. The settled hero subline is on sky; the reveal moment was not shot |
| P0-11 repo is public | CONFIRMED | GitHub reports visibility public today |

### P1
| Item | Result | Evidence |
| --- | --- | --- |
| P1-01 brass never seen turning gold | CONFIRMED | s04 all brass, s05 opens already gold |
| P1-02 32 laptop screens | CONFIRMED | 32.2 measured |
| P1-03 s11, s17, s19 empty | CODE ONLY | not shot in this batch |
| P1-04 questions | CONFIRMED | 3 screens, no live region |
| P1-05 hero hidden until arrival | CONFIRMED | hero picture hidden before `arrived`; LCP not measured |
| P1-06 four font preloads | CONFIRMED | 4 in the response header |
| P1-07 all 392 frames fetched | CONFIRMED | 392 requests; memory not measured |
| P1-08 gate checks only the API, no restore | CONFIRMED for the gate | with WebGL2 off the page still takes the canvas path first, then falls back; no restore handler in code |
| P1-09 two black buttons, weak bar | CONFIRMED | s01; bar hard to read on s04, s05, s07; button 38 px |
| P1-10 s08 ruler near the centre | CONFIRMED | about 55% across; HANDOFF says right margin |
| P1-11 footer tagline tiny | PARTLY | it is 18 px at 1440, not 12 to 13, under a 148 px wordmark. Small was the 2026-12-20 footer brief, so a bigger size needs Sathwik's yes |
| P1-12 hero breaks mid sentence | CONFIRMED, half done | breaks as described; balance and pretty are already in the CSS |
| P1-13 phone crops | PARTLY | s08 end and s13 confirmed; s05 mid shows the tag well |
| P1-14 form errors, double send | CODE ONLY | the button is live again after a send; one generic error line |
| P1-15 what happens next | CODE ONLY | one thanks line only |
| P1-16 no proof of work | CONFIRMED | no such page |
| P1-17 no face, no links | CODE ONLY | links are a hidden TODO |
| P1-18 deliverable and timeline | CODE ONLY | not in the copy |
| P1-19 chapter links land on silent frames | PARTLY | II lands with its words visible and sets the hash; I goes to s02, which has no words; scrolling does not update the hash |
| P1-20 landmarks | CONFIRMED | no aria-expanded on MENU, no footer element on home, no scroll padding |
| P1-21 home title | CONFIRMED | title is only "Goldtag"; no canonical, no JSON-LD |
| P1-22 reduced motion | CODE ONLY | stills only; no motion switch |

### Production variables (names only; none is set in Vercel today)
Required: SITE_EMAIL, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, and FORMSPREE_FORM_ID (or RESEND_API_KEY, plus RESEND_FROM for a sender on his own domain).

### Notes on the plan
- Decision 29 names Vercel KV, which Vercel no longer offers; a store would have to come from the Vercel Marketplace. No change made.
- Not measured: Lighthouse, LCP, memory, smoothness, contrast on paint. Software WebGL cannot prove them.

## Done
- Phase 1 home story: server rendered scenes (every still and line is real HTML), client engine components/story/Story.tsx (GSAP ScrollTrigger, useGSAP scope, matchMedia for phone and laptop). Live mode only when html has class live (set before paint unless reduced motion). Crossfades between scenes and between first and last stills, copy in after the picture settles and out before the next, running head, The Work counter, questions carousel (scroll, buttons, arrow keys, swipe), form scene with Canis Major SVG (lines draw in on scroll, Sirius brightens on send), footer panel in scene 20. Phone: copy in a soft panel in the lower third, hero option (b), top bar gets a soft ground once the page moves. Form posts to app/api/audit (honeypot, Turnstile when keyed, Formspree or Resend, dev stub without keys, error in production without keys). npm run shoot -- tour shoots one frame per scene.
- Phase 0 step 1: smoke test (see Environment below).
- Phase 0 step 2: skills vendored into .claude/skills (gsap x6, emil x5, impeccable), .claude/settings.json, SOURCES.md.
- Phase 0 step 3: this file.
- Phase 0 step 4: Next.js 16.5.3 skeleton (App Router, TS, Tailwind 4.3.3, no src), gsap 3.15.1 and @gsap/react 2.1.2, playwright package (no browser download), fonts via next/font (Source Serif 4 with opsz axis, Geist, Geist Mono, Pinyon Script), colour variables, folder layout, .vercelignore, cache headers on /films /stills /hero, npm scripts (frames, shoot, check:copy, budget real; stills and scrollclip stubs until Phase 1 and 2). Build, lint, check:copy and shoot pass.
- Phase 0 step 5: asset inventory (scripts/inventory.py), table and findings in Asset report.
- Phase 0 step 6: originals backed up to art/stills/originals, art/refs/originals, art/clips/originals. Sparkle marks cleaned on 24 stills plus refs/hero.png (scripts/cleanup/cleanup.py, boxes in scripts/cleanup/marks.json). Clip marks mapped; frames are cleaned when cut (scripts/cleanup/clean_frames.py via npm run frames), the hero loop video is cleaned before its loop crossfade (clean_video.py). Review crops in review/cleanup/.
- Phase 0 step 7: trims and loops (scripts/trim.sh, all from originals, audio stripped, full clips stream copied). Loops cleaned of marks, then crossfaded: s01_loop 5.50 s, s20_loop 7.50 s. Review frames in review/trims/ (scripts/trim_review.py). 720p softness check in review/softness/.
- Phase 0 step 8: hero check at 1440 x 900 and 390 x 844 with the real hero copy, review/hero/.

- Phase 1 stills pipeline: scripts/stills.py (npm run stills). Per still: 2560 wide (q78), 1600 wide (q76), 1080 x 1920 portrait at the phone focus point (q74), in public/stills. Hero: poster.webp 1600 (103 KB), poster_1280.webp (70 KB), poster_portrait.webp 720 x 1280 (56 KB); og.jpg 1200 x 630 (140 KB); hero/loop.mp4 793 KB, hero/footer-loop.mp4 952 KB. Stills total 2560 tier 5.6 MB, 1600 tier 2.5 MB. s02_last and s06_last stay at their native 1672.

## Frame sizes (Phase 2 step 2, 1440 tier, target about 25 KB a frame)
| Scene | fps | quality | frames | total | per frame |
|---|---|---|---|---|---|
| s02 | 12 | 40 | 72 | 3.9 MB | 54 KB |
| s03 | 12 | 40 | 96 | 3.7 MB | 38 KB |
| s04 | 8 | 35 | 64 | 3.9 MB | 62 KB |
| s05 | 8 | 35 | 64 | 5.9 MB | 93 KB |
| s06 | 12 | 50 | 96 | 2.6 MB | 27 KB |
| all | | | 392 | 20.1 MB | 51 KB |
At the original q72 and 12 fps the five scenes were 40 MB (88 KB a frame). Both HANDOFF levers are now used (quality lowered per scene, s04 and s05 at 8 fps). The paintings are dense (leaves, drapery, bark), so 25 KB a frame is not reachable without visible loss: q30 is still 48 to 91 KB on the heavy scenes. Chapter 1 alone takes 20 MB of the 22 MB total for all scrub frames. 768 tier: s02 1.8 MB (the only phone scrub).

## Brief 2: presentation layer (received 2026-12-19)
Sathwik's brief: a HairlineLayer (hairline grid, section label with ticks, frame and sparkle marks per scene, tag chip, fixed text grid, progress ruler, header backing, Questions connector). To be built after Phase 2 chapter 1 is stable. He sent two screenshots as a method reference only, one of them pear.no; his message overrides the HANDOFF rule against using pear.no as input, for method only (no images, wording, logo or exact layout). Step 1 (comparison table) sent in chat; waiting for his yes and his answers on the open points before step 2.

## Waiting on Sathwik
- Frame budget (HANDOFF: lower quality, then 8 fps, then ask): chapter 1 is 20 MB against 22 MB for the whole site. Options for Stop C: (a) raise the frame budget, since frames stream and only about 90 load at once; (b) cut later scenes to stills; (c) halve frame counts again. Recommendation (a). Not blocking the engine work.
- From Stop B, still open (not blocking Phase 2):
  - add in Vercel: SITE_EMAIL, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, FORMSPREE_FORM_ID (the form shows its error line until then);
  - exact LinkedIn, X and GitHub links for About;
  - [TODO] copy: About paragraph, My Toolkit, Beyond Work, purpose lines for Services and About, the three Creative Strategy columns, privacy note, contact link labels;
  - run /review-animations himself (it cannot be started automatically).
- Optional, his to do: create the Goldtag cloud environment (HANDOFF Step 4) for later sessions. Until then each session installs cwebp and OpenCV by hand (`apt-get install -y webp`, `pip install pillow opencv-python-headless numpy`).

## Decisions
- Polish brief (2026-12-19), Sathwik: Goldtag covers pets, dogs and cats; the locked "Dogs only" is replaced. Copy changed (content/copy.ts):
  - Work 8 headline: "...something a dog owner actually said." to "...something a pet owner actually said."
  - Fit, who: "...already have dog owners talking." to "...already have pet owners talking."
  - Fit, not a fit: "...products aren’t for dogs, or..." to "...products aren’t for pets, or..."
  - Audit form body: "...what dog owners say about it..." to "...what pet owners say about it..."
  Paintings keep the dog. Buttons: ink with a thin gold outline, only the audit form button solid gold. Form fields tilt at most 3 degrees. s13 keeps its framed plan (plus hairlines and sparkles); s14 gets the full grid. Footer see-through unless contrast fails 4.5 to 1. 404 uses Sathwik's dog painting (chat copy at 2000 px until he finds the original PNG), headline This page wandered off. Work page stays hidden until there are ads.
- Stop B (2026-12-19), approved with my recommendations: scene 13 pilot steps as drafted; 404 headline This page wandered off.; form service Formspree; About still about_terrace.png; Services label PROPOSED and Monthly lines as derived; phone top bar ground, questions cream band and phone scroll length kept for now.
- 2026-12-20, Sathwik, five decisions to build after the scene 2 fix and before Stop C closes (no locked copy changes): 1 bowl crumble pass in the compositor for scene 2 (cells with a PCG hash delay biased to the bowl edge, shrink and slide, Bayer to lapis, gold band, next image shows through, clean at rest, reversible, crossfade under reduced motion, on the stills too, phone cost per frame); 2 navigation: audit button in the top bar always reachable, slim chapter indicator I to V, the audit button repeated (same label) at the end of each chapter, Skip to the audit is the first keyboard stop; 3 phone first screen at 390x844: headline, subline and Find what stops my buyers together over open sky without scrolling; 4 type: Source Serif 4 tightened (display lh 0.95 to 1.05, tracking -0.01 to -0.02em; mono caps 11 to 12px, 0.1 to 0.14em; body over paintings 17 to 19px desktop, 16 to 17px phone, about 50ch) on one fluid scale (360px ratio 1.2 to 1440px ratio 1.333) as Tailwind theme tokens; 5 keep all 20 scenes. HANDOFF note: scene 12 sample ads use a made up dog supplement brand (not Zesty Paws or PetLab Co); Sathwik makes the ads. After each item: before and after shots at 1440x900 and 390x844 from the deployed preview, push, link.

- 2026-12-19, Sathwik: "Approve with your picks" at Stop A. That means: sparkle cleanup approved; clip trims and loop seams approved; phone hero uses option (b) now (headline only in the sky band, the rest of the hero block on a cream panel under the painting), option (a) a tall 9:16 hero later from him; s09_first.png is ignored (first frame of s09.mp4 is used, as HANDOFF says); soft 720p clips s09, s14 and small stills s02_last, s06_last kept for launch (a 1080p s09 would help most); repo size fine; no sample ads, so scene 12 and Work stay hidden.
- 2026-12-19, Sathwik in chat: "Commit and push after every step ... Never push to main." Stop only at A, B, C, D or a choice that is his.

## Environment (smoke test, 2026-12-19)
| Tool | Result |
| --- | --- |
| node | v22.23.5 |
| ffmpeg | 6.1.1 |
| cwebp | 1.3.2 (was missing: setup script had not run; installed with `apt-get install -y webp`) |
| ImageMagick | 6.9.12 (`convert`; no `magick`) |
| OpenCV | 5.1.0 (was missing; installed with `pip install pillow opencv-python-headless numpy`) |
| Chrome | Chrome for Testing 158.0.8127.88 at /usr/bin/google-chrome |
| WebGL2 in headless Chrome | Works with swiftshader flags; test canvas not black |
| git push | Works through the session proxy |
| gh CLI | GraphQL blocked; PRs work through `gh api repos/Sathwik-0/goldtag/pulls` (REST) |

Note: the environment setup script did not run in this session, so cwebp and OpenCV are installed by hand each new session until that is fixed.

## Asset report

Inventory from scripts/inventory.py, 2026-12-19.

- art/refs: 3 files. Missing: none. Extra: none.
- art/stills: 26 files. Missing: none. Extra: s09_first.png.
- art/clips: 17 files. Missing: none. Extra: none.
- art/work: folder missing (allowed: skip scene 12, hide Work)

### Stills and refs

| File | Size px | MB |
| --- | --- | --- |
| refs/cast.png | 2986 x 1280 | 4.8 |
| refs/dog.png | 2688 x 1512 | 5.0 |
| refs/hero.png | 2720 x 1530 | 6.2 |
| stills/about_terrace.png | 2720 x 1530 | 7.1 |
| stills/s01.png | 2720 x 1530 | 6.2 |
| stills/s02_last.png | 1672 x 941 | 2.8 |
| stills/s03_first.png | 2720 x 1530 | 5.1 |
| stills/s03_last.png | 2720 x 1530 | 5.2 |
| stills/s04_last.png | 2720 x 1530 | 6.4 |
| stills/s05_first.png | 2720 x 1530 | 7.1 |
| stills/s05_last.png | 2720 x 1530 | 4.7 |
| stills/s06_first.png | 2720 x 1530 | 5.0 |
| stills/s06_last.png | 1672 x 941 | 1.9 |
| stills/s08.png | 2720 x 1530 | 5.2 |
| stills/s09_first.png | 2720 x 1530 | 7.6 |
| stills/s09_last.png | 2720 x 1530 | 5.9 |
| stills/s10_last.png | 2720 x 1530 | 6.0 |
| stills/s11_last.png | 2720 x 1530 | 4.2 |
| stills/s13_first.png | 2720 x 1530 | 6.1 |
| stills/s13_last.png | 2720 x 1530 | 6.5 |
| stills/s14_first.png | 2720 x 1530 | 4.8 |
| stills/s14_last.png | 2720 x 1530 | 4.8 |
| stills/s15.png | 2720 x 1530 | 4.6 |
| stills/s15_last.png | 2720 x 1530 | 4.5 |
| stills/s16.png | 2720 x 1530 | 6.6 |
| stills/s17_last.png | 2720 x 1530 | 6.5 |
| stills/s18.png | 2720 x 1530 | 6.8 |
| stills/s19_last.png | 2688 x 1512 | 5.9 |
| stills/s20_last.png | 2720 x 1530 | 6.7 |

### Clips (ffprobe)

| File | Seconds | Size px | fps | Frames | Audio | MB |
| --- | --- | --- | --- | --- | --- | --- |
| s01_loop.mp4 | 6.02 | 1920 x 1080 | 24.00 | 144 | yes | 4.7 |
| s02.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 10.5 |
| s03.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 5.1 |
| s04.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 11.4 |
| s05.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 9.6 |
| s06.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 5.5 |
| s09.mp4 | 8.04 | 1280 x 720 | 24.00 | 192 | yes | 9.7 |
| s10.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 13.4 |
| s11.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 10.1 |
| s13.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 15.3 |
| s14.mp4 | 10.03 | 1280 x 720 | 24.00 | 240 | yes | 3.7 |
| s15.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 3.2 |
| s17.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 13.2 |
| s18.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 16.4 |
| s19.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 7.2 |
| s20.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 13.3 |
| s20_loop.mp4 | 8.00 | 1920 x 1080 | 24.00 | 192 | yes | 6.1 |


### Findings against HANDOFF.md
- art/work is missing: no sample ads yet. Per HANDOFF, scene 12 is skipped (11 goes to 13) and Work is hidden from menu and footer until ads exist.
- Extra file art/stills/s09_first.png (not in the Assets table, which says s09 has no first still). Question for Stop A.
- hero.png and s01.png are 2720 x 1530, not 4K. The 2560 wide still tier works; nothing needs 4K.
- s02_last.png and s06_last.png are 1672 x 941. The 2560 wide still would be an upscale; at 1440 frames they need a 1.15x lanczos upscale.
- s09.mp4 and s14.mp4 are 1280 x 720 (lanczos upscale for the 1440 tier). s20.mp4 is 1920 x 1080, not 720p as HANDOFF says.
- s14.mp4 is 10.03 s (HANDOFF says 10 s, keep last 2.0 s from 8.0 s). s01_loop is 6.02 s.
- Every clip has an audio track. All trims and frames strip audio.
- Clips are 24 fps; frames are cut at 12 fps.


## Sparkle cleanup notes
- Method: the star's shape is matched at a fixed spot (120 px in from the bottom right on 2720 wide stills). Fill copies the neighbouring patch whose surrounding ring matches best, with a feathered edge, so grain and halftone dots continue. HANDOFF's Telea inpaint smeared texture in every test, so it is the fallback only.
- No mark: s02_last.png and s06_last.png (s06_last was remade; confirmed clean).
- s19_last.png carries a double size star; s19.mp4 ends and s20.mp4 starts with it.
- s16.png: the star sits on a branch fork; filled with a patch taken along the branch (fixed offset 60, 70).
- hero.png and s01.png (stills) have only the corner star. The second star "near the trees" exists in s01_loop.mp4 only, at about (1741, 899), on every frame. It is filled with foliage from just to its right.
- Clips carry the corner star at (1835, 996) in 1080p units. In some clips it shows on every frame, in others only where the clip starts or ends on a marked still, and in s01_loop it fades in and out. Clip frames are filled with one fixed source offset per clip (no jitter), weighted per frame by how strongly the star shows.

## Known issues
- None yet.
