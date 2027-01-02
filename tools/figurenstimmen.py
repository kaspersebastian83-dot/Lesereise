"""Own voices for Ehfje (E), Papa (P) and Mama (M) inside the narrator's story clips.

voice/sprecher.tsv says who speaks: key <TAB> E|P|M|N <TAB> start <TAB> end <TAB> text   (character positions in the text of voice/clips.tsv).
N = the narrator again: words like "sagte Papa" that follow the line so closely that they cannot be cut apart ("einbauen" lists such places).
Everything that is not listed stays with the narrator. The game knows nothing of this: every clip stays one mp3 with one align file.

  python tools/figurenstimmen.py pruefen                     does sprecher.tsv still fit clips.tsv?
  python tools/figurenstimmen.py aufnehmen [story,story]     record the lines (costs credits, needs ELEVENLABS_API_KEY) into RAW;
                                                             all lines of one person in one story are read in one go;
                                                             lines that ran into each other are read once more, apart
  python tools/figurenstimmen.py einbauen [story,story]      cut the narrator's recording and put the new lines in (no credits),
                                                             writes audio/<key>.mp3 and audio/align/<key>.json

"einbauen" needs the narrator's ORIGINAL recordings. Once a clip has been changed they are only in git: pass NARRATOR_REV=<commit>.
If a clip is recorded again with "Stimmen erzeugen", it is all narrator again, so run both steps again for that story.
After "einbauen" run tools/offline_list.py.
Env: RAW (folder of the raw takes, default voice/figuren), REDO=true (record takes again that exist already),
     STIMME_E, STIMME_P, STIMME_M (other voice ids)
"""
import base64, glob, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
RAW = os.environ.get("RAW", "").strip() or os.path.join(ROOT, "voice", "figuren")
REV = os.environ.get("NARRATOR_REV", "").strip()
VOICES = {                                  # voice id, speed
    "E": (os.environ.get("STIMME_E", "").strip() or "N6qqKFFNwjlxdW6BXD71", 0.92),   # Lola
    "P": (os.environ.get("STIMME_P", "").strip() or "z1EhmmPwF0ENGYE8dBE6", 1.0),    # Christian Plasa
    "M": (os.environ.get("STIMME_M", "").strip() or "ViKqgJNeCiWZlYgHiAOO", 0.92),   # Annika
    "N": ("hSzY2zmYNQPukJaIll7k", 0.9),                                              # Carlotta, the narrator
}
MODEL = "eleven_multilingual_v2"
SETTINGS = {"": {"stability": 0.5, "similarity_boost": 0.75, "style": 0}, "N": {"stability": 0.6, "similarity_boost": 0.8, "style": 0.2}}   # N as in make_voices.py
SR, HOP = 44100, 441                        # 10 ms steps for the loudness
RUNON = .1                                  # louder than this at the cut (1 = speech): two lines ran into each other
MAXCHARS = 700                              # longest take


