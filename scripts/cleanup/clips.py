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


def clean(frames, clip_id, log=print):
    """frames: list of BGR arrays (same size). Returns cleaned list."""
    marks = MARKS.get(clip_id, [])
    if not marks:
        log(f"{clip_id}: no marks listed, frames unchanged")
        return frames
    w = frames[0].shape[1]
    out = list(frames)
    for mk in marks:
        m = scaled(mk, w)
        sizes = [max(8, round(s * w / 1920)) for s in mk.get("sizes", [mk.get("detect", mk["size"])])]
        scores = np.array([sparkle.score_at(f, m, sizes) for f in frames])
        weights = np.clip((scores - LO) / (HI - LO), 0, 1)
        if mk.get("always"):
            weights[:] = 1.0
        weights = np.convolve(np.pad(weights, 2, mode="edge"), np.ones(5) / 5, mode="valid")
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
