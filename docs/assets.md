# Goldtag asset prompts

Dec 18, 2026 · @sathwik

Every picture and clip for the Goldtag site that Claude Code can’t make, in the order to make them, each with its tool, settings and a prompt ready to copy. Everything else (wordmark, favicon, pixel and halftone effects, stars, Open Graph image, frame cutting) Claude Code makes from these files.

## Which tool for what

Make the paintings with Nano Banana 3 and the clips with Omni Flash 1.2, both inside Google Flow. Veo 3.1 Fast and Quality left Flow on 5 Dec 2026, so Veo 3.1 Lite is now the only Veo there, and it stops at 720p.

| Asset | Tool | Count | Why this one |
| --- | --- | --- | --- |
| Paintings (P01 to P26) | Nano Banana 3 in Flow (or the Gemini app, same model) | 26 | Keeps a cast and style the same across scenes from reference images, edits one object and leaves the rest alone, 2K native, upscale to 4K |
| Clips (C01 to C17) | Omni Flash 1.2 in Flow, Frames to Video (web only) | 17 | 3 to 15 second clips, 360p drafts at a third of the credits, free upscale to 1080p for clips up to 10 s, steadier camera moves than 1.1 |
| Backup for a clip that warps | Veo 3.1 Lite in Flow, Frames to Video | 0 planned | 4, 6 or 8 s at 720p only. Use it when Omni bends a hand or a face |
| Concept sample ads (A1 to A3) | Nano Banana 3 | 3 | Renders exact headline text and keeps a real product pack from a reference photo |
| Small fixes | Nano Banana 3 edit first, ChatGPT free if it fails | as needed | A stray letter, an extra finger, gold where it shouldn’t be |

Omni Flash 1.2 makes video only; it does not make still images. Its known weak spot is human anatomy, so every clip prompt keeps figure movement small and the camera simple. Credits on Google AI Pro: 50 a day plus 1,000 a month. The 17 clips run about 114 seconds in total: about 342 credits at 720p plus about 230 for two 360p drafts each, so they fit in one month.

## How to use this

Make the hero first and don’t move on until it’s right, because every other picture copies it.

1. **P01 hero.** 8 to 12 tries, pick one, then fix it with small edits. Upscale the keeper to 4K.
2. **P02 cast sheet, P03 dog sheet.** Attach the hero.
3. **P04 to P26 scene stills,** in scene order. Attach the hero, cast sheet and dog sheet to every one. Where an entry says Edit, attach the named still and edit it instead of starting fresh: matching frames make clean clips.
4. **Hand phase 1 to Claude Code.** The site can launch on stills alone.
5. **C01 to C17 clips,** one chapter at a time. Draft at 360p, make the keeper at 720p, upscale to 1080p, download.
6. **A1 to A3 sample ads,** once you’ve read the brand’s reviews and picked the doubt.

### Settings

| Setting | Paintings | Clips | Sample ads |
| --- | --- | --- | --- |
| Model | Nano Banana 3 | Omni Flash 1.2 | Nano Banana 3 |
| Aspect ratio | 16:9 | 16:9 | 4:5 (Meta feed), plus 9:16 for A3 |
| Resolution | 2K, hero upscaled to 4K | Draft 360p, final 720p, upscale 1080p | 2K |
| Outputs per prompt | 4 | 2 | 4 |
| References attached | hero, cast, dog | first and last frame | the brand’s real pack shot |

### Rules that keep 26 paintings looking like one painter

- Every prompt in this doc is ready to copy as it is, so you never paste the anchor yourself. The paintings already start with it. The two reference sheets and the night sky use a shorter version on purpose, and the edits, the parchment and the engraving leave it out on purpose. Paste the anchor below only if you write a new painting prompt of your own.
- Call people by their cast name (the Keeper, the Gardener) and the dog “the golden retriever from the dog sheet”. Named references hold better than descriptions alone.
- Change one thing per edit and end with: Keep everything else identical.
- Gold only on the bowl, the golden tags and the gilded dog. If gold creeps onto anything else, edit it out.
- If letters appear anywhere in a painting, edit them out.
- Never attach anything from pear.no.
- Before you keep a still, look at a 9:16 crop around its subject. If the subject falls outside the middle, regenerate with “subject centred” added.

