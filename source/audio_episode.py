"""Original synthesized sound for the full cartoon (intro + scenes 1-6 + end card), 113 s.
Stems: EP_NARRATION_TEMP.wav, EP_SFX.wav, EP_MUSIC.wav, EP_MIX.wav (48 kHz mono) in ../audio_stems/episode/.
All cue times are EPISODE SECONDS and match episode.js. Run:  python audio_episode.py
"""
import os, json, wave, numpy as np
from scipy.signal import resample_poly, butter, lfilter

SR, DUR = 48000, 113.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
STEMS = os.path.join(HERE, '..', 'audio_stems')
OUT = os.path.join(STEMS, 'episode'); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(42)
NARR = {'n01': 5.6, 'n02': 9.5, 'n03': 14.8, 'n04': 18.0, 'n05': 21.3, 'n06': 25.0, 'n07': 29.4, 'n08': 32.0, 'n09': 35.0, 'n10': 41.0, 'n11': 45.3, 'n12': 50.0,
        'n13': 54.8, 'n14': 57.0, 'n15': 58.25, 'n17': 63.4, 'n18': 71.0, 'n19': 77.0, 'n20': 81.8, 'n21': 85.5, 'n22': 95.0, 'n23': 98.0, 'n24': 103.3, 'n25': 104.3}

def buf(): return np.zeros(N)
def place(dst, sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > i: dst[i:j] += sig[:j - i] * g
def env(n, a=0.002, d=0.2): tt = np.arange(n) / SR; return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)
def lp(x, fc, o=2): b, a = butter(o, min(0.99, fc / (SR / 2))); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), min(0.99, hi / (SR / 2))], 'band'); return lfilter(b, a, x)
def sweep(f0, f1, dur, curve=1.0):
    n = int(dur * SR); k = np.linspace(0, 1, n) ** curve; return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * k) / SR)
def noise(dur): return rng.standard_normal(int(dur * SR))
def fade(x, a=0.02, b=0.05):
    n = len(x); e = np.ones(n); na, nb = int(a * SR), int(b * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nb: e[-nb:] = np.minimum(e[-nb:], np.linspace(1, 0, nb))
    return x * e
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def whoosh(dur, lo=300, hi=3000, up=True):
    x = noise(dur); n = len(x); out = np.zeros(n); seg = int(SR * 0.02)
    for i in range(0, n, seg):
        k = i / n; fc = lo + (hi - lo) * (k if up else 1 - k)
        out[i:i + seg] = bp(x[i:i + seg] if i == 0 else x[max(0, i - seg):i + seg], max(60, fc * 0.6), fc * 1.4)[-len(x[i:i + seg]):]
    return fade(out * np.sin(np.linspace(0, np.pi, n)) * 0.6, 0.01, 0.05)
def click(): n = int(0.05 * SR); return bp(noise(0.05), 1500, 6000) * env(n, 0.0005, 0.006) + sweep(1800, 900, 0.05) * env(n, 0.0005, 0.01) * 0.5
def marimba(f, dur=1.2):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.2) + 0.35 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt * 14)) * np.minimum(1, tt / 0.003)
def glock(f, dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2) * np.minimum(1, tt / 0.002)
def pluck(f, dur=0.6, bright=2500):
    n = int(dur * SR); p = max(2, int(SR / f)); b = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = b[i % p]; b[i % p] = 0.5 * (b[i % p] + b[(i + 1) % p]) * 0.996
    return lp(out, bright) * env(n, 0.001, dur * 0.45)
def bass(f, dur=0.35):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env(n, 0.004, dur * 0.5)
def crunch(big=1.0):
    out = np.zeros(int(0.45 * SR))
    for k in range(int(5 + 4 * big)):
        i = int(rng.uniform(0, 0.25) * SR); n = int(0.03 * SR)
        out[i:i + n] += bp(noise(0.03), 1200, 7000) * env(n, 0.0005, 0.01) * rng.uniform(0.5, 1)
    n = int(0.2 * SR); out[:n] += sweep(160, 70, 0.2) * env(n, 0.001, 0.05) * 0.8 * big
    return out
def boing():
    n = int(0.45 * SR); tt = np.arange(n) / SR
    fr = 180 + 260 * (1 - np.exp(-tt * 9)) + 60 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 5)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.002, 0.16) * 0.7