def load():
    texts = {}
    with open(os.path.join(ROOT, "voice", "clips.tsv"), encoding="utf-8") as f:
        for line in f:
            if "\t" in line:
                k, t = line.rstrip("\n").split("\t", 1)
                texts[k] = t
    lines = {}
    bad = []
    with open(os.path.join(ROOT, "voice", "sprecher.tsv"), encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            k, sp, a, b, t = line.rstrip("\n").split("\t")
            a, b = int(a), int(b)
            if sp not in VOICES or texts.get(k, "")[a:b] != t or (k in lines and lines[k][-1][2] > a):
                bad.append(k)
            lines.setdefault(k, []).append((sp, a, b, t))
    if bad:
        sys.exit("voice/sprecher.tsv passt nicht zu voice/clips.tsv: " + ", ".join(sorted(set(bad))))
    return texts, lines


def story(key):
    return key.split("_")[1]


def takes(lines, only):
    """{name: [(key, number of the line in the clip, text)]} - one take = one person in one story"""
    out = {}
    for k, ls in lines.items():
        if only and story(k) not in only:
            continue
        for i, (sp, a, b, t) in enumerate(ls):
            n = 1
            while True:
                name = f"{story(k)}_{sp}{n}"
                if sum(len(x[2]) for x in out.get(name, [])) + len(t) <= MAXCHARS:
                    break
                n += 1
            out.setdefault(name, []).append((k, i, t))
    return out


def spoken(t):
    return t if re.search(r"[.!?…:]$", t) else re.sub(r"[,:;–\s]+$", "", t) + ("," if t.endswith(",") else ".")


def apart(t):
    """for the second take: a full stop keeps the line away from the next one"""
    return re.sub(r",$", ".", spoken(t))


def record(only):
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key:
        sys.exit("ELEVENLABS_API_KEY fehlt.")
    _, lines = load()
    os.makedirs(RAW, exist_ok=True)
    chars, failed = record_takes(key, takes(lines, only))
    for again in second, third:
        n, lost = record_takes(key, again(lines, only), apart)
        chars, failed = chars + n, failed + lost
    print(f"{chars} Zeichen aufgenommen.")
    if failed:
        sys.exit("Fehlgeschlagen: " + ", ".join(failed))


def record_takes(key, todo, say=spoken):
    chars, failed = 0, []
    for name, items in todo.items():
        voice, speed = VOICES[name.split("_")[1][0]]
        parts = [say(t) for _, _, t in items]
        text = "\n\n".join(parts)
        dst = os.path.join(RAW, name)
        if os.path.exists(dst + ".json") and os.environ.get("REDO", "") != "true":
            with open(dst + ".json", encoding="utf-8") as f:
                old = json.load(f)
            if old["text"] == text and old["voice"] == voice:
                continue
        body = json.dumps({"text": text, "model_id": MODEL, "language_code": "de",
                           "voice_settings": {**SETTINGS["N" if "_N" in name else ""], "speed": speed}}).encode()
        for attempt in range(3):
            try:
                req = urllib.request.Request(
                    f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", data=body, method="POST",
                    headers={"xi-api-key": key, "Content-Type": "application/json"})
                with urllib.request.urlopen(req, timeout=180) as r:
                    j = json.loads(r.read())
                al = j["alignment"]
                if "".join(al["characters"]) != text:
                    raise ValueError("Zeitangaben passen nicht zum Text")
                with open(dst + ".mp3", "wb") as f:
                    f.write(base64.b64decode(j["audio_base64"]))
                with open(dst + ".json", "w", encoding="utf-8") as f:
                    json.dump({"voice": voice, "speed": speed, "text": text, "lines": [[k, i, len(p)] for (k, i, _), p in zip(items, parts)],
                               "st": al["character_start_times_seconds"], "en": al["character_end_times_seconds"]}, f, ensure_ascii=False)
                chars += len(text)
                print("ok  ", name, len(text))
                break
            except urllib.error.HTTPError as e:
                msg = e.read()[:300].decode("utf-8", "replace")
                if e.code in (401, 402, 403):
                    sys.exit(f"ElevenLabs lehnt ab ({e.code}): {msg}")
                print(f"retry {name} ({e.code}): {msg}")
                time.sleep(4 * (attempt + 1))
            except Exception as e:
                print(f"retry {name}: {e}")
                time.sleep(4 * (attempt + 1))
        else:
            failed.append(name)
    return chars, failed


# ---------- joining ----------
def decode(src):
    kw = {"input": src} if isinstance(src, bytes) else {}
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "-" if kw else src, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True, **kw).stdout
    return np.frombuffer(raw, np.float32).copy()


def original(path):
    if REV:
        return subprocess.run(["git", "-C", ROOT, "show", f"{REV}:{path}"], capture_output=True, check=True).stdout
    with open(os.path.join(ROOT, path), "rb") as f:
        return f.read()


def loud(x):
    """loudness in 10 ms steps (30 ms window)"""
    n = len(x) // HOP
    p = (x[:n * HOP].reshape(n, HOP) ** 2).mean(1) if n else np.zeros(1)
    return np.sqrt(np.convolve(p, np.ones(3) / 3, "same") + 1e-12)


def active(x):
    r = loud(x)
    return float(np.sqrt((r[r > r.max() * .1] ** 2).mean()))


def quiet(r, a, b, limit):
    """the stretch of silence between a and b (10 ms steps); without one the quietest moment"""
    a, b = max(0, int(a)), min(len(r), int(b))
    if b <= a:
        return a, a, 1.0
    best, i = None, a
    while i < b:
        if r[i] < limit:
            j = i
            while j < b and r[j] < limit:
                j += 1
            if best is None or j - i > best[1] - best[0]:
                best = (i, j)
            i = j
        else:
            i += 1
    if best:
        return best[0], best[1], 0.0
    m = a + int(np.argmin(r[a:b]))
    return m, m, float(r[m] / limit)


def fade(y, k=int(.008 * SR)):
    if len(y) > 2 * k:
        y = y.copy()
        y[:k] *= np.linspace(0, 1, k)
        y[-k:] *= np.linspace(1, 0, k)
    return y


