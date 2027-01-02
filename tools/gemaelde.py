"""Bring the painted pictures into the game.

  python tools/gemaelde.py FOLDER      FOLDER holds the full-size PNGs, named as below

Two kinds:
  land, landab, schloss, schlossab, tannen   home screen, places and letter games: stored inside index.html (block GEMAELDE), because the
                                             start must work without internet. "...ab" is the evening version, same size and position.
  every other name                           background of story scenes: gemaelde/<name>.webp. GEMALT in index.html says which scenes show it

Afterwards run tools/offline_list.py, so the iPad downloads new or replaced story pictures for the road.
Needs Pillow.
"""
import base64, io, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "index.html")
EMBED = ["land", "landab", "schloss", "schlossab", "tannen"]
CUT = {"schloss": "schloss", "schlossab": "schloss", "tannen": "tannen"}      # cut-outs: both versions are trimmed to the same box
WIDTH = {"schloss": 720, "schlossab": 720, "tannen": 640}


def webp(im, quality):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6, alpha_quality=90)
    return buf.getvalue()


src = sys.argv[1]
pics = {n[:-4]: os.path.join(src, n) for n in sorted(os.listdir(src)) if n.endswith(".png")}
with open(PAGE, encoding="utf-8") as f:
    page = f.read()

for name, path in pics.items():
    im = Image.open(path)
    if name in EMBED:
        if name in CUT:
            im = im.convert("RGBA")
            box = Image.open(os.path.join(src, CUT[name] + ".png")).convert("RGBA").getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
            im = im.crop(box)
            w = min(WIDTH[name], im.width)
            im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        else:
            im = im.convert("RGB")
        data = base64.b64encode(webp(im, 80)).decode()
        row = f"  {name}:['{data}',{im.width},{im.height}],"
        page, n = re.subn(rf"(?m)^  {name}:\['[^']*',\d+,\d+\],$", lambda m: row, page)
        if n != 1:
            sys.exit(f"{name}: no line for it in the block GEMAELDE of index.html")
        print(f"{name}: {len(data) // 1024} KB in index.html, {im.width}x{im.height}")
    else:
        if not re.search(rf"(?m)[ {{]{name}:'", page):
            print(f"{name}: not in GEMALT yet, so no story shows it")
        out = os.path.join(ROOT, "gemaelde", name + ".webp")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, "wb") as f:
            f.write(webp(im.convert("RGB"), 78))
        print(f"{name}: {os.path.getsize(out) // 1024} KB")

with open(PAGE, "w", encoding="utf-8", newline="\n") as f:
    f.write(page)
