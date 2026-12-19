# Goldtag progress

## Now
- Phase 0 (branch `phase-0-setup`, draft PR https://github.com/Sathwik-0/goldtag/pull/1). Steps 1 to 8 done. Stop A approved 2026-12-19. Phase 0 complete.
- Phase 1 (branch `phase-1-stills`, draft PR https://github.com/Sathwik-0/goldtag/pull/2, based on `phase-0-setup` because main is not merged yet). Done: stills pipeline; visual system, copy, top bar, menu, footer, skip link; home still story (first full pass, shots checked at 1440 x 900 and 390 x 844). Done: inner pages, 404, sitemap, robots, metadata; phone pass (mobile-native), impeccable audit (detector clean, contrast and aria fixes), Lighthouse home mobile 97/96/100/100, desktop 100 performance; review/phase1 shots. Stop B approved 2026-12-19 ("approve at stop b", recommendations taken). Phase 1 complete apart from items that need Sathwik (below).
- Phase 2 (branch `phase-2-engine`, draft PR https://github.com/Sathwik-0/goldtag/pull/3, based on `phase-1-stills`): engine and chapter 1. Step 2 done: frames for s02 to s06 cut (see Frame sizes). Frames re-cut with the second watermark star (1741,899) added to marks.json for s02 to s06; not yet re-checked by eye. In progress, paused by Sathwik: lib/story/gl/shaders.ts, lib/story/gl/compositor.ts, lib/story/loader.ts written, not wired in yet. Next: lib/story/engine.ts, wire into Story.tsx (gl class, arrival, SplitText), scene config for s02 to s07 (s02 origin bowl 0.578,0.632; s07 tag origin 0.930,0.614; s04 enter cut), phone s02 scrub. Later clips (s09 to s20) also need the 1741,899 star checked before their frames are cut.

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
- Stop B (2026-12-19), approved with my recommendations: scene 13 pilot steps as drafted; 404 headline This page wandered off.; form service Formspree; About still about_terrace.png; Services label PROPOSED and Monthly lines as derived; phone top bar ground, questions cream band and phone scroll length kept for now.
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
