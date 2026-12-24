"""Sparkle cleanup for clip frames (HANDOFF.md Pipeline step 2.4).

marks.json "clips" lists marks in 1920 wide units: {"cx", "cy", "size", "sizes"?}. For each frame the star's
match score at that spot gives a weight (0 below LO, 1 above HI, smoothed over neighbouring frames), so the
fill fades in and out with the star. One source offset per mark per clip, found on the frame where the star
is strongest, so the fill does not jitter from frame to frame."""
import json, os
import cv2
import numpy as np
import sparkle

LO, HI = 0.45, 0.62
MARKS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "marks.json")))["clips"]


def scaled(mark, width):
    k = width / 1920
    return {"cx": round(mark["cx"] * k), "cy": round(mark["cy"] * k), "size": max(8, round(mark["size"] * k))}


def unblend(img, mk, width):
    k = width / 1920
    a = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), mk["alpha"])).astype(np.float32)
    n = max(4, round(mk["alpha_box"] * k))
    a = cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA)
    h, w = img.shape[:2]
    x0, y0 = round(mk["cx"] * k) - n // 2, round(mk["cy"] * k) - n // 2
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + n, w), min(y0 + n, h)
    a = a[ya - y0:yb - y0, xa - x0:xb - x0, None]
    out = img.copy()
    obs = img[ya:yb, xa:xb].astype(np.float32)
    out[ya:yb, xa:xb] = ((obs - a * 255) / (1 - a)).round().clip(0, 255).astype(np.uint8)
    # the overlay's antialiased rim does not unblend exactly; inpaint that thin band from both sides
    inside = (a[..., 0] > 0.06).astype(np.uint8)
    r = max(1, round(3 * width / 1440))
    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    band = cv2.dilate(inside, ker) - cv2.erode(inside, ker)
    m = np.zeros((h, w), np.uint8)
    m[ya:yb, xa:xb] = band * 255
    return cv2.inpaint(out, m, r + 1, cv2.INPAINT_TELEA)


