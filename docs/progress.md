# Goldtag progress

## Now
- Phase 0 (branch `phase-0-setup`, draft PR https://github.com/Sathwik-0/goldtag/pull/1). Steps 1 to 8 done. **At Stop A**, waiting on Sathwik (see Waiting on Sathwik and review/STOP_A.md). Next after approval: Phase 1 on branch `phase-1-stills` (frames are cut only after the cleanup and trims are approved, in Phase 2).

## Done
- Phase 0 step 1: smoke test (see Environment below).
- Phase 0 step 2: skills vendored into .claude/skills (gsap x6, emil x5, impeccable), .claude/settings.json, SOURCES.md.
- Phase 0 step 3: this file.
- Phase 0 step 4: Next.js 16.5.3 skeleton (App Router, TS, Tailwind 4.3.3, no src), gsap 3.15.1 and @gsap/react 2.1.2, playwright package (no browser download), fonts via next/font (Source Serif 4 with opsz axis, Geist, Geist Mono, Pinyon Script), colour variables, folder layout, .vercelignore, cache headers on /films /stills /hero, npm scripts (frames, shoot, check:copy, budget real; stills and scrollclip stubs until Phase 1 and 2). Build, lint, check:copy and shoot pass.
- Phase 0 step 5: asset inventory (scripts/inventory.py), table and findings in Asset report.
- Phase 0 step 6: originals backed up to art/stills/originals, art/refs/originals, art/clips/originals. Sparkle marks cleaned on 24 stills plus refs/hero.png (scripts/cleanup/cleanup.py, boxes in scripts/cleanup/marks.json). Clip marks mapped; frames are cleaned when cut (scripts/cleanup/clean_frames.py via npm run frames), the hero loop video is cleaned before its loop crossfade (clean_video.py). Review crops in review/cleanup/.
- Phase 0 step 7: trims and loops (scripts/trim.sh, all from originals, audio stripped, full clips stream copied). Loops cleaned of marks, then crossfaded: s01_loop 5.50 s, s20_loop 7.50 s. Review frames in review/trims/ (scripts/trim_review.py). 720p softness check in review/softness/.
- Phase 0 step 8: hero check at 1440 x 900 and 390 x 844 with the real hero copy, review/hero/.

## Waiting on Sathwik
Stop A (2026-12-19). Summary with links: review/STOP_A.md.
1. **Sparkle cleanup**: approve? Recommendation: approve.
2. **Clip trims and loop seams**: approve? Recommendation: approve. All cut points land outside the dissolves.
3. **Phone hero**: no tall hero exists, and in a 9:16 crop the sky above the Keeper is only a thin band, so the hero copy runs over her head. Options: (a) you make a tall 9:16 hero with open sky in the top 45%; (b) until then, the phone shows only the headline in that sky band, and the subline, button and line sit on a cream panel right under the painting. Recommendation: (b) now, (a) when you can.
4. **Extra still s09_first.png** (not in the Assets table, which says to use the first frame of s09.mp4). Use it for the phone still and the s08 crossfade, or ignore it? Recommendation: ignore it and follow HANDOFF (first frame of s09.mp4) unless you made it for that purpose.
5. **Soft at 1440**: s09.mp4 and s14.mp4 are 720p and come out about half as sharp as the 1080p clips at the 1440 tier. Stills s02_last.png and s06_last.png are only 1672 wide. Recommendation: keep them for launch; if Flow can export s09 at 1080p, that helps most (it opens The Work).
6. **Session environment**: this session ran in your Default environment (unrestricted network, no setup script), not a Goldtag environment, so cwebp and OpenCV were installed by hand. Nothing is blocked. Recommendation: create the Goldtag environment from HANDOFF Step 4 and start later sessions in it, or tell me to keep installing by hand.
7. **Repo size**: .git is 555 MB (limit 1 GB, warning at 800). Most of it is the art and the crf 14 trimmed clips. Frames will add about 30 MB. No action needed now.
8. **No sample ads (art/work)**: scene 12 is skipped and Work stays hidden until you add a1 to a3. No action unless you want them in Phase 1.

Ahead for Stop B (no answer needed yet): scene 13 three step wording (draft), 404 line This page wandered off. (draft), form service Formspree or Resend (I recommend Formspree, no code to run), About opening still (I recommend about_terrace.png), your LinkedIn, X and GitHub links, and any [TODO] copy you want to write now.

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


## Sparkle cleanup notes
- Method: the star's shape is matched at a fixed spot (120 px in from the bottom right on 2720 wide stills). Fill copies the neighbouring patch whose surrounding ring matches best, with a feathered edge, so grain and halftone dots continue. HANDOFF's Telea inpaint smeared texture in every test, so it is the fallback only.
- No mark: s02_last.png and s06_last.png (s06_last was remade; confirmed clean).
- s19_last.png carries a double size star; s19.mp4 ends and s20.mp4 starts with it.
- s16.png: the star sits on a branch fork; filled with a patch taken along the branch (fixed offset 60, 70).
- hero.png and s01.png (stills) have only the corner star. The second star "near the trees" exists in s01_loop.mp4 only, at about (1741, 899), on every frame. It is filled with foliage from just to its right.
- Clips carry the corner star at (1835, 996) in 1080p units. In some clips it shows on every frame, in others only where the clip starts or ends on a marked still, and in s01_loop it fades in and out. Clip frames are filled with one fixed source offset per clip (no jitter), weighted per frame by how strongly the star shows.

## Known issues
- None yet.