def shorter(y, st, still, most=60):
    """no pause longer than 0.6 s inside a line"""
    i = len(still) - 1
    while i >= 0:
        j = i
        while j >= 0 and still[j]:
            j -= 1
        if i - j > most:
            a, b = j + 1 + most // 2, i + 1 - most // 2       # this middle part goes
            y = np.concatenate([y[:a * HOP], y[b * HOP:]])
            st = [t if t * 100 <= a else max(a, t * 100 - (b - a)) / 100 for t in st]
        i = j - 1 if j < i else i - 1
    return y, st


def runon(names):
    """{name: lines that ran into each other (no silence at the cut)}"""
    out = {}
    for name in names:
        for at in sorted({n + q for n, v in lines_of_take(name, True) if v > RUNON for q in (0, 1)}):
            with open(os.path.join(RAW, name + ".json"), encoding="utf-8") as f:
                out.setdefault(name, []).append(tuple(json.load(f)["lines"][at][:2]))
    return out


def second(lines, only):
    """{take: lines} for the lines that ran into each other in the first take"""
    out = {}
    for n, v in runon(takes(lines, only)).items():
        out.setdefault(re.sub(r"\d+$", "w1", n), []).extend((k, i, lines[k][i][3]) for k, i in v)      # P1 and P2 share one second take
    return out


def third(lines, only):
    """what still runs together in the second take is read line by line"""
    return {f"{n[:-2]}x_{k.split('_', 2)[2]}_{i}": [(k, i, lines[k][i][3])] for n, v in runon(second(lines, only)).items() for k, i in v}


def lines_of_take(name, cuts=False):
    """{(key, number): (samples, start of every character in s)}, or with cuts [(number of the line in the take, loudness at the cut after it)]"""
    with open(os.path.join(RAW, name + ".json"), encoding="utf-8") as f:
        j = json.load(f)
    x = decode(os.path.join(RAW, name + ".mp3"))
    r = loud(x)
    mean = active(x)
    lim = mean * .06
    pos, edges = 0, [0.0]
    spans, loudness = [], []
    for k, i, n in j["lines"]:
        spans.append((k, i, pos, pos + n))
        pos += n + 2
    for (_, _, a, b), (_, _, a2, _) in zip(spans, spans[1:]):      # cut in the middle of the longest silence between two lines
        q0, q1, _ = quiet(r, j["st"][b - 1] * 100, j["st"][a2] * 100 + 6, lim)
        edges.append((q0 + q1) / 200)
        c = (q0 + q1) // 2
        loudness.append((len(loudness), float(r[max(0, c - 1):c + 2].max() / mean)))
    if cuts:
        return loudness
    edges.append(len(x) / SR)
    out = {}
    for n, (k, i, a, b) in enumerate(spans):
        s, e = int(edges[n] * 100), int(edges[n + 1] * 100)
        on = np.where(r[s:e] > lim)[0]
        if not len(on):
            sys.exit(f"{name}: Zeile {i} von {k} ist still.")
        s, e = s + max(0, on[0] - 3), min(e, s + on[-1] + 8)
        y = x[s * HOP:e * HOP]
        st = [min(max(t - s / 100, 0), (e - s) / 100) for t in j["st"][a:b]]
        out[(k, i)] = shorter(y, st, r[s:e] < lim)
    return out


def clamp(v, lo, hi):
    return max(lo, min(hi, v))


def envelope(x):
    """as in make_voices.py: every 20 ms a digit 0-9"""
    hop = SR // 50
    n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    top = float(np.percentile(r, 98)) or 1.0
    return "".join(str(int(v)) for v in np.clip(np.round(r / top * 9), 0, 9))


