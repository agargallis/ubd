# Synthesizes the reel's UI sounds (whoosh, pop, tick, chime) into a stereo WAV.
# Usage: python3 sfx.py cues.json duration out.wav
# cues.json: [{"t": seconds, "kind": "whoosh" | "pop" | "tick" | "chime" | "bell", "pitch": optional ratio}]
import json
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def env(n, attack, release):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / release)


def lowpass(x, cutoff):
    # one-pole low-pass with a cutoff that may change per sample
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(dur=0.75):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sweep = 250 + 1700 * np.sin(np.pi * t) ** 1.5  # filter opens and closes
    soft = lowpass(lowpass(lowpass(noise, sweep), sweep), sweep * 1.3)  # steep roll-off: air, not hiss
    body = soft - lowpass(soft, 120)
    shape = np.sin(np.pi * np.clip(t * 1.15, 0, 1)) ** 2
    mono = body * shape * 3.2
    pan = 1 - t  # from right to left, like the swipe
    return np.stack([mono * (0.35 + 0.65 * (1 - pan)), mono * (0.35 + 0.65 * pan)], 1)


def pop(pitch=1.0):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = 620 * pitch * (1 + 0.6 * np.exp(-t / 0.012))
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = (np.sin(phase) + 0.25 * np.sin(2 * phase)) * env(n, 0.002, 0.055)
    click = rng.standard_normal(n) * env(n, 0.0005, 0.003) * 0.25
    mono = (tone + click) * 0.55
    return np.stack([mono, mono], 1)


def tick(pitch=1.0):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    mono = np.sin(2 * np.pi * 1300 * pitch * t) * env(n, 0.001, 0.018) * 0.32
    return np.stack([mono, mono], 1)


def chime(pitch=1.0, length=1.6, level=0.42):
    n = int(length * SR)
    t = np.arange(n) / SR
    base = 1046.5 * pitch  # C6
    mono = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 0.9), (1.26, 0.55, 0.7), (1.5, 0.45, 0.6), (2.0, 0.25, 0.4), (2.76, 0.12, 0.25)]:
        mono += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t / dec)
    mono *= env(n, 0.004, 10) * level / 2.4
    l = mono
    r = np.concatenate([np.zeros(int(0.012 * SR)), mono])[:n]  # a touch of width
    return np.stack([l, r], 1)


def glock(pitch=1.0):
    # glockenspiel: bright bar partials, quick decay
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    base = 784 * pitch  # G5
    mono = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 0.55), (2.76, 0.32, 0.16), (5.4, 0.12, 0.06)]:
        mono += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t / dec)
    mono *= env(n, 0.002, 10) * 0.3
    return np.stack([mono, np.concatenate([np.zeros(int(0.01 * SR)), mono])[:n]], 1)


def jingle(length=1.4):
    # sleigh bells: a shimmer of tiny metallic hits
    n = int(length * SR)
    out = np.zeros((n, 2))
    for k in range(38):
        start = int((k / 38) ** 1.3 * (length - 0.3) * SR)
        m = int(0.18 * SR)
        t = np.arange(m) / SR
        f = 3800 + rng.random() * 2600
        hit = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.47 * t)) * np.exp(-t / 0.035)
        hit += rng.standard_normal(m) * np.exp(-t / 0.006) * 0.4
        g = 0.09 * (1 - k / 44)
        pan = rng.random()
        out[start:start + m, 0] += hit * g * (0.4 + 0.6 * pan)
        out[start:start + m, 1] += hit * g * (0.4 + 0.6 * (1 - pan))
    return out


def click():
    # mouse click: two tiny plastic clicks
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    c = rng.standard_normal(n) * env(n, 0.0003, 0.004)
    c = c - lowpass(c, 900)
    c2 = np.concatenate([np.zeros(int(0.045 * SR)), c * 0.6])[:n]
    mono = (c + c2) * 0.5 + np.sin(2 * np.pi * 2100 * t) * env(n, 0.0005, 0.006) * 0.2
    return np.stack([mono, mono], 1)


def firework():
    # soft thump, then a crackle that spreads in stereo
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (55 + 40 * np.exp(-t / 0.05)) * t) * env(n, 0.003, 0.22) * 0.9
    air = lowpass(rng.standard_normal(n), 900) * env(n, 0.002, 0.3) * 1.2
    out = np.stack([thump + air, thump + air], 1)
    for k in range(70):
        start = int((0.18 + (rng.random() ** 1.6) * 1.5) * SR)
        m = int(0.03 * SR)
        hit = rng.standard_normal(m) * np.exp(-np.arange(m) / (0.003 * SR))
        hit = hit - lowpass(hit, 2500)
        g = 0.22 * (1 - (start / SR) / 2.0)
        pan = rng.random()
        out[start:start + m, 0] += hit * g * (0.3 + 0.7 * pan)
        out[start:start + m, 1] += hit * g * (0.3 + 0.7 * (1 - pan))
    return out * 0.7


