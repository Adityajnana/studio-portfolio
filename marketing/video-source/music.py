"""Synthesises a 30 s background track: fragile intro -> tension -> groove -> build -> resolve."""
import numpy as np, sys, wave
SR = 44100
rng = np.random.default_rng(7)

def n2f(n): return 440 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def chord(name, octave=4):
    minor = name.endswith('m'); root = NOTE[name.rstrip('m')] + 12 * (octave + 1)
    return [root, root + (3 if minor else 4), root + 7]

def env(n, a, d, s=0.0, r=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / d))
    if r: rel = int(r * SR); e[-rel:] *= np.linspace(1, 0, rel) if rel < n else 1
    return e

def lowpass(x, cut):
    """One-pole low-pass; cut may be an array (Hz per sample)."""
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y

def add(buf, x, t, gain=1.0, pan=0.0):
    i = int(t * SR); x = x[: max(0, len(buf) - i)]
    if len(x) == 0: return
    buf[i:i + len(x), 0] += x * gain * np.sqrt(0.5 * (1 - pan)); buf[i:i + len(x), 1] += x * gain * np.sqrt(0.5 * (1 + pan))

def piano(f, dur, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + k * 1.2)) for k, a in [(1, 1), (2, .45 * bright), (3, .18 * bright), (4, .08 * bright)])
    return x * np.minimum(1, t / 0.004)

def pad(freqs, dur, cut=1200, warm=False):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ph = rng.uniform(0, 1); ff = f * 2 ** (det / 12)
            saw = 2 * ((ff * t + ph) % 1) - 1
            x += saw if not warm else (saw * .5 + np.sin(2 * np.pi * ff * t))
    x = lowpass(x / (3 * len(freqs)), cut)
    return x * env(n, 0.6, 99, 1, r=0.5)

def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(n, .005, .35, .5, r=.05)

def kick(soft=False):
    n = int(.45 * SR); t = np.arange(n) / SR; f = 45 + 80 * np.exp(-t * 28)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (7 if soft else 9))
    return x + (0 if soft else 0.2 * rng.normal(0, 1, n) * np.exp(-t * 200))

def snare():
    n = int(.25 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    nz = nz - lowpass(nz, 1500)
    return .7 * nz * np.exp(-t * 18) + .4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)

def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    nz = nz - lowpass(nz, 7000); return nz * np.exp(-t * (14 if open_ else 70))

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    cut = 300 * (40 ** (t / dur)); x = lowpass(nz, cut) * (t / dur) ** 1.6
    f = 200 * (4 ** (t / dur)); x += .25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / dur) ** 2
    return x

def impact():
    n = int(2.5 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    return lowpass(nz, 900) * np.exp(-t * 2.2) * .8 + np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.5)

def reverb(x, secs=2.2, mix=.28):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = rng.normal(0, 1, (n, 2)) * np.exp(-t * 3.2)[:, None]; ir[:, 0] = lowpass(ir[:, 0], 5000); ir[:, 1] = lowpass(ir[:, 1], 5000)
    out = np.zeros_like(x); L = len(x) + n
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:len(x)]
        out[:, c] = y / np.max(np.abs(y) + 1e-9) * np.max(np.abs(x[:, c]))
    return x * (1 - mix) + out * mix * 1.6

