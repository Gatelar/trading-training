"""Synthétise la bande-son de la vidéo, calée image par image sur src/timing.json.

Beat électro minimal à 120 BPM, tick par bougie, whoosh aux transitions,
clic sur LONG, alerte quand le prix frôle le stop, ding sur le take-profit.

    python make_audio.py   ->  public/audio.wav
"""
import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).parent
T = json.loads((ROOT / "src" / "timing.json").read_text(encoding="utf-8"))
SR = 48000
FPS = T["fps"]
N = int(T["duration"] / FPS * SR) + SR  # une seconde de queue, coupée à la fin
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))


def at(frame):
    return int(round(frame / FPS * SR))


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def place(sig, frame, gain=1.0, pan=0.0):
    i = at(frame)
    sig = sig[: max(0, N - i)]
    left, right = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    mix[i : i + len(sig), 0] += sig * gain * left * 1.41
    mix[i : i + len(sig), 1] += sig * gain * right * 1.41


def lowpass(x, cutoff):
    """Passe-bas un pôle, cutoff scalaire ou tableau (balayage)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k in range(len(x)):
        acc = (1 - a[k]) * x[k] + a[k] * acc
        y[k] = acc
    return y


def kick(dur=0.32):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    click = rng.standard_normal(n) * np.exp(-t / 0.004) * 0.25
    return (np.sin(ph) + click) * env(n, 0.001, 0.16)


def hat(dur=0.05):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 7000)
    return noise * env(n, 0.0005, 0.018)


def tone(freq, dur, decay, attack=0.001, partials=((1, 1.0),)):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(amp * np.sin(2 * np.pi * freq * r * t) * np.exp(-t / (decay / r**0.5)) for r, amp in partials)
    return s * np.clip(t / attack, 0, 1)


def whoosh(dur=0.5, rise=0.6):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    shape = np.where(t < rise, (t / rise) ** 2, ((1 - t) / (1 - rise)) ** 1.5)
    cutoff = 400 + 5200 * shape
    return lowpass(rng.standard_normal(n), cutoff) * shape * 1.6


# --- Beat : kick sur les temps, charleston à contretemps, basse en sidechain ----
beat = 15  # 120 BPM à 30 i/s = un temps toutes les 15 images
for f in range(T["beatStart"], T["beatEnd"], beat):
    place(kick(), f, 0.8)
    place(hat(), f + beat / 2, 0.22, pan=0.25)
    if (f - T["beatStart"]) % (beat * 2) == beat:
        place(hat(0.09), f, 0.12, pan=-0.25)

bass_notes = [55.0, 55.0, 43.65, 49.0]  # La, La, Fa, Sol : une mesure chacune
s0, s1 = at(T["beatStart"]), at(T["beatEnd"])
t = np.arange(s1 - s0) / SR
bar = int(4 * beat / FPS * SR)
freq = np.array([bass_notes[(k // bar) % 4] for k in range(s1 - s0)])
ph = 2 * np.pi * np.cumsum(freq) / SR
bass = 0.7 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sign(np.sin(ph))
pump = 1 - 0.85 * np.exp(-((np.arange(s1 - s0) % int(beat / FPS * SR)) / SR) / 0.09)
fade = np.clip((np.arange(s1 - s0)) / (0.05 * SR), 0, 1) * np.clip((s1 - s0 - np.arange(s1 - s0)) / (0.08 * SR), 0, 1)
mix[s0:s1, :] += (lowpass(bass, 600) * pump * fade * 0.32)[:, None]

# --- Intro : montée de tension jusqu'au slam ----------------------------------
riser_n = at(T["slam"])
tr = np.linspace(0, 1, riser_n)
riser = lowpass(rng.standard_normal(riser_n), 200 + 3000 * tr**2) * tr**2 * 0.35
mix[:riser_n, :] += riser[:, None]
place(kick(0.6), T["slam"], 1.0)
place(lowpass(rng.standard_normal(int(0.4 * SR)), 1800) * env(int(0.4 * SR), 0.001, 0.09), T["slam"], 0.6)

# --- Ticks des bougies ----------------------------------------------------------
n_hist, n_fut = 28, 18
for i in range(n_hist):
    place(tone(2600 + 18 * i, 0.04, 0.012), T["histStart"] + i * T["histStep"], 0.13, pan=-0.6 + 1.2 * i / n_hist)
for j in range(n_fut):
    place(tone(2200 + 30 * j, 0.04, 0.012), T["futStart"] + j * T["futStep"], 0.11, pan=-0.2 + 0.8 * j / n_fut)

# --- Transitions -----------------------------------------------------------------
for f in (T["shot2"] - 6, T["shot3"] - 6, T["shot4"] - 6, T["collapse"] - 4):
    place(whoosh(0.5), f, 0.5)

# --- Décision ----------------------------------------------------------------------
place(tone(1200, 0.06, 0.015) + tone(600, 0.06, 0.02), T["tap"], 0.35)  # clic sur LONG
place(tone(330, 0.12, 0.04, partials=((1, 1), (2, 0.4))), T["sl"], 0.3, pan=-0.3)  # pose du stop
place(tone(880, 0.12, 0.04, partials=((1, 1), (2, 0.4))), T["tp"], 0.3, pan=0.3)  # pose de l'objectif
for k, f in enumerate(range(T["rStart"], T["rEnd"], 2)):  # compteur R
    place(tone(900 + 60 * k, 0.03, 0.008), f, 0.08)

# --- Reveal : le prix frôle le stop, puis touche l'objectif ------------------------
brush = round(T["futStart"] + T["brushIdx"] * T["futStep"] + 3)
alarm = tone(98, 0.35, 0.12, partials=((1, 1), (1.06, 0.8), (3, 0.2)))
place(alarm, brush, 0.55)
bell = tone(1318.5, 1.6, 0.55, partials=((1, 1.0), (2.0, 0.45), (2.76, 0.3), (5.4, 0.12)))
place(bell, T["tpHit"], 0.42)
place(tone(659.25, 1.2, 0.5), T["tpHit"], 0.18)

# --- Niveaux et logo ------------------------------------------------------------------
for i in range(3):
    place(tone(520 * 1.26**i, 0.15, 0.05, partials=((1, 1), (2, 0.3))), T["cardsIn"] + i * T["cardStep"], 0.25)
place(kick(0.8), T["wordmark"], 0.9)
for fq, g in ((220, 0.22), (277.2, 0.16), (329.6, 0.16), (440, 0.1)):
    place(tone(fq, 1.8, 0.7, attack=0.01, partials=((1, 1), (2, 0.25))), T["wordmark"], g)

# --- CTA : un ding discret quand le bouton apparaît ---------------------------------
place(tone(1046.5, 0.6, 0.2, partials=((1, 1), (2, 0.3))), T["cta"], 0.22, pan=0.1)

# --- Sortie --------------------------------------------------------------------------
out = mix[: at(T["duration"])]
tail = int(0.4 * SR)
out[-tail:] *= np.linspace(1, 0, tail)[:, None]
out = np.tanh(out * 1.1) / np.tanh(1.1)
out *= 0.89 / np.max(np.abs(out))
pcm = (out * 32767).astype(np.int16)
(ROOT / "public").mkdir(exist_ok=True)
with wave.open(str(ROOT / "public" / "audio.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"public/audio.wav : {len(pcm) / SR:.2f} s")
