"""Room echoes (RIR) and background sounds (music, crowd talk, fan hum, noise) made on the computer — no download.
Usage: python make_background.py <out dir> <folder with negative speech wavs> [n_rir n_background]"""
import os, sys, glob, random
import numpy as np, soundfile as sf, pyroomacoustics as pra
from scipy.signal import resample_poly
OUT, SPEECH = sys.argv[1], sys.argv[2]
N_RIR, N_BG = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (300, 1500)
SR = 16000; rng = np.random.default_rng(5); random.seed(5)
os.makedirs(f"{OUT}/rir", exist_ok=True); os.makedirs(f"{OUT}/background", exist_ok=True)
for i in range(N_RIR):
    dims = [rng.uniform(3, 9), rng.uniform(3, 8), rng.uniform(2.4, 3.6)]
    try:
        e, mo = pra.inverse_sabine(rng.uniform(0.15, 0.9), dims)
        room = pra.ShoeBox(dims, fs=SR, materials=pra.Material(e), max_order=min(mo, 14))
        room.add_source([rng.uniform(0.5, d - 0.5) for d in dims]); room.add_microphone([rng.uniform(0.5, d - 0.5) for d in dims])
        room.compute_rir(); r = np.array(room.rir[0][0]); sf.write(f"{OUT}/rir/{i}.wav", (r / np.abs(r).max()).astype(np.float32), SR)
    except Exception:
        pass
speech = glob.glob(f"{SPEECH}/*.wav")
def load(p):
    x, sr = sf.read(p, dtype="float32"); return resample_poly(x, 160, 441) if sr == 22050 else x
def colored(n, b):
    f = np.fft.rfftfreq(n); f[0] = f[1]
    y = np.fft.irfft((rng.standard_normal(len(f)) + 1j * rng.standard_normal(len(f))) / f ** (b / 2), n); return y / (y.std() + 1e-9)
def music(n):
    t = np.arange(n) / SR; y = np.zeros(n); beat = int(SR * 60 / rng.uniform(70, 140)); L = beat * int(rng.choice([1, 2]))
    for s in range(0, n, L):
        for _ in range(rng.integers(1, 4)):
            f0 = 110 * 2 ** (rng.integers(0, 36) / 12); seg = slice(s, min(n, s + L)); tt = t[seg] - t[s]
            for h in range(1, 5): y[seg] += np.exp(-tt * rng.uniform(1, 6)) * np.sin(2 * np.pi * f0 * h * tt) / h
    for s in range(0, n, beat):
        k = min(1500, n - s); y[s:s + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / 300) * 2
    return y / (y.std() + 1e-9)
def babble(n):
    y = np.zeros(n)
    for _ in range(rng.integers(3, 7)):
        c = load(random.choice(speech)); c = np.tile(c, n // max(1, len(c)) + 1)[:n]; y += np.roll(c, rng.integers(0, n)) / (c.std() + 1e-9)
    return y / (y.std() + 1e-9)
def hum(n):
    t = np.arange(n) / SR; b = rng.choice([50, 60]); return sum(np.sin(2 * np.pi * b * k * t) / k for k in range(1, 8)) + 0.3 * colored(n, 1)
for i in range(N_BG):
    n = SR * 30; k = i % 5
    y = [music, babble, lambda n: colored(n, rng.choice([0, 1, 2])), hum, lambda n: music(n) + babble(n)][k](n)
    sf.write(f"{OUT}/background/{i}.wav", (y / (np.abs(y).max() + 1e-9) * 0.9).astype(np.float32), SR)
print("done")
