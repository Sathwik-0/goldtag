# Goldtag website build doc

Dec 18, 2026 · @sathwik

## How to use this doc

This is the one source of truth for the Goldtag site. It replaces Home intro v3 and Website plan v3. Claude Code builds from it; you make the paintings and clips from it.

**Who does what**

| Part | Tool | Who |
| --- | --- | --- |
| Site code, shaders, pages, form | Claude Code, in E:\\Claude\\goldtag | Claude Code, you review |
| Painted stills | Gemini (Nano Banana 3) | You, with the prompts in Making paintings and clips |
| Motion clips | Flow with Veo 3.1, first and last frame | You |
| Small fixes to a still | ChatGPT free | You |
| Frames from clips | ffmpeg (a script Claude Code writes) | Claude Code |
| Hosting | Vercel, free plan | You click deploy |

**The order you work in**

1. Install the tools in the Tools section.
2. Make the 21 home stills first. Launch can happen with stills only.
3. Give Claude Code this doc and the first prompt below.
4. Ship phase 1 (stills, all pages, form). Then add motion one chapter at a time.

**Rules Claude Code must keep**

- No dashes in any copy on the site. Use full stops or commas.
- Every visible word comes from the Copy section or the page specs here. If a line is missing, leave a visible `[TODO]`, never invent copy.
- Nothing autoplays with sound. At most one floating control. Nothing floats over the home story.
- No fake results, no fake logos, no fake reviews. Sample ads carry the label Concept.
- Never use pear.no screenshots, frames or code as inputs. Goldtag borrows the method, not the material.

**First prompt for Claude Code** (paste with this doc attached or its text pasted in)

```
You are building the Goldtag portfolio website from the attached build doc. Read the whole doc before writing code.

Work in E:\Claude\goldtag. Use Next.js (App Router) with TypeScript, Tailwind v4, GSAP with ScrollTrigger, and a hand written WebGL2 compositor as the doc describes. Deploy target is Vercel.

Start with Phase 1 only (see Build phases). Before coding, reply with: the folder tree you will create, the list of components, and any question where the doc is unclear. Do not invent copy. Where copy or an asset is missing, render a visible [TODO] placeholder.

Copy rules: no dashes anywhere in site text. Labels in caps mono, headlines in the serif, body in the sans, as the Visual system section says.

When Phase 1 runs locally, stop and tell me how to preview it, what is placeholder, and what you need from me next.
```

## Locked decisions and copy

Everything here is approved. Claude Code copies these lines exactly. Anything in square brackets is a placeholder the site hides or marks until you fill it.

**Decisions**

| Topic | Decision |
| --- | --- |
| Name | Goldtag |
| Wordmark | goldtag. in lower case, with the o drawn as a gold collar tag on a ring |
| Who it is for | Pet wellness brands that sell to dog owners. Dogs only. Supplement brands first in outreach |
| Voice | First person, I not we. Plain words. No dashes |
| Free offer | Almost Bought Audit, reply within a week |
| Method name | Doubt to Gold |
| Central symbol | A dull brass tag (a doubt) polished into a gold tag (the answer, which is the ad) |
| Pilot price | No public price. The site shows the path: free Almost Bought Audit, a short call, one fixed quote, then the pilot |
| Meta | You run Meta campaigns if the client wants and gives access. Budget stays theirs |
| Email on the site | Your personal Gmail for now, kept in one config value `SITE_EMAIL` |
| Hosting | Vercel free plan, Vercel address for now |
| Launch | Still paintings first, then motion one chapter at a time |
| Fonts | Free fonts only |
| Work section | 2 or 3 concept sample ads, each labelled Concept |
| Extras | Research radio, Hang a tag wall and a site bot wait for a later phase |

**Home hero**

- Headline: They almost bought. I find out why they didn’t.
- Subline: I read what your customers ask and worry about before they buy, then make the ad that answers it. For pet wellness brands.
- Button: FIND WHAT STOPS MY BUYERS
- Line under the button: Within a week: the 3 doubts that stopped your buyers, in their own words, and one ad concept that answers the biggest. No call, no ad account access. Yours to keep, hire me or not.

**Top bar** (on every page): goldtag. on the left, MENU in the middle, ALMOST BOUGHT AUDIT on the right.

**Method, Doubt to Gold**

| Label | Headline | Body |
| --- | --- | --- |
| CUSTOMER RESEARCH | I find it. | Your buyers already wrote down why they chose you, and what almost stopped them. I read all of it and sort every reason and every doubt. |
| STATIC ADS, UGC AND META CAMPAIGNS | I make it. | I pick the one reason worth saying and turn it into ads: images, short videos and the hooks that open them. |
| PILOT FIRST | You keep what sells. | Start with one small paid test. Keep the ads that earn their place. |

**Pilot (the Terms)**

- Headline: One doubt first. Keep what turns gold.
- Body: The pilot covers your biggest doubt. If the ads don’t earn their place, you stop there.
- Pricing line: Every brand’s doubt is different, so every pilot is too. We talk first, then I send you one fixed price. Under it, the path as four small steps: ALMOST BOUGHT AUDIT (FREE) · SHORT CALL · YOUR FIXED QUOTE · THE PILOT
- Meta line: Want me to run your Meta campaigns too? I can, with your access. The ad budget always stays yours.
- Honesty line: I don’t promise sales numbers. I show you what the tests say, even when it’s too early to tell.
- Who I take on: I take on a few brands at a time. Pet wellness brands that already sell and already have dog owners talking. If there isn’t enough to learn from yet, I’ll tell you before you pay.
- Not a fit: Probably not a fit if your products aren’t for dogs, or you need ads by tomorrow.

**Questions** (heading: Asked before starting, with the word starting in script)

1. What does the pilot cost? It depends on how many ads and formats you need. After a short call I send one fixed price, and nothing starts until you say yes. Ad spend is separate and stays in your own account. *(Later: add a Pilots start from number once you have quoted a few.)*
2. What do I get? A short read of your buyers: their reasons, their doubts and the words they use. Then finished ads made from it, ready to run.
3. How do we know it worked? Before the ads go live, you and I pick one number to judge them by, such as cost per purchase. Then we compare it with what you run today.
4. How long does it take? *(Left out for now: the timeline comes with the fixed quote.)*
5. What if we don’t have many reviews? I can also read comments, questions, support emails and reviews of similar products. If there still isn’t enough, I’ll say so before you pay.
6. What if my reviews are mostly good? Happy buyers still mention what almost stopped them. I also read your rivals’ reviews and the questions people ask before buying.

**Almost Bought Audit form**

- Headline: Get your Almost Bought Audit.
- Body: It’s free. Tell me your brand, and I’ll read what dog owners say about it and your rivals. Within a week you get the 3 doubts that stopped your buyers and one ad concept that answers the biggest.
- Fields: Name · Work email · Brand website · What do people ask or worry about before they buy from you? (optional)
- Button: SEND FOR MY AUDIT
- Under the button: I read every message and reply within a week. Or write to \[SITE\_EMAIL\].
- After sending: Thanks. I’ll reply within a week.
- On error: Something went wrong. Please try again, or write to \[SITE\_EMAIL\].

**Footer**