### Anchor text

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.
```

If a box for things to avoid appears, paste: text, watermark, signature, logo, label, modern clothing, plastic, cartoon, 3D render look, extra limbs, extra tails, deformed paws, blurry faces.

### Where to save (inside E:\\Claude\\goldtag)

| Folder | What | Names |
| --- | --- | --- |
| art/refs | Hero, cast sheet, dog sheet | hero.png, cast.png, dog.png |
| art/stills | Every scene still, PNG at full size | s01.png, s03\_first.png, s03\_last.png, s08.png |
| art/clips | Clips from Flow, MP4 | s02.mp4, s01\_loop.mp4, s20\_loop.mp4 |
| art/prompts | The prompt you used, same name as the file | s03\_last.txt |
| art/work | Sample ads | a1\_4x5.png, a3\_9x16.png |

Save the hero twice: art/refs/hero.png and art/stills/s01.png. Claude Code turns these into WebP stills, portrait crops and frame folders, so leave them as PNG and MP4.

## Reference images

These three are attached to every scene still after them. Spend most of your time here.

### P01 · Hero, the golden bowl

Scene 1 and every page’s Open Graph image. Tool: Nano Banana 3. 16:9, 2K, then upscale to 4K. No attachments. Save as art/refs/hero.png and art/stills/s01.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

A tall white marble pedestal stands centre right against a clear cerulean sky with soft clouds rendered as halftone dots. On it sits a large burnished golden pet bowl heaped with brown kibble. On the left of the pedestal, a woman in a lapis blue robe stands on a marble step and pours kibble from a brass scoop; the falling kibble turns into a stream of halftone dots. On the right, a woman in ivory silk polishes the bowl's rim with a soft cloth; a thin rainbow colour fringe glows where the cloth meets the gold. Beyond her, a woman in a terracotta robe rests one hand on her heart and gazes at the bowl. At the foot of the pedestal sits an adult golden retriever with a plain dark leather collar, looking up at the bowl. The whole left third of the frame is open sky with nothing in it. Eye level, slightly low angle, monumental. Gold appears only on the bowl.
```

Fix passes, one per edit, each ending with Keep everything else identical: hands holding the scoop and cloth, the dog’s paws, any letters, gold on anything but the bowl, and an empty left third.

### P02 · Cast sheet

Attach: hero.png. 16:9, 2K. Save as art/refs/cast.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

A character reference sheet in exactly the painting style of the attached image, on a plain warm white ground, seven full length figures standing in one row, evenly lit, each with clear space around it, all facing three quarters to the viewer. From left to right: the Keeper, the woman in the lapis blue robe from the attached image, holding a brass scoop; the Polisher, the woman in ivory silk from the attached image, holding a soft cloth; the Witness, the woman in a terracotta robe from the attached image, one hand on her heart; the Engraver, a young man in deep green velvet with gold trim at the cuffs, holding a small engraving tool; the Gardener, a woman in sage green holding a brass watering jug and small golden shears; the Gilder, a man in a plain linen work smock holding a trowel; the Herald, a bearded man in a laurel wreath and white robe, one arm raised and pointing up. Keep the three women's faces and robes identical to the attached image.
```

### P03 · Dog sheet

Attach: hero.png. 16:9, 2K. Save as art/refs/dog.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro. No text, letters, numbers, logos or brand names anywhere in the image.

Reference sheet of one dog: the same adult golden retriever with the plain dark leather collar as in the attached image, same coat colour, same face and same build, shown four times on a plain warm white ground with space around each: front view sitting, side view standing, side view trotting, lying down with head up. Even light. The collar has no tag yet.
```

## Scene stills: Arrival and Doubt to Gold

Scene 0 and scene 7 are code only, so they need no painting. For each still here attach hero.png, cast.png and dog.png unless the entry says otherwise. All 16:9, 2K.

### P04 · Scene 2 last frame, the engraved rim

The push into the bowl ends here. Save as art/stills/s02\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Extreme close up of the rim of the same burnished golden pet bowl as in the attached hero image. The gold surface is covered in fine engraved cursive lines, like handwriting cut into metal, too small to read as words. A few pieces of brown kibble sit soft focus in the foreground. Warm light rakes across the engraving from the left. The right half of the frame is the rim, the left half falls into soft warm shadow with room for a label.
```

### P05 · Scene 3 first frame, the engraver’s hands

Save as art/stills/s03\_first.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

On a plain warm white ground, the two hands of the Engraver from the cast sheet, in a deep green velvet cuff with gold trim, hold a small round brass pet tag and a fine engraving tool. A single cursive line is half cut into the tag. The tag is dull brass, not gold. Macro view, shallow depth of field, hands on the right half, the left half empty warm white.
```

### P06 · Scene 3 last frame, the tag on the branch

Edit P05: attach s03\_first.png only. Save as art/stills/s03\_last.png.

```
Edit the attached image. The same two hands in the green velvet cuff now hang the finished brass tag by its small ring on a thin olive branch with silver green leaves that enters from the top right. The engraving tool is gone. Same warm white ground, same light, same camera, same painting style. The tag stays dull brass. Keep everything else identical.
```

### P07 · Scene 4 last frame, the tag tree

The method’s first beat, I find it., sits on the left. Save as art/stills/s04\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

An old olive tree with a thick twisted trunk stands in a white marble courtyard on a warm white ground. Its branches are hung with hundreds of small round dull brass pet tags on rings, each faintly engraved, glinting among the silver green leaves. Wide shot, the tree fills the right half, the whole left half is calm warm white space. No people. No gold, only brass.
```

### P08 · Scene 5 first frame, one tag turns gold

Save as art/stills/s05\_first.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Close view into the branches of the same olive tree, hung with small dull brass pet tags among silver green leaves. One tag in the exact centre glows pure burnished gold with a faint rainbow fringe on its edge; every other tag stays dull brass. Soft warm light, shallow depth of field, the background leaves soft.
```

### P09 · Scene 5 last frame, the golden tag held up

