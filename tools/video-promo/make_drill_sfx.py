"""Synthétise les 4 micro-sons des 3-Second Drills et leur tapis ambiant (aucune musique).

    python make_drill_sfx.py  ->  public/drills/sfx/{tick,click,win,loss,ambient}.wav

Le placement dans le temps est fait par Remotion (src/drills/Drill.tsx), à partir
de la timeline de chaque scénario : ces fichiers ne dépendent d'aucune vidéo.
Niveaux volontairement bas : interface haut de gamme, jamais agressive.
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path(__file__).parent / "public" / "drills" / "sfx"
rng = np.random.default_rng(11)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def env(t, attack, decay):
    return np.clip(t / max(attack, 1e-5), 0, 1) * np.exp(-t / decay)


def lowpass(x, cutoff):
    """Passe-bas un pôle."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k in range(len(x)):
        acc = (1 - a) * x[k] + a * acc
        y[k] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def delayed(sig, seconds, length):
    out = np.zeros(length)
    i = int(seconds * SR)
    out[i : i + len(sig)] = sig[: max(0, length - i)]
    return out


def finish(sig, peak):
    """Fondu de sortie de 3 ms, normalisation au pic voulu (0..1)."""
    fade = min(len(sig), int(0.003 * SR))
    sig = sig.copy()
    sig[-fade:] *= np.linspace(1, 0, fade)
    return sig / np.max(np.abs(sig)) * peak


def tick():
    """Tick sec de cockpit : transitoire filtré + court ton à 1,75 kHz."""
    t = t_axis(0.07)
    body = np.sin(2 * np.pi * 1750 * t) * env(t, 0.0005, 0.010) * 0.6
    ping = np.sin(2 * np.pi * 3500 * t) * env(t, 0.0003, 0.004) * 0.25
    snap = highpass(rng.standard_normal(len(t)), 2500) * env(t, 0.0002, 0.0025) * 0.5
    return finish(body + ping + snap, 0.22)


def click():
    """Clic mécanique propre : appui sourd puis verrou net 18 ms plus tard."""
    t = t_axis(0.15)
    n = len(t)
    press = np.sin(2 * np.pi * 150 * t) * env(t, 0.001, 0.020) * 0.7
    press += lowpass(rng.standard_normal(n), 1200) * env(t, 0.0003, 0.006) * 0.6
    tl = t_axis(0.12)
    latch = highpass(rng.standard_normal(len(tl)), 3000) * env(tl, 0.0002, 0.003) * 0.8
    latch += np.sin(2 * np.pi * 2600 * tl) * env(tl, 0.0003, 0.006) * 0.35
    return finish(press + delayed(latch, 0.018, n), 0.32)


def bell(t, f0, decay):
    """Cloche douce : partiels légèrement inharmoniques, les aigus meurent vite."""
    partials = [(1.0, 1.0, 1.0), (2.0, 0.32, 0.55), (3.01, 0.12, 0.32), (4.18, 0.05, 0.18)]
    return sum(
        amp * np.sin(2 * np.pi * f0 * ratio * t) * env(t, 0.003, decay * k)
        for ratio, amp, k in partials
    )


def win():
    """Ding grave et élégant : ré puis la (quinte) 70 ms plus tard."""
    t = t_axis(1.8)
    n = len(t)
    sig = bell(t, 293.66, 1.0)
    sig += delayed(bell(t_axis(1.7), 440.0, 0.85) * 0.45, 0.07, n)
    sig = lowpass(sig, 5000)
    return finish(sig, 0.30)


def loss():
    """Choc sourd et mat : chute de 150 à 80 Hz, saturation douce pour rester
    audible sur un haut-parleur de téléphone, pas de queue."""
    t = t_axis(0.7)
    n = len(t)
    f = 80 + 70 * np.exp(-t / 0.05)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.002, 0.16)
    tock = np.sin(2 * np.pi * 260 * t) * env(t, 0.001, 0.035) * 0.25
    dust = lowpass(rng.standard_normal(n), 400) * env(t, 0.001, 0.05) * 0.6
    sig = np.tanh(1.6 * (thud + tock + dust)) / np.tanh(1.6)
    return finish(lowpass(sig, 1800), 0.42)


AMBIENT_SECONDS = 24  # plus long que la vidéo la plus longue (21 s) : aucune boucle
AMBIENT_RMS_DB = -30  # tapis à peine perceptible, sous les micro-sons


def ambient():
    """Drone « cockpit » : 55 Hz + 82,5 Hz (quinte) et un souffle de bruit rose
    sous 200 Hz. Ni mélodie ni rythme ; seule une respiration très lente (±8 %,
    cycle de 14 s) évite l'effet de son figé. Les fondus d'entrée et de sortie
    sont faits dans Remotion, sur la durée réelle de chaque vidéo."""
    t = t_axis(AMBIENT_SECONDS)
    n = len(t)
    drone = np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.5 * t + 0.7)

    # Bruit rose (1/f en puissance) coupé en douceur au-dessus de 200 Hz, par FFT.
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    shape = np.zeros_like(f)
    shape[1:] = 1 / np.sqrt(f[1:])
    shape *= 1 / (1 + (f / 200) ** 4)
    shape[f < 20] = 0
    noise = np.fft.irfft(spec * shape, n)
    noise *= 0.3 * np.sqrt(np.mean(drone**2)) / np.sqrt(np.mean(noise**2))

    sig = (drone + noise) * (1 + 0.08 * np.sin(2 * np.pi * t / 14))
    return sig / np.sqrt(np.mean(sig**2)) * 10 ** (AMBIENT_RMS_DB / 20)


def write(name, sig):
    OUT.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(sig, -1, 1) * 32767).astype("<i2")
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    print(f"{name:6s} {len(sig) / SR:.2f} s  pic {np.max(np.abs(sig)):.2f}  -> {OUT / (name + '.wav')}")


if __name__ == "__main__":
    write("tick", tick())
    write("click", click())
    write("win", win())
    write("loss", loss())
    write("ambient", ambient())
