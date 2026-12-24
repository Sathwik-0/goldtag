"""Web copies of the approved work: python3 scripts/work_art.py <folder with the approved originals>
Never crops or recolours. Writes public/work/<id>.webp (1400 wide at most) and <id>-s.webp (720)."""
import sys, glob, io, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageCms
S = sys.argv[1].rstrip("/")
OUT = "public/work"
def one(p, end=""):
    f = sorted(glob.glob(f"{S}/{p}*"))
    assert len(f) == 1, (p, f)
    return f[0]
jobs = {}
for n in "receipt stairs blank-review how-many-chews eaten-worse found week-eight breakfast cancel weak strong".split():
    jobs[n] = f"{S}/ads2/final3/oddbone_{n}_v3.png"
jobs["just"] = f"{S}/ads2/final3/oddbone_just_v1.png"
for i, n in enumerate("sofa walk grey cat-bed parrot goldfish".split(), 1): jobs[n] = one(f"posters/v3/poster_{i}_")
for i, n in zip((7, 8, 9, 10, 11, 12), "cafe mattress plants books running hot-sauce".split()): jobs[n] = one(f"niche/v3b/final/poster_{i}_")
jobs["flour"] = one("niche/two/approved/poster_13"); jobs["sunscreen"] = one("niche/two/approved/poster_14")
for i, n in enumerate("logo can ice-box box-stack cup billboard vending-machine neon-sign fridge keyring bag pool-float".split(), 1): jobs["dc-" + n] = one(f"brand/approved/{i:02d}_")
for i, n in enumerate("globe hero thermo sinks macro seal calendar drip note".split(), 1): jobs["sb-" + n] = f"{S}/feed/approved/{i}-{n}.png"
def run(item):
    n, f = item
    im = Image.open(f); icc = im.info.get("icc_profile")
    if icc: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
    im = im.convert("RGB")
    for w, end, q in ((1400, "", 84), (720, "-s", 82)):
        w = min(w, im.width)
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f"{OUT}/{n}{end}.webp", quality=q, method=6)
    return n
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(4) as ex: print(len(list(ex.map(run, jobs.items()))), "pieces")
