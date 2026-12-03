"""Make the ROSE wake word clips with Piper (English LibriTTS-R voices, 900+ speakers).
Positives: "Rose", "Hey/Oh Rose" and Bengali-style "রোজ / ও রোজ" (given as sounds, so the voices say it the Bangla way).
Negatives: sound-alike English + Bangla words and thousands of random English + Bangla sentences (never "রোজ").
Usage: python gen_clips.py <piper-sample-generator dir> <libritts .pt model> <out dir> [scale]
Writes <out>/positive_train, positive_test, negative_train, negative_test (the folders openWakeWord's train.py reads)."""
import os, re, sys, random, uuid
GEN, MODEL, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SCALE = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
sys.path.insert(0, GEN); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glob
import soundfile as sf
import torch
from scipy.signal import resample_poly
from piper_sample_generator.__main__ import generate_samples
from piper.phonemize_espeak import EspeakPhonemizer
from wordfreq import top_n_list
from texts import POS_TEXT, POS_PHON, NEG_EN_NEAR, NEG_BN_NEAR, NEG_EN, NEG_BN

BS = 64 if torch.cuda.is_available() else 4
if not torch.cuda.is_available(): torch.set_num_threads(1)
random.seed(3)

_E = EspeakPhonemizer()
def bn_ph(t): return " ".join("".join(x) for x in _E.phonemize("bn", t))

def run(folder, texts, n, phon=False):
    n = int(n * SCALE); d = os.path.join(OUT, folder); os.makedirs(d, exist_ok=True)
    print(folder, n, "clips", flush=True)
    generate_samples(text=texts, output_dir=d, model=MODEL, max_samples=n, batch_size=BS,
                     file_names=[uuid.uuid4().hex + ".wav" for _ in range(n)],
                     slerp_weights=(0.3, 0.5, 0.7), length_scales=(0.8, 0.95, 1.1, 1.3),
                     noise_scales=(0.5, 0.667, 0.9), noise_scale_ws=(0.6, 0.8, 1.0), phoneme_input=phon)
    for f in glob.glob(os.path.join(d, "*.wav")):  # openWakeWord needs 16 kHz clips
        x, sr = sf.read(f, dtype="float32")
        if sr != 16000:
            sf.write(f, resample_poly(x, 160, 441) if sr == 22050 else resample_poly(x, 16000, sr), 16000, subtype="PCM_16")

bad = re.compile(r"রোজ|রোস|ros|roz|rows|roes|rose", re.I)
def rand_sents(lang, n):
    W = [w for w in top_n_list(lang, 5000) if not bad.search(w) and w.isalpha()]
    return [" ".join(random.choice(W) for _ in range(random.randint(3, 9))) for _ in range(n)]

for part, k in (("train", 1.0), ("test", 0.1)):
    run(f"positive_{part}", POS_TEXT, 15000 * k)
    run(f"positive_{part}", POS_PHON, 15000 * k, phon=True)
    run(f"negative_{part}", NEG_EN_NEAR + NEG_EN, 5000 * k)
    run(f"negative_{part}", [bn_ph(t) for t in NEG_BN_NEAR + NEG_BN], 5000 * k, phon=True)
    run(f"negative_{part}", [s.capitalize() + "." for s in rand_sents("en", 3000)], 10000 * k)
    run(f"negative_{part}", [bn_ph(s) for s in rand_sents("bn", 3000)], 10000 * k, phon=True)
print("done")