The second beat, I make it., sits on the left. Save as art/stills/s05\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

On a plain cream ground, the hand of the Engraver from the cast sheet, in a deep green velvet cuff with gold trim, holds up a single small golden pet tag by its ring. The tag is burnished gold and engraved with one cursive line too small to read. Medium close up, the hand and tag on the right third, the left two thirds calm cream space.
```

### P10 · Scene 6 first frame, the collar

The third beat, You keep what sells., sits on the left. Save as art/stills/s06\_first.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

On a plain cream ground, the Engraver from the cast sheet, a young man in deep green velvet with gold trim, kneels beside the golden retriever from the dog sheet and clips a small golden tag onto its plain dark leather collar. The dog sits tall and looks straight at the viewer. Both figures on the right half, the left half calm cream space. Gold only on the tag.
```

### P11 · Scene 6 last frame, the dog trots away

Edit P10: attach s06\_first.png and dog.png. Save as art/stills/s06\_last.png.

```
Edit the first attached image. The golden retriever now trots away toward the right edge of the frame, mid stride, almost out of frame, the small golden tag on its collar flashing with a bright glint. The Engraver stays kneeling in the same place and turns his head to watch it go. Same cream ground, same light, same camera, same painting style. Keep the dog identical to the second attached image. Keep everything else identical.
```

## Scene stills: The Work and The Terms

Scene 12 is HTML on the P15 parchment, with the sample ads from A1 to A3, so it needs no painting of its own. Attach hero.png, cast.png and dog.png unless the entry says otherwise. All 16:9, 2K.

### P12 · Scene 8, open sky

Also the opening still for Explorations, Field Notes, the footer only pages and the 404 page. Save as art/stills/s08.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Open cerulean sky, the same blue as the attached hero image, with large soft clouds rendered in coarse halftone dots drifting across the upper half. A faint golden glint sits at the very bottom edge of the frame, centre left. Nothing else: no people, no buildings, no land.
```

### P13 · Scene 9 last frame, the gilded dog

Save as art/stills/s09\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

A giant seated statue of the golden retriever from the dog sheet, as tall as a temple, rises against the same blue sky with halftone clouds, a large golden tag hanging from its collar. The left half of the statue is finished in burnished gold leaf; the right half is grey stone breaking into halftone dots and square pixels, with a clean vertical seam between them. The Gilder from the cast sheet, in a plain linen work smock, stands on wooden scaffolding at the seam, spreading gold leaf with a trowel. Statue on the left two thirds, the right third open sky.
```

### P14 · Scene 10 last frame, the scaffold

Save as art/stills/s10\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

The base of the same giant golden dog statue: a white marble plinth wrapped in wooden scaffolding, the statue's huge gilded front paws at the top edge. A worker in a plain tunic hauls a wooden bucket of gold leaf up by rope and pulley. On the plinth's lowest step, the Gardener from the cast sheet, a woman in sage green, holds open a large sheet of parchment showing a hand sketched storyboard of six panels: simple ink sketches of a dog, a bowl and scribbled lines, no letters. Scene on the left two thirds, open sky on the right third.
```

### P15 · Scene 11 last frame, plain parchment

Also the ground for scene 12 and the Work page’s opening still. No attachments. Save as art/stills/s11\_last.png.

```
Full frame of plain aged parchment with soft visible fibres, a gentle warm cream tone and faint ink stains and foxing near the edges, evenly lit from the front, slight texture of an old handmade sheet. Nothing drawn or written on it. 16:9. No text, letters, numbers or marks of any kind.
```

### P16 · Scene 13 first frame, setting the bowl (engraving)

Attach hero.png only, for the bowl’s shape. Save as art/stills/s13\_first.png.

```
A hand coloured copperplate engraving printed on aged parchment, fine cross hatched black ink lines with a light watercolour wash, in the manner of an eighteenth century architectural plate. Workers in simple tunics turn a large wooden winch and lower a giant golden pet bowl, shaped like the bowl in the attached image, on ropes onto a white marble plinth. One worker steadies it with a guide rope; another holds a sketched storyboard sheet and checks it. Gold colour on the bowl only, everything else ink and soft wash. Side view, scene on the left two thirds, the right third blank parchment. 16:9. No text, letters, numbers, captions or signatures anywhere.
```

### P17 · Scene 13 last frame, the framed plan

Attach s13\_first.png. Save as art/stills/s13\_last.png.

```
The same hand coloured copperplate engraving style as the attached image, on the same aged parchment. The same scene seen from directly above: a perfect gold circle of a bowl full of kibble sits on a square white marble plinth, small workers and coiled ropes around it. The whole plan is framed by a Greek key border drawn in ink, with a small paw print engraved in each of the four corners. The framed plan sits on the left half; the right half is blank parchment. Gold colour on the bowl only. 16:9. No text, letters, numbers, captions or signatures anywhere.
```

### P18 · Scene 14 last frame, pruning

Also the About page’s opening still. Make this before P19. Save as art/stills/s14\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

The Gardener from the cast sheet, a woman in sage green, stands on a white marble pedestal against a blue sky with halftone clouds and cuts a branch from a young olive tree in a stone pot, its branches hung with small dull brass tags. She holds small golden shears. The cut branch falls below her and breaks apart into blue square pixels. Figure and tree on the right half, the left half open sky.
```