def track(frames, m, width, mk):
    """Follow a star that may slide, shrink and leave the frame. Searches a small window around where it should
    be next (padded so a star half off the edge still matches), fills each hit, and coasts a few frames on the
    last velocity when it fades or leaves. Returns (frames, number filled)."""
    k = width / 1920
    n = m["size"]
    win = max(10, round(mk.get("track_window", 28) * k))
    pad = n
    pos, vel, coast, live = (float(m["cx"]), float(m["cy"])), (0.0, 0.0), 0, False
    out, filled = [], 0
    for f in frames:
        h = f.shape[0]
        px, py = pos[0] + vel[0], pos[1] + vel[1]
        big = cv2.copyMakeBorder(f, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
        bx, by = round(px) + pad, round(py) + pad
        box = (max(bx - n // 2 - win, 0), max(by - n // 2 - win, 0),
               min(bx + n // 2 + win, width + 2 * pad), min(by + n // 2 + win, h + 2 * pad))
        empty = box[2] - box[0] < n or box[3] - box[1] < n  # the star has left the frame
        d = None if empty else sparkle.detect(big, *box, scales=tuple(n * s / 96 for s in (0.6, 0.75, 0.9, 1.0, 1.1)), smooth=2.0 * k)
        if d and d["score"] >= (0.5 if live else 0.65):  # a new star must match well; a followed one may fade
            nx, ny = d["cx"] - pad, d["cy"] - pad
            vel = ((nx - pos[0]) * 0.6 + vel[0] * 0.4, (ny - pos[1]) * 0.6 + vel[1] * 0.4) if live else (0.0, 0.0)
            pos, live, coast = (float(nx), float(ny)), True, 0
            size = max(12, round(d["size"] * 1.15))
        elif live and coast < 3 and abs(vel[0]) + abs(vel[1]) > 1 and -n < px < width + n:
            pos, coast = (px, py), coast + 1
            size = n
        else:
            coast += 1
            if coast >= 3:  # lost it: look again at the usual spot
                live, pos, vel, coast = False, (float(m["cx"]), float(m["cy"])), (0.0, 0.0), 0
            out.append(f)
            continue
        mark = {"cx": round(pos[0]), "cy": round(pos[1]), "size": size}
        if n <= mark["cx"] < width - n and n <= mark["cy"] < h - n:
            out.append(sparkle.fill(f, mark)[0])
        else:  # near or past the edge: inpaint on a padded copy, then crop back
            pm = dict(mark, cx=mark["cx"] + pad, cy=mark["cy"] + pad)
            out.append(sparkle.telea(big, pm)[pad:pad + h, pad:pad + width])
        filled += 1
    return out, filled


def paths(frames, mk, width):
    """Faint stars the tracker cannot tell from the paint, placed by eye: each path is [t0, t1, x0, y0, x1, y1,
    size] in clip fractions and 1920 wide units; the star is filled along the straight line between the ends."""
    k = width / 1920
    last = max(1, len(frames) - 1)
    out = list(frames)
    for t0, t1, x0, y0, x1, y1, size in mk.get("paths", []):
        for i in range(len(out)):
            t = i / last
            if t0 <= t <= t1:
                u = 0 if t1 == t0 else (t - t0) / (t1 - t0)
                mark = {"cx": round((x0 + (x1 - x0) * u) * k), "cy": round((y0 + (y1 - y0) * u) * k),
                        "size": max(8, round(size * k))}
                out[i] = sparkle.fill(out[i], mark)[0]
    return out


def clean(frames, clip_id, log=print):
    """frames: list of BGR arrays (same size). Returns cleaned list."""
    marks = MARKS.get(clip_id, [])
    if not marks:
        log(f"{clip_id}: no marks listed, frames unchanged")
        return frames
    w = frames[0].shape[1]
    out = list(frames)
    for mk in sorted(marks, key=lambda x: "alpha" not in x):  # overlay marks first, so tracking never finds them
        m = scaled(mk, w)
        sizes = [max(8, round(s * w / 1920)) for s in mk.get("sizes", [mk.get("detect", mk["size"])])]
        scores = np.array([sparkle.score_at(f, m, sizes) for f in frames])
        weights = np.clip((scores - LO) / (HI - LO), 0, 1)
        if mk.get("always"):
            weights[:] = 1.0
        weights = np.convolve(np.pad(weights, 2, mode="edge"), np.ones(5) / 5, mode="valid")
        if "alpha" in mk:
            # The mark is a see-through white overlay at a fixed place: obs = a*255 + (1-a)*orig. Its alpha map was
            # measured once on plain ground (s05 robe, s06 floor), so the real painting under it is recovered exactly.
            out = [unblend(f, mk, w) for f in out]
            log(f"{clip_id}: mark {mk['cx']},{mk['cy']} unblended with {mk['alpha']}")
            continue
        if "track" in mk:
            # Some clips slide the small star sideways before it leaves (s02), so find it afresh in each frame
            # inside a window around its usual spot and fill wherever it is.
            out, filled = track(out, m, w, mk)
            out = paths(out, mk, w)
            log(f"{clip_id}: mark {mk['cx']},{mk['cy']} tracked, filled {filled}/{len(out)}")
            continue
        if mk.get("always") and "offset" not in mk:
            # The large star sits on every frame while the picture moves under it, so one fixed source offset
            # can land on a different (often pale) area later in the clip. Match the ring afresh per frame.
            res = [sparkle.fill(f, m) for f in out]
            out = [r[0] for r in res]
            log(f"{clip_id}: mark {mk['cx']},{mk['cy']} matched per frame "
                f"({sum(r[1] == 'patch' for r in res)} patch, {sum(r[1] == 'telea' for r in res)} inpaint)")
            continue
        ref = int(np.argmax(scores))
        off = tuple(mk["offset"]) if "offset" in mk else sparkle.find_offset(frames[ref], m)
        if off is None:
            log(f"{clip_id}: no source patch for mark at {mk['cx']},{mk['cy']}; left as is")
            continue
        k = w / 1920
        off = (round(off[0]), round(off[1])) if "offset" not in mk else (round(off[0] * k), round(off[1] * k))
        out = [sparkle.apply_offset(f, m, off, float(wt)) for f, wt in zip(out, weights)]
        log(f"{clip_id}: mark {mk['cx']},{mk['cy']} offset {off} ref frame {ref}, "
            f"frames filled {int((weights > 0.05).sum())}/{len(frames)}")
    return out
