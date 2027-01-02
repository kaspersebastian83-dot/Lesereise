"""Cut the painted sheets for the Zauberkarten (memory cards) apart and store the pictures inside index.html (block MEMBILD), so the
game works without internet. The word games keep the drawings in BILD.

  python tools/zauberkarten.py SHEET.png WORD WORD ...     words in reading order; "-" leaves a picture out

A sheet shows separate pictures on one plain cream background, with empty space around each. Words already stored are replaced.
Needs Pillow, numpy and scipy.
"""
import base64, io, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

PAGE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "index.html")
SIZE = 400        # longest side; a card picture is about 220 points wide on the iPad, two pixels each
sheet, words = sys.argv[1], sys.argv[2:]

im = np.asarray(Image.open(sheet).convert("RGB")).astype(float)
ground = np.median(np.concatenate([im[:12].reshape(-1, 3), im[-12:].reshape(-1, 3)]), axis=0)
far = np.abs(im - ground).max(axis=2)
# background = everything like the paper that is connected to the edge; gaps inside a picture count when they are big and really flat
lab, _ = nd.label(far < 14)
edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
back = np.isin(lab, edge[edge > 0])
flat, n = nd.label(far < 7)
for i, size in enumerate(nd.sum(np.ones_like(far), flat, range(1, n + 1)), 1):
    if size > 250:
        part = flat == i
        if far[part].mean() < 2.6:
            back |= nd.binary_dilation(part, iterations=2) & (far < 14)
solid = ~back
# one picture = everything close together (the whiskers belong to the cat)
near, n = nd.label(nd.binary_dilation(solid, iterations=6))
parts = [(i, s) for i, s in enumerate(nd.find_objects(near), 1) if (solid & (near == i)).sum() > 3000]
mid = lambda s: ((s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2)
parts.sort(key=lambda p: mid(p[1])[0])
rows = []                                  # pictures whose middles are about equally high stand in one row
for p in parts:
    if rows and mid(p[1])[0] - mid(rows[-1][0][1])[0] < im.shape[0] * .25:
        rows[-1].append(p)
    else:
        rows.append([p])
parts = [p for r in rows for p in sorted(r, key=lambda p: mid(p[1])[1])]
if len(parts) != len(words):
    sys.exit(f"{len(parts)} pictures found on the sheet, but {len(words)} words given")

with open(PAGE, encoding="utf-8") as f:
    page = f.read()
for (i, s), word in zip(parts, words):
    if word == "-":
        continue
    mine = solid & (near == i)
    alpha = nd.gaussian_filter(mine.astype(float), .8)
    alpha = np.clip((alpha - .25) / .6, 0, 1)
    ys, xs = np.where(alpha > .05)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    pic = Image.fromarray(np.dstack([im, alpha * 255]).round().astype("uint8"), "RGBA").crop(box)
    k = min(1, SIZE / max(pic.size))
    pic = pic.resize((round(pic.width * k), round(pic.height * k)), Image.LANCZOS)
    buf = io.BytesIO()
    pic.save(buf, "WEBP", quality=80, method=6, alpha_quality=85)
    row = f"  {word}:'{base64.b64encode(buf.getvalue()).decode()}',"
    page, n = re.subn(rf"(?m)^  {word}:'UklG[^']*',$", lambda m: row, page)
    if not n:
        page, n = re.subn(r"(?m)^(const MEMBILD=\{)$", lambda m: m[1] + "\n" + row, page)
    if n != 1:
        sys.exit("block MEMBILD not found in index.html")
    print(f"{word}: {len(buf.getvalue()) // 1024} KB, {pic.width}x{pic.height}")
with open(PAGE, "w", encoding="utf-8", newline="\n") as f:
    f.write(page)
