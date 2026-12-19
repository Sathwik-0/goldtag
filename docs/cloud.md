# Building Goldtag in a Claude Code cloud session

Dec 19, 2026 · @sathwik

## Short answer

Yes, a Claude Code cloud session can build Goldtag to the plan in the build doc and check its own pages with screenshots, so you only need to look at four points. It cannot judge how smooth scrolling feels; you check that on your phone, about 2 minutes per chapter.

What you do once, about 30 to 60 minutes:

- [ ] Create a private GitHub repo and install the Claude GitHub App on it.
- [ ] Upload your art folders (refs, stills, clips) and add the build and asset docs as text files.
- [ ] Create a cloud environment named Goldtag at claude.ai/code with the setup script and timeout variables below.
- [ ] Import the repo into Vercel from GitHub, and either sign in to Vercel on your phone or turn off login protection for previews.
- [ ] Start a plain cloud session (not a project thread) with the handoff doc, when you ask me to write it.

## Cloud environment setup

The cloud machine has almost everything Goldtag needs already, and the rest fits in one setup script. Each session gets a fresh Ubuntu 24.04 machine with your repo cloned; it is wiped when the session is reclaimed, so only what is pushed to GitHub survives ([cloud environments](https://code.claude.com/docs/en/cloud-environments.md)).

| Item | What the docs say | What it means for Goldtag |
| --- | --- | --- |
| Machine size | About 4 vCPUs, 16 GB RAM, 30 GB disk | Enough for Next.js and for cutting about 900 frames with ffmpeg. Cut frames one clip at a time, not all 17 at once |
| Preinstalled | Node 22 and 24, npm, pnpm, Python 3 with pip, git, gh, Docker, and Chrome for Testing at /usr/bin/google-chrome | No Node install needed. A real Chrome is already there for screenshots |
| Not preinstalled | ffmpeg, ImageMagick, Pillow, OpenCV are not in the list | Install them in the setup script with apt and pip |
| Network, default | Limited: GitHub, npm, PyPI, Ubuntu apt mirrors, fonts.googleapis.com and fonts.gstatic.com are allowed | npm install, apt install ffmpeg, pip install and Google Fonts all work as is |
| Network, not allowed by default | vercel.com and the Playwright browser download site are not on the list | Add vercel.com and api.vercel.com in Allowed domains only if Claude must deploy itself. Point Playwright at the preinstalled Chrome instead of downloading one |
| Setup script | Runs as root before Claude starts. Cached as a snapshot if it ends in about 5 minutes. Cache rebuilds about every 2 days or when you edit it | Put ffmpeg, webp tools and Pillow here so every session starts ready |
| Command time | 2 minutes per foreground command by default, up to 10. Raise with BASH\_DEFAULT\_TIMEOUT\_MS | Frame cutting and builds can run longer. Set BASH\_DEFAULT\_TIMEOUT\_MS=600000 |
| Idle | After a few minutes idle the machine pauses; later it can be reclaimed. History stays, running commands stop | Tell Claude to commit and push at the end of every step |
| Usage | Counts toward your normal Claude plan limits. No separate charge for the machine | Long image work and many screenshots use more of your limits |

Suggested setup script for the Goldtag environment (you paste it once in the environment dialog):

```bash
#!/bin/bash
apt-get update
apt-get install -y ffmpeg webp imagemagick || true
pip install pillow opencv-python-headless numpy || true
```

Suggested environment variables: BASH\_DEFAULT\_TIMEOUT\_MS=600000 and BASH\_MAX\_TIMEOUT\_MS=1800000. Keep network at Limited with Allow package managers ticked. Secrets such as a Vercel token go in network secrets, not in plain variables, because anyone using the environment can read variables ([cloud environments](https://code.claude.com/docs/en/cloud-environments.md)).

## How the session checks its own work

The session can look at its own pages, but only on its own dev server inside the cloud machine, not on Vercel. You see the result on Vercel previews from your phone.

1. **Screenshots inside the session.** The machine ships with Chrome for Testing at /usr/bin/google-chrome ([installed tools](https://code.claude.com/docs/en/cloud-environments.md)). Playwright can drive an installed Chrome with `channel: 'chrome'` ([Playwright browsers](https://playwright.dev/docs/browsers)). Downloading Playwright’s own browser fails in cloud sessions because its download hosts are not on the allowlist ([GitHub issue 15583](https://github.com/anthropics/claude-code/issues/15583)), so the rule is: never run `npx playwright install`, always use the system Chrome. Claude Code can open the PNG files it takes and judge them.
2. **A scroll check script.** One script starts `next dev`, scrolls to each scene in turn, and saves a screenshot per scene at 1440 x 900 and 390 x 844. Claude compares each one to the scene’s rules in the build doc (headline on calm sky, face not covered, mobile crop on the right subject).
3. **Motion check without video tools.** Playwright’s video recorder needs its own ffmpeg download, which is also blocked. Instead the script saves about 60 screenshots while scrolling through a chapter, and the system ffmpeg joins them into a short MP4 that Claude commits to a review folder. You can watch that clip on your phone on GitHub.
4. **Speed check.** Lighthouse installs from npm and runs against the local build with CHROME\_PATH set, so Claude can check the build doc targets (largest paint under 2.5 s, hero still under 220 KB) before every push.
5. **Vercel previews for you.** Each push to a branch that is not main makes a preview deployment with its own link, and the link shows up on the pull request ([Vercel environments](https://vercel.com/docs/deployments/environments)). New projects protect previews with Vercel login, so either sign in to Vercel on your phone once or turn that protection off for previews in Deployment Protection settings. The session itself cannot open protected previews without a bypass token, so it should not rely on them.

One honest limit: screenshots prove layout, crops and copy placement. They cannot prove that scrolling feels smooth on a real phone. That last check stays with you, on the preview link, about 2 minutes per chapter.

## Repo and assets

Keep everything in one private GitHub repo with plain git, no Git LFS, and commit the finished frames so Vercel never has to run ffmpeg. The whole Goldtag art set fits inside GitHub’s limits as long as no single file passes 100 MB.

| Limit | Number | Source | Effect on Goldtag |
| --- | --- | --- | --- |
| GitHub file added in the browser | 25 MiB | [GitHub large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) | Clips (5 to 10 MB) upload from the phone or browser. A 4K PNG over 25 MB needs git from your PC |
| GitHub warning, block | 50 MiB warning, 100 MiB blocked | same | No Goldtag file comes close |
| GitHub repo size | Ideally under 1 GB, under 5 GB strongly recommended | same | Art plus frames should land around 300 to 500 MB |
| Vercel CLI upload | 100 MB and 15,000 files on Hobby | [Vercel limits](https://vercel.com/docs/limits) | Applies only to CLI deploys. Deploy through the GitHub link instead |
| Vercel build | 45 minutes, 2 vCPU, 8 GB on Hobby | [Vercel limits](https://vercel.com/docs/limits), [Hobby plan](https://vercel.com/docs/plans/hobby) | Fine, because frames are cut before the build, not during it |
| Vercel traffic | 100 GB Fast Data Transfer a month on Hobby | [Hobby plan](https://vercel.com/docs/plans/hobby) | About 4,000 full desktop visits at about 25 MB each. A Hobby team that goes over can be paused for 30 days ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)) |
| Vercel image optimization | 5,000 transformations a month on Hobby | [Hobby plan](https://vercel.com/docs/plans/hobby) | Serve the frames as ready WebP files from public, not through next/image |

Why no Git LFS. Vercel supports LFS ([changelog](https://vercel.com/changelog/git-lfs-support)), but the Claude Code cloud docs never say that LFS works through their GitHub proxy. Plain git removes that unknown, and no file needs LFS anyway.

### Folder plan

- `art/refs`, `art/stills`, `art/clips`: your originals. Never served to visitors.
- `art/stills/originals`: untouched backups before the sparkle cleanup, as the build doc already says.
- `public/films/sNN/1440` and `public/films/sNN/768`: WebP frames plus manifest.json, made by the session and committed.
- `public/stills`, `public/hero`: web stills and the hero loop.
- `review/`: the session’s screenshots and scroll clips for you to look at on GitHub. Keep it out of the deployed site.

### Frames that load fast

Pear’s own frames are WebP at two widths, 1440 and 768, at 16 to 106 KB each, with a small manifest per scene (from the build doc’s reading of pear.no). Goldtag’s build doc already sets the same pattern with a 25 KB target at 1440 and about 900 frames, about 22 MB streamed. Keep that plan as is. The session cuts each clip with ffmpeg to PNG frames, then encodes with cwebp, checks file sizes against the target, and lowers quality only where a scene misses it.

### Getting your art into the repo

1. Create a private repo on GitHub, for example goldtag.
2. Upload `art/refs`, `art/stills` and `art/clips` with GitHub’s Add file then Upload files, one folder at a time. Any file over 25 MB goes up from your PC with GitHub Desktop or git.
3. Add the build doc text as `docs/build.md` and the asset prompts doc as `docs/assets.md`, so the session reads them from the repo instead of a link.

## Skills in a cloud session

The surest way to give the cloud session its skills is to commit the skill folders into the repo’s `.claude/skills/`. Cloud sessions load a repo’s `.claude/skills/`, `.claude/agents/`, CLAUDE.md and `.claude/settings.json` hooks because they are part of the clone. They do not load skills from your computer’s `~/.claude/skills/`, and they do not add plugin marketplaces listed in the repo’s settings ([what carries over](https://code.claude.com/docs/en/cloud-environments.md)).

Two working routes, in order of preference:

1. **Committed to the repo.** In the first session, Claude copies each skill’s SKILL.md and files from raw.githubusercontent.com (on the default allowlist) into `.claude/skills/<name>/` and commits them. This pins the exact version and survives every new session. One unknown: the cloud GitHub proxy refuses archive downloads of repos not attached to the session, even public ones ([GitHub proxy](https://code.claude.com/docs/en/cloud-environments.md)), so Claude should fetch single raw files, not zip archives.
2. **Added to your claude.ai account.** A plugin added at claude.ai/customize/plugins, by marketplace or upload, loads in every new cloud session ([install plugins, Cloud session tab](https://code.claude.com/docs/en/plugins/install.md)). Skills you enable at claude.ai/customize/skills also sync into cloud sessions ([skills](https://code.claude.com/docs/en/skills.md)). This works from your phone browser and is the fallback if route 1 is blocked.

Start the work in a plain cloud session at claude.ai/code or the Code tab of the app, not as a thread inside a Claude Code project. Project threads can skip repo skills, agents and hooks ([what carries over](https://code.claude.com/docs/en/cloud-environments.md)).

| Skill | Source | When the session uses it | Notes |
| --- | --- | --- | --- |
| gsap-scrolltrigger, gsap-react, gsap-timeline, gsap-performance, gsap-plugins | [greensock/gsap-skills](https://github.com/greensock/gsap-skills), MIT | Every time it writes or changes the scroll engine, pinning, scrub, SplitText headline reveals, or React cleanup with useGSAP | Official. Skip gsap-frameworks (Vue and Svelte) and gsap-utils unless needed |
| animation-performance, choreograph, mobile-native, review-animations | [emilkowalski/skills](https://github.com/emilkowalski/skills), MIT | Small UI motion (menu, buttons, form), phone fixes such as the 100vh bug and safe areas, and a strict pass on finished animations | Do not use it to change the painted story; that is GSAP’s job |
| impeccable: audit, critique, polish, adapt, optimize | [pbakaus/impeccable](https://github.com/pbakaus/impeccable), Apache 2.0 | Review only, at the end of each phase: audit for accessibility and speed, adapt for phone sizes, polish before launch | Leave out the steering commands (bolder, colorize, delight, overdrive), because your look is locked |
| Ponytail | DietrichGebert/ponytail | Optional, after the build, to cut code the site does not need | A JetBrains test found about 15% less code and no clear quality change, and the skill only fired when installed as a plugin with its hook, not as a copied SKILL.md ([JetBrains test](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/)). Read its SKILL.md first; low priority |

I could not pin “unslop-anything” to one clear source; several different skills use that name. Impeccable covers the same review job, so the plan uses Impeccable only. Skip Vanta, three.js skills and designer skills, as you decided.

How to make sure skills actually fire. A skill loads when its description matches the task or when called by name, such as `/gsap-scrolltrigger` ([skills](https://code.claude.com/docs/en/skills.md)). The CLAUDE.md for the repo should name the skill to load for each kind of work, so it does not depend on Claude noticing.

## Working method for quality without you watching

The session should work in small phases, check every scene itself with screenshots, push after each step, and stop only at four points where your eyes are needed. This keeps work safe when the cloud machine is reclaimed, since only pushed work survives.

### What the repo’s CLAUDE.md needs to say

This is a list of contents for later, not the handoff doc itself.

- Read `docs/build.md` and `docs/assets.md` first. They win over any guess.
- Keep a `docs/progress.md` with what is done, what is next and open questions. Update it and push after every scene, so a new or restored session picks up where the last stopped.
- Never run `npx playwright install`. Use Playwright with `channel: 'chrome'` and the system Chrome.
- After every scene: run the scroll check script, open the desktop and phone screenshots, and fix anything that breaks the scene’s rules before moving on.
- Name which skill to load for each kind of work, as in the skills table above.
- The copy rules from the build doc: no dashes, no fake results, sample ads labelled Concept, never use pear.no files as inputs.
- Work on a branch per phase with a draft pull request. Never push to main.
- Downscale review screenshots to about 1280 px wide JPEG before opening them, and only check the scenes that changed. This saves usage.

### Phases, matching the build doc

1. **Setup and cleanup.** Next.js skeleton, fonts, colours, scroll check script, Lighthouse script. Sparkle cleanup on stills and clip frames with backups in `art/stills/originals`, plus before and after crops in `review/`.
2. **Phase 1, stills launch.** All pages, all 21 home stills, the form, reduce motion. Self review on every scene at 1440 and 390 widths.
3. **Phase 2, scrub engine on chapter 1.** Frames cut and encoded, canvas engine, shaders. Scroll clip of chapter 1 saved in `review/`.
4. **Phase 3, motion one chapter at a time.** The Work, The Terms, Questions, Audit, Footer. One branch and one preview each.
5. **Phase 4, tests.** Lighthouse, phone sizes, keyboard, reduce motion, a real form send.

### The four points that still need you

- After phase 1: open the preview on your phone and approve the overall look and copy. The open copy items (scene 13 pilot steps, the 404 line) are decided here.
- After each motion chapter: scroll it on your phone, about 2 minutes, and say keep or fix.
- Any choice the build doc leaves to you, such as Formspree or a Resend route for the form.
- Merging to main, which makes the change live.

### Steering from your phone

Open the session in the Code tab of the Claude app or at claude.ai/code. It keeps running when you close the app, and if it asks a question you can answer later, until the machine expires ([cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web.md)). Look at screenshots and scroll clips in the `review/` folder on GitHub, and the real site on the Vercel preview link on the pull request.

### Usage and limits

Cloud sessions count toward your normal Claude plan limits, with no separate charge for the machine ([cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web.md)). Image checks are the costly part, so the screenshot rule above matters. Long sessions compact their history automatically, which is why `docs/progress.md` must hold the state, not the chat.

## Risks and the local versus cloud choice

Cloud is a sound choice for building Goldtag; the one thing it does worse is live scroll tuning, and that can be done locally later if a chapter feels off.

| Point | Cloud session | Local session on your PC |
| --- | --- | --- |
| Runs while you are away or on your phone | Yes, and you steer from the app | Only while the PC is on, through Remote Control |
| Live preview pane you can scroll | No. The Browser pane is documented for local sessions ([desktop](https://code.claude.com/docs/en/desktop)) | Yes, with auto verify and screenshots |
| Claude checks its own screenshots | Yes, through Playwright and the system Chrome | Yes, through the Browser pane |
| Your files | Must be in the GitHub repo first | Already in E:\\Claude\\goldtag |
| Lost work risk | Only pushed work survives a reclaimed machine | Low |
| Setup for you | Repo, art upload, environment script, Vercel link | Node, Git and ffmpeg installs on Windows |

### Main risks in cloud, with the fix

1. **Scroll feel is not checked by screenshots.** Fix: you scroll each chapter preview on your phone. If one needs fine tuning, pull the session to your PC with `claude --teleport` and use the live preview there ([cloud sessions](https://code.claude.com/docs/en/claude-code-on-the-web.md)).
2. **Blocked downloads.** Playwright browsers, Vercel CLI hosts and some tool installers are not on the Limited allowlist. Fix: use the preinstalled Chrome, deploy through the GitHub link to Vercel, and add a domain to Allowed domains only when a step truly needs it.
3. **Unpushed work lost when the machine is reclaimed.** Fix: push after every scene, keep state in `docs/progress.md`.
4. **Skill installs from inside the session may be refused** for repos not attached to the session. Fix: raw file fetch, or add the plugin on claude.ai.
5. **Long frame cutting jobs time out** at the 2 minute default. Fix: the timeout variables in the environment, and one clip per command.
6. **Usage limits.** Many screenshots in one day can use a lot of your plan. Fix: check only changed scenes at reduced size.
7. **Vercel Hobby pause.** Going past 100 GB of transfer can pause the account for 30 days ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)). Low risk for a new portfolio, but worth watching after any viral post.

I did not test a cloud session myself for this doc. Everything above comes from the docs pages in Sources, so the first job of the first session is to confirm Chrome, ffmpeg and a test screenshot work before any real build starts.

## Sources

Pages opened on 19 Dec 2026.

- [Use Claude Code in the cloud](https://code.claude.com/docs/en/claude-code-on-the-web)
- [Configure cloud environments](https://code.claude.com/docs/en/cloud-environments.md)
- [Install and manage plugins](https://code.claude.com/docs/en/plugins/install.md)
- [Skills](https://code.claude.com/docs/en/skills.md)
- [Claude Code desktop](https://code.claude.com/docs/en/desktop)
- [Playwright browsers](https://playwright.dev/docs/browsers)
- [Playwright download blocked in Claude Code on the web, GitHub issue 15583](https://github.com/anthropics/claude-code/issues/15583)
- [GitHub: about large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)
- [Vercel limits](https://vercel.com/docs/limits)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Vercel fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
- [Vercel environments and previews](https://vercel.com/docs/deployments/environments)
- [Vercel Git LFS support](https://vercel.com/changelog/git-lfs-support)
- [greensock/gsap-skills](https://github.com/greensock/gsap-skills)
- [emilkowalski/skills](https://github.com/emilkowalski/skills)
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable)
- [JetBrains: Ponytail skill tested](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/)
- Goldtag website build doc (frame sizes and Pear’s frame format)
