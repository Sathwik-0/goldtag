# Goldtag website

Portfolio site for Sathwik (creative strategist, ads for pet wellness brands). A painted scroll story built like pear.no: WebP frames on a pinned WebGL2 canvas, scrubbed by GSAP ScrollTrigger, real HTML copy on top. Next.js App Router, TypeScript, Tailwind v4, GSAP, hand written WebGL2. Hosted on Vercel from GitHub.

## Read first, every session
1. HANDOFF.md (the guide; wins over everything except Sathwik's own messages)
2. docs/progress.md (where the work stands; continue from Now)
3. docs/build.md and docs/assets.md (background; HANDOFF.md wins where they differ)

## Hard rules
- Commit and push after every finished scene, page or fix, and before any stop. Never end a turn with unpushed work. Keep docs/progress.md current in the same push.
- Work on a branch per phase with a draft PR. Never push to main. Never force push. Sathwik merges.
- Copy only from HANDOFF.md (Locked decisions and full site copy). Never invent copy. Missing line = visible [TODO] in dev, hidden in production.
- No dashes in site copy (no em dash, en dash or spaced hyphen). Run npm run check:copy before pushing.
- No fake results, logos, reviews or numbers. Sample ads say Concept and CONCEPT · NOT A CLIENT.
- Never use pear.no as input. Never repaint or recolour art. Never add a library HANDOFF.md does not name.
- Never deploy yourself, never use the Vercel CLI, never commit secrets or .env files.
- Never run npx playwright install. Launch the system Chrome at /usr/bin/google-chrome with --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist.
- Cut frames one clip per command. PNG frames go to /tmp, only WebP goes in the repo.
- Downscale screenshots to 1280 px JPEG before opening them. Check only what changed.
- Stop and wait for Sathwik only at the Approvals stops in HANDOFF.md (A art check, B phase 1, C each motion chapter, D launch) or for a choice HANDOFF.md leaves to him.

## Which skill to load, and when (they live in .claude/skills)
- Before writing or changing the scroll engine, any ScrollTrigger, pin or scrub: gsap-scrolltrigger, then gsap-react.
- Before any GSAP inside a React component: gsap-react.
- Before the hero headline reveal: gsap-plugins (SplitText) and gsap-timeline.
- Before sequencing copy in and out of a scene: gsap-timeline.
- When a scene drops frames, and after each chapter works: gsap-performance, then animation-performance.
- Before building menu, buttons, form states, questions carousel or hovers: animate, then choreograph.
- Phase 1 phone pass and any phone bug: mobile-native.
- End of every phase, on the motion added: review-animations.
- End of Phase 1 and in Phase 4: impeccable (audit, critique, adapt, optimize, polish, harden). Review only. Never its steer commands. Never change the locked look.
- If a skill does not show as a command, read its SKILL.md with the Read tool before the work.
- Do not use: Vanta, three.js, genjutsu, Hallmark, Taste, UI UX Pro Max, Superdesign, Frontend Design, or any plugin a card suggests.
- Optional only with Sathwik's yes, Phase 4 only: unslop-anything (report only), Ponytail (/ponytail-review once). Lenis or React Bits only if Sathwik agrees.

## Self check after every scene or page
npm run build, start the server, npm run shoot for the changed ids at 1440x900 and 390x844, open the shots, compare with HANDOFF.md (quality bar, scene table, phone crops, copy), fix, then commit and push. For motion also npm run scrollclip. Screenshots cannot prove smoothness; say so and let Sathwik check the preview on his phone.

## If compacted or restarted
Re-read this file, HANDOFF.md and docs/progress.md, run git status and git log, then continue from Now in progress.md.
