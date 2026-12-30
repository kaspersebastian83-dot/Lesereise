"""Write audio/offline.json: every recording with a short checksum and its size, so the game can download stories for offline
play and notices when a recording was replaced. Run after every change in audio/ ("Stimmen erzeugen" does it by itself).

  python tools/offline_list.py           write the list
  python tools/offline_list.py --check   only compare (exit code 1 when the list is out of date)

Format: {"clips": {key: [checksum mp3, bytes, checksum word times, bytes]}}, the last two only if audio/align/<key>.json exists.
"""
import hashlib, json, os, sys

AUDIO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio")
OUT = os.path.join(AUDIO, "offline.json")


def info(path):
    with open(path, "rb") as f:
        data = f.read()
    return [hashlib.sha256(data).hexdigest()[:10], len(data)]


rows = []
for name in sorted(os.listdir(AUDIO)):
    if name.endswith(".mp3"):
        key, row = name[:-4], info(os.path.join(AUDIO, name))
        align = os.path.join(AUDIO, "align", key + ".json")
        rows.append(json.dumps(key) + ":" + json.dumps(row + (info(align) if os.path.exists(align) else []), separators=(",", ":")))
text = '{"clips":{\n' + ",\n".join(rows) + "\n}}\n"      # one line per clip: easy to merge

if "--check" in sys.argv:
    try:
        with open(OUT, encoding="utf-8") as f:
            same = f.read() == text
    except FileNotFoundError:
        same = False
    if not same:
        sys.exit("audio/offline.json passt nicht zu audio/. Bitte 'python tools/offline_list.py' ausführen und mit einchecken.")
    print(f"audio/offline.json ist aktuell ({len(rows)} Aufnahmen).")
else:
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"{len(rows)} Aufnahmen in audio/offline.json.")