def musicbox(pitch=1.0):
    # music-box tine: clear fundamental, a faint metallic overtone, long ring
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    base = 523.25 * pitch  # C5
    mono = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 1.1), (2, 0.18, 0.5), (5.95, 0.07, 0.07)]:
        mono += amp * np.sin(2 * np.pi * base * ratio * t) * np.exp(-t / dec)
    mono *= env(n, 0.0015, 10) * 0.32
    d = int(0.008 * SR)
    return np.stack([mono, np.concatenate([np.zeros(d), mono])[:n]], 1)


def ignite():
    # a soft flame "fwoomp"
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    body = lowpass(lowpass(noise, 700), 700) * env(n, 0.04, 0.16) * 2.2
    return np.stack([body, body], 1) * 0.5


def cut():
    # knife through soft cake: a short muffled scrape
    n = int(0.42 * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    body = lowpass(lowpass(noise, 1400), 1800) - lowpass(noise, 200) * 0.3
    shape = np.sin(np.pi * t) ** 1.5
    mono = body * shape * 0.9
    return np.stack([mono, mono], 1)


def coin():
    # a gold coin: bright inharmonic ring, then two little bounces
    n = int(1.8 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for start, g in [(0, 1), (0.16, 0.5), (0.27, 0.28)]:
        i = int(start * SR)
        tt = t[: n - i]
        hit = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d)
                  for f, a, d in [(2637, 1, 0.5), (3951, 0.6, 0.35), (5588, 0.35, 0.2), (7040, 0.2, 0.1)])
        out[i:] += hit * env(len(tt), 0.0005, 10) * g
    mono = out * 0.22
    return np.stack([mono, np.concatenate([np.zeros(int(0.006 * SR)), mono])[:n]], 1)


def notify():
    # a soft two-note message chime (our own, rising a fifth)
    out = np.zeros((int(1.4 * SR), 2))
    for start, f in [(0, 1318.5), (0.13, 1975.5)]:
        n = int(1.1 * SR)
        t = np.arange(n) / SR
        tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.08)) * np.exp(-t / 0.32)
        tone *= env(n, 0.003, 10) * 0.35
        i = int(start * SR)
        out[i:i + n, 0] += tone[: len(out) - i]
        out[i:i + n, 1] += tone[: len(out) - i]
    return out


def wind(length=10.5):
    # soft winter air: slow-moving filtered noise
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2))
    cut = 380 + 220 * np.sin(2 * np.pi * 0.11 * t) + 120 * np.sin(2 * np.pi * 0.27 * t + 1)
    out = np.stack([lowpass(lowpass(noise[:, c], cut), cut) for c in range(2)], 1)
    fade = np.clip(t / 1.5, 0, 1) * np.clip((length - t) / 1.5, 0, 1)
    return out * fade[:, None] * 0.55


def filament(pitch=1.0):
    # a tiny warm "tink" of a bulb coming on
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    click = rng.standard_normal(n) * env(n, 0.0004, 0.004)
    click = click - lowpass(click, 1800)
    tone = np.sin(2 * np.pi * 2300 * pitch * t) * env(n, 0.001, 0.03) * 0.25
    hum = np.sin(2 * np.pi * 120 * t) * env(n, 0.002, 0.05) * 0.12
    mono = (click * 0.45 + tone + hum) * 0.7
    return np.stack([mono, mono], 1)


def pad(length=4.5):
    # warm major-ninth chord that swells in and fades
    n = int(length * SR)
    t = np.arange(n) / SR
    chord = [130.81, 196.0, 261.63, 329.63, 392.0, 587.33]  # C3 G3 C4 E4 G4 D5
    l = np.zeros(n)
    r = np.zeros(n)
    for k, f in enumerate(chord):
        for det, side in [(-0.6, 0), (0.6, 1)]:
            w = np.sin(2 * np.pi * (f + det) * t + k) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * t)
            (l if side == 0 else r)[:] += w / (1 + k * 0.35)
    shape = np.clip(t / 0.9, 0, 1) ** 2 * np.exp(-np.maximum(t - 1.2, 0) / 1.4)
    out = np.stack([lowpass(l, 1800), lowpass(r, 1800)], 1) * shape[:, None] * 0.09
    return out


def shimmer(length=2.2):
    # airy high sparkle that rises and dissolves
    n = int(length * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for k in range(26):
        f = 2400 * 2 ** (rng.random() * 1.6)
        start = int(rng.random() ** 1.5 * (length - 0.6) * SR)
        m = int(0.6 * SR)
        tt = np.arange(m) / SR
        s = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.18) * env(m, 0.01, 10) * 0.05
        pan = rng.random()
        out[start:start + m, 0] += s * pan
        out[start:start + m, 1] += s * (1 - pan)
    return out


def pluck(f, length=1.6):
    # Karplus-Strong string: a harp-like pluck
    n = int(length * SR)
    period = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, period)
    out = np.zeros(n)
    for i in range(n):
        j = i % period
        out[i] = buf[j]
        buf[j] = 0.996 * 0.5 * (buf[j] + buf[(j + 1) % period])
    return out * env(n, 0.002, 10)