### P19 · Scene 14 first frame, before the cut

New, not in the build doc: it gives the clip a matching start. Edit P18: attach s14\_last.png only. Save as art/stills/s14\_first.png.

```
Edit the attached image. Move the moment a second earlier: the branch is still attached to the tree and whole, and the Gardener's golden shears are open around it, just about to cut. Remove the falling branch and the blue pixels below her. Same pose, same light, same camera, same painting style. Keep everything else identical.
```

### P20 · Scene 15, the halo

Save as art/stills/s15.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

A single small golden pet tag on its ring floats alone in the exact centre of a clear blue sky, ringed by a thin glowing rainbow halo, halftone clouds far behind and low. Nothing else in the sky.
```

### P21 · Scene 15 last frame, inside the halo

New, not in the build doc: the push through the halo ends here. Edit P20: attach s15.png only. Save as art/stills/s15\_last.png.

```
Edit the attached image. Move the camera much closer: the golden tag and its rainbow halo now fill most of the frame, the halo's glowing ring running just inside the edges, warm golden light spilling from the tag. Same sky colour, same painting style. Keep everything else identical.
```

## Scene stills: Questions, Audit and Footer

The Canis Major lines, the falling stars and the form are drawn in code over these paintings, so none of them goes in a prompt. Attach hero.png, cast.png and dog.png unless the entry says otherwise. All 16:9, 2K.

### P22 · Scene 16, under the canopy

The questions slide across the calm centre. Save as art/stills/s16.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Looking straight up from beneath an olive tree: its branches and silver green leaves, hung with small dull brass pet tags on rings, frame the edges of the picture. In the middle, a wide clear cerulean sky with one large soft cloud in halftone dots. One tag in the canopy shows a faint rainbow fringe. The centre of the frame is calm and open, with no branches crossing it.
```

### P23 · Scene 17 last frame, night sky

No attachments. Save as art/stills/s17\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels. 16:9. No text, letters, numbers, logos or brand names anywhere in the image.

A deep night blue sky, close to the colour #0c1a38, scattered with small bright stars of different sizes, thin wisps of halftone cloud along the bottom edge. Nothing else: no moon, no land, no people.
```

### P24 · Scene 18, the dog star

Also the Contact page’s opening still. Attach s17\_last.png and cast.png. Save as art/stills/s18.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

At night, the Herald from the cast sheet, a bearded man in a white robe and a laurel wreath, stands on white marble steps in the lower left corner and points up with one arm into the same deep night blue starry sky as the first attached image. Moonlight on his robe. The whole upper two thirds and the right side are open starry sky with no bright cluster in the middle, faint halftone cloud at the bottom.
```

### P25 · Scene 19 last frame, the sapling

Save as art/stills/s19\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Just before dawn, a young olive sapling with thin branches stands in a white marble pot on the same white marble steps, centre left. Small soft glowing points of light rest on its branches like fallen stars. The sky fades from night blue at the top to pale gold at the horizon. No people.
```

### P26 · Scene 20 last frame, the young tree (footer)

Attach s19\_last.png too. Save as art/stills/s20\_last.png.

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, idealised calm faces, draped silk and velvet in lapis blue, ivory, terracotta and sage green, white Carrara marble, burnished gold leaf. The painting is printed like a modern poster: some areas break into a coarse halftone dot screen and blocky square pixels, and gold edges show a thin rainbow colour fringe. Wide calm composition, generous empty space for text, 16:9. No text, letters, numbers, logos or brand names anywhere in the image. No fruit.

Soft morning light on the same white marble steps. The same young olive sapling in its white marble pot, its branches now hung with a few small glowing golden tags. The Gardener from the cast sheet, a woman in sage green, pours water from a brass jug onto the soil; the water falls as a stream of halftone dots. The Herald from the cast sheet, a bearded man in a laurel wreath, trims one twig with small golden shears. The golden retriever from the dog sheet lies at the foot of the pot, a small golden tag on its collar. The whole scene sits on the left half; the right half is calm pale morning sky with nothing in it.
```

## Motion clips

All 17 clips use Omni Flash 1.2, Frames to Video, on Flow’s website (it isn’t in the phone app). Set 16:9, 2 outputs, draft at 360p, then run the keeper at 720p and upscale to 1080p before you download. Every clip is 10 seconds or less, so the upscale is free.

