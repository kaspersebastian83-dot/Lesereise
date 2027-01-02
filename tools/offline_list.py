"""Write audio/offline.json: every recording and every painted story background (gemaelde/) with a short checksum and its size, so the game can download stories for offline
play and notices when one was replaced. Run after every change in audio/ or gemaelde/ ("Stimmen erzeugen" does it by itself).

  python tools/offline_list.py           write the list
  python tools/offline_list.py --check   only compare (exit code 1 when the list is out of date)

Format: {"clips": {key: [checksum mp3, bytes, checksum word times, bytes]}, the last two only if audio/align/<key>.json exists,
         "pics": {set: [checksum webp, bytes]}}
"""
import hashlib, json, os, sys

AUDIO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio")
PICS = os.path.join(os.path.dirname(AUDIO), "gemaelde")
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
pics = [json.dumps(n[:-5]) + ":" + json.dumps(info(os.path.join(PICS, n)), separators=(",", ":")) for n in sorted(os.listdir(PICS)) if n.endswith(".webp")]
text = '{"clips":{\n' + ",\n".join(rows) + "\n},\"pics\":{\n" + ",\n".join(pics) + "\n}}\n"      # one line per file: easy to merge

if "--check" in sys.argv:
    try:
        with open(OUT, encoding="utf-8") as f:
            same = f.read() == text
    except FileNotFoundError:
        same = False
    if not same:
        sys.exit("audio/offline.json passt nicht zu audio/ und gemaelde/. Bitte 'python tools/offline_list.py' ausführen und mit einchecken.")
    print(f"audio/offline.json ist aktuell ({len(rows)} Aufnahmen, {len(pics)} Bilder).")
else:
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"{len(rows)} Aufnahmen, {len(pics)} Bilder in audio/offline.json.")