def plop(): n = int(0.25 * SR); return sweep(420, 120, 0.25, 0.5) * env(n, 0.002, 0.06) + lp(noise(0.25), 800) * env(n, 0.002, 0.03) * 0.4
def thud(): n = int(0.3 * SR); return sweep(110, 50, 0.3) * env(n, 0.002, 0.08) + lp(noise(0.3), 700) * env(n, 0.002, 0.03) * 0.5
def pop(p=1.0): n = int(0.07 * SR); return sweep(950 * p, 330 * p, 0.07, 0.5) * env(n, 0.001, 0.025)
def plink(f0=1100): n = int(0.09 * SR); return sweep(f0, f0 * 1.7, 0.09, 0.6) * env(n, 0.001, 0.035) * 0.6
def slide(f0, f1, dur):
    n = int(dur * SR); fr = np.linspace(f0, f1, n) * (1 + 0.02 * np.sin(2 * np.pi * 7 * np.arange(n) / SR))
    return fade(np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.35, 0.02, 0.05)
def splash():
    n = int(1.4 * SR); x = noise(1.4)
    s = bp(x, 300, 5000) * env(n, 0.005, 0.35) + lp(noise(1.4), 400) * env(n, 0.002, 0.25) * 1.2 + sweep(90, 40, 1.4) * env(n, 0.002, 0.2)
    for k in range(10):
        i = int(rng.uniform(0.2, 1.2) * SR); m = int(0.08 * SR); s[i:i + m] += plink(rng.uniform(700, 1600))[:len(s[i:i + m])] * 0.6
    return s * 0.8
def tick(): n = int(0.02 * SR); return bp(noise(0.02), 3000, 9000) * env(n, 0.0003, 0.004)

# ---------- SFX timeline ----------
sfx = buf()
place(sfx, whoosh(1.5, 300, 2600), 1.2, 0.55)
place(sfx, thud(), 2.7, 0.33); place(sfx, marimba(NOTE(55), 0.8), 2.7, 0.28)
place(sfx, whoosh(0.8, 2000, 300, up=False), 4.35, 0.5)
hum = lp(noise(9.6), 140) * 0.5 + np.sin(2 * np.pi * 55 * np.arange(int(9.6 * SR)) / SR) * 0.05
place(sfx, fade(hum, 0.5, 0.6), 5.0, 0.5)
place(sfx, whoosh(2.0, 300, 2200), 5.5, 0.5)
place(sfx, crunch(0.7), 11.95, 0.55)
for k in range(2): place(sfx, lp(crunch(0.3), 2500), 12.3 + k * 0.72, 0.2)
for tt in np.arange(16.6, 17.6, 0.12): place(sfx, lp(tick(), 5000), tt, 0.1)
for tt in np.arange(17.9, 20.5, 0.11): place(sfx, lp(tick(), 5000), tt, 0.1)
tr = sweep(2600, 3000, 2.2) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * np.arange(int(2.2 * SR)) / SR))
place(sfx, fade(tr * 0.12, 0.2, 0.3), 21.3)
place(sfx, slide(900, 1300, 0.25), 23.6, 0.25)
place(sfx, whoosh(0.6, 3000, 400, up=False), 27.56, 0.8)
place(sfx, whoosh(2.1, 400, 1800) + whoosh(2.1, 1800, 400, up=False), 29.4, 0.45)
place(sfx, slide(1400, 300, 2.2), 31.65, 0.6)
place(sfx, splash(), 33.9, 0.6); place(sfx, boing(), 34.05, 0.5); place(sfx, whoosh(1.0, 600, 2400), 34.0, 0.35); place(sfx, plop(), 35.2, 0.9)
for k in range(4): place(sfx, glock(NOTE(88 + (k % 3) * 4)) * env(int(1.6 * SR), 0.001, 0.2), 36.0 + k * 0.4, 0.06)
for k in range(10): place(sfx, bp(noise(0.12), 600, 2500) * env(int(0.12 * SR), 0.01, 0.04), 45.6 + k * 0.2, 0.08)   # head scratch
# log scene (approved test cues, re-timed by the time-warp in episode.js)
WARP = [[54.6, 0], [57.9, 79], [59.45, 79.6], [60.2, 95], [61.5, 96], [62.0, 106], [62.4, 116], [62.9, 128], [66.0, 159], [67.2, 160], [68.4, 178], [70.6, 191]]
def lk(key): return float(np.interp(key, [k for _, k in WARP], [t for t, _ in WARP]))
place(sfx, thud(), lk(36), 0.6); place(sfx, plink(1050), lk(38), 0.5); place(sfx, plink(1250), lk(46), 0.4); place(sfx, tick(), lk(68), 0.35)
place(sfx, pop(1.0), lk(80), 0.9); place(sfx, pop(0.82), lk(83), 0.9)
place(sfx, slide(380, 720, 0.42), lk(98), 0.6); place(sfx, boing(), lk(107), 0.8); place(sfx, plink(900), lk(109), 0.35); place(sfx, slide(900, 420, 0.5), lk(116), 0.5); place(sfx, thud(), lk(128), 0.8)