| Clip | Scene | First frame | Last frame | Length | Save as |
| --- | --- | --- | --- | --- | --- |
| C01 | 1 hero loop | s01.png | s01.png | 6 s | s01\_loop.mp4 |
| C02 | 2 into the gold | s01.png | s02\_last.png | 8 s | s02.mp4 |
| C03 | 3 the engraver | s03\_first.png | s03\_last.png | 8 s | s03.mp4 |
| C04 | 4 the tag tree | s03\_last.png | s04\_last.png | 8 s | s04.mp4 |
| C05 | 5 the golden tag | s05\_first.png | s05\_last.png | 8 s | s05.mp4 |
| C06 | 6 the collar | s06\_first.png | s06\_last.png | 8 s | s06.mp4 |
| C07 | 9 the gilded dog | s09\_first.png (new close up of the collar tag; s08 fades into it in code) | s09\_last.png | 8 s | s09.mp4 |
| C08 | 10 the scaffold | s09\_last.png | s10\_last.png | 8 s | s10.mp4 |
| C09 | 11 into the storyboard | s10\_last.png | s11\_last.png | 8 s | s11.mp4 |
| C10 | 13 setting the bowl | s13\_first.png | s13\_last.png | 8 s | s13.mp4 |
| C11 | 14 pruning | s14\_first.png | s14\_last.png | 4 s | s14.mp4 |
| C12 | 15 the halo | s15.png | s15\_last.png | 8 s | s15.mp4 |
| C13 | 17 through the clouds | s16.png | s17\_last.png | 8 s | s17.mp4 |
| C14 | 18 the dog star | s17\_last.png | s18.png | 8 s | s18.mp4 |
| C15 | 19 the stars fall | s18.png | s19\_last.png | 8 s | s19.mp4 |
| C16 | 20 the young tree | s19\_last.png | s20\_last.png | 8 s | s20.mp4 |
| C17 | 20 footer loop | s20\_last.png | s20\_last.png | 8 s | s20\_loop.mp4 |

Scenes 0, 7 and 12 are code, and scenes 8 and 16 stay still. Make each chapter’s clips together, then hand that chapter to Claude Code.

When a clip goes wrong:

- **It cross fades instead of moving:** the two frames are too different. Try 8 s, or make a middle frame by editing the first still, and split the clip in two.
- **A hand, face or paw bends:** run it again with “The people barely move” added, or switch that clip to Veo 3.1 Lite at the same length.
- **The painted look turns smooth or photographic:** add “Keep the brushstrokes and halftone dots visible in every frame”.
- **Sound comes with it:** ignore it; Claude Code strips all audio.

### C01 · Hero loop

```
Static camera, locked off. Kibble keeps falling from the brass scoop in the lapis robed woman's hand as a steady stream of halftone dots. The woman in ivory silk moves her cloth in one slow circle on the bowl's rim, and the rainbow fringe flickers where the cloth touches the gold. Clouds drift slowly to the left. The golden retriever's ear twitches once. Everyone else holds still. The clip ends exactly as it began so it loops seamlessly. Keep the people, layout, light, painted brushwork, halftone dots and pixel texture the same as the image. Single continuous shot, no scene cuts. No new people or objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C02 · Scene 2, into the gold

```
One slow, steady dolly forward and slightly down, moving past the woman with the scoop and the golden retriever toward the golden bowl, ending in an extreme close up of the engraved handwriting on its rim. The figures hold still as the camera passes them. Keep the painted brushwork, halftone dots and pixel texture the same as the images. Single continuous shot, no scene cuts. No new people or objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C03 · Scene 3, the engraver

```
Static camera. The two hands in the green velvet cuff finish cutting the line into the brass tag, set the engraving tool aside, then lift the tag and hang it by its small ring on the olive branch at the top right. Slow, careful hand movements. The tag stays dull brass. Keep the hands, light, ground and painted texture the same as the images. Single continuous shot, no scene cuts. No new people or objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C04 · Scene 4, the tag tree

```
One slow, continuous pull back from the brass tag hanging on the branch, revealing that the branch belongs to an old olive tree in a white marble courtyard, hung with hundreds of brass tags. The hands leave the frame early. Leaves and tags sway very slightly. Keep the painted brushwork, halftone dots and warm white ground the same as the images. Single continuous shot, no scene cuts. No new people. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C05 · Scene 5, the golden tag

```
Static camera, no zoom. A hand in a green velvet cuff reaches in from the right, lifts the one golden tag off its branch by the ring and slowly carries it to the right, holding it up by the ring, while the leaves and brass tags behind soften and fade into a plain cream ground. The tag stays the same size the whole time and stays burnished gold. The hand moves slowly and keeps its shape, and the sleeve stays attached to it. The hand and the golden tag stay solid the whole time and never fade or double. Keep the painted brushwork and halftone texture the same as the images. Single continuous shot, no scene cuts. No new people or objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C06 · Scene 6, the collar

```
Static camera. The young man in green velvet finishes clipping the golden tag onto the collar and lets go. The golden retriever looks at the viewer for a moment, then stands and trots off to the right, the tag catching the light with a bright glint. The man stays kneeling and turns his head to watch it go. Keep the people, dog, cream ground and painted texture the same as the images. Single continuous shot, no scene cuts. No new people or objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C07 · Scene 9, the gilded dog

