#!/usr/bin/env python3
# Finds what comes back in a piece, so that the ride over golden bars can show the same with the same figure: python3 tools/again.py <piece> [more pieces]
# Prints a line for AGAIN in src/notes.js per piece: four signs a run of notes, how many (two) and from which earlier note on they repeat (two, 0 = new).
# It compares the harmony and the rhythm at every note of src/notes.js with all notes before it and takes the best matching stretches first, as long as they match at least half as well as the best stretch in the same piece cut up and thrown together: what is taken wrongly there sounds alike anyway.
# Run it after tools/beats.py has given the notes. Needs what tools/melody.py needs, without the net.
import re, sys, numpy as np, librosa, numba as nb, melody as M

def notes(name, src=re.sub(r'tools/[^/]*$', 'src/notes.js', __file__ if '/' in __file__ else './tools/x')):
    s = re.search(rf"^\s*['\"]?{re.escape(name)}['\"]?: '([^']+)'", open(src).read().split('LEDGER =')[0].split('AGAIN =')[0], re.M)[1]; v = [M.SIGNS.index(c) for c in s]; d = np.array([v[i] * 64 + v[i + 1] for i in range(0, len(v), 4)])
    return np.cumsum(d) / 100, np.array(v[2::4], float)

def looks(name, t):  # the harmony that sounds at every note
    C = librosa.feature.chroma_cqt(y=librosa.effects.harmonic(M.load(name)), sr=M.SR, hop_length=512, bins_per_octave=36); fps = M.SR / 512; e = np.r_[t[1:], t[-1] + .5]
    F = np.sqrt([C[:, int(a * fps):max(int(a * fps) + 1, int(min(b, a + 1.5) * fps))].mean(1) for a, b in zip(t, e)]); F -= F.mean(1, keepdims=True); F -= F.mean(0) * .8; return F / (np.linalg.norm(F, axis=1, keepdims=True) + 1e-9), np.log(np.clip(e - t, .1, 2))

@nb.njit
def match(S, free, last, gap=.5):  # the best stretch among the notes that are still free
    n = len(S); H = np.zeros((n + 1, n + 1)); B = np.zeros((n + 1, n + 1), np.int8); best = 0.; x = y = 0
    for i in range(1, n + 1):
        if not free[i - 1]: continue
        for j in range(1, last[i - 1] + 1):
            d = H[i - 1, j - 1] + S[i - 1, j - 1]; u = H[i - 1, j] - gap; l = H[i, j - 1] - gap; h = max(0., d, u, l); H[i, j] = h; B[i, j] = 0 if h == 0 else 1 if h == d else 2 if h == u else 3
            if h > best: best = h; x = i; y = j
    p = []
    while x > 0 and y > 0 and B[x, y]:
        b = B[x, y]
        if b == 1: p.append((x - 1, y - 1))
        if b != 3: x -= 1
        if b != 2: y -= 1
    return best, p[::-1]

LAG = 10, 7  # notes, seconds: nothing repeats itself sooner, or a piece of long chords would be nothing but repetitions
def again(name):
    t, p = notes(name); n = len(t); last = np.array([min(i - LAG[0], np.searchsorted(t, t[i] - LAG[1])) + 1 for i in range(n)]); F, d = looks(name, t); like = lambda q: 1.2 * (F @ F[q].T - .35) - .4 * np.minimum(abs(d[:, None] - d[q][None]), 1) + .1 * (p[:, None] == p[q][None]); free = np.ones(n, bool); src = np.full(n, -1); seg = []
    mix = lambda k: np.concatenate([np.arange(a, min(n, a + 5)) for a in np.random.default_rng(k).permutation(np.arange(0, n, 5))]); chance = np.median([match(like(mix(k)), free, last)[0] for k in range(3)]); S = like(np.arange(n))
    while True:
        b, P = match(S, free, last)
        if b < chance * .55 or len(P) < 7: break
        for i, j in P: src[i] = j
        free[P[0][0]:P[-1][0] + 1] = False; seg.append((t[P[0][0]], t[P[-1][0]], t[P[0][1]]))
    return t, src, sorted(seg), chance

def pack(src):
    s = ''; i = 0; w = lambda v: M.SIGNS[v >> 6] + M.SIGNS[v & 63]
    while i < len(src):
        k = i + 1
        while k < len(src) and src[k] == (src[k - 1] + 1 if src[i] >= 0 else -1): k += 1
        s += w(k - i) + w(int(src[i]) + 1); i = k
    return s

if __name__ == '__main__':
    for name in sys.argv[1:]:
        t, src, seg, chance = again(name); print(f"  {name if name.isalpha() else repr(name)}: '{pack(src)}',", flush=True)
        print(f"{name:14} {len(t):4} notes, {np.mean(src >= 0) * 100:.0f}% come back (chance {chance:.1f}):", ' '.join(f'{a:.0f}-{b:.0f} as {c:.0f}' for a, b, c in seg), file=sys.stderr, flush=True)
