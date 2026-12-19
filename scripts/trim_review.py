#!/usr/bin/env python3
"""Review frames for Stop A: the 3 frames either side of every cut, and the seam of each loop -> review/trims/."""
import os
import cv2
import numpy as np

O, C, OUT = "art/clips/originals", "art/clips", "review/trims"
CUTS = {  # id: (cut second, 'end' keeps the start, 'start' drops the start)
    "s02": (6.0, "end"), "s11": (5.0, "end"),
    "s10": (4.0, "start"), "s14": (8.0, "start"), "s18": (5.5, "start"), "s19": (5.0, "start"), "s20": (5.5, "start"),
}
os.makedirs(OUT, exist_ok=True)


def frames(path, idx):
    cap = cv2.VideoCapture(path)
    out = []
    for i in idx:
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, f = cap.read()
        out.append(cv2.resize(f, (400, 225)) if ok else np.zeros((225, 400, 3), np.uint8))
    return out


def label(img, text):
    img = img.copy()
    cv2.rectangle(img, (0, 0), (400, 20), (255, 255, 255), -1)
    cv2.putText(img, text, (5, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1, cv2.LINE_AA)
    return img


def sheet(name, title, rows):
    bar = np.full((34, 1200 + 8, 3), 255, np.uint8)
    cv2.putText(bar, title, (6, 23), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 1, cv2.LINE_AA)
    body = [np.hstack([r[0], np.full((225, 4, 3), 255, np.uint8), r[1], np.full((225, 4, 3), 255, np.uint8), r[2]]) for r in rows]
    cv2.imwrite(f"{OUT}/{name}.jpg", np.vstack([bar] + body), [cv2.IMWRITE_JPEG_QUALITY, 82])


for cid, (t, keep) in CUTS.items():
    fps = cv2.VideoCapture(f"{O}/{cid}.mp4").get(cv2.CAP_PROP_FPS)
    n = int(cv2.VideoCapture(f"{C}/{cid}.mp4").get(cv2.CAP_PROP_FRAME_COUNT))
    c = round(t * fps)
    if keep == "end":
        kept = [label(f, f"KEPT: last frames {i + 1} of {n}") for f, i in zip(frames(f"{C}/{cid}.mp4", range(n - 3, n)), range(n - 3, n))]
        cut = [label(f, f"CUT: original frame {i} ({i / fps:.2f} s)") for f, i in zip(frames(f"{O}/{cid}.mp4", range(c, c + 3)), range(c, c + 3))]
        sheet(f"{cid}_cut_{t}s", f"{cid}: keep 0 to {t} s. Top: last 3 kept frames. Bottom: first 3 dropped frames.", [kept, cut])
    else:
        cut = [label(f, f"CUT: original frame {i} ({i / fps:.2f} s)") for f, i in zip(frames(f"{O}/{cid}.mp4", range(c - 3, c)), range(c - 3, c))]
        kept = [label(f, f"KEPT: frame {i + 1} of {n}") for f, i in zip(frames(f"{C}/{cid}.mp4", range(0, 3)), range(0, 3))]
        sheet(f"{cid}_cut_{t}s", f"{cid}: start at {t} s. Top: last 3 dropped frames. Bottom: first 3 kept frames.", [cut, kept])

for cid in ("s01_loop", "s20_loop"):
    n = int(cv2.VideoCapture(f"{C}/{cid}.mp4").get(cv2.CAP_PROP_FRAME_COUNT))
    end = [label(f, f"loop end: frame {i + 1} of {n}") for f, i in zip(frames(f"{C}/{cid}.mp4", range(n - 3, n)), range(n - 3, n))]
    start = [label(f, f"loop start: frame {i + 1}") for f, i in zip(frames(f"{C}/{cid}.mp4", range(0, 3)), range(0, 3))]
    sheet(f"{cid}_seam", f"{cid}: seam. Top: last 3 frames. Bottom: first 3 frames (plays right after).", [end, start])
print(sorted(os.listdir(OUT)))
