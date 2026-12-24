#!/usr/bin/env python3
"""npm run frames -- s09 [port]     One clip per command. Writes public/films/<id>/{1440,port} and manifest.json.

1440: the whole frame, 1440 wide, for laptops.
port: a 9:16 crop of the full 1080p frame, 576 x 1024, for phones. The crop follows PAN, the same crop centres the
portrait stills use (scripts/stills.py FOCUS), so a film starts and ends exactly on its stills.
The marks in scripts/cleanup/marks.json are cleaned at full size first. PNG stays in /tmp, only WebP goes in the repo.
Pass "port" to cut only the phone tier and leave the laptop frames alone."""
import glob, json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "cleanup"))
import clips

# clip: (laptop fps, phone fps, crop centre at the first frame, at the last)
FILMS = {
    "s02": (12, 12, 0.53, 0.70), "s03": (12, 8, 0.62, 0.61), "s04": (12, 8, 0.61, 0.57), "s05": (12, 8, 0.50, 0.64),
    "s06": (12, 8, 0.72, 0.82), "s09": (11, 8, 0.45, 0.33), "s10": (8, 8, 0.33, 0.33), "s11": (10, 8, 0.33, 0.46),
    "s13": (10, 8, 0.37, 0.29), "s14": (24, 12, 0.76, 0.76), "s15": (8, 6, 0.50, 0.50), "s17": (10, 8, 0.50, 0.50),
    "s18": (8, 0, 0.16, 0.20), "s19": (4, 0, 0.21, 0.21),
}

# busier halftone and engraving: a little more compression, the page adds its own paper grain on top
Q = {"s09": 62, "s10": 58, "s11": 60, "s13": 60, "s17": 58, "s18": 52, "s19": 52}


def cwebp(job):
    png, dst, q = job
    subprocess.run(["cwebp", "-quiet", "-q", str(q), "-m", "6", png, "-o", dst], check=True)


def patch_night(frames, cid):
    """s18 and s19: the night sky and cloud in that corner never move, and the marks cannot be lifted off the halftone
    cleanly, so the corner comes from the clip's own cleaned still, matched in brightness and feathered in."""
    still = cv2.imread(f"art/stills/{ {'s18': 's18', 's19': 's19_last'}[cid] }.png")
    h, w = frames[0].shape[:2]
    still = cv2.resize(still, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    k = w / 1920
    mask = np.zeros((h, w), np.float32)
    cv2.circle(mask, (round(1741 * k), round(899 * k)), round(84 * k), 1, -1)
    cv2.circle(mask, (round(1836 * k), round(996 * k)), round((92 if cid == "s19" else 62) * k), 1, -1)
    ring = (cv2.dilate(mask, np.ones((round(41 * k),) * 2)) - mask) > 0
    soft = cv2.GaussianBlur(cv2.dilate(mask, np.ones((round(9 * k),) * 2)), (0, 0), 7 * k)[..., None]
    out = []
    for f in frames:
        f = f.astype(np.float32)
        lift = f[ring].mean(0) - still[ring].mean(0)
        out.append((f * (1 - soft) + (still + lift) * soft).round().clip(0, 255).astype(np.uint8))
    return out


def main():
    cid = sys.argv[1]
    only_port = "port" in sys.argv[2:]
    fps_l, fps_p, x0, x1 = FILMS[cid]
    clip, out = f"art/clips/{cid}.mp4", f"public/films/{cid}"
    man = f"{out}/manifest.json"
    m = json.load(open(man)) if os.path.exists(man) else {"fps": fps_l, "tiers": {}}
    m["tiers"].pop("768", None)
    for tier, fps, q in [("1440", fps_l, Q.get(cid, 72)), ("port", fps_p, 64)]:
        if not fps or (only_port and tier == "1440"):
            continue  # 0: phones show scenes 18 and 19 as stills
        tmp = f"/tmp/frames/{cid}_{tier}"
        shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp + "/out")
        shutil.rmtree(f"{out}/{tier}", ignore_errors=True); os.makedirs(f"{out}/{tier}")
        w = 1440 if tier == "1440" else 1920
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", clip, "-vf", f"fps={fps},scale={w}:-2:flags=lanczos",
                        f"{tmp}/f_%03d.png"], check=True)
        files = sorted(glob.glob(f"{tmp}/f_*.png"))
        frames = [cv2.imread(f) for f in files]
        frames = patch_night(frames, cid) if cid in ("s18", "s19") else clips.clean(frames, cid)
        jobs = []
        for i, img in enumerate(frames):
            if tier == "port":
                h, iw = img.shape[:2]
                cw = round(h * 9 / 16)
                t = i / max(1, len(frames) - 1)
                c = x0 + (x1 - x0) * t * t * (3 - 2 * t)
                x = min(max(round(c * iw - cw / 2), 0), iw - cw)
                img = cv2.resize(img[:, x:x + cw], (576, 1024), interpolation=cv2.INTER_AREA)
            name = f"f_{i + 1:03d}"
            cv2.imwrite(f"{tmp}/out/{name}.png", img)
            jobs.append((f"{tmp}/out/{name}.png", f"{out}/{tier}/{name}.webp", q))
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(cwebp, jobs))
        shutil.rmtree(tmp)
        kb = sum(os.path.getsize(j[1]) for j in jobs) // 1024
        m["tiers"][tier] = {"count": len(jobs)}
        print(f"{cid} {tier}: {len(jobs)} frames, {kb} KB, {kb // len(jobs)} KB each", flush=True)
    json.dump(m, open(man, "w"), separators=(",", ":"))


main()