- Big wordmark: goldtag.
- Tagline under it: Not ads that shout. Ads that answer.
- Main links: Creative Strategy · Work · Services · About · Contact · Explorations · Field Notes
- Quiet row: OTHER WORK · Websites and Automation · AI Projects · GTM Engineering · Roofing Lead Recovery
- Bottom line in mono: GOLDTAG · HYDERABAD, INDIA on the left, \[SITE\_EMAIL\] on the right.
- No AI credit line and no Last updated line (Sathwik, 2026-12-20; ask him before ever adding one).

**Long line** (Creative Strategy header and the home meta description): Understand what makes people choose. Create work that gives them a reason.

## How pear.no is built

Pear’s quality comes from painted frames plus a custom WebGL layer, not from a page builder. I read the live site in your Chrome on 17 Dec 2026 (read only). Goldtag copies the method below, never its images, text or code.

| Layer | What Pear does | What Goldtag does |
| --- | --- | --- |
| Framework | React, Vite, Tailwind v4 | Next.js App Router, Tailwind v4 (you already know Next.js) |
| Scroll | Native browser scroll, no smooth scroll library. Page is about 37,600 px tall on a laptop | Native scroll. GSAP ScrollTrigger maps scroll to frame numbers. About 25,000 px tall |
| Main picture | One full screen WebGL canvas pinned behind the copy, plus small canvases for fly overs, transitions and line overlays | One pinned WebGL2 canvas behind HTML copy, plus one SVG overlay for lines and stars |
| Effects | Four hand written fragment shaders: ordered Bayer dither (the pixel breakup), value noise, halftone dots, cover and pan, noise burn transitions, paper texture, seams, motion blur, glow | The same kinds of effect, written fresh. List in the Technical build spec |
| Scrubbed film | Frame sequences per scene in WebP at two widths, 1440 and 768, 16 to 106 KB a frame, each with a small manifest of frame counts. Scenes of 121 and 362 frames seen | WebP at 1440 and 768, 12 fps, a manifest per scene |
| Hero | Three 10 second MP4 loops at 1920x1080 (11 to 14 MB each), one picked at random per visit, with a poster image | One hero only, a 6 second MP4 loop under 2 MB, plus a poster still |
| Footer | A framed panel with a big wordmark over a painted tree and a laurel crowned man pruning, with a 7.6 MB loop | Same idea with your own painting: the young tag tree, Gardener, Herald and dog |
| Type | Paid fonts: Flecha (serif) and GT Standard and GT Standard Mono | Free fonts: Source Serif 4, Geist, Geist Mono, one script font |
| Colour | Near black, off white, a deep blue, cream and three golds | Your own palette in Visual system, with a lapis accent so dissolves are not Pear’s blue |
| Caching | Every asset cached for a year as immutable | Same, through Vercel headers |
| Form | Cloudflare Turnstile spam check | Turnstile plus a form service |
| Motion off | Respects reduce motion | Full still version for reduce motion, phones and slow networks |

**What makes it feel premium.** Three things, in order. The paintings are consistent, as if one artist made them. The transitions are code, so every dissolve is crisp and repeatable. The copy is real HTML on calm areas of the painting, so it stays sharp. Goldtag needs all three.

Awwwards gave pear.no an Honorable Mention on 14 Aug 2026 and called it a letterpress prospectus with neoclassical paintings, misregistered halftone type and a scroll scrubbed Renaissance film. That is the bar.

## Tools

Claude Code builds the site; Gemini and Flow make the paintings and clips. Figma and Framer are not needed, and everything else below is free.

**Claude Code or Claude Design.** Use Claude Code. Claude Design (Anthropic Labs, research preview since April 2026) is a canvas for layouts and prototypes. It exports HTML, PDF, PNG, a zip or a handoff bundle to Claude Code, but it makes no paintings and cannot write a scroll scrubbed WebGL engine. A Pear level site is mostly that engine. Claude Design is optional for one job: trying layouts for the inner pages (Services, About) before Claude Code builds them. Skip it if you want one less step.

**Install on your PC** (Windows, in E:\\Claude\\goldtag)

| Tool | Why | How |
| --- | --- | --- |
| Node.js LTS | Runs Next.js | nodejs.org installer, or `winget install OpenJS.NodeJS.LTS` |
| Git | Version history, Vercel deploys | `winget install Git.Git` |
| ffmpeg | Turns clips into WebP frames and the hero loop | `winget install Gyan.FFmpeg` |
| Claude Code | Writes the site | Already set up |
| VS Code | Optional, to look at files | `winget install Microsoft.VisualStudioCode` |

Open a new terminal after installing and check with `node -v`, `git --version` and `ffmpeg -version`.

**Accounts** (all free plans): GitHub, Vercel (sign in with GitHub), Cloudflare for the Turnstile spam check, and a form service. Claude Code will ask whether you want Formspree (no code) or a Next.js route that sends mail through Resend.

**Libraries Claude Code installs** (no downloads by you): next, react, tailwindcss v4, gsap (all plugins free since April 2025), and the fonts through next/font. No three.js, no Lenis, no Framer Motion. The WebGL is hand written so it stays small.

**Fonts** (free, open licences, loaded through next/font)

| Role | Font | Where |
| --- | --- | --- |
| Headlines | Source Serif 4, light and regular, with the display optical size | Google Fonts |
| Body | Geist | Vercel, on Google Fonts |
| Labels | Geist Mono, caps, wide letter spacing | Vercel, on Google Fonts |
| One script word | Pinyon Script (only the word starting in the Questions heading) | Google Fonts |

**Image and video tools**

| Job | Tool | Notes |
| --- | --- | --- |
| Painted stills | Gemini with Nano Banana 3 (in the Gemini app or Flow) | Released 8 Dec 2026. Takes several reference images, makes 2K and upscales to 4K. Best at keeping the cast the same |
| Clips between two stills | Flow with Veo 3.1, first and last frame | 4, 6 or 8 second clips. Use 6 seconds for most scenes |
| Small fixes | ChatGPT free (GPT Image 2.6) | Fix a hand, remove stray text. Free tier has a small daily limit |
| Backup video tools | Kling 4.0, Seedance 2.5, Luma Ray3.2 | Only if Veo keeps drifting. Seedance holds a style best. All paid |

Midjourney paints beautifully but drifts between images, so it is not in the plan.

## Visual system

Goldtag looks like a classical oil painting printed as a modern poster: gold on blue, halftone dots and pixel breakup. Gold appears only on the bowl, the golden tags and the gilded dog, so gold always means the thing that sells.

**Colours** (Claude Code sets these as CSS variables)

| Name | Hex | Use |
| --- | --- | --- |
| ink | #15120e | Text on light grounds |
| cream | #f4efe3 | Method chapter ground, light panels |
| parchment | #e8dbbf | Terms chapter, Work cards, case study plates |
| sky | #8db6dc | Matches the painted sky, used behind loading stills |
| night | #0c1a38 | Audit chapter, form panel |
| lapis | #1e3a8f | Pixel breakup and links. Not Pear’s blue |
| gold-light | #e3c47c | Highlights on the wordmark tag |
| gold | #c69a3f | Gold rules, buttons, the tag in the wordmark |
| gold-deep | #8e6a27 | Gold shadow, button hover |
| muted | #5c5448 | Secondary text, captions |

**Type**

