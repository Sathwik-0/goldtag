#!/usr/bin/env python3
"""npm run flow -- s09 [port]    Run after npm run frames. Measures how the picture moves from each frame to the next
and writes it as one small atlas, public/films/<id>/flow_<tier>.webp, with its scale in manifest.json. The shader slides
both neighbours along that path (gl/shaders.ts, mode 9), so a slow scroll shows real in-between pictures, not a double one.
Each tile holds the sideways movement (left half) and the up and down movement (right half), 128 = still.
"print" as an extra word leaves manifest.json alone, for several runs at once."""
import glob
import json
import subprocess
import sys

import cv2
import numpy as np

COLS = 4


def main():
    cv2.setNumThreads(2)
    cid, tier = sys.argv[1], "port" if "port" in sys.argv[2:] else "1440"
    out = f"public/films/{cid}"
    files = sorted(glob.glob(f"{out}/{tier}/f_*.webp"))
    tw, th = (90, 160) if tier == "port" else (160, 90)
    w, h = tw * 4, th * 4
    grey = [cv2.resize(cv2.imread(f, cv2.IMREAD_GRAYSCALE), (w, h), interpolation=cv2.INTER_AREA) for f in files]
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    warp = lambda im, fx, fy: cv2.remap(im, gx + fx, gy + fy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    flows = []
    for a, b in zip(grey, grey[1:]):
        f = dis.calc(a, b, None)
        # the movement as seen from half way between the two frames
        m = f.copy()
        for _ in range(4):
            m = warp(f, -0.5 * m[..., 0], -0.5 * m[..., 1])
        # where sliding does not bring the two frames closer together (things that appear or vanish), do not slide
        plain = cv2.absdiff(a, b).astype(np.float32)
        slid = np.abs(warp(a, -0.5 * m[..., 0], -0.5 * m[..., 1]).astype(np.float32) - warp(b, 0.5 * m[..., 0], 0.5 * m[..., 1]))
        plain, slid = (cv2.GaussianBlur(x, (0, 0), 14) for x in (plain, slid))
        trust = cv2.GaussianBlur(np.clip((plain * 1.05 + 0.6 - slid) / (0.25 * plain + 0.6), 0, 1), (0, 0), 8)
        m = cv2.GaussianBlur(m, (0, 0), 2.2) * trust[..., None]
        flows.append(np.dstack([cv2.resize(m[..., 0], (tw, th), interpolation=cv2.INTER_AREA) / w,
                                cv2.resize(m[..., 1], (tw, th), interpolation=cv2.INTER_AREA) / h]))
    scale = float(max(0.004, np.percentile(np.abs(flows), 99.95)))
    rows = -(-len(flows) // COLS)
    atlas = np.full((rows * th, COLS * tw * 2), 128, np.uint8)
    for i, f in enumerate(flows):
        x, y = (i % COLS) * tw * 2, (i // COLS) * th
        r = f / scale  # square root steps: fine detail for small movements
        v = np.clip(128 + np.sign(r) * np.sqrt(np.abs(r)) * 127, 1, 255).round().astype(np.uint8)
        atlas[y:y + th, x:x + tw], atlas[y:y + th, x + tw:x + 2 * tw] = v[..., 0], v[..., 1]
    png, dst = f"/tmp/flow_{cid}_{tier}.png", f"{out}/flow_{tier}.webp"
    cv2.imwrite(png, atlas)
    subprocess.run(["cwebp", "-quiet", "-q", "88", "-m", "6", png, "-o", dst], check=True)
    if "print" not in sys.argv:
        man = f"{out}/manifest.json"
        m = json.load(open(man))
        m["tiers"][tier]["flow"] = round(scale, 5)
        json.dump(m, open(man, "w"), separators=(",", ":"))
    print(json.dumps({"id": cid, "tier": tier, "flow": round(scale, 5), "count": len(files)}))


main()