def make(prog, resolve, out, bpm=96, length=30.0, warm=False, arp_oct=5, seed=7):
    global rng; rng = np.random.default_rng(seed)
    beat = 60 / bpm; bar = 4 * beat; buf = np.zeros((int(length * SR), 2))
    B1, BUILD, DROP = 2.5, 20.0, 25.0  # scene marks
    nbars = int(round(length / bar))
    for b in range(nbars):
        t0 = b * bar; name = prog[b % len(prog)] if t0 < DROP else resolve[min(int((t0 - DROP) / bar * 2), len(resolve) - 1)]
        ch = chord(name, 3)
        # pad (always), brighter as it goes
        cut = 700 if t0 < 7.5 else 1400 if t0 < BUILD else 2600
        if t0 < DROP: add(buf, pad([n2f(n) for n in ch], bar + .4, cut, warm), t0, .32 if t0 < 7.5 else .17 if t0 < BUILD else .14 + .14 * (t0 - BUILD) / (DROP - BUILD))
        # piano: sparse in intro, arpeggio in groove
        if t0 < 7.5:
            for k, nn in enumerate([ch[0] + 12, ch[2] + 12, ch[1] + 24]):
                add(buf, piano(n2f(nn), 2.2), t0 + k * beat * 1.0, .32, (k - 1) * .3)
        elif t0 < DROP:
            pat = [0, 1, 2, 1, 2, 3, 2, 1]; notes = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24]
            for k in range(8):
                add(buf, piano(n2f(notes[pat[k]] + 12 * (arp_oct - 5)), .6, 1.3), t0 + k * beat / 2, .13 if t0 < BUILD else .08, .4 if k % 2 else -.4)
        # heartbeat in tension section
        if B1 <= t0 < 7.5:
            for k in (0, 2): add(buf, kick(True), t0 + k * beat, .38); add(buf, kick(True), t0 + k * beat + .22, .24)
        # groove
        if 7.5 <= t0 < BUILD:
            for k in range(4):
                add(buf, kick(), t0 + k * beat, .5)
                if k in (1, 3): add(buf, snare(), t0 + k * beat, .22)
                add(buf, hat(), t0 + k * beat + beat / 2, .11, .3)
            for k, nn in enumerate([ch[0] - 12, ch[0] - 12, ch[0] - 12, ch[2] - 12]):
                add(buf, bass(n2f(nn), beat * .9), t0 + k * beat, .27)
        # build: snare roll accelerating, kick every beat, bass held
        if BUILD <= t0 < DROP:
            add(buf, bass(n2f(ch[0] - 12), bar), t0, .3)
            for k in range(4): tt = t0 + k * beat; add(buf, kick(), tt, .25 + .45 * (tt - BUILD) / (DROP - BUILD))
    # snare roll 20 -> 25
    t = BUILD
    while t < DROP - .02:
        frac = (t - BUILD) / (DROP - BUILD); step = beat / (1 if frac < .25 else 2 if frac < .5 else 4 if frac < .8 else 8)
        add(buf, snare(), t, .12 + .3 * frac); t += step
    add(buf, riser(DROP - BUILD), BUILD, .6)
    a, b2 = int((DROP - .32) * SR), int(DROP * SR); buf[a:b2] *= np.linspace(1, .05, b2 - a)[:, None]  # a breath before the release
    # resolve
    add(buf, impact(), DROP, .8)
    rch = [chord(c, 3) for c in resolve]
    seg = (length - DROP) / len(rch)
    for i, ch in enumerate(rch):
        t0 = DROP + i * seg
        add(buf, pad([n2f(n) for n in ch] + [n2f(ch[0] + 12)], seg + .8, 3000, warm), t0, .3)
        for k, nn in enumerate([ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[0] + 36]):
            add(buf, piano(n2f(nn), 2.5, 1.6), t0 + k * .12, .2, (k - 1.5) * .3)
        add(buf, bass(n2f(ch[0] - 12), seg), t0, .35)
        for k in range(int(seg / beat)):
            add(buf, kick(True), t0 + k * beat, .45); add(buf, hat(k % 2 == 1), t0 + k * beat + beat / 2, .12, -.3)
    buf = reverb(buf)
    # sidechain-ish duck & master
    fade = np.ones(len(buf)); fo = int(1.6 * SR); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
    fi = int(.15 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    buf *= fade[:, None]; buf = np.tanh(buf * 1.4) / np.tanh(1.4); buf /= np.max(np.abs(buf)) / .89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    which = sys.argv[1]
    if which == 'web': make(['Am', 'F', 'C', 'G'], ['F', 'G', 'C', 'C'], sys.argv[2], arp_oct=5, seed=11)
    else: make(['Dm', 'Bb', 'F', 'C'], ['Bb', 'C', 'F', 'F'], sys.argv[2], warm=True, arp_oct=5, seed=23)
