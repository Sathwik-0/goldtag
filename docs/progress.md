# Goldtag progress

## Now
- Phase 0 (branch `phase-0-setup`). Step 1 smoke test done. Next: step 2, vendor skills.

## Done
- Phase 0 step 1: smoke test (see Environment below).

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
| gh CLI | Not logged in (GH_TOKEN rejected); see PR note |

Note: the environment setup script did not run in this session, so cwebp and OpenCV are installed by hand each new session until that is fixed.

## Asset report
(Phase 0 step 5)

## Known issues
- None yet.
