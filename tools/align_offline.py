#!/usr/bin/env python3
"""Zeitmarken für ältere Aufnahmen nachrechnen – ohne ElevenLabs, kostet keine Credits.

Lernt aus den Aufnahmen, die schon Zeitmarken haben (gleiche Stimme), wie die Buchstaben klingen, und legt damit den Text der
übrigen Märchen-Aufnahmen auf ihren Ton. Schreibt audio/align/<key>.json wie make_voices.py: {"d","e","cs"}.

  pip install numpy scipy scikit-learn      (und ffmpeg)
  python tools/align_offline.py --test      misst den Fehler an Aufnahmen, die nicht zum Lernen dienten
  python tools/align_offline.py             schreibt die fehlenden Dateien (t2_*)
"""
import json, os, re, subprocess, sys
from multiprocessing import Pool
import numpy as np
from scipy.fft import dct
from sklearn.mixture import GaussianMixture

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO, ALIGN = os.path.join(ROOT, "audio"), os.path.join(ROOT, "audio", "align")
HOP, WIN, SR = 160, 400, 16000  # 10 ms steps
UNITS = ["tsch", "sch", "chs", "ch", "ck", "ng", "nk", "qu", "pf", "tz", "ss", "ll", "mm", "nn", "tt", "pp", "ff", "rr", "ie", "ei", "ai",
         "au", "eu", "äu", "ah", "eh", "ih", "oh", "uh", "äh", "öh", "üh", "aa", "ee", "oo", "er", "en", "st", "sp"]


def units(text):
    """[(unit, index of its first character)]; everything that is not a letter becomes one pause"""
    low, out, i = text.lower(), [], 0
    while i < len(low):
        if not low[i].isalpha():
            if not out or out[-1][0] != "_":
                out.append(("_", i))
            i += 1
            continue
        u = next((u for u in UNITS if low.startswith(u, i)), low[i])
        if u in ("st", "sp") and i and low[i - 1].isalpha():
            u = low[i]
        if u in ("er", "en") and i + 2 < len(low) and low[i + 2].isalpha():
            u = low[i]
        out.append((u, i))
        i += len(u)
    return out


def pcm(key):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", os.path.join(AUDIO, key + ".mp3"), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768


def mel():
    m = lambda f: 2595 * np.log10(1 + f / 700)
    pts = 700 * (10 ** (np.linspace(m(60), m(7600), 34) / 2595) - 1) / SR * 512
    k = np.arange(257)
    return np.array([np.clip(np.minimum((k - a) / (b - a), (c - k) / (c - b)), 0, None) for a, b, c in zip(pts, pts[1:], pts[2:])])


MEL = mel()


