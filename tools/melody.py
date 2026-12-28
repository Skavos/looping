#!/usr/bin/env python3
# Reads the melody out of the game's own recordings, for the rides to music: python3 tools/melody.py <nmp.onnx> <piece> [more pieces]
# Prints a line for NOTES in src/scores.js per piece: three signs a point, the time since the last one (in 0.05 s), the height in semitones, how strong the beat (0-7) and how loud it is there (0-7).
#   1 hear    a small trained net (Spotify's basic-pitch 0.4, Apache 2.0, the file saved_models/icassp_2022/nmp.onnx inside its package) hears which of 88 keys sound
#   2 voice   the one one follows: the best path through all that sounds, rather the upper voice, rather near the last note
#   3 beats   where it gets louder all of a sudden, and how much
#   4 line    from all notes the few a track can follow: on the strong beats, 0.4 to 3 s apart, a line between them as near to the melody as it gets
# Needs ffmpeg and: pip install numpy librosa onnxruntime. The Bergkönig was read by an earlier script made only for it, because its beginning is so soft: what this prints for it differs.
import os, subprocess, sys
import numpy as np, librosa, onnxruntime as ort

SR, HOP, WIN, OVER, FPS = 22050, 256, 43844, 30, 86.58
SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-'
SONGS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'songs')

def load(name):  # every file is a row of parts of 24 seconds (src/songs.js)
    b = open(os.path.join(SONGS, name + '.ogg'), 'rb').read(); cuts = []; i = 0
    while i < len(b) - 6:
        if b[i:i + 4] == b'OggS':
            if b[i + 5] & 2: cuts.append(i)
            n = b[i + 26]; i += 27 + n + sum(b[i + 27:i + 27 + n])
        else: i += 1
    parts = [b[c:e] for c, e in zip(cuts, cuts[1:] + [len(b)])]
    pcm = [np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=p, stdout=subprocess.PIPE).stdout, dtype=np.float32) for p in parts]
    out = np.zeros(24 * SR * (len(pcm) - 1) + len(pcm[-1]), dtype=np.float32)
    for k, p in enumerate(pcm): n = len(p) if k == len(pcm) - 1 else min(len(p), 24 * SR); out[24 * SR * k:24 * SR * k + n] = p[:n]
    return out

