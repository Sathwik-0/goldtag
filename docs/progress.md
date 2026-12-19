# Goldtag progress

## Now
- Phase 0 (branch `phase-0-setup`, draft PR https://github.com/Sathwik-0/goldtag/pull/1). Steps 1 to 4 done. Next: step 5, asset inventory.

## Done
- Phase 0 step 1: smoke test (see Environment below).
- Phase 0 step 2: skills vendored into .claude/skills (gsap x6, emil x5, impeccable), .claude/settings.json, SOURCES.md.
- Phase 0 step 3: this file.
- Phase 0 step 4: Next.js 16.5.3 skeleton (App Router, TS, Tailwind 4.3.3, no src), gsap 3.15.1 and @gsap/react 2.1.2, playwright package (no browser download), fonts via next/font (Source Serif 4 with opsz axis, Geist, Geist Mono, Pinyon Script), colour variables, folder layout, .vercelignore, cache headers on /films /stills /hero, npm scripts (frames, shoot, check:copy, budget real; stills and scrollclip stubs until Phase 1 and 2). Build, lint, check:copy and shoot pass.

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
(Phase 0 step 5)

## Known issues
- None yet.