def feats(x):
    x = np.pad(np.append(x[0], x[1:] - .97 * x[:-1]), (WIN // 2, WIN))
    n = (len(x) - WIN) // HOP
    fr = x[np.arange(n)[:, None] * HOP + np.arange(WIN)] * np.hamming(WIN)
    e = np.log(np.abs(np.fft.rfft(fr, 512)) ** 2 @ MEL.T + 1e-7)
    c = dct(e, axis=1, norm="ortho")[:, :14]
    c[:, 1:] -= c[:, 1:].mean(0)
    c[:, 0] -= np.percentile(c[:, 0], 95)
    d = np.gradient(c, axis=0)
    return np.hstack([c, d * 2])


def envelope(x):  # same as in make_voices.py
    n = len(x) // 320
    rms = np.sqrt((x[: n * 320].reshape(n, 320) ** 2).mean(1) + 1e-12)
    lv = np.clip(np.round(rms / (float(np.percentile(rms, 98)) or 1.0) * 9), 0, 9).astype(int)
    return "".join(map(str, lv)), round(len(x) / SR, 3)


def learn_one(a):
    k, t = a
    j = json.load(open(os.path.join(ALIGN, k + ".json"), encoding="utf-8"))
    F, us = feats(pcm(k)), units(t)
    st = [j["cs"][i] for _, i in us] + [len(F)]
    return [(u, F[s:max(s + 1, e)]) for (u, _), s, e in zip(us, st, st[1:]) if s < len(F)]


def fit(a):
    u, X, durs = a
    if len(X) > 12000:
        X = X[np.random.default_rng(0).choice(len(X), 12000, replace=False)]
    g = GaussianMixture(max(1, min(6, len(X) // 150)), covariance_type="diag", reg_covar=.05, random_state=0, max_iter=60).fit(X)
    return u, g, (float(np.mean(np.log(durs))), float(max(.25, np.std(np.log(durs)))))


def learn(clips, pool):
    seg = {}
    for part in pool.imap_unordered(learn_one, clips, 8):
        for u, f in part:
            seg.setdefault(u, []).append(f)
    seg = {u: s for u, s in seg.items() if sum(map(len, s)) >= 60}
    return {u: (g, d) for u, g, d in pool.map(fit, [(u, np.vstack(s), [len(f) for f in s]) for u, s in seg.items()])}


def use_model(m):
    global M
    M = m


def place(a):
    """best cut of the clip into its units: how each piece sounds, plus how long such a piece usually is"""
    k, t = a
    x = pcm(k)
    F, us = feats(x), units(t)
    if us[-1][0] != "_":
        us.append(("_", len(t)))
    T, N = len(F), len(us)
    names = sorted({u for u, _ in us})
    L = {u: np.concatenate([[0], np.cumsum(M.get(u, M["e"])[0].score_samples(F))]) for u in names}
    best, back = np.full(T + 1, -np.inf), []
    lead = min(T, 60)  # a little silence before the first word
    best[: lead + 1] = L["_"][: lead + 1]
    for u, _ in us:
        mu, sd = M.get(u, M["e"])[1]
        lo, hi = (0, 260) if u == "_" else (2, 70)
        new, bk, c = np.full(T + 1, -np.inf), np.zeros(T + 1, int), L[u]
        for d in range(lo, min(hi, T) + 1):
            p = -2 if d == 0 else (-.5 * ((np.log(d) - mu) / sd) ** 2 * (.15 if u == "_" else 1.5))
            v = best[: T + 1 - d] + c[d:] - c[: T + 1 - d] + p
            m = v > new[d:]
            new[d:][m], bk[d:][m] = v[m], d
        best = new
        back.append(bk)
    e, st = T, [0] * N
    for n in range(N - 1, -1, -1):
        e -= back[n][e]
        st[n] = e
    cs = [0] * len(t)
    for n, (u, i) in enumerate(us):  # characters inside a unit share its time
        z, end = (us[n + 1][1], st[n + 1]) if n + 1 < N else (len(t), T)
        for q in range(i, min(z, len(t))):
            cs[q] = int(round(st[n] + (end - st[n]) * (q - i) / (z - i)))
    env, dur = envelope(x)
    return k, {"d": dur, "e": env, "cs": cs}


def words(t):
    return [m.start() for m in re.finditer(r"\S+", t) if re.search(r"\w", m.group())]


if __name__ == "__main__":
    test = "--test" in sys.argv
    clips = [tuple(l.rstrip("\n").split("\t", 1)) for l in open(os.path.join(ROOT, "voice", "clips.tsv"), encoding="utf-8") if l.startswith("t2_")]
    have = [c for c in clips if os.path.exists(os.path.join(ALIGN, c[0] + ".json"))]
    todo = [c for c in clips if c not in set(have) and os.path.exists(os.path.join(AUDIO, c[0] + ".mp3"))]
    held = have[::23]
    with Pool() as p:
        M = learn([c for c in have if c not in set(held)][::3], p)
    with Pool(initializer=use_model, initargs=(M,)) as p:
        res = p.imap_unordered(place, held if test else todo, 2)
        if test:
            T, err, prop = dict(held), [], []
            for k, r in res:
                real = json.load(open(os.path.join(ALIGN, k + ".json"), encoding="utf-8"))["cs"]
                for w in words(T[k]):
                    err.append(abs(r["cs"][w] - real[w]) / 100)
                    prop.append(abs(w / len(T[k]) * r["d"] - real[w] / 100))
            for n, v in (("gelernt", err), ("nur nach Länge geschätzt", prop)):
                print(f"{n}: {len(v)} Wörter, Median {np.median(v):.3f} s, 95 % unter {np.percentile(v, 95):.2f} s, größter Fehler {max(v):.2f} s")
        else:
            n = 0
            for k, r in res:
                json.dump(r, open(os.path.join(ALIGN, k + ".json"), "w", encoding="utf-8"), separators=(",", ":"))
                n += 1
            print(n, "Dateien geschrieben")