def hear(net, x):  # how surely each key sounds, and begins, 86 pictures a second
    lap = OVER * HOP; step = WIN - lap; y = np.concatenate([np.zeros(lap // 2, np.float32), x]); on = []; begins = []
    for a in range(0, len(y), step):
        w = y[a:a + WIN]; w = np.pad(w, (0, WIN - len(w))); two = [q[0] for q in net.run(None, {net.get_inputs()[0].name: w[None, :, None]}) if q.shape[-1] == 88]
        on.append(two[1][OVER // 2:-(OVER // 2)]); begins.append(two[0][OVER // 2:-(OVER // 2)])
    n = len(x) // HOP; q = lambda l: (np.concatenate(l) * 255).astype(np.uint8)[:n] / 255.
    return q(on), q(begins)

def voice(x, a, b, up=0.015, jump=0.2, keep=0.1, old=0.1, wait=0.45, rest=0.32):  # [[seconds, key]]
    T = len(a); k = int(FPS)
    near = lambda m: np.array([m[max(0, i - k):i + k].max() for i in range(0, T, 8)]).repeat(8)[:T]  # soft passages count as much as loud ones
    s = a / np.maximum(near(a.max(1)), 0.12)[:, None]; o = b / np.maximum(near(b), 0.12)[:, None]
    age = np.zeros((T, 88)); z = np.full(88, 9.)
    for i in range(T): z = np.where((o[i] > .4) & (o[i] >= o[max(0, i - 1)]), 0, z + 1 / FPS); age[i] = z
    p = np.arange(88); s = s * (old + (1 - old) * np.exp(-np.maximum(0, age - 0.12) / wait)); w = s + 0.5 * o + up * (p - 40) * (s > 0.25); w[:, p < 7] -= .3
    S = 4; n = T // S; W = w[:n * S].reshape(n, S, 88).mean(1); D = np.abs(p[:, None] - p[None])  # the best path, four pictures a step. Key 88 is silence
    cost = np.zeros((89, 89)); cost[:88, :88] = np.where(D == 0, 0, keep * 0.25 + jump * 0.25 * np.minimum(D, 14)); cost[88, :88] = cost[:88, 88] = 0.12
    V = np.append(W[0], rest); B = np.zeros((n, 89), int)
    for i in range(1, n): q = V[:, None] - cost; B[i] = q.argmax(0); V = q.max(0) + np.append(W[i], rest)
    path = [int(V.argmax())]
    for i in range(n - 1, 0, -1): path.append(int(B[i, path[-1]]))
    path = np.array(path[::-1], dtype=int).repeat(S); path = np.append(path, np.full(T - len(path), path[-1], dtype=int))
    notes = []; i = 0
    while i < T:  # a new note where the voice moves, and where the same key is struck again
        j = i
        while j < T and path[j] == path[i]: j += 1
        if path[i] < 88:
            c = int(path[i]); on = o[i:j, c]; cuts = [i]; last = i
            for z in range(i + 1, j - 1):
                if on[z - i] > 0.45 and on[z - i] >= on[z - i - 1] and on[z - i] > on[z - i + 1] and z - last > 8:
                    if z - i < 7: cuts[0] = z
                    else: cuts.append(z)
                    last = z
            for u, v in zip(cuts, cuts[1:] + [j]):
                lo = max(0, u - 6); m = o[lo:min(j, u + 8), c]; notes.append([(lo + int(m.argmax()) if m.max() > 0.3 else u) / FPS, c + 21, v / FPS])
        i = j
    notes.sort(); out = []
    for q in notes:
        if out and q[0] - out[-1][0] < 0.06:
            if q[2] - q[0] > out[-1][2] - out[-1][0]: out[-1] = q
        else: out.append(q)
    return out

def beats(x, hop=128):  # [(seconds, how strong, how much louder than before)], and the loudness all the way
    S = librosa.feature.melspectrogram(y=x, sr=SR, hop_length=hop, n_fft=1024, n_mels=96, fmax=9000); L = librosa.power_to_db(S + 1e-9, ref=np.max(S), top_db=80)
    f = np.r_[0, 0, 0, np.maximum(0, L[:, 3:] - L[:, :-3]).mean(0)]; db = 20 * np.log10(librosa.feature.rms(y=x, hop_length=hop, frame_length=2048)[0] + 1e-6); fps = SR / hop
    k = int(4 * fps); g = np.array([np.percentile(f[max(0, i - k):i + k], 99) for i in range(0, len(f), 40)]).repeat(40)[:len(f)]
    peaks = [i for i in range(8, len(f) - 8) if f[i] == f[i - 8:i + 9].max() and f[i] > 0.22 * g[i]]
    return [(i / fps, min(1., f[i] / g[i]), float(db[i:i + 16].max() - db[max(0, i - 20):max(1, i - 4)].mean())) for i in peaks], db, fps

def choose(t, p, g, least=0.38, most=3.2):  # which notes are kept
    n = len(t); best = np.full(n, 1e9); prev = np.full(n, -1); best[0] = 0; dur = np.minimum(np.append(np.diff(t), .4), 1.0)
    for j in range(1, n):
        i0 = np.searchsorted(t, t[j] - most)
        for i in range(i0, j):
            T = t[j] - t[i]
            if T < least: break
            if best[i] >= 1e9: continue
            m = slice(i + 1, j); e = (dur[m] * np.minimum(9, np.abs(p[i] + (p[j] - p[i]) * (t[m] - t[i]) / T - p[m]))).sum(); c = best[i] + e * 0.45 + 1 - 1.3 * g[j]
            if c < best[j]: best[j] = c; prev[j] = i
        if best[j] >= 1e9 and i0 == j: best[j] = best[j - 1] + 2; prev[j] = j - 1  # a long silence
    late = t > t[-1] - 3; j = int(np.where(late)[0][best[late].argmin()]); q = [j]
    while prev[j] >= 0: j = prev[j]; q.append(j)
    return np.array(q[::-1])

def line(net, name):
    x = load(name); hits, db, fps = beats(x); N = voice(x, *hear(net, x)); t = np.array([q[0] for q in N]); p = np.array([q[1] for q in N], float); p = p.clip(*np.percentile(p, [4, 96])); g = np.zeros(len(t))
    for u, s, d in hits:  # every beat belongs to the note next to it
        i = np.abs(t - u).argmin()
        if abs(t[i] - u) < 0.09: g[i] = max(g[i], s * (0.75 + 0.25 * np.clip(d / 6, 0, 1))); t[i] = u
    o = np.argsort(t, kind='stable'); t, p, g = t[o], p[o], g[o]; keep = np.append(True, np.diff(t) > 0.04); t, p, g = t[keep], p[keep], g[keep]; q = choose(t, p, g)
    loud = np.array([db[int(u * fps):int((u + 1) * fps) + 1].mean() for u in t[q]]); a, b = np.percentile(db[db > -60], [8, 95]); return [(round(float(u), 2), int(round(v)), round(float(w), 2), round(float(z), 2)) for u, v, w, z in zip(t[q], p[q], g[q], ((loud - a) / (b - a)).clip(0, 1))]

def pack(L):
    low = min(q[1] for q in L); s = ''; at = 0
    for t, p, g, l in L:
        d = round(t / 0.05) - at; at += d; key = SIGNS[min(63, p - low)]
        while d > 63: s += SIGNS[63] + key + SIGNS[min(7, round(l * 7))]; d -= 63
        s += SIGNS[d] + key + SIGNS[8 * min(7, round(g * 7)) + min(7, round(l * 7))]
    return s

if __name__ == '__main__':
    net = ort.InferenceSession(sys.argv[1])
    for name in sys.argv[2:]: print(f"  {name if name.isalpha() else repr(name)}: '{pack(line(net, name))}',", flush=True)
