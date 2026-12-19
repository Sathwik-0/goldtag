#!/usr/bin/env python3
"""Called by scripts/frames.sh: python3 clean_frames.py <clip id> <png dir> [<png dir> ...]. Cleans in place."""
import glob, os, sys
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clips

cid = sys.argv[1]
for d in sys.argv[2:]:
    files = sorted(glob.glob(os.path.join(d, "*.png")))
    frames = [cv2.imread(f) for f in files]
    for f, img in zip(files, clips.clean(frames, cid)):
        cv2.imwrite(f, img)
