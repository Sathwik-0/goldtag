#!/usr/bin/env python3
"""Pipeline step 2: clean sparkle marks on stills (and the hero ref) from art/*/originals.
Reads scripts/cleanup/marks.json, writes cleaned files over art/stills/<file> and art/refs/<file>.
Originals are never touched. Usage: python3 scripts/cleanup/cleanup.py"""
import json, os, sys
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sparkle

M = json.load(open(os.path.join(os.path.dirname(__file__), "marks.json")))
for group in ("stills", "refs"):
    for name, marks in M[group].items():
        src = f"art/{group}/originals/{name}"
        dst = f"art/{group}/{name}"
        img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
        if img is None:
            sys.exit(f"missing {src}")
        if not marks:
            print(f"{name}: no mark, unchanged")
            continue
        for mk in marks:
            if "offset" in mk:
                img, how, off = sparkle.apply_offset(img, mk, tuple(mk["offset"])), "patch (fixed)", mk["offset"]
            elif mk.get("method") == "telea":
                img, how, off = sparkle.telea(img, mk), "telea", None
            else:
                img, how, off = sparkle.fill(img, mk)
            print(f"{name}: {how} {off or ''} at ({mk['cx']}, {mk['cy']})")
        cv2.imwrite(dst, img, [cv2.IMWRITE_PNG_COMPRESSION, 6])
