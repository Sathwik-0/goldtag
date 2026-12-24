#!/usr/bin/env python3
"""Before and after sheet of every cleaned still -> review/cleanup/all_stills_before_after_sheet.jpg"""
import json, os
import cv2
import numpy as np
M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "marks.json")))["stills"]
tiles = []
for f, ms in M.items():
    if not ms:
        continue
    mk = ms[0]; R = mk["size"]; cx, cy = mk["cx"], mk["cy"]
    a, b = cv2.imread("art/stills/originals/" + f), cv2.imread("art/stills/" + f)
    row = np.hstack([cv2.resize(x[cy - R:cy + R, cx - R:cx + R], (192, 192)) for x in (a, b)])
    cv2.putText(row, f[:-4], (4, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 255), 1)
    tiles.append(row)
while len(tiles) % 4:
    tiles.append(np.full_like(tiles[0], 255))
os.makedirs("review/cleanup", exist_ok=True)
cv2.imwrite("review/cleanup/all_stills_before_after_sheet.jpg",
            np.vstack([np.hstack(tiles[i:i + 4]) for i in range(0, len(tiles), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 82])
