"""Shared sparkle mark detection and fill (HANDOFF.md, Pipeline step 2).

The mark is a white four point star. star_alpha96.npy is its alpha shape (96 x 96 window, star about 48 px),
measured from five flat stills. Detection: normalised template match of the star shape against a high pass
of the image, over a few scales. Fill: copy the neighbouring patch whose surrounding ring best matches the
ring around the mark (keeps grain, halftone and brush texture), blended with a feathered mask.
Telea inpaint is the fallback for marks with no good neighbour.
"""
import os
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA = np.load(os.path.join(HERE, "star_alpha96.npy")).astype(np.float32)
SHAPE = np.clip(ALPHA / ALPHA.max(), 0, 1)
# keep only the star itself: threshold, take the biggest blob, smooth its edge
_b = (cv2.GaussianBlur(SHAPE, (0, 0), 1.0) > 0.3).astype(np.uint8)
_n, _lab, _st, _ = cv2.connectedComponentsWithStats(_b)
_b = (_lab == 1 + int(np.argmax(_st[1:, cv2.CC_STAT_AREA]))).astype(np.float32)
SHAPE = cv2.GaussianBlur(_b, (0, 0), 0.8)


def highpass(gray, smooth=0.0):
    g = gray.astype(np.float32)
    if smooth:
        g = cv2.GaussianBlur(g, (0, 0), smooth)  # melts halftone dots so they do not look like stars
    return g - cv2.GaussianBlur(g, (0, 0), 6 + 2 * smooth)


def detect(img, x0, y0, x1, y1, scales=(0.5, 0.75, 1.0, 1.25, 1.5, 2.0), smooth=0.0):
    """Best star match inside the box. Returns dict(cx, cy, size, score) in image pixels."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    hp = highpass(gray[y0:y1, x0:x1], smooth)
    best = None
    for s in scales:
        n = max(8, int(round(96 * s)))
        t = cv2.resize(SHAPE, (n, n), interpolation=cv2.INTER_AREA)
        if t.shape[0] >= hp.shape[0] or t.shape[1] >= hp.shape[1]:
            continue
        r = cv2.matchTemplate(hp, t, cv2.TM_CCOEFF_NORMED)
        _, mx, _, loc = cv2.minMaxLoc(r)
        if best is None or mx > best["score"]:
            best = {"cx": x0 + loc[0] + n // 2, "cy": y0 + loc[1] + n // 2, "size": n, "score": round(float(mx), 3)}
    return best


def mask_for(shape_hw, mark, grow=None):
    h, w = shape_hw
    n = mark["size"]
    grow = grow if grow is not None else max(4, round(5 * n / 96))
    t = cv2.resize(SHAPE, (n, n), interpolation=cv2.INTER_LINEAR)
    m = np.zeros((h, w), np.float32)
    x, y = mark["cx"] - n // 2, mark["cy"] - n // 2
    xa, ya, xb, yb = max(x, 0), max(y, 0), min(x + n, w), min(y + n, h)
    m[ya:yb, xa:xb] = t[ya - y:yb - y, xa - x:xb - x]
    m = (m > 0.2).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))
    return cv2.dilate(m, k)


def fill(img, mark, search=None, pad=None):
    """Return (cleaned image, method, offset). Finds the source offset with a masked SSD match on the ring."""
    h, w = img.shape[:2]
    m = mask_for((h, w), mark)
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    pad = pad or max(12, mark["size"] // 8)
    k = np.ones((2 * pad + 1, 2 * pad + 1), np.uint8)
    big = cv2.dilate(m, k)
    ring = big - m
    Y0, Y1, X0, X1 = max(y0 - pad, 0), min(y1 + pad, h), max(x0 - pad, 0), min(x1 + pad, w)
    tgt = img[Y0:Y1, X0:X1].astype(np.float32)
    rg = np.repeat(ring[Y0:Y1, X0:X1, None].astype(np.float32), 3, 2)
    th, tw = Y1 - Y0, X1 - X0
    search = search or mark.get("search") or max(150, int(1.6 * max(th, tw)))
    SY0, SY1, SX0, SX1 = max(Y0 - search, 0), min(Y1 + search, h), max(X0 - search, 0), min(X1 + search, w)
    area = img[SY0:SY1, SX0:SX1].astype(np.float32)
    r = cv2.matchTemplate(area, tgt, cv2.TM_SQDIFF, mask=rg)
    # forbid sources whose copied pixels (mask grown a little) would include any star pixel
    grown = cv2.dilate(m, np.ones((9, 9), np.uint8))
    hit = cv2.matchTemplate(grown[SY0:SY1, SX0:SX1].astype(np.float32),
                            grown[Y0:Y1, X0:X1].astype(np.float32), cv2.TM_CCORR)
    r[hit > 0.5] = np.inf
    finite = np.isfinite(r)
    if not finite.any():
        return cv2.inpaint(img, m * 255, 5, cv2.INPAINT_TELEA), "telea", None
    r[~finite] = r[finite].max() + 1
    _, _, loc, _ = cv2.minMaxLoc(r)
    dx, dy = SX0 + loc[0] - X0, SY0 + loc[1] - Y0
    feather = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2.5)
    feather = np.clip(feather * 1.4, 0, 1)[..., None]
    out = img.copy()
    src = img[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx].astype(np.float32)
    f = feather[Y0:Y1, X0:X1]
    out[Y0:Y1, X0:X1] = (tgt * (1 - f) + src * f).round().clip(0, 255).astype(np.uint8)
    return out, "patch", [int(dx), int(dy)]


def telea(img, mark):
    m = mask_for(img.shape[:2], mark)
    return cv2.inpaint(img, m * 255, 5, cv2.INPAINT_TELEA)


def find_offset(img, mark, search=None):
    """Best source offset (dx, dy) for a mark, or None. Same matching as fill()."""
    _, how, off = fill(img, mark, search=search)
    return tuple(off) if how == "patch" else None


def apply_offset(img, mark, off, weight=1.0):
    """Blend the patch at a fixed offset into the mark, scaled by weight (0 to 1)."""
    if weight <= 0:
        return img
    h, w = img.shape[:2]
    m = mask_for((h, w), mark)
    feather = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2.5)
    feather = (np.clip(feather * 1.4, 0, 1) * weight)[..., None]
    ys, xs = np.nonzero(feather[..., 0] > 0.001)
    Y0, Y1, X0, X1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    dx, dy = off
    sy0, sx0 = min(max(Y0 + dy, 0), h - (Y1 - Y0)), min(max(X0 + dx, 0), w - (X1 - X0))
    src = img[sy0:sy0 + Y1 - Y0, sx0:sx0 + X1 - X0].astype(np.float32)
    out = img.copy()
    f = feather[Y0:Y1, X0:X1]
    out[Y0:Y1, X0:X1] = (img[Y0:Y1, X0:X1].astype(np.float32) * (1 - f) + src * f).round().clip(0, 255).astype(np.uint8)
    return out


def score_at(img, mark, sizes):
    """Star match score near a fixed centre, best over the given window sizes (image pixels)."""
    best = 0.0
    for n in sizes:
        r = n // 2 + 8
        x0, y0 = max(mark["cx"] - r, 0), max(mark["cy"] - r, 0)
        d = detect(img, x0, y0, mark["cx"] + r, mark["cy"] + r, scales=(n / 96,), smooth=2.0 * img.shape[1] / 1920)
        if d:
            best = max(best, d["score"])
    return best
