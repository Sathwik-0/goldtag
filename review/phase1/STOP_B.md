# Stop B: Phase 1 review (the whole site in stills)

## Where to look
- **On your phone:** https://goldtag-git-phase-1-stills-sathwiks-projects-f02fcb67.vercel.app (Vercel asks you to sign in, as before).
- **Screenshots:** `review/phase1/` on branch `phase-1-stills`.
  - `tour_NN_<scene>_desk.jpg` and `_phone.jpg`: one shot per home scene, taken where its words are fully in.
  - `<page>_desk.jpg` and `_phone.jpg`: the inner pages and the 404 page (`nope_*`).
  - `reduced-motion/`: the calm stacked version that people with reduced motion get.
- **Pull request:** https://github.com/Sathwik-0/goldtag/pull/2

## What Phase 1 is
- The whole site works, using stills only. Scroll crossfades between the paintings, and the words come in once each picture settles.
- The film frames and the shader transitions (pixel flood, burn, paper draw) come in Phases 2 and 3.
- Screenshots cannot show smoothness, so please judge the scroll on your phone.
- Lighthouse on home:
  - Mobile: performance 97, accessibility 96, best practices 100, SEO 100. Largest paint 0.9 s, layout shift 0.
  - Desktop: performance 100.

## Questions (my recommendation first)
1. **Scene 13 pilot steps (draft).** The three steps are shown as drafted in HANDOFF. Approve them, or send new wording.
2. **404 headline (draft):** "This page wandered off." Approve it, or send another line.
3. **Form service:** Formspree or Resend. **I recommend Formspree**: no code, and you only add FORMSPREE_FORM_ID.
4. **About opening still:** about_terrace.png or s14_last.png. **I recommend about_terrace.png**; it is what the preview shows now.
5. **Profile links for About:** the exact LinkedIn, X and GitHub links, and the email to show. I will not guess them.
6. **Copy still to write** (hidden on the live site, shown as [TODO] in development):
   - About paragraph, My Toolkit, Beyond Work;
   - purpose lines for Services and About;
   - the three Creative Strategy column texts;
   - the privacy note under the form;
   - the contact link labels.
7. **Services lines I derived from your notes** (please approve or change):
   - the label PROPOSED on each offer;
   - "If the pilot earns it" and "Agreed after the pilot." for Monthly.
8. **Keys to add in Vercel** (Project, Settings, Environment Variables):
   - SITE_EMAIL;
   - NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY (free Cloudflare Turnstile);
   - FORMSPREE_FORM_ID (or RESEND_API_KEY).

   Until these are set, sending the form shows the error line. That is expected.
9. **One review you need to run yourself:** type `/review-animations` in this session. It is blocked from running automatically. I will act on its findings in Phase 2.

## Things I chose that you may want to change
- **Phone top bar:** it gets a soft cream (or night) ground once you scroll, so words never collide with it. The laptop bar stays clear, except where text scrolls under it (terms, form, footer) and on inner pages.
- **Questions panel:** the questions sit on a soft cream band over the canopy, for contrast.
- **Phone scroll length:** about 20 screens, a little over the 14 in HANDOFF. I can shorten it after you feel it.
