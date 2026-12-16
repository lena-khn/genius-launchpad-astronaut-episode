"""Original synthesized sound design for the log acting test (8 s, 24 fps clock).
Writes separate stems + a review mix into ../audio_stems.  Cue times are in local FRAMES so they
stay locked to the picture; edit CUES and re-run:  python audio_log.py
"""
import numpy as np, wave, os
from scipy.signal import resample_poly, butter, lfilter

SR, FPS, DUR = 48000, 24, 8.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'audio_stems')
rng = np.random.default_rng(3)
t_of = lambda f: f / FPS

def buf(): return np.zeros(N)
def place(dst, sig, f, gain=1.0):
    i = int(t_of(f) * SR); j = min(N, i + len(sig)); dst[i:j] += sig[:j - i] * gain
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, fc, o=2): b, a = butter(o, fc / (SR / 2)); return lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def sweep(f0, f1, dur, curve=1.0):
    n = int(dur * SR); k = np.linspace(0, 1, n) ** curve; fr = f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(fr) / SR)

# ---------- sound "instruments" ----------
def pop(pitch=1.0):          # eyelid pop
    s = sweep(950 * pitch, 330 * pitch, 0.07, 0.5) * env(int(0.07 * SR), 0.001, 0.025)
    return s + bp(rng.standard_normal(len(s)), 2000, 6000) * env(len(s), 0.0005, 0.004) * 0.3
def squelch():               # boot meets wet log
    n = int(0.25 * SR)
    thump = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 70, n)) / SR) * env(n, 0.002, 0.06)
    wet = bp(rng.standard_normal(n), 300, 1400) * env(n, 0.004, 0.05) * 0.5
    return thump + wet
def plink(f0=1100):          # ripple drop
    return sweep(f0, f0 * 1.7, 0.09, 0.6) * env(int(0.09 * SR), 0.001, 0.035) * 0.6
def tick():
    n = int(0.03 * SR); return bp(rng.standard_normal(n), 2500, 7000) * env(n, 0.0005, 0.004)
def slide(f0, f1, dur):      # slide whistle
    n = int(dur * SR); vib = 1 + 0.02 * np.sin(2 * np.pi * 7 * np.arange(n) / SR)
    fr = np.linspace(f0, f1, n) * vib; s = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    return s * np.minimum(1, np.arange(n) / (0.02 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.04 * SR)) * 0.35
def boing():
    n = int(0.45 * SR); tt = np.arange(n) / SR
    fr = 180 + 260 * (1 - np.exp(-tt * 9)) + 60 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 5)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.002, 0.16) * 0.7
def land():
    n = int(0.3 * SR); return (np.sin(2 * np.pi * np.cumsum(np.linspace(110, 55, n)) / SR) * env(n, 0.002, 0.08)
                               + lp(rng.standard_normal(n), 900) * env(n, 0.002, 0.03) * 0.5)
def pluck(freq, dur=0.5):    # Karplus–Strong pizzicato
    n = int(dur * SR); p = int(SR / freq); b = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = b[i % p]; b[i % p] = 0.5 * (b[i % p] + b[(i + 1) % p]) * 0.994
    return lp(out, 2500) * env(n, 0.001, 0.25)
def marimba(freq, dur=1.2):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 3.2) + 0.35 * np.sin(2 * np.pi * freq * 4 * tt) * np.exp(-tt * 14)) * np.minimum(1, tt / 0.003)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- stems ----------
sfx, music, amb = buf(), buf(), buf()
# ambience: soft swamp water bed + two distant friendly frog croaks; drops out for the hold (brief silence)
bed = lp(rng.standard_normal(N), 380, 2) * 0.12 + bp(rng.standard_normal(N), 600, 1800) * 0.012
tt = np.arange(N) / SR
duck = np.interp(tt * FPS, [0, 56, 62, 96, 104, 192], [1, 1, 0.08, 0.08, 1, 1])
amb += bed * duck
for f in (8,):
    n = int(0.22 * SR); c = np.sign(np.sin(2 * np.pi * 95 * np.arange(n) / SR)) * env(n, 0.01, 0.08)
    place(amb, lp(c, 700) * 0.25, f); place(amb, lp(c, 700) * 0.2, f + 7)

# picture-locked sound effects (local frames)
place(sfx, squelch(), 36, 0.9)
place(sfx, plink(1050), 38, 0.5); place(sfx, plink(1250), 46, 0.4)
place(sfx, tick(), 68, 0.35)
place(sfx, pop(1.0), 80, 0.9); place(sfx, pop(0.82), 83, 0.9)          # two offset pops
place(sfx, slide(380, 720, 0.42), 98, 0.8)                               # alarm + compress
place(sfx, boing(), 107, 0.9)                                            # spring up
place(sfx, slide(900, 420, 0.5), 116, 0.6)                               # coming down
place(sfx, land(), 128, 0.9)
place(sfx, plink(900), 109, 0.35)                                        # take-off ripple

# music: sneaky tip-toe pizzicato while he reaches, silence for the hold, warm resolution on the grin
for f, m in [(4, 67), (12, 64), (20, 67), (28, 72), (34, 71)]:
    place(music, pluck(NOTE(m)), f, 0.55)
for f, m in [(170, 72), (174, 76), (178, 79), (184, 84)]:
    place(music, marimba(NOTE(m)), f, 0.32)
place(music, marimba(NOTE(60), 1.4) * 0.6 + marimba(NOTE(64), 1.4) * 0.5, 178, 0.35)

# TEMP scratch VO (Windows speech, phoneme /æ/) — replace with the real narration
vo = buf()
raw_p = os.path.join(OUT, 'TEMP_scratch_vo_raw.wav')
with wave.open(raw_p) as w:
    sr0 = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
x = resample_poly(x, SR, sr0)
place(vo, x / np.max(np.abs(x)) * 0.8, 124)

def write(name, x, peak=None):
    if peak: x = x / max(1e-9, np.max(np.abs(x))) * peak
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    return x
sfx_all = sfx + amb
write('log_test_SFX.wav', sfx_all * 0.8)
write('log_test_MUSIC.wav', music * 0.8)
write('TEMP_log_test_VO_scratch.wav', vo)
mix = sfx_all * 0.62 + music * 0.6 + vo * 0.95
m = write('log_test_MIX_review.wav', mix, peak=0.89)
print('peak dBFS', 20 * np.log10(np.max(np.abs(m))))
