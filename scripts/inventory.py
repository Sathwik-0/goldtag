#!/usr/bin/env python3
"""Pipeline step 1: list art/, ffprobe every clip, compare with HANDOFF.md Assets tables.
Prints Markdown for docs/progress.md (Asset report)."""
import json, os, subprocess
from PIL import Image

EXPECT = {
    "refs": ["hero.png", "cast.png", "dog.png"],
    "stills": ["s01.png", "s02_last.png", "s03_first.png", "s03_last.png", "s04_last.png", "s05_first.png",
               "s05_last.png", "s06_first.png", "s06_last.png", "s08.png", "s09_last.png", "s10_last.png",
               "s11_last.png", "s13_first.png", "s13_last.png", "s14_first.png", "s14_last.png",
               "about_terrace.png", "s15.png", "s15_last.png", "s16.png", "s17_last.png", "s18.png",
               "s19_last.png", "s20_last.png"],
    "clips": [f"{n}.mp4" for n in ["s01_loop", "s02", "s03", "s04", "s05", "s06", "s09", "s10", "s11", "s13",
                                    "s14", "s15", "s17", "s18", "s19", "s20", "s20_loop"]],
    "work": ["a1_4x5.png", "a2_4x5.png", "a3_9x16.png"],
}

def listdir(d):
    p = os.path.join("art", d)
    return sorted(f for f in os.listdir(p) if os.path.isfile(os.path.join(p, f))) if os.path.isdir(p) else None

out = []
for folder, exp in EXPECT.items():
    have = listdir(folder)
    if have is None:
        out.append(f"- art/{folder}: folder missing" + (" (allowed: skip scene 12, hide Work)" if folder == "work" else ""))
        continue
    missing = [f for f in exp if f not in have]
    extra = [f for f in have if f not in exp]
    out.append(f"- art/{folder}: {len(have)} files. Missing: {', '.join(missing) or 'none'}. Extra: {', '.join(extra) or 'none'}.")

out.append("\n### Stills and refs\n\n| File | Size px | MB |\n| --- | --- | --- |")
for folder in ["refs", "stills"]:
    for f in listdir(folder) or []:
        p = f"art/{folder}/{f}"
        w, h = Image.open(p).size
        out.append(f"| {folder}/{f} | {w} x {h} | {os.path.getsize(p)/1e6:.1f} |")

out.append("\n### Clips (ffprobe)\n\n| File | Seconds | Size px | fps | Frames | Audio | MB |\n| --- | --- | --- | --- | --- | --- | --- |")
for f in listdir("clips") or []:
    p = f"art/clips/{f}"
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", p],
                                  capture_output=True, text=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    audio = "yes" if any(s["codec_type"] == "audio" for s in j["streams"]) else "no"
    num, den = map(int, v["r_frame_rate"].split("/"))
    out.append(f"| {f} | {float(j['format']['duration']):.2f} | {v['width']} x {v['height']} | {num/den:.2f} | "
               f"{v.get('nb_frames','?')} | {audio} | {os.path.getsize(p)/1e6:.1f} |")
print("\n".join(out))