def harp(pitch=1.0):
    notes = [0, 2, 4, 7, 9, 12, 14, 16, 19]  # pentatonic run up
    length = 2.8
    n = int(length * SR)
    out = np.zeros((n, 2))
    for k, semi in enumerate(notes):
        s = pluck(261.63 * pitch * 2 ** (semi / 12)) * 0.32
        i = int(k * 0.085 * SR)
        m = min(len(s), n - i)
        pan = k / (len(notes) - 1)
        out[i:i + m, 0] += s[:m] * (1 - 0.5 * pan)
        out[i:i + m, 1] += s[:m] * (0.5 + 0.5 * pan)
    return out


def key(pitch=1.0):
    # one keyboard key: short filtered click with a tiny body
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n) * env(n, 0.0005, 0.012)
    click = noise - lowpass(noise, 1500 * pitch)
    body = np.sin(2 * np.pi * 180 * pitch * t) * env(n, 0.001, 0.02) * 0.35
    mono = (click * 0.5 + body) * 0.6
    return np.stack([mono, mono], 1)


def buzz(length=0.55):
    # wrong-answer buzzer: two detuned square-ish tones with a thump
    n = int(length * SR)
    t = np.arange(n) / SR
    tone = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116.5 * t)) * 0.5
    tone = lowpass(tone, 900) * env(n, 0.005, 0.35) * 0.22
    thump = np.sin(2 * np.pi * 60 * t) * np.exp(-t / 0.08) * 0.5
    mono = tone + thump
    return np.stack([mono, mono], 1)


def ding(pitch=1.0):
    # clean success ding: two bright partials, long tail
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    f = 1318.5 * pitch
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.5)
    s = s * env(n, 0.002, 10) * 0.3
    return np.stack([s * 0.95, s], 1)


def thud(pitch=1.0):
    # heavy, dry hit for a word landing: falling sine + soft transient
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    f = (95 * pitch) * np.exp(-t / 0.18) + 42 * pitch
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.22)
    noise = rng.standard_normal(n) * env(n, 0.0005, 0.02)
    trans = lowpass(noise, 2500) * 0.6
    mono = (body * 0.8 + trans) * 0.55
    return np.stack([mono, mono], 1)


KINDS = {
    'thud': lambda c: thud(c.get('pitch', 1)),
    'key': lambda c: key(c.get('pitch', 1)),
    'buzz': lambda c: buzz(),
    'ding': lambda c: ding(c.get('pitch', 1)),
    'wind': lambda c: wind(),
    'filament': lambda c: filament(c.get('pitch', 1)),
    'pad': lambda c: pad(),
    'shimmer': lambda c: shimmer(),
    'harp': lambda c: harp(c.get('pitch', 1)),
    'notify': lambda c: notify(),
    'cut': lambda c: cut(),
    'coin': lambda c: coin(),
    'musicbox': lambda c: musicbox(c.get('pitch', 1)),
    'ignite': lambda c: ignite(),
    'click': lambda c: click(),
    'firework': lambda c: firework(),
    'glock': lambda c: glock(c.get('pitch', 1)),
    'jingle': lambda c: jingle(),
    'whoosh': lambda c: whoosh(),
    'pop': lambda c: pop(c.get('pitch', 1)),
    'tick': lambda c: tick(c.get('pitch', 1)),
    'chime': lambda c: chime(c.get('pitch', 1)),
    'bell': lambda c: chime(c.get('pitch', 1) * 0.75, 2.2, 0.32),
}


def load_voice(rel):
    import os
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', rel)
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return np.stack([x, x], 1)


def main():
    cues = json.load(open(sys.argv[1]))
    duration = float(sys.argv[2])
    out = np.zeros((int(duration * SR) + SR, 2))
    voice = np.zeros_like(out)
    for c in cues:
        if c['kind'] == 'voice':
            v = load_voice(c['file']) * c.get('gain', 1)
            i = int(c['t'] * SR)
            voice[i:i + len(v)] += v[: len(voice) - i]
            continue
        s = KINDS[c['kind']](c) * c.get('gain', 1)
        i = int(c['t'] * SR)
        if i < 0:
            s, i = s[-i:], 0
        out[i:i + len(s)] += s[: len(out) - i]
    # small room: two quiet echoes
    for delay, g in [(0.083, 0.18), (0.157, 0.1)]:
        d = int(delay * SR)
        out[d:] += out[:-d] * g
    out = out[: int(duration * SR)]
    peak = np.abs(out).max() or 1
    out = out / peak * 10 ** (-4 / 20)
    if np.abs(voice).max() > 0:
        # voice-over on top: effects sit lower and dip further while someone speaks
        voice = voice[: len(out)]
        lvl = np.abs(voice[:, 0])
        k = int(0.05 * SR)
        lvl = np.convolve(lvl, np.ones(k) / k, 'same')
        duck = 1 - 0.45 * np.clip(lvl / 0.05, 0, 1)
        k2 = int(0.15 * SR)
        duck = np.convolve(duck, np.ones(k2) / k2, 'same')
        out = out * 0.42 * duck[:, None] + voice
        peak = np.abs(out).max() or 1
        if peak > 10 ** (-1.5 / 20):
            out = out / peak * 10 ** (-1.5 / 20)
    pcm = (out * 32767).astype('<i2')
    with wave.open(sys.argv[3], 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


main()
