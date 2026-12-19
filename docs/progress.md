# Goldtag progress

## Now
- Phase 0 (branch `phase-0-setup`, draft PR https://github.com/Sathwik-0/goldtag/pull/1). Steps 1 to 5 done. Next: step 6, sparkle cleanup.

## Done
- Phase 0 step 1: smoke test (see Environment below).
- Phase 0 step 2: skills vendored into .claude/skills (gsap x6, emil x5, impeccable), .claude/settings.json, SOURCES.md.
- Phase 0 step 3: this file.
- Phase 0 step 4: Next.js 16.5.3 skeleton (App Router, TS, Tailwind 4.3.3, no src), gsap 3.15.1 and @gsap/react 2.1.2, playwright package (no browser download), fonts via next/font (Source Serif 4 with opsz axis, Geist, Geist Mono, Pinyon Script), colour variables, folder layout, .vercelignore, cache headers on /films /stills /hero, npm scripts (frames, shoot, check:copy, budget real; stills and scrollclip stubs until Phase 1 and 2). Build, lint, check:copy and shoot pass.
- Phase 0 step 5: asset inventory (scripts/inventory.py), table and findings in Asset report.

## Waiting on Sathwik
- Nothing yet.

## Decisions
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


## Known issues
- None yet.