# ride
place(sfx, boing(), 70.7, 0.6); place(sfx, plop(), 71.6, 0.6)
lap = lp(noise(DUR), 500) * 0.035; sfx += lap
t = 77.2
while t < 95.0:
    v = 0 if t < 78.4 else min(950, 260 * (t - 78.4) / 3.0) if t < 81.4 else min(950, 260 + 690 * (t - 81.4) / 3.2)
    if t > 92.8: v = 950 * max(0, 1 - (t - 92.8) / 2.2)
    place(sfx, plink(rng.uniform(500, 900)), t, 0.18); place(sfx, bp(noise(0.1), 500, 3000) * env(int(0.1 * SR), 0.003, 0.03) * 0.6, t, 0.18)
    t += 1 / (1.6 + v / 220)
rush = bp(noise(17.0), 300, 3000)
spd = np.interp(np.arange(len(rush)) / SR + 78.4, [78.4, 81.4, 84.6, 92.8, 95.0], [0, 0.3, 1, 1, 0])
place(sfx, rush * spd * 0.12, 78.4)
wind = bp(noise(7.5), 400, 1400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * np.arange(int(7.5 * SR)) / SR))
place(sfx, fade(wind * 0.14, 0.2, 0.4), 85.3)
pt_ = np.arange(int(11.0 * SR)) / SR; putt = np.sign(np.sin(2 * np.pi * 14 * pt_)) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * pt_))
place(sfx, fade(lp(putt, 300) * 0.05, 0.4, 1.0), 81.8)
place(sfx, slide(300, 520, 0.4) * 0.6, 96.0, 0.4)
place(sfx, boing(), 98.2, 0.6); place(sfx, thud(), 99.3, 0.5)
for k in range(6): place(sfx, tick(), 100.0 + k * 0.13, 0.3)
place(sfx, pop(1.2), 100.9, 0.6); place(sfx, whoosh(0.3, 800, 2000), 102.8, 0.4)
place(sfx, crunch(1.2), 103.12, 0.8)

# end card v3: the big a, then apple / astronaut / alligator / ant pop in one after another (EC in episode.js)
place(sfx, whoosh(0.5, 400, 1600), 106.8, 0.25)
for k, n_ in enumerate([72, 76, 79, 84]): place(sfx, glock(NOTE(n_)), 107.05 + k * 0.08, 0.3)
for k, tp in enumerate((107.75, 108.3, 108.85, 109.4)):
    place(sfx, pop(1.0 + 0.08 * k), tp, 0.6); place(sfx, plink(1300 + 120 * k), tp + 0.22, 0.25)