| Role | Font | Size and style |
| --- | --- | --- |
| Hero headline | Source Serif 4 Light | clamp(2.6rem, 6vw, 5.6rem), line height 1.02, slight negative tracking |
| Section headline | Source Serif 4 Light | clamp(2rem, 4vw, 3.6rem) |
| Body | Geist Regular | 17 to 19 px, line height 1.5, max 34em wide |
| Label | Geist Mono Medium | 11 to 12 px, caps, letter spacing 0.14em |
| Script word | Pinyon Script | Only on starting in Asked before starting |

**Layout**

- A slim top bar on every page: wordmark left, MENU centre, ALMOST BOUGHT AUDIT right, all in mono caps except the wordmark.
- A small chapter label in the left margin on the home story, like a running head.
- Copy always sits on calm areas: sky, cream, parchment or night. Never over a face, the dog or the bowl.
- Buttons are thin gold outlines with mono caps; hover fills gold with ink text.
- Images and plates get a thin gold rule, never rounded corners or drop shadows.

**Wordmark.** An SVG Claude Code draws: goldtag. in Source Serif 4, lower case. The o is a round gold collar tag hanging from a small ring at its top, filled with a gold gradient (gold-light to gold-deep) and a faint engraved line. The full stop is gold. One version for light grounds, one for dark. Favicon: the tag alone.

**The cast.** Make one reference sheet before any scene and attach it to every prompt.

| Character | Look |
| --- | --- |
| The dog | Adult golden retriever, calm and proud, plain dark leather collar |
| The Keeper | Woman in a lapis blue robe, pours kibble from a brass scoop |
| The Polisher | Woman in ivory silk, polishes gold with a cloth |
| The Witness | Woman in a terracotta robe, one hand on her heart |
| The Engraver | Young man in deep green velvet with gold trim |
| The Gardener | Woman in sage green, waters and prunes the tag trees |
| The Gilder | Man in a work smock on scaffolding, trowel of gold leaf |
| The Herald | Bearded man in a laurel wreath and white robe |

**Anchor text.** Paste this at the start of every image prompt, where the prompts say \[anchor\].

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.
```

**Negative text** (where a tool takes one): text, watermark, signature, logo, label, modern clothing, plastic, cartoon, 3D render look, extra limbs, extra tails, deformed paws, blurry faces.

## Making paintings and clips

Make the hero still first and keep going until it is right; every other image copies it. Then the cast sheet, then a first and last still for each scene, then the clips.

**Order of work**

1. Hero still (scene 1). In Gemini, paste \[anchor\] plus the scene 1 prompt. Make 8 to 12 tries, pick one, then fix it with small edits. Expect 1 to 2 days.
2. Cast sheet. Attach the hero and use the prompt below. Then a dog sheet the same way.
3. Scene stills. For each scene, attach the hero and the cast sheet, paste \[anchor\] plus the scene prompt. Make the first frame, then the last frame.
4. Portrait check. Open each still at a 9:16 crop around its subject. If the subject falls outside the middle band, regenerate with “subject centred” added.
5. Clips (phase 2 onward). In Flow with Veo 3.1, set the first and last frame and paste the clip prompt. 6 seconds unless the scene says otherwise.
6. Chain the scenes. The last frame of one clip is the first frame of the next. Export it from the clip with ffmpeg; never regenerate it.

**Cast sheet prompt**

```
[anchor] A character reference sheet on a plain warm white ground, eight full length figures standing in a row, evenly lit, each with space around it: an adult golden retriever with a plain dark leather collar, seen from the side; a woman in a lapis blue robe holding a brass scoop; a woman in ivory silk holding a soft cloth; a woman in a terracotta robe with one hand on her heart; a young man in deep green velvet with gold trim; a woman in sage green holding a brass watering jug; a man in a work smock holding a trowel; a bearded man in a laurel wreath and white robe. Same painterly style as the attached hero image.
```

**Dog sheet prompt**

```
[anchor] Reference sheet of one adult golden retriever with a plain dark leather collar, the same dog as in the attached hero image, shown four times on a plain warm white ground: front view sitting, side view standing, side view walking, lying down. Even light.
```

**Prompting rules that keep 21 scenes looking like one painting**

- Always attach the hero still and the cast sheet as references. Never attach anything from pear.no.
- Change one thing per edit, and end every edit with: keep everything else identical.
- Describe where the empty space for text goes (left third, top half) in every prompt.
- If text or letters appear in an image, ask Gemini to remove them, or fix it in ChatGPT.
- Keep gold only on the bowl, the golden tags and the gilded dog. If gold creeps elsewhere, ask for it to be removed.
- Save the prompt you used next to each image as a .txt file with the same name.

**Clip prompt pattern** (Flow, first and last frame set)

```
Camera: [one move, for example a slow steady dolly forward]. Action: [what moves]. Keep the painted style, halftone and pixel texture identical to the first frame. No cuts, no new characters, no text. Ambient silence.
```

Strip any audio Flow adds; the site plays none.

**Folder and file names** (inside E:\\Claude\\goldtag)

| Folder | What goes in | Example |
| --- | --- | --- |
| art/refs | Hero, cast sheet, dog sheet | hero.png, cast.png, dog.png |
| art/stills | First and last stills per scene | s04\_first.png, s04\_last.png |
| art/clips | Clips from Flow | s04.mp4 |
| art/prompts | The prompt text for each image | s04\_last.txt |
| public/stills | Web stills Claude Code makes | s04.webp, s04\_portrait.webp |
| public/films | Frame folders Claude Code makes | s04/1440/f\_001.webp, s04/manifest.json |

**ffmpeg settings** (Claude Code puts these in a script, `npm run frames`)

```
# frames, laptop tier
ffmpeg -i art/clips/s04.mp4 -vf "fps=12,scale=1440:-2" -c:v libwebp -quality 72 public/films/s04/1440/f_%03d.webp
# frames, phone tier
ffmpeg -i art/clips/s04.mp4 -vf "fps=12,scale=768:-2" -c:v libwebp -quality 68 public/films/s04/768/f_%03d.webp
# last frame of a clip, to use as the next scene's first frame
ffmpeg -sseof -0.1 -i art/clips/s04.mp4 -frames:v 1 art/stills/s05_first.png
# hero loop, no sound, small
ffmpeg -i art/clips/s01_loop.mp4 -an -vf "scale=1600:-2" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart public/hero/loop.mp4
```

Targets: about 25 KB a frame at 1440, under 2 MB for the hero loop, under 220 KB for the hero still. If a target is missed, lower the quality number before cutting frames.

**Cleanup before cutting frames** (paste into Claude Code before any stills or clips are used)

```
Before using any images or clips, clean the Gemini sparkle marks. Each is a small four-point star. Every still has one in the bottom right corner, and hero.png, s01.png and the hero clip also have a second one on the right near the trees. Fill each mark by inpainting from the surrounding sky, clouds or trees so it blends in. Do this for every PNG in art/stills and art/refs, and for every frame cut from the clips in art/clips. Keep a backup of every original in art/stills/originals and art/clips/originals first. Then show me before and after crops of three images so I can check the blend.

Make art/clips/s01_loop.mp4 loop seamlessly: crossfade its last 0.5 seconds into its first 0.5 seconds, and strip the audio.

