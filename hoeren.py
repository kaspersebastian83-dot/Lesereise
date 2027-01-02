"""Was hört man wirklich? Whisper schreibt die zusammengesetzten Aufnahmen mit (ohne den Text zu kennen), Vergleich mit clips.tsv und den Wortzeiten."""
import difflib, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
T = dict(l.rstrip("\n").split("\t", 1) for l in open("voice/clips.tsv", encoding="utf-8") if "\t" in l)
keys = sorted({l.split("\t")[0] for l in open("voice/sprecher.tsv", encoding="utf-8")})
only = {s for s in os.environ.get("GESCHICHTEN", "").split(",") if s and s != "alle"}
teil, von = map(int, os.environ.get("TEIL", "0/1").split("/"))
keys = [k for k in keys if not only or k.split("_")[1] in only][teil::von]
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
W = lambda t: [(x.group().lower(), x.start()) for x in re.finditer(r"[\wäöüß]+", t)]
res = {}
import subprocess, numpy as np
lade = lambda p: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32).copy()
for k in keys:
    seg, _ = m.transcribe(lade(f"audio/{k}.mp3"), language="de", word_timestamps=True, condition_on_previous_text=False, beam_size=5)
    words = [(w.word, w.start, w.end) for s in seg for w in s.words]
    heard = "".join(w[0] for w in words).strip()
    cs = json.load(open(f"audio/align/{k}.json"))["cs"]
    a = W(T[k]); b = [(re.sub(r"[^\wäöüß]", "", w[0]).lower(), w[1]) for w in words]
    sm = difflib.SequenceMatcher(None, [x[0] for x in a], [x[0] for x in b], autojunk=False)
    off = [round(b[j + i][1] - cs[a[p + i][1]] / 100, 2) for p, j, n in sm.get_matching_blocks() for i in range(n)]
    res[k] = {"r": round(sm.ratio(), 3), "text": T[k], "heard": heard, "off": off}
    print(k, res[k]["r"], heard if res[k]["r"] < 1 else "", flush=True)
json.dump(res, open(f"hoeren{teil}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
