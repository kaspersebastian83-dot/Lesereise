"""The painted figures (Ehfje, Mama, Papa, Oma, Opa, Boris, Janneke, Socke) live in one file, figuren/figuren.json: {"b":{name:[x,y,w,h,base64 webp]}}.
x,y,w,h = place in the units of the figure's viewBox. Names: <figure>-<pose> (body) and <figure>-<face>; see FIGUREN at the end of index.html.
  python3 tools/figuren.py raus FOLDER   write every picture as FOLDER/<name>.webp
  python3 tools/figuren.py rein FOLDER   put the .webp files of FOLDER back in (same place and size in the figure; new names need a place first)"""
import base64, json, os, sys
DATEI = os.path.join(os.path.dirname(__file__), '..', 'figuren', 'figuren.json')
if len(sys.argv) != 3 or sys.argv[1] not in ('raus', 'rein'): sys.exit(__doc__)
was, ordner = sys.argv[1:]; d = json.load(open(DATEI)); b = d['b']
if was == 'raus':
    os.makedirs(ordner, exist_ok=True)
    for n, v in b.items(): open(os.path.join(ordner, n + '.webp'), 'wb').write(base64.b64decode(v[4]))
    print(len(b), 'pictures in', ordner)
else:
    neu = [f[:-5] for f in os.listdir(ordner) if f.endswith('.webp')]; fremd = [n for n in neu if n not in b]
    if fremd: sys.exit('no place in the figure known for: ' + ', '.join(fremd))
    for n in neu: b[n][4] = base64.b64encode(open(os.path.join(ordner, n + '.webp'), 'rb').read()).decode()
    json.dump(d, open(DATEI, 'w'), separators=(',', ':')); print(len(neu), 'pictures put in')