def join(key, text, ls, got):
    """narrator's clip with the lines of the others in it; returns samples, align record, list of joins without a pause"""
    x = decode(original(f"audio/{key}.mp3"))
    cs = json.loads(original(f"audio/align/{key}.json"))["cs"]
    r, ref = loud(x), active(x)
    lim = ref * .06
    out, new, hard = [], [None] * len(text), []
    at = 0.0                                # length of the new clip so far in s

    def add(y):
        nonlocal at
        out.append(y)
        at += len(y) / SR

    def silence(s):
        add(np.zeros(int(s * SR), np.float32))

    def nextchar(p):
        while p < len(text) and not text[p].isalnum():
            p += 1
        return p

    cur, c0 = 0, 0                          # narrator: next 10 ms step, next character
    for n, (sp, a, b, t) in enumerate(ls):
        y, st = got[(key, n)]
        y = y * (ref / active(y))
        if np.abs(y).max() > .95:
            y = y * (.95 / np.abs(y).max())
        fa, fb = nextchar(a), nextchar(b)   # first spoken character of the line and after it
        before = 0
        if a > c0:                          # the narrator speaks before it
            prev = a - 1
            while prev > c0 and not text[prev].isalnum():
                prev -= 1
            q0, q1, h = quiet(r, cs[prev] + 4, cs[fa] + 4, lim)
            if h:
                hard.append((key, a, "vor", round(h * .06, 2)))
            stop = min(q0 + 4, q1) if q1 > q0 else q0
            seg = x[cur * HOP:stop * HOP]
            for i in range(c0, a):
                new[i] = at + max(0, min(cs[i] - cur, stop - cur)) / 100
            add(fade(seg))
            before = clamp((q1 - q0) / 100, .18, .7)
            silence(before)
        elif out:
            silence(.15 if sp == "N" and t[0].islower() else .35)      # two people one after the other
        for i, c in enumerate(text[a:b]):
            new[a + i] = at + st[min(i, len(st) - 1)]
        add(fade(y))
        if fb < len(text):
            last = b - 1
            while last > a and not text[last].isalnum():
                last -= 1
            q0, q1, h = quiet(r, cs[last] + 4, cs[fb] + 4, lim)
            cur, c0 = max(q0, q1 - 4), b
            nxt = ls[n + 1] if n + 1 < len(ls) else None
            if not (nxt and nextchar(nxt[1]) == fb):
                if h:
                    hard.append((key, b, "nach", round(h * .06, 2)))
                tag = text[fb].islower()    # "sagte Papa"
                silence(clamp((q1 - q0) / 100, .1, .28) if tag else clamp((q1 - q0) / 100, .25, .8))
            else:
                c0 = nxt[1]
                for i in range(b, nxt[1]):
                    new[i] = at
        else:
            cur, c0 = None, len(text)
            for i in range(b, len(text)):
                new[i] = at
            silence(.3)
    if cur is not None:
        for i in range(c0, len(text)):
            new[i] = at + max(0, cs[i] - cur) / 100
        add(fade(x[cur * HOP:]))
    z = np.concatenate(out)
    v, last = [], 0
    for t in new:                           # never backwards
        last = max(last, round((t or 0) * 100))
        v.append(last)
    return z, {"d": round(len(z) / SR, 3), "e": envelope(z), "cs": v}, hard


def build_story(args):
    st, texts, lines = args
    got, hard = {}, []
    for name in takes(lines, {st}):
        got.update(lines_of_take(name))
    for name in sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(RAW, st + "_?[wx]*.json"))):      # second and third takes, as long as the text is still the same
        with open(os.path.join(RAW, name + ".json"), encoding="utf-8") as f:
            j = json.load(f)
        if j["text"] == "\n\n".join(apart(lines[k][i][3]) if k in lines and i < len(lines[k]) else "?" for k, i, _ in j["lines"]):
            got.update(lines_of_take(name))
    for k, ls in lines.items():
        z, rec, h = join(k, texts[k], ls, got)
        hard += h
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-c:a", "libmp3lame", "-b:a", "80k",
                        os.path.join(AUDIO, k + ".mp3")], input=np.clip(z, -.98, .98).astype(np.float32).tobytes(), check=True)
        with open(os.path.join(AUDIO, "align", k + ".json"), "w", encoding="utf-8") as f:
            json.dump(rec, f, separators=(",", ":"))
    return len(lines), hard


def build(only):
    texts, lines = load()
    jobs = {}
    for k, ls in lines.items():
        if not only or story(k) in only:
            jobs.setdefault(story(k), {})[k] = ls
    with ProcessPoolExecutor() as ex:
        done = list(ex.map(build_story, [(st, texts, ls) for st, ls in jobs.items()]))
    hard = [h for _, hs in done for h in hs]
    print(f"{sum(n for n, _ in done)} Aufnahmen zusammengesetzt, {len(hard)} Schnitte ohne Pause:")
    for h in sorted(hard, key=lambda h: -h[3]):
        print("  ", *h, "|", texts[h[0]][max(0, h[1] - 25):h[1] + 20])


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    only = {s.strip() for s in ",".join(sys.argv[2:]).split(",") if s.strip()} - {"alle"}
    if what == "aufnehmen":
        record(only)
    elif what == "einbauen":
        build(only)
    elif what == "pruefen":
        _, ls = load()
        tk = takes(ls, only)
        print(f"{len(ls)} Aufnahmen, {sum(map(len, tk.values()))} Zeilen in {len(tk)} Takes, {sum(len(t) for v in tk.values() for _, _, t in v)} Zeichen.")
    else:
        sys.exit(__doc__)