```
One slow, continuous pull back from the golden tag on the collar of a giant seated dog statue, revealing the whole statue against the sky, half burnished gold and half grey stone breaking into pixels, with a man in a plain linen smock on wooden scaffolding at the seam spreading gold leaf with a trowel. The statue stays still; only the camera moves. Keep the sky colour, clouds, painted brushwork, halftone dots and pixel texture the same as the images. Single continuous shot, no scene cuts. No other new people. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C08 · Scene 10, the scaffold

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots and blocky square pixels. One slow, steady tilt down from the whole giant seated dog statue to the white marble plinth at its base. The camera moves; the statue, plinth and scaffolding stay still. The statue is carved from hard stone with sculpted fur, not a living dog. As the camera tilts down, the statue's head and the man in the linen smock at the gold and stone seam pass out of the top of the frame, until only the huge gilded front paws remain at the top edge. The wooden scaffolding is already wrapped around the plinth. A worker in a plain tunic slowly hauls a wooden bucket of gold leaf a little higher on the rope and pulley. A woman in sage green robes stands on the plinth's lowest step and holds a large parchment storyboard open and still, its simple ink sketches unchanged. Every person keeps the same size and shape the whole time; nobody grows, shrinks, fades or doubles. Thick visible oil brushstrokes, glazed paint and halftone dots in every frame, the same as the images, never smooth or digital. Keep the open sky on the right side. The camera keeps moving all the way to the last frame. No fade, no dissolve, no double exposure. Single continuous shot, no scene cuts. No other new people, no animals. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C09 · Scene 11, into the storyboard

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots and blocky square pixels. One slow, steady push in toward the large parchment storyboard that the woman in sage green robes holds open on the plinth's lowest step. The camera moves; the woman, the worker in the plain tunic, the plinth and the scaffolding stay still. The parchment grows until it fills the whole frame and its edges pass out of view. As the camera gets close, the ink sketches on the parchment thin out and soak into the paper until only the fibres, creases and faint stains of plain parchment remain. The parchment stays one single sheet the whole time and never doubles. Thick visible oil brushstrokes, glazed paint and halftone dots in every frame, the same as the images, never smooth or digital. The camera keeps moving all the way to the last frame. No fade to another scene, no dissolve, no double exposure. Single continuous shot, no scene cuts. No new people, no animals. No text, letters or numbers. Silence: no music, no dialogue, no sound effects.
```

### C10 · Scene 13, setting the bowl

```
A hand coloured copperplate engraving printed on aged parchment, fine cross hatched black ink lines with a light watercolour wash, in the manner of an eighteenth century architectural plate, in every frame. One slow, continuous crane shot: the camera rises up and over the scene, tilting down until it looks straight down on the golden bowl. The camera moves; the plinth stays in place. While it rises, the man in the plain linen work smock and the young man in deep green with gold cuffs turn the wooden winch and lower the giant golden bowl the last short way onto the white marble plinth, the guide rope goes slack, and the woman in sage green checks her storyboard sheet. The wooden winch is one solid object that turns with the camera; its tall frame foreshortens smoothly as the camera rises over it and never shows twice. The bowl stays one solid round bowl, full of kibble, and never changes shape or doubles. In the last part of the move, a Greek key border is drawn line by line in black ink around the edges of the plan, with a small paw print engraved in each corner. The camera keeps moving all the way to the last frame. No fade, no dissolve, no double exposure. Gold colour on the bowl only, everything else ink and soft wash. Single continuous shot, no scene cuts. No other new people, no animals. No text, letters, numbers or captions. Silence: no music, no dialogue, no sound effects.
```

### C11 · Scene 14, pruning

```
A still oil painting that comes alive for one moment. Static camera. The woman in sage green holds a thin olive branch beside her hands with her small golden shears open around it.

Beat 1, the first quarter of the clip: nothing moves except a faint breeze in the leaves.
Beat 2: she closes the shears once. That one branch, the one between her shears, falls straight down past her robes on the right side of the pedestal, breaking into a short trail of blue square pixels that drops out of the bottom of the frame.
Beat 3, the rest of the clip: everything is still again. No more pixels, no more falling branches.

One cut, one branch, one trail of pixels, all on the right side by her hands. Nothing ever falls on the left side of the tree, and there are no pixels in the first or last frame. Her body, face, robes, the tree, its brass tags, the pot, the pedestal, the sky and clouds stay the same. Keep the brushstrokes and halftone dots of the images. Single continuous shot. No fade, no dissolve. No other people, no new objects, no text. Silence.
```

Kept take: 10 s output, trimmed in the build to its last 2 s (from 8.0 s), where the one clean cut lands on s14\_last.

