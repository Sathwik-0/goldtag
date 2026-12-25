#!/usr/bin/env python3
"""Pipeline step 5 (HANDOFF.md): stills, portraits, hero poster, Open Graph image, loops.
npm run stills            -> everything
npm run stills -- s04_last -> one still
Sources are the cleaned art/stills/*.png (never the originals)."""
import os, subprocess, sys, tempfile
from PIL import Image

# Phone crop centre (x, 0 to 1) per still, from the Assets table phone crop column.
FOCUS = {
    "s01": 0.53, "s02_last": 0.70, "s03_first": 0.62, "s03_last": 0.61, "s04_last": 0.57,
    "s05_first": 0.50, "s05_last": 0.64, "s06_first": 0.72, "s06_last": 0.82, "s08": 0.25,
    "s09_last": 0.33, "s10_last": 0.33, "s11_last": 0.50, "s13_first": 0.37, "s13_last": 0.29,
    "s14_first": 0.76, "s14_last": 0.76, "s15": 0.50, "s15_last": 0.50, "s16": 0.50,
    "s17_last": 0.50, "s18": 0.20, "s19_last": 0.21, "s20_last": 0.22, "about_terrace": 0.335, "nope": 0.66,
}
OUT = "public/stills"
TMP = tempfile.mkdtemp()


def webp(img, dst, q):
    png = os.path.join(TMP, "x.png")
    img.save(png)
    subprocess.run(["cwebp", "-quiet", "-q", str(q), "-m", "6", png, "-o", dst], check=True)
    return os.path.getsize(dst) // 1024


def still(name):
    src = Image.open(f"art/stills/{name}.png").convert("RGB")
    w, h = src.size
    wide = src if w <= 2560 else src.resize((2560, round(h * 2560 / w)), Image.LANCZOS)
    k1 = webp(wide, f"{OUT}/{name}.webp", 78)
    mid = src.resize((1600, round(h * 1600 / w)), Image.LANCZOS) if w > 1600 else src
    k3 = webp(mid, f"{OUT}/{name}_1600.webp", 76)
    cw = round(h * 9 / 16)
    x = min(max(round(FOCUS[name] * w - cw / 2), 0), w - cw)
    por = src.crop((x, 0, x + cw, h)).resize((1080, 1920), Image.LANCZOS)
    k2 = webp(por, f"{OUT}/{name}_portrait.webp", 74)
    print(f"{name}: {wide.size[0]} wide {k1} KB, 1600 {k3} KB, portrait {k2} KB")


def hero():
    src = Image.open("art/stills/s01.png").convert("RGB")
    w, h = src.size
    for width, q, name in [(1600, 74, "poster.webp"), (1280, 72, "poster_1280.webp")]:
        k = webp(src.resize((width, round(h * width / w)), Image.LANCZOS), f"public/hero/{name}", q)
        print(f"hero {name}: {k} KB")
    # phone first paint: the s01 portrait at 720 wide
    cw = round(h * 9 / 16); x = min(max(round(FOCUS["s01"] * w - cw / 2), 0), w - cw)
    k = webp(src.crop((x, 0, x + cw, h)).resize((720, 1280), Image.LANCZOS), "public/hero/poster_portrait.webp", 72)
    print(f"hero poster_portrait.webp: {k} KB")
    # Open Graph 1200 x 630 from the hero, keeping the bowl and figures
    tw = round(h * 1200 / 630); tw = min(tw, w); x = min(max(round(0.5 * w - tw / 2), 0), w - tw)
    src.crop((x, 0, x + tw, h)).resize((1200, 630), Image.LANCZOS).save("/tmp/og_base.png")
    print("og base: /tmp/og_base.png (public/og.jpg has words set over this painting since 2026-12-25; do not overwrite it)")


def loop(src, dst):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-an", "-vf", "scale=1600:-2", "-c:v", "libx264",
                    "-crf", "27", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst], check=True)
    print(f"{dst}: {os.path.getsize(dst) // 1024} KB")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); os.makedirs("public/hero", exist_ok=True)
    names = sys.argv[1:] or list(FOCUS)
    for n in names:
        still(n)
    if not sys.argv[1:]:
        hero()
        loop("art/clips/s01_loop.mp4", "public/hero/loop.mp4")
        loop("art/clips/s20_loop.mp4", "public/hero/footer-loop.mp4")