Trim art/clips/s02.mp4 at 6.0 seconds, because after that Flow dissolves into the end frame with two bowls showing at once. Keep a backup of the full clip in art/clips/originals. In the scroll, cross fade from the clip's last frame to s02_last.png over the next short stretch of scroll, so the move into the engraved rim is done in code. Show me the last three frames of the trimmed clip before cutting frames.

Scene 8 to scene 9: s08.png stays a still. As the reader scrolls past it, zoom slowly into the golden glint at the bottom of s08 and cross fade it into the first frame of art/clips/s09.mp4 (the close up of the statue's golden tag), so the glint becomes the tag. Then the clip plays its pull back to the whole statue.

Scene 9 to scene 10: trim art/clips/s10.mp4 to start at 4.0 seconds, because before that Flow dissolves between the whole statue and the plinth with a faint landscape showing through. Keep a backup of the full clip in art/clips/originals. In the scroll, cross fade from s09_last.png into the first frame of the trimmed clip over a short stretch of scroll, then let it play to s10_last.png. Show me the first three frames of the trimmed clip before cutting frames.

Scene 10 to scene 11: trim art/clips/s11.mp4 at 5.0 seconds, because after that Flow erases the sketches in white blocks and the hands drop out in a jump. Keep a backup of the full clip in art/clips/originals. In the scroll, cross fade from the clip's last frame to s11_last.png over a short stretch of scroll, so the sketches fade into plain parchment in code. Show me the last three frames of the trimmed clip before cutting frames.

Scene 14: trim art/clips/s14.mp4 to its last 2.0 seconds (start at 8.0 s of the 10 s clip), because Flow makes the cut twice and only the second one is clean and ends on s14_last.png. Keep a backup of the full clip in art/clips/originals. Stretch those 2 seconds over the scene's normal scroll distance. Show me the first three frames of the trimmed clip before cutting frames.

Scene 17 to scene 18: trim art/clips/s18.mp4 to start at 5.5 seconds, because before that Flow adds a temple roof that fades away and the man comes in too large. Keep a backup of the full clip in art/clips/originals. In the scroll, hold s17_last.png, then cross fade into the first frame of the trimmed clip over a short stretch of scroll and let it play to s18.png. Show me the first three frames of the trimmed clip before cutting frames.

Scene 18 to scene 19: trim art/clips/s19.mp4 to start at 5.0 seconds, because before that the man walks off and the sapling grows through his body. Keep a backup of the full clip in art/clips/originals. In the scroll, hold s18.png, then cross fade into the first frame of the trimmed clip over a short stretch of scroll and let it play to s19_last.png. Show me the first three frames of the trimmed clip before cutting frames.

Scene 19 to scene 20: trim art/clips/s20.mp4 to start at 5.5 seconds, because before that Flow dissolves one tree over another and a see-through copy of the man drifts off. Keep a backup of the full clip in art/clips/originals. In the scroll, zoom out slowly from s19_last.png, cross fade into the first frame of the trimmed clip over a short stretch of scroll, and let it play to s20_last.png. Show me the first three frames of the trimmed clip before cutting frames.
```

## Home story, scene by scene

The home page is one painted scroll story of 21 scenes in 6 chapters, about 25,000 px on a laptop. It follows one golden tag, the buyer’s reason, from the brand’s golden bowl to a young tree in the footer: found, made, kept, proven, offered, planted.

**The two symbols.** The golden bowl is the brand. A tag is a small plate engraved with words, so it carries what customers said. Dull brass tags are doubts; a tag polished to gold is a doubt answered, which is the ad.

**How to read each scene.** Type says how it moves. Still: one painting with copy. Scrub: frames tied to scroll. Code: an effect drawn by the shader, no new painting. Screens is scroll length in screen heights on a laptop. In phase 1 every scrub scene shows its last still with a code cross fade.

| # | Chapter | Scene | Type | Screens |
| --- | --- | --- | --- | --- |
| 0 | Arrival | The painting arrives | Code | 0 |
| 1 | Arrival | The golden bowl | Still plus loop | 1 |
| 2 | Doubt to Gold | Into the gold | Scrub | 2 |
| 3 | Doubt to Gold | The engraver | Scrub | 2 |
| 4 | Doubt to Gold | The tag tree | Scrub | 1.5 |
| 5 | Doubt to Gold | The golden tag | Scrub | 1.5 |
| 6 | Doubt to Gold | The collar | Scrub | 2 |
| 7 | Doubt to Gold | Into the blue | Code | 1 |
| 8 | The Work | Open sky | Still | 1 |
| 9 | The Work | The gilded dog | Scrub | 2 |
| 10 | The Work | The scaffold | Scrub | 1.5 |
| 11 | The Work | Into the storyboard | Scrub | 1.5 |
| 12 | The Work | Selected work | HTML on parchment | 1.5 |
| 13 | The Terms | Setting the bowl | Scrub | 3 |
| 14 | The Terms | Pruning | Code then scrub | 2 |
| 15 | The Terms | The halo | Scrub | 1 |
| 16 | Questions | Under the canopy | Still, questions slide | 3 |
| 17 | Questions | Through the clouds | Scrub | 2 |
| 18 | Almost Bought Audit | The dog star | Scrub, then pinned form | 1.5 plus pause |
| 19 | Almost Bought Audit | The stars fall | Scrub plus code stars | 1.5 |
| 20 | Footer | The young tree | Scrub, soft loop | 2 |

### Arrival

**Scene 0 · The painting arrives.** Label: none. The hero still appears as coarse lapis pixels and blur, then sharpens over about 1.5 seconds. The top bar and hero copy fade in after. No prompt; this is the dither shader on the hero still.

**Scene 1 · The golden bowl.** Label: none.

- On screen: a white marble pedestal, centre right, holding a large golden pet bowl heaped with kibble, under a blue sky with halftone clouds. The Keeper pours kibble from a brass scoop; it falls as halftone dots. The Polisher rubs the rim; a rainbow fringe flickers where cloth meets gold. The Witness stands with her hand on her heart. The golden retriever sits at the base, looking up. The left third is open sky for text.
- Motion: a 6 second seamless loop (kibble falls, cloth circles, clouds drift, an ear twitches). The first scroll starts scene 2.
- Copy: headline, subline, button and the line under it from Locked decisions. A small SCROLL cue at the bottom.
- Still prompt: \[anchor\] A tall white marble pedestal stands centre right against a clear cerulean sky with soft clouds rendered as halftone dots. On it sits a large burnished golden pet bowl heaped with brown kibble. On the left, a woman in a lapis blue robe stands on a marble step and pours kibble from a brass scoop; the falling kibble turns into a stream of halftone dots. On the right, a woman in ivory silk polishes the bowl’s rim with a soft cloth; a thin rainbow colour fringe glows where the cloth meets the gold. Beyond her, a woman in a terracotta robe rests one hand on her heart and gazes at the bowl. At the foot of the pedestal sits an adult golden retriever with a dark leather collar, looking up at the bowl. Left third of the frame is open sky. Eye level, slightly low angle, monumental.
- Loop prompt: same image as first and last frame. Kibble keeps falling in a dot stream, the cloth makes one slow circle, clouds drift left, the dog’s ear twitches once. Camera locked.

### Chapter 1 · Doubt to Gold

The left margin label reads DOUBT TO GOLD for scenes 2 to 6.

**Scene 2 · Into the gold.** A flash from the bowl; the painting’s edges break into lapis pixels and the hero copy fades. The camera pushes past the Keeper and the dog to the bowl’s rim, which is covered in fine engraved handwriting, too small to read. Copy: label only. Burst and pixel edges are code.

- Last still: \[anchor\] Extreme close-up of the rim of a burnished golden bowl. The gold surface is covered in fine engraved cursive lines, like handwriting cut into metal, too small to read. A few pieces of kibble sit soft focus in the foreground. Warm light rakes across the engraving.
- Clip: first frame the hero still, last frame the rim close-up. Slow, steady dolly forward and slightly down past the figures and the dog to the bowl’s rim. No cuts.

**Scene 3 · The engraver.** One engraved line runs off the rim and the camera follows it; gold blooms to a white ground. Two hands in a green velvet cuff finish engraving that line into a small brass tag, then hang it on a thin olive branch. Copy: none.

- First still: \[anchor\] On a plain warm white ground, two hands in a deep green velvet cuff with gold trim hold a small round brass pet tag and a fine engraving tool. A single cursive line is half cut into the tag. Macro, shallow depth of field.
- Last still: \[anchor\] The same hands hang the engraved brass tag by its small ring on a thin olive branch with silver green leaves, on a warm white ground.

**Scene 4 · The tag tree.** The camera pulls back: the branch belongs to an old olive tree in a white marble courtyard, hung with hundreds of brass tags. Copy fades in on the left: CUSTOMER RESEARCH, I find it., and its body.

- Last still: \[anchor\] An old olive tree stands in a white marble courtyard on a warm white ground, its branches hung with hundreds of small round brass pet tags on rings, each faintly engraved, glinting like leaves. Wide shot, the tree on the right half, open space on the left.

**Scene 5 · The golden tag.** One dull brass tag is polished until it turns gold: a doubt answered. A green velvet hand picks it. The ground turns cream and the text turns dark. Copy: STATIC ADS, UGC AND META CAMPAIGNS, I make it., and its body.

- First still: \[anchor\] Close view into the olive tree’s branches hung with brass tags; one tag in the centre glows pure burnished gold with a faint rainbow fringe.
- Last still: \[anchor\] On a plain cream ground, a hand in a deep green velvet cuff holds up a single small golden pet tag by its ring, engraved with one cursive line. Medium close-up, the hand on the right, open space on the left.

**Scene 6 · The collar.** The Engraver kneels and fastens the golden tag to the dog’s collar. The dog looks out at the visitor, then trots out of frame, the tag flashing. Copy: PILOT FIRST, You keep what sells., and its body.

- First still: \[anchor\] On a plain cream ground, a young man in deep green velvet with gold trim kneels beside an adult golden retriever and clips a small golden tag onto its dark leather collar. The dog sits tall and looks toward the viewer. Figures on the right, open space on the left.
- Last still: \[anchor\] On the same cream ground, the golden retriever trots away to the right, almost out of frame; the small golden tag on its collar flashes in the light. The kneeling man watches it go.

**Scene 7 · Into the blue.** Code only. The flash on the tag becomes a burst; lapis pixels pour from the tag’s position, cover the cream, then clear to reveal scene 8’s sky. The label fades out.

### Chapter 2 · The Work

Blue sky with drifting halftone clouds, the painting on the left two thirds, copy in a right column. A small percentage counter in the right margin shows progress through the chapter. Label: THE WORK.

**Scene 8 · Open sky.** Only sky and slow halftone clouds, a golden glint low in the frame.

- Copy: Every ad starts with something a dog owner actually said. Body: No hand off from a research team to a creative team. The person who reads your reviews makes your ads.
- Still: \[anchor\] Open cerulean sky with large soft clouds rendered in coarse halftone dots, a faint golden glint at the very bottom edge of the frame. Nothing else.

**Scene 9 · The gilded dog.** A giant seated statue of the golden retriever rises into view wearing the golden tag. Its left half is finished gold, its right half raw halftone stone. The Gilder spreads gold leaf across the seam.

- Copy: CUSTOMER RESEARCH. Research and ads are one job here. Body: Every ad I make points back to something a customer said. If I can’t point to it, it stays out.
- Last still: \[anchor\] A giant seated statue of a golden retriever, as tall as a temple, rises against the blue sky, a large golden tag on its collar. The left half of the statue is finished in burnished gold leaf; the right half is grey stone breaking into halftone dots and square pixels. A man in a work smock stands on wooden scaffolding at the seam, spreading gold leaf with a trowel. Statue on the left two thirds, sky on the right.

**Scene 10 · The scaffold.** The camera pans down to the plinth. A worker hauls a bucket of gold leaf on a pulley. The Gardener reads a large hand sketched storyboard of six panels.

- Copy: FINISHED ADS. Static ads and UGC, made to be tested. Body: Static ads and UGC, with the hooks that open them, made in versions you can test against each other. If you want, I run them as Meta campaigns too.
- Last still: \[anchor\] The base of the giant golden dog statue: a marble plinth with wooden scaffolding. A worker hauls a wooden bucket of gold leaf up by rope and pulley. On the plinth’s step, a woman in sage green holds open a large sheet of parchment: a hand sketched storyboard of six panels with a dog, a bowl and scribbled lines.

**Scene 11 · Into the storyboard.** The camera pushes into the storyboard until plain parchment fills the screen. The copy column fades. No copy.

- Last still: \[anchor\] Full frame of plain aged parchment with soft fibres and faint ink stains at the edges, evenly lit. Nothing drawn on it.

**Scene 12 · Selected work.** On the pinned parchment, 2 or 3 HTML cards drop in like engraved plates with a thin gold rule. Each card: the concept ad image, a title, one line on the doubt it answers, and a mono line such as CONCEPT · NOT A CLIENT · 2027. Link: See the concept. Button: SEE ALL WORK. Headline: See it done. If no concept is ready, skip this scene and go from 11 to 13.

### Chapter 3 · The Terms

Label: THE TERMS. This is the services preview.

**Scene 13 · Setting the bowl.** On the parchment, a hand coloured engraving draws itself in: ink lines, then a wash. Workers turn a winch and lower the giant golden bowl onto a marble plinth. The camera rises to look straight down on the bowl, then the picture shrinks into a framed plan on the left with a Greek key border and a paw print in each corner. The terms fill the right side.

- Copy, headline: One doubt first. Keep what turns gold.
- Body: The pilot covers your biggest doubt. If the ads don’t earn their place, you stop there.
- Steps: 1. I read your buyers and find the biggest doubt. 2. I make the ads that answer it. You run them, or I run them as Meta campaigns with your access. 3. We read the results together. If they earn it, I stay on monthly. If not, you keep every ad and owe nothing more.
- Pricing line and the four step path from Locked decisions. No price is shown
- Small label FULL DISCLOSURE, then the Meta line and the honesty line from Locked decisions.
- First still: \[anchor, but rendered as a hand coloured copperplate engraving on aged parchment\] Workers in simple tunics turn a wooden winch and lower a giant golden pet bowl on ropes onto a white marble plinth. One steadies it with a rope, one holds a sketched storyboard and checks it. Fine cross hatched ink lines with a light watercolour wash, gold on the bowl only.
- Last still: \[same engraving style\] The same scene seen from directly above: a perfect gold circle of a bowl full of kibble on a square marble plinth, small workers and ropes around it, framed by a Greek key border with a small paw print in each corner.

*The three steps are drafted from the approved pilot and Meta lines; check the wording before launch.*

**Scene 14 · Pruning.** Lapis pixels rise and the parchment dissolves into sky. The Gardener stands on a pedestal beside a young olive tree in a stone pot hung with brass tags, and clips a branch with golden shears; it breaks into pixels as it falls. Text on the left.

- Copy: Who I take on and Not a fit lines from Locked decisions. Then: I’m Sathwik, an independent creative strategist in Hyderabad. Link: More about me.
- Last still: \[anchor\] A woman in sage green stands on a white marble pedestal against a blue sky and cuts a branch from a young olive tree in a stone pot, its branches hung with small brass tags. She holds golden shears. The cut branch falls below her and breaks into blue square pixels. Figure on the right, sky on the left.

**Scene 15 · The halo.** One golden tag lifts free and floats in the centre of the sky inside a thin rainbow halo. The camera pushes through it. No copy.

- Still: \[anchor\] A single small golden pet tag floats alone in the centre of a clear blue sky, ringed by a thin glowing rainbow halo, halftone clouds far behind.

### Chapter 4 · Questions

**Scene 16 · Under the canopy.** Label: QUESTIONS. Looking straight up through the olive tree’s tags to the sky. The painting holds still; scrolling slides the six questions sideways, the current one large in the centre. On touch screens they also swipe. Copy: Asked before starting, then the six questions from Locked decisions. Questions with a hidden answer are left out until decided.

- Still: \[anchor\] Looking straight up from beneath an olive tree, its branches and silver green leaves hung with small brass pet tags on rings, framing a clear cerulean sky with one large soft cloud in halftone dots in the centre. One tag in the canopy shows a faint rainbow fringe. Calm, open centre for text.

**Scene 17 · Through the clouds.** The canopy parts and the camera flies into the cloud. Halftone dots fill the screen and thin out; the sky turns night blue with the first stars. No copy.

- Last still: \[anchor\] A deep night blue sky scattered with small bright stars, wisps of halftone cloud at the bottom edge, nothing else.

### Chapter 5 · Almost Bought Audit

**Scene 18 · The dog star.** Label: ALMOST BOUGHT AUDIT. The Herald stands on marble steps, bottom left, and points up. Lines of light join stars into Canis Major, with Sirius brightest. The form floats inside the constellation on a faint night panel, and the scene pins until the visitor scrolls past. Copy: the form block from Locked decisions. When sent, Sirius brightens and the line under the button changes to the thanks line.

- Still: \[anchor\] At night, a bearded man in a white robe and a laurel wreath stands on white marble steps in the lower left corner and points up into a deep night blue sky full of bright stars. Wide open sky above him, faint halftone cloud at the bottom.
- The constellation is SVG drawn in code over the still, so it stays sharp and animates.

**Scene 19 · The stars fall.** The camera tilts down to a young olive sapling in a marble pot. The constellation’s stars drift down and rest on its branches as points of light (code particles). No copy.

- Last still: \[anchor\] Just before dawn, a young olive sapling with thin branches in a white marble pot on marble steps, small glowing points of light resting on its branches, the sky fading from night blue to pale gold at the horizon.

### Footer

**Scene 20 · The young tree.** Morning light. The Gardener waters the sapling from a brass jug, the water falling in halftone dots; the Herald trims one twig; the points of light become small golden tags; the dog lies at the foot of the pot. The painting fills the screen; the big wordmark sits centred above the tree with the tagline “Not ads that shout. Ads that answer.” under it, and the links and mono line run along the foot (HANDOFF.md, Footer). The watering loops softly once the scroll stops.

- Last still: \[anchor\] Soft morning light on marble steps. A young olive sapling in a white marble pot, its branches hung with a few small glowing golden tags. A woman in sage green pours water from a brass jug; the water falls as a stream of halftone dots. A bearded man in a laurel wreath trims one twig with small golden shears. An adult golden retriever lies at the foot of the pot. Scene on the left half; the right half is calm pale sky for a tall framed panel.
- Later option: four of the golden tags become buttons named TRUST, VALUE, CONVENIENCE and IDENTITY, each showing one line on why people choose. The lines are not written yet.

### Phone, reduce motion and no JavaScript

The story reads the same with no motion: same scenes, same order, same words.

| Situation | What the visitor gets |
| --- | --- |
| Laptop, motion allowed | Full scrubbed story with the hero loop |
| Phone or tablet under 900 px | A still story: each scene a full screen portrait crop of the same art, copy rising in a soft panel in the lower third, cross fades between scenes. Only scenes 2 and 17 scrub, using the 768 frames. About 14 screens. Questions swipe |
| Reduce motion on | Stills stacked with their copy. No pinning, scrubbing, loop or pixel effects |
| Slow network or data saver | The phone version, on any screen |
| No JavaScript, or a search engine | Plain HTML: every line, question and the form as real text, stills as normal images |
| Keyboard or screen reader | A hidden Skip to the free audit link comes first. Each painting has short alt text. The questions are six buttons that work with arrow keys |

At any point the top bar stays: MENU opens the sitemap and ALMOST BOUGHT AUDIT jumps to scene 18.

## Every other page

Other pages play no film. Each opens with one still taken from the home story, a one line purpose under the heading, then real HTML on cream or parchment. Where copy is not written yet the spec says \[TODO\], and Claude Code shows that visibly in development and hides the block in production.

**Site honesty rules** (every page)

- No invented results, clients, logos, quotes or numbers. Sample ads are labelled Concept.
- Every number has a small How I counted line under it.
- Evidence sits on parchment plates with a thin gold rule, a caption that states the point, and a source line.
- Services are described as proposed, not proven, until real clients exist.
- No AI credit line in any footer (Sathwik, 2026-12-20).
- A page with no real entries yet is left out of the menu and footer until it has one.

| Page | URL | Opening still | Purpose line under the heading |
| --- | --- | --- | --- |
| Creative Strategy | /creative-strategy | Tag tree, scene 4 | Understand what makes people choose. Create work that gives them a reason. |
| Work | /work | Plain parchment, scene 11 | \[TODO\] |
| Services | /services | Framed plan, scene 13 | \[TODO\] |
| About | /about | Gardener pruning, scene 14 | \[TODO\] |
| Contact | /contact | Dog star, scene 18 | Same as the audit form headline |
| Explorations | /explorations | Open sky, scene 8 | \[TODO\] |
| Field Notes | /field-notes | Open sky, scene 8 | \[TODO\] |
| Footer only pages | /websites-automation, /ai-projects, /gtm-engineering, /roofing-lead-recovery | Open sky, scene 8 | \[TODO\] |

### Creative Strategy

1. Header: the long line as the headline. Under it, your line: I help pet wellness brands understand what customers value, what makes them hesitate, and where their messaging misses the mark.
2. Three pillars as three columns: CUSTOMER RESEARCH, CREATIVE STRATEGY, CREATIVE EXECUTION. One short paragraph each. \[TODO copy\]
3. Doubt to Gold, the method, in three steps with the brass to gold tag drawn as small SVG icons: I find it. I make it. You keep what sells. Reuse the bodies from the home method.
4. Later: a working example strip under each step, once a real investigation exists.
5. Ends with the audit button.

### Work

1. Headline and purpose line. \[TODO\]
2. A grid of cards in the same plate style as scene 12. Each card: the ad image in one consistent frame, the customer phrase it answers above it, title, and a mono line like CONCEPT · NOT A CLIENT · 2027.
3. Filters by problem (for example price doubt, trust doubt) appear only when there are at least 4 items.
4. At launch: your 2 or 3 concept sample ads. Each links to a concept page built from the case study template below.

### Case study and concept page template

One template for concepts now and real investigations later. Top of page: an evidence strip (inputs used, status, never outcomes), a three box summary (Question, Left out on purpose, Signal so far), and a sticky info panel (type, time spent, brand involvement, source pills linking to the public review pages and ad library entries used).

The 11 parts, each with a one line finding under its name:

1. Summary
2. Context
3. Evidence base
4. Insight
5. Hypothesis
6. Opportunity
7. Strategy
8. Direction and execution (ads large on the right, the customer quote behind each ad pinned on the left)
9. Decisions and trade offs (one idea marked DROPPED with the evidence against it)
10. Validation (written before any test: what would count as validated; how I tested it, informal tests labelled)
11. Learnings, limitations and next steps

Ends with a credits block (tools, AI models, helpers) and a next item card.

### Services

Shown as proposed, not proven. Three offers on parchment plates:

| Offer | What it is | Price on site |
| --- | --- | --- |
| Almost Bought Audit | Free. Within a week: the 3 doubts that stopped your buyers, in their own words, and one ad concept that answers the biggest. No call, no ad account access | Free |
| The pilot | One doubt first. Keep what turns gold. Research plus the first set of ads; Meta campaigns optional with your access | No public price. One fixed quote after a short call |
| Monthly | If the pilot earns it, I stay on monthly | Agreed after the pilot |

Then the Who I take on and Not a fit lines, the Meta line and honesty line, the six questions as an accordion, and the audit button. Per offer descriptions beyond these lines: \[TODO\].

### About

1. Opening: I’m Sathwik, an independent creative strategist in Hyderabad. \[TODO: a short paragraph in your words\]
2. My Approach, with the three principles: evidence over assumptions, clarity over complexity, curiosity over convention.
3. My Toolkit: each tool with what you use it for. \[TODO list\]
4. Beyond Work. \[TODO\]
5. Links: LinkedIn, X, GitHub, email.

### Contact

The dog star still with the same audit form, plus a plain line: Or write to \[SITE\_EMAIL\]. Links each say why to click. \[TODO wording for the link labels\]

### Explorations

An archive of experiments. Each card and page: a question led title, the visual, what I explored, what I built, what I learned, tools. Hidden until the first one is published.

### Field Notes

Short, evidence backed notes styled as a field notebook: numbered entries, theme tags, read time, the key customer phrase highlighted. Each note: what I observed, why it matters, sources (footnoted), implications, unknowns. The index appears in the menu once there is at least one note; the home teaser waits until there are three.

### Footer only pages

Websites and Automation, AI Projects, GTM Engineering, Roofing Lead Recovery. Each is a simple list of projects in the Explorations card style, linked only from the quiet footer row and kept out of the main menu. \[TODO content for each\]

### Menu, 404 and legal

- MENU opens a full screen night blue overlay listing the main pages in the serif, the quiet row in mono, and the audit button. Escape closes it.
- 404: the open sky still, the headline This page wandered off. \[draft, approve before launch\], and links home and to the audit.
- A short privacy note under the form: what happens to the form data and that it is only used to reply. \[TODO wording\]

## Technical build spec

A Next.js site with one pinned WebGL2 canvas that draws painted frames chosen by scroll, with HTML copy on top. All scenes are data in one config file, so adding motion later means adding frames and changing a field, not rewriting code.

**Folder layout** (E:\\Claude\\goldtag)

```
app/                 pages: page.tsx (home), creative-strategy, work, work/[slug], services, about, contact, explorations, field-notes, footer-only pages, not-found.tsx
components/          TopBar, Menu, Wordmark, Story, SceneCopy, QuestionsCarousel, AuditForm, Footer, Plate, WorkCard
lib/story/           scenes.ts (scene config), engine.ts (scroll to frame), loader.ts (frame streaming), gl/ (compositor and shaders)
content/             copy.ts (every visible line), work/*.mdx, field-notes/*.mdx, explorations/*.mdx
public/stills/       one WebP per scene, landscape and portrait
public/films/        sNN/1440, sNN/768, sNN/manifest.json
public/hero/         poster.webp, loop.mp4
art/                 your source images, clips and prompts (not deployed)
scripts/             frames script (ffmpeg), image sizing
```

**Scene config.** One entry per scene in lib/story/scenes.ts. Phase 1 sets every scene to still; motion phases flip it to scrub once frames exist.

```ts
type Scene = {
  id: 's04';
  chapter: 'arrival' | 'method' | 'work' | 'terms' | 'questions' | 'audit' | 'footer';
  label?: string;                 // left margin label, e.g. 'DOUBT TO GOLD'
  mode: 'still' | 'scrub' | 'code';
  screens: number;                // scroll length in viewport heights
  still: string;                  // /stills/s04.webp
  stillPortrait: string;          // /stills/s04_portrait.webp
  film?: string;                  // /films/s04 (has manifest.json)
  enter: Transition;              // how it arrives
  copy?: CopyBlockId;             // key into content/copy.ts
  copySide: 'left' | 'right' | 'center';
  ground: 'sky' | 'cream' | 'parchment' | 'night';
  alt: string;
};
type Transition = 'cut' | 'crossfade' | 'ditherIn' | 'pixelFlood' | 'burn' | 'paperDraw';
```

**Scroll engine**

- Native scroll, no smooth scroll library. A tall spacer holds the total length; the canvas is position fixed behind everything.
- GSAP ScrollTrigger gives one progress value per scene. The engine turns it into a frame index (scrub) or a transition amount (still and code).
- Copy blocks are real HTML, faded and moved by the same timeline, placed on the scene’s calm side.
- Pinned moments: the questions carousel (scene 16) and the form (scene 18).

**Frame loader**

- Each film folder has manifest.json: `{"fps":12,"tiers":{"1440":{"count":72},"768":{"count":72}}}`.
- Pick the tier by screen width and device pixel ratio; 768 on phones and slow connections.
- Load the hero poster first, then the hero loop, then scene 2. While a visitor is in one chapter, load the next: every fourth frame first, then the rest.
- Decode with createImageBitmap only near the current position, about 90 bitmaps at once, and release frames behind. If a frame is not ready, draw the nearest loaded one.

**WebGL2 compositor.** One full screen quad, two texture slots (current and next image), one fragment shader with these effects, all driven by uniforms.

| Effect | What it looks like | Uniforms |
| --- | --- | --- |
| Cover and pan | Image fills the screen like CSS cover, with a slow pan or zoom | uZoom, uPan, uAspect |
| Dither breakup | The image falls into blocky square pixels with a 4x4 ordered Bayer pattern, in lapis | uDither, uPixelSize, uLapis |
| Pixel flood | Pixels spread out from a point and reveal the next image | uFloodOrigin, uFlood |
| Halftone | Areas turn into a dot screen | uDot, uDotSize |
| Noise burn | The next image eats through the current one along a noisy edge with a gold glow | uBurn, uBurnEdge, uGlow |
| Paper | A faint paper grain and fibre over everything | uPaper |
| Rainbow fringe | A thin colour split on bright gold edges | uFringe |
| Grain and drift | Subtle moving film grain so stills never look dead | uTime, uDrift |

SVG overlay above the canvas draws the Canis Major lines and the falling stars. The percentage counter in The Work chapter is HTML.

**Form**

- AuditForm posts to the chosen form service (Formspree) or a Next.js route that emails you through Resend. Claude Code asks which.
- Cloudflare Turnstile checks for bots. A hidden honeypot field as a second check.
- Fields and messages from Locked decisions. The email address comes from one value, SITE\_EMAIL, in an environment variable.

**Accessibility and SEO**

- Skip to the free audit link first. Visible focus rings in gold. The questions carousel is a list of buttons with arrow keys.
- Every painting has alt text from the scene config. Text contrast at least 4.5 to 1 over panels.
- prefers-reduced-motion and Save-Data switch to the still versions.
- Each page has a title, a meta description (home uses the long line), an Open Graph image made from the hero still, a sitemap and robots file.

**Performance budget**

| Item | Laptop | Phone |
| --- | --- | --- |
| First load: HTML, CSS, fonts, JS, hero still | under 700 KB | under 450 KB |
| Hero still | under 220 KB | under 120 KB |
| Hero loop | under 2 MB, starts after the still shows | none |
| Our own JavaScript, plus GSAP | under 25 KB plus about 40 KB | same |
| All scrub frames | about 900 frames at about 25 KB, about 22 MB, streamed | 2 scrub scenes plus 21 stills, about 2.6 MB |
| Largest Contentful Paint | under 2.5 s on 4G | under 2.5 s on 4G |
| Layout shift | under 0.1 | under 0.1 |
| Scrolling | 60 fps on a mid range laptop | smooth cross fades |

These are targets to measure, not results. If the laptop total runs over, drop slow scenes to 8 frames a second before cutting scenes.

**Hosting.** Vercel. Static pages where possible. Cache headers on /films, /stills and /hero: `public, max-age=31536000, immutable`, with file names changed when an image changes.

## Build phases and Claude Code prompts

You can launch at the end of phase 1, with stills only, in roughly 9 to 12 working days from the first painting. The full motion version takes roughly 17 to 23 days. These are rough guesses for one person.

| Phase | What gets done | Who | Rough days |
| --- | --- | --- | --- |
| 0 · Art | Hero still, cast and dog sheets, all first and last stills, portrait checks | You, in Gemini | 5 to 6 |
| 1 · Launch | Still story, every page, form, deploy to Vercel | Claude Code | 4 to 5 |
| 2 · Engine | Hero loop, chapter 1 clips, scrub engine and shaders on chapter 1 | You in Flow, then Claude Code | about 3 |
| 3 · Motion | The Work, The Terms, Questions, Audit and Footer clips, one chapter at a time | You in Flow, then Claude Code | 4 to 6 |
| 4 · Test | Speed, phones, keyboard, reduce motion, a real form send | Claude Code and you | 1 |
| 5 · Later | Reason tags, extras | Both | when ready |

**Phase 1 prompt** is the first prompt in How to use this doc.

**Phase 2 prompt**

```
Phase 2 of the Goldtag build doc. The hero loop is at art/clips/s01_loop.mp4 and chapter 1 clips are at art/clips/s02.mp4 to s06.mp4.

1. Run the frames script to make the 1440 and 768 WebP tiers and manifests, and the hero loop. Report sizes against the budget.
2. Build the WebGL2 compositor with the effects table from the Technical build spec, and the frame loader.
3. Switch scenes 2 to 6 to scrub and scene 7 to code. Keep everything else as stills.
4. Keep the phone, reduce motion and no JavaScript versions working exactly as before.

Stop when chapter 1 runs at 60 fps on my laptop and tell me how to test it on my phone.
```

**Phase 3 prompt** (one per chapter; change the chapter and scene numbers)

```
Phase 3 of the Goldtag build doc, chapter [The Work, scenes 8 to 12]. New clips are in art/clips. Make their frames, switch those scenes to the modes the scene table gives, wire the transitions named in each scene, and check the budget. Do not change copy. Tell me what to look at.
```

**Phase 4 prompt**

```
Run the launch checks in the Goldtag build doc. Report each as pass or fail with what you saw: Lighthouse on home and one inner page, layout shift, keyboard only path to the form, reduce motion, JavaScript off, every link and the form email. Fix what you can and list what needs me.
```

**When something looks off** (paste with a screenshot)

```
This does not match the Goldtag build doc: [what is wrong, which scene or page]. Check the doc section [name], fix it, and tell me what you changed.
```

**Phase 5, later.** Each gets its own short brief when you are ready: the four reason tags in the footer, a working example strip on Creative Strategy, Gallery and Index views for Work, a review to hook tool, the Research radio, the Hang a tag wall (Supabase, moderated before anything shows), and a site bot. Rules that stay: nothing autoplays with sound, at most one floating control, nothing floats over the home story.

## Launch checks, still open, sources

Launch when every box below is ticked. Three things are still yours to decide; none of them blocks phase 0 or phase 1.

**Launch checks**

- [ ] Every visible line matches Locked decisions; no \[TODO\] shows in production
- [ ] No dashes anywhere in site copy
- [ ] Concept work is labelled Concept; no invented results, logos or quotes
- [ ] The form reaches your inbox from a real test, and the error message shows when the service is off
- [ ] Turnstile works and does not block a normal visitor
- [ ] Lighthouse on home and one inner page meets the budget; layout shift under 0.1
- [ ] Tested on Chrome and Safari on a laptop, an iPhone, and a mid range Android
- [ ] Keyboard only: skip link, menu, questions carousel and form all work
- [ ] Reduce motion and JavaScript off both show the full story as stills and text
- [ ] Every link, nav item and email address works; empty pages are hidden
- [ ] Titles, meta descriptions, Open Graph image, sitemap and robots file are present
- [ ] No AI credit line in any footer; no pear.no image, text or code anywhere in the project
- [ ] No Last updated line in any footer

**Still open**

| Item | Where it shows | Until decided |
| --- | --- | --- |
| A Pilots start from number | Scene 13, Services, question 1 | Add once you have quoted a few pilots, to filter out very small budgets |
| Wording for \[TODO\] blocks on inner pages, the 404 line and the four footer reason tags | Inner pages, footer | Hidden in production |
| A domain | Whole site | Vercel address |

**Sources**

- pear.no, read live in your Chrome on 17 Dec 2026, read only: framework, shaders, frame files, fonts, colours.
- Awwwards, pear.no Honorable Mention page, 14 Aug 2026.
- Anthropic, Claude Design announcement and help pages (Anthropic Labs, April 2026).
- Google, Nano Banana 3 release notes (8 Dec 2026) and Flow and Veo 3.1 help pages.
- OpenAI, ChatGPT Images 2.6 release notes (4 Nov 2026).
- Webflow, GSAP made free including all plugins (30 Apr 2025).
- Video model comparisons for first and last frame tools: Dreamdrive (Nov 2026), Kenerate (Jul 2026), invideo (Feb 2026).
- R Typography (Flecha) and Grilli Type (GT Standard) font pages, for what Pear pays for.
