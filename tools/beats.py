#!/usr/bin/env python3
# Reads the notes one feels out of the game's own recordings, for the rides over golden bars: python3 tools/beats.py <nmp.onnx> <piece> [more pieces]
# Prints a line for NOTES in src/notes.js per piece: four signs a note, hundredths of a second since the last one (two), pitch, how loud (0-7) and how strong it begins (0-7).
#   1 pulse   how far apart the beats are, second by second: the distance at which the music repeats itself, changing only slowly
#   2 hits    of all beginnings of notes the chain that keeps this pulse best and takes in the strong ones, never nearer than one can follow
#   3 tone    the note of the melody (tools/melody.py) that sounds there longest
# Afterwards draw rides for it (node tools/bars.mjs find) and enter the best six in LEDGER. Needs what tools/melody.py needs. The Bergkönig was read and laid by hand.
import sys, numpy as np, librosa, melody as M

def pulse(f, fps, lo=0.19, hi=0.52):
    env = np.maximum(0, f - np.convolve(f, np.ones(int(.4 * fps)) / int(.4 * fps), 'same')); W = int(9 * fps); lags = np.arange(int(lo * fps), int(hi * fps) + 1); S = []
    for c in range(0, len(env), int(fps)):
        w = env[max(0, c - W // 2):c + W // 2]; w = w * np.hanning(len(w)); n = len(w); ac = np.fft.irfft(abs(np.fft.rfft(w, 2 * n)) ** 2)[:n]; ac = ac / (ac[0] + 1e-9); g = lambda L: np.interp(L, np.arange(n), ac)
        S.append((g(lags) + 0.6 * g(lags * 2) + 0.4 * g(lags * 3) + 0.5 * g(lags * 4)) * np.exp(-0.5 * (np.log(lags / fps / 0.27) / 0.55) ** 2))
    L = np.log(lags / fps); P = np.abs(L[:, None] - L[None]) * 2.2; V = S[0].copy(); B = []
    for s in S[1:]: q = V[:, None] - P; B.append(q.argmax(0)); V = q.max(0) + s
    k = [int(V.argmax())]
    for b in B[::-1]: k.append(int(b[k[-1]]))
    return lags[np.array(k[::-1])] / fps

def hits(x, least=0.17):
    A, db, fps = M.beats(x); S = librosa.feature.melspectrogram(y=x, sr=M.SR, hop_length=128, n_fft=1024, n_mels=96, fmax=9000); L = librosa.power_to_db(S + 1e-9, ref=np.max(S), top_db=80)
    P = pulse(np.r_[0, 0, 0, np.maximum(0, L[:, 3:] - L[:, :-3]).mean(0)], fps); t, s, d = (np.array([a[k] for a in A]) for k in range(3)); g = s * (0.7 + 0.3 * np.clip(d / 6, 0, 1)); n = len(t); p = P[np.clip(t.astype(int), 0, len(P) - 1)]
    best = np.full(n, -1e9); prev = np.full(n, -1); best[:3] = g[:3]
    for j in range(1, n):
        for i in range(j - 1, -1, -1):
            T = t[j] - t[i]
            if T < least: continue
            if T > 4.5 and i < j - 1: break
            r = T / p[j]; m = max(1, round(r)); off = abs(r - m) / (0.18 + 0.05 * m); c = best[i] + g[j] * 1.6 + 0.12 - 0.55 * min(4, off * off) - 0.10 * (m - 1) - (0.5 if m == 1 and r < 0.72 else 0)
            if c > best[j]: best[j] = c; prev[j] = i
    j = int(best.argmax()); q = [j]
    while prev[j] >= 0: j = prev[j]; q.append(j)
    q = np.array(q[::-1]); return t[q], g[q], db, fps

def tone(net, x, t):
    N = M.voice(x, *M.hear(net, x)); u, k, e = (np.array([n[i] for n in N]) for i in range(3)); out = []
    for i, a in enumerate(t):
        b = min(a + 0.6, t[i + 1] if i + 1 < len(t) else a + 0.6); w = np.maximum(0, np.minimum(e, b + 0.02) - np.maximum(u, a - 0.03))
        out.append(int(max(set(k[w > 0]), key=lambda c: w[k == c].sum())) if w.sum() > 0 else out[-1] if out else int(np.median(k)))
    return out

def pack(net, name):
    x = M.load(name); t, g, db, fps = hits(x); loud = np.array([db[int(u * fps):int((u + 0.6) * fps) + 1].mean() for u in t]); a, b = np.percentile(db[db > -60], [8, 95]); l = ((loud - a) / (b - a)).clip(0, 1); s = ''; at = 0; r = lambda v: int(np.floor(min(1, max(0, v)) * 7 + 0.5))
    for u, k, c, d in zip(t, tone(net, x, t), g, l): z = round(float(u) * 100); s += M.SIGNS[(z - at) >> 6] + M.SIGNS[(z - at) & 63] + M.SIGNS[max(0, min(63, k - 30))] + M.SIGNS[r(d) * 8 + r(c)]; at = z
    return s

if __name__ == '__main__':
    net = M.ort.InferenceSession(sys.argv[1])
    for name in sys.argv[2:]: print(f"  {name if name.isalpha() else repr(name)}: '{pack(net, name)}',", flush=True)