# ---------- MUSIC (original) ----------
mus = buf()
def chord_plucks(t0, t1, bpm, prog, base=60, gain=0.35, bass_on=True):
    beat = 60 / bpm; t = t0; i = 0
    while t < t1:
        root = prog[(i // 4) % len(prog)]
        notes = [base + root, base + root + 4 if root not in (9,) else base + root + 3, base + root + 7]
        if i % 2 == 0: place(mus, pluck(NOTE(notes[(i // 2) % 3] + 12), 0.5), t, gain)
        if bass_on and i % 4 == 0: place(mus, bass(NOTE(base - 24 + root), beat * 1.5), t, gain * 1.2)
        t += beat / 2; i += 1
for k, n_ in enumerate([67, 72, 76, 79]): place(mus, marimba(NOTE(n_)), 3.2 + k * 0.12, 0.25)
chord_plucks(5.0, 26.8, 96, [0, 9, 5, 7], gain=0.28)               # gentle space tune (C Am F G)
chord_plucks(28.4, 31.6, 140, [5, 7, 4, 9], gain=0.25, bass_on=False)
for k, n_ in enumerate([79, 76, 72, 67, 64, 60]): place(mus, marimba(NOTE(n_), 0.6), 31.7 + k * 0.33, 0.25)
chord_plucks(35.6, 44.6, 92, [0, 5, 7, 0], gain=0.2)
for k, (tt, n_) in enumerate([(54.7, 67), (55.0, 64), (55.3, 67), (55.6, 72), (55.85, 71)]): place(mus, pluck(NOTE(n_), 0.5), tt, 0.45)   # tiptoe
for k, n_ in enumerate([72, 76, 79, 84]): place(mus, marimba(NOTE(n_)), 63.8 + k * 0.18, 0.28)
place(mus, marimba(NOTE(60), 2.0) + marimba(NOTE(64), 2.0), 64.5, 0.25)
chord_plucks(66.0, 70.4, 92, [0, 5], gain=0.16)
chord_plucks(72.0, 78.4, 112, [0, 5, 7, 0], gain=0.22)
chord_plucks(78.4, 85.2, 128, [0, 9, 5, 7], gain=0.28)
chord_plucks(85.2, 93.0, 138, [0, 9, 5, 7], gain=0.3)
chord_plucks(93.0, 96.0, 112, [5, 7], gain=0.2)
chord_plucks(96.0, 103.2, 96, [0, 5, 7, 0], gain=0.16)
for k, n_ in enumerate([72, 76, 79, 84, 88]): place(mus, marimba(NOTE(n_)), 104.4 + k * 0.14, 0.3)
place(mus, marimba(NOTE(60), 2.2) + marimba(NOTE(67), 2.2), 105.1, 0.3)
for k, n_ in enumerate([60, 64, 67, 72]): place(mus, marimba(NOTE(n_), 2.5), 109.7 + k * 0.1, 0.22)
place(mus, marimba(NOTE(48), 3.0) + marimba(NOTE(55), 3.0) + marimba(NOTE(60), 3.0) + marimba(NOTE(64), 3.0), 110.2, 0.25)

# ---------- NARRATION (TEMP) ----------
nar = buf()
for k, t0 in NARR.items():
    with wave.open(os.path.join(STEMS, 'TEMP_narration', k + '.wav')) as w:
        sr0 = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
    place(nar, resample_poly(x, SR, sr0) * 0.9, t0)

ELEVEN = os.path.join(STEMS, '..', 'audio_stems', 'ELEVENLABS_alligator.wav')
if os.path.exists(os.path.join(STEMS, 'ELEVENLABS_alligator.wav')):
    with wave.open(os.path.join(STEMS, 'ELEVENLABS_alligator.wav')) as w:
        sr0 = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
    place(nar, resample_poly(x, SR, sr0) * 0.95, 60.33)

# duck music under narration (and silence before the ACHOO release / during the log hold)
envn = lp(np.abs(nar), 6); duck = 1 - 0.55 * np.clip(envn / 0.05, 0, 1)
tt = np.arange(N) / SR
hole = np.interp(tt, [26.6, 26.9, 28.3, 28.6, 57.0, 57.3, 61.0, 61.4], [1, 0, 0, 1, 1, 0.15, 0.15, 1])
hole = np.where((tt < 26.6) | (tt > 61.4) | ((tt > 28.6) & (tt < 57.0)), 1, hole)
mus *= duck * hole

def write(name, x, peak=None):
    if peak: x = x / max(1e-9, np.max(np.abs(x))) * peak
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    return x
write('EP_NARRATION_TEMP.wav', nar); write('EP_SFX.wav', sfx * 0.7); write('EP_MUSIC.wav', mus * 0.7)
m = write('EP_MIX.wav', nar * 1.0 + sfx * 0.42 + mus * 0.28, peak=0.7)
print('mix peak dBFS', round(20 * np.log10(np.max(np.abs(m))), 2), 'duration', N / SR)