### C12 · Scene 15, the halo

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots. One slow, steady push in toward the small golden pet tag floating alone in the centre of the clear blue sky. The camera moves; the tag stays in the centre. The tag and its thin glowing rainbow halo grow until the halo's ring runs just inside the edges of the frame. As the camera arrives, the tag turns very slightly on its ring and warm golden light spills from it. The tag stays one single tag and the halo stays one single ring the whole time; neither doubles or fades. The sky colour and the low halftone clouds stay the same. Thick visible oil brushstrokes, glazed paint and halftone dots in every frame, the same as the images, never smooth or digital. The camera keeps moving all the way to the last frame. No fade, no dissolve, no double exposure. Single continuous shot, no scene cuts. No people, no animals, no new objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C13 · Scene 17, through the clouds

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots. We look straight up from beneath an olive tree. One slow, steady push straight up into the large halftone cloud in the centre of the sky. The olive branches and brass tags around the edges slide out of the frame. The cloud grows until its big halftone dots fill the whole frame. Inside the cloud the dots turn from white to deep night blue, then grow smaller and sparser, and between them a deep night blue sky opens with small bright stars, a few thin wisps of halftone cloud left along the bottom edge. The camera keeps moving up all the way to the last frame. The change from day to night happens through the halftone dots, never as a fade. No dissolve, no double exposure, no moon, no land. Single continuous shot, no scene cuts. No people, no animals, no new objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C14 · Scene 18, the dog star

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots. One slow, steady tilt down from the starry night sky. The camera moves; the man and the marble steps stay still and are already there below. As the camera tilts down, the tops of white marble steps enter at the lower left edge, and on them stands a bearded man in a laurel wreath and a white robe, his right arm already raised, pointing up at the sky. He enters the frame from the bottom edge at his full size and never rises, floats, grows or fades in. He holds completely still; only the stars twinkle softly. The night blue sky stays the same colour the whole time. Thick visible oil brushstrokes, glazed paint and halftone dots in every frame, the same as the images, never smooth or digital. The camera keeps moving all the way to the last frame. No fade, no dissolve, no double exposure. Single continuous shot, no scene cuts. No other people, no animals, no new objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C15 · Scene 19, the stars fall

```
A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots. One slow, steady pan to the right along the same white marble steps. The camera moves; the man and the sapling stay still. The bearded man in the laurel wreath and white robe, still pointing up, slides out of the left edge of the frame at his full size and is gone. From the right, a young olive sapling with thin branches in a white marble pot, already standing on the same steps, slides into view and comes to rest centre left. As it arrives, a few stars fall from the sky as short soft streaks of light and settle on the sapling's branches as small glowing points. Slowly, the sky stays deep night blue at the top and warms to a pale gold dawn along the horizon. Thick visible oil brushstrokes, glazed paint and halftone dots in every frame, the same as the images, never smooth or digital. The camera keeps moving all the way to the last frame. No fade, no dissolve, no double exposure. Single continuous shot, no scene cuts. No other people, no animals, no new objects. No text or subtitles. Silence: no music, no dialogue, no sound effects.
```

### C16 · Scene 20, the young tree

```
One continuous shot, a single slow pull back. A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots.

Opening: a close view of a young olive sapling in a white marble pot on white marble steps at dawn, small glowing points of light resting on its thin branches.

Path: the camera dollies straight back and slightly down, steady the whole way. As it moves, the dawn warms into soft morning light, and each glowing point on the branches cools and hardens into a small golden pet tag on a ring. The people and the dog are already there, just outside the first frame, and the pull back reveals them at their full size: on the left, a woman in sage green robes pours water from a brass jug onto the pot, the water falling as a stream of halftone dots; on the right, a bearded man in a laurel wreath and white robe trims a twig with small shears; at the foot of the pot lies a golden retriever with a plain dark leather collar and a golden tag. They move only a little: the water keeps pouring, the shears close once, the dog breathes.

Final frame: the whole group around the young tree in morning light, exactly as the last image.

Keep the painted brushwork and halftone dots in every frame. Nobody appears by fading in; everyone enters from the frame edges as the camera pulls back. No dissolve, no double exposure, no jump cuts. No other people or animals. No text. Silence.
```

### C17 · Footer loop

```
One continuous shot, camera locked off, a living painting. A luminous classical oil painting in the manner of Italian Renaissance and Baroque masters, glazed colour, soft chiaroscuro, visible brushstrokes, printed like a modern poster with areas of coarse halftone dots.

The whole scene stays exactly as the image: the young olive tree with its small golden tags in the marble pot, the woman in sage green robes on the left, the bearded man in the laurel wreath and white robe on the right, and the golden retriever with the plain dark leather collar and golden tag lying at the foot of the pot.

Only three small things move, gently and evenly, the whole time: water keeps falling from the woman's brass jug as a steady stream of halftone dots; the leaves and the small golden tags sway very slightly in a soft breeze; the dog breathes slowly. The woman and the man hold their poses; the man does not cut, the woman does not move her arm. Nothing new happens, nothing starts or stops, so the last frame matches the first frame exactly and the clip loops seamlessly.

Keep the painted brushwork and halftone dots in every frame. No zoom, no pan, no fade, no dissolve. No other people or animals. No text. Silence.
```

## Concept sample ads for the Work section

These are made like real Meta ads, as photos with text, not in the painted style, because a brand judges them as ads. The brand is made up (Sathwik, 2026-12-20), so the words in brackets come from reading reviews across the dog supplement category, and the pack is made up too. Sathwik makes these himself.

| Ad | Brand (made up, Sathwik 2026-12-20) | Format | Save as |
| --- | --- | --- | --- |
| A1 | A made up dog supplement brand, a hip and joint chew | 4:5 feed ad, the doubt as a question | art/work/a1\_4x5.png |
| A2 | The same made up brand, a probiotic chew | 4:5 feed ad, a buyer's doubt in plain words (no quote presented as a real review, since the brand is made up) | art/work/a2\_4x5.png |
| A3 (optional) | A1 or A2, resized | 9:16 Stories and Reels version | art/work/a3\_9x16.png |

Before you fill the brackets:

- **The doubt and the quote:** only words real buyers wrote in public reviews or questions, with no reviewer name.
- **The answer line:** only a fact the brand itself states on its own product page. No health promises it doesn’t make.
- **The label:** each image carries a small “Concept” in the corner, and the site card adds CONCEPT · NOT A CLIENT.
- **Your words:** no dashes in any line you write.

### A1 · The doubt, answered

4:5, 2K, 4 outputs. Attach: the brand’s product photo.

```
A real looking smartphone photo used as a Meta feed ad, 4:5. In a bright, lived in home kitchen, a hand holds the product from the attached photo toward the camera, and an adult [DOG BREED, for example a senior labrador] sits beside it looking up at the pack. Keep the product packaging exactly as in the attached photo, including every word on its label; do not invent, change or add any words on it. Natural window light, slight phone camera grain, not a studio shot.

Across the top quarter, on a plain soft cream band, this exact text in a bold clean sans serif, dark ink colour, left aligned:
"[THE DOUBT, in the buyer's own words, under 9 words]"
Under it, smaller, regular weight:
"[THE ANSWER, a fact from the brand's own page, under 12 words]"
In the bottom right corner, very small grey text: "Concept"

No other text, no extra logos, no prices, no stickers.
```

### A2 · In their words

4:5, 2K, 4 outputs. Attach: the brand’s product photo.

```
A clean static Meta feed ad, 4:5. The product from the attached photo stands on a pale [BRAND COLOUR, for example soft sage] surface on the left third, with a soft natural shadow and a few chews beside it. Keep the product packaging exactly as in the attached photo, including every word on its label; do not invent, change or add any words on it. Soft daylight, a real photograph, not a 3D render.

On the right two thirds, a large opening quotation mark, then this exact text in an elegant serif, dark ink colour:
"[REVIEW QUOTE, real words from a public review that name the doubt and what changed, under 20 words]"
Under it, small caps in a clean sans serif:
"FROM A [BRAND] REVIEW"
Along the bottom, a thin band with this exact text: "[CALL TO ACTION, under 5 words]"
In the bottom right corner, very small grey text: "Concept"

No other text, no extra logos, no star ratings, no prices.
```

### A3 · Stories and Reels version (optional)

9:16, 2K. Attach the finished A1 or A2.

```
Edit the attached ad into a 9:16 vertical version for Instagram Stories and Reels. Extend the background and surface above and below so nothing is stretched. Keep the product, the packaging, every word of the text, the fonts and the colours identical, and keep the small "Concept" label. Move the text block so the top seventh and the bottom fifth of the frame have no text in them. Keep everything else identical.
```

Check each ad before you keep it: every word on the pack matches the real pack, the headline is spelled exactly as you typed it, and the dog’s paws and the hand look natural. Fix a wrong letter with one edit: Change the word \[X\] to \[Y\]. Keep everything else identical.

## Defaults I chose, and sources

The story, scenes and site copy are the build doc’s, unchanged. These choices are mine, and each is easy to swap.

| Choice | What I did | Why |
| --- | --- | --- |
| Clip model | Omni Flash 1.2, with Veo 3.1 Lite as backup | Veo Lite stops at 720p, and the site’s frames are 1440 wide |
| Sample ad brands | A made up dog supplement brand (Sathwik, 2026-12-20) | Not Zesty Paws or PetLab Co. Sathwik makes the ads himself; the site changes only placeholder text and labels |
| Two extra stills | P19 (before the cut) and P21 (inside the halo) | Clips 11 and 12 need a matching first or last frame |
| Cast sheet | Seven people, dog on its own sheet | A dog in a row of people tends to come out small and off model |
| Chained frames | s02, s04, s09, s10, s11, s17, s18, s19, s20 start on the previous scene’s still | Chained frames make each clip join the next |
| Sample ad look | Photos with text, not paintings | Brands judge them as real ads |

Not made outside Claude Code: wordmark, favicon, Open Graph image (cut from the hero), scenes 0, 7 and 12, the Canis Major lines, falling stars, pixel and halftone effects, portrait crops and frame folders.

Sources, read 18 Dec 2026: [Nano Banana 3 announcement](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) · [Gemini image prompt guide](https://deepmind.google/models/gemini-image/prompt-guide/) · [Flow models and features](https://support.google.com/flow/answer/16352836) · [Omni in Flow, credits](https://www.nereo.io/blog/google-flow-omni) · [Omni Flash 1.2 rankings and weak spots](https://alphasignal.ai/news/google-s-gemini-omni-flash-1-2-cuts-video-costs-30-and-climbs-rankings) · [Omni Flash prompting guide](https://pixeldojo.ai/guides/google-gemini-omni-flash-prompting-guide) · [Flow start and end frames](https://www.dreamdrive.ai/learn/google-labs/flow-frames-to-video-guide/) · [Veo 3.1 prompting guide](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1)
