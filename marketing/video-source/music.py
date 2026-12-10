"""Smooth 30 s background track: warm piano, strings that swell gradually, soft brushed drums.
Arc: gentle piano (0-2.5 s) -> strings enter (2.5-7.5) -> soft groove (7.5-20) -> smooth swell (20-25) -> warm resolve (25-30)."""
import numpy as np, sys, wave
SR = 44100
rng = np.random.default_rng(5)

def n2f(n): return 440 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11, 'Bb': 10, 'Eb': 3}
def chord(name, octave=3):
    minor = name.endswith('m'); root = NOTE[name.rstrip('m')] + 12 * (octave + 1)
    return [root, root + (3 if minor else 4), root + 7]

def lp1(x, cut):
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y
def lp2(x, cut): return lp1(lp1(x, cut), cut)

def add(buf, x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR)); x = x[: max(0, len(buf) - i)]
    if len(x) == 0 or i < 0: return
    buf[i:i + len(x), 0] += x * gain * np.sqrt(0.5 * (1 - pan)); buf[i:i + len(x), 1] += x * gain * np.sqrt(0.5 * (1 + pan))

def piano(f, dur=2.4, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (1.2 + .9 * k)) for k, a in [(1, 1), (2, .32), (3, .1), (4, .035)])
    x *= np.minimum(1, t / 0.008); rel = int(.25 * SR); x[-rel:] *= np.linspace(1, 0, rel)
    return x * vel

def strings(freqs, dur, cut=1600, att=0.9, rel=1.2):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.2 * t)
    for f in freqs:
        for det in (-.09, -.03, .03, .09):
            ph = rng.uniform(0, 1); ff = f * 2 ** (det / 12) * vib
            x += 2 * ((np.cumsum(ff) / SR + ph) % 1) - 1
    x = lp2(x / (4 * len(freqs)), cut)
    e = np.minimum(1, t / att) ** 2; r0 = int(dur * SR); e[r0:] *= np.linspace(1, 0, n - r0) ** 1.5
    return x * e

def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .02) * np.exp(-t * .9)
    rel = int(.12 * SR); x[-rel:] *= np.linspace(1, 0, rel); return x

def kick(v=1.0):
    n = int(.4 * SR); t = np.arange(n) / SR; f = 48 + 55 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * v

def brush(v=1.0):
    n = int(.3 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    nz = lp2(nz, 2600) - lp1(nz, 350)
    return nz * np.exp(-t * 11) * np.minimum(1, t / .01) * v

def shaker(v=1.0):
    n = int(.09 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    nz = lp2(nz, 4500) - lp1(nz, 1500); return nz * np.sin(np.pi * t / t[-1]) * v

def tom(f, v=1.0):
    n = int(.6 * SR); t = np.arange(n) / SR; ff = f * (1 + .25 * np.exp(-t * 20))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 5) * v

def reverb(x, secs=2.6, mix=.32):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = rng.normal(0, 1, (n, 2)) * np.exp(-t * 2.6)[:, None]
    for c in range(2): ir[:, c] = lp2(ir[:, c], 3500)
    out = np.zeros_like(x); L = len(x) + n
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:len(x)]
        out[:, c] = y / (np.max(np.abs(y)) + 1e-9) * np.max(np.abs(x[:, c]))
    return x * (1 - mix) + out * mix * 1.5

def smooth(t, a, b):  # 0 -> 1 eased between a and b
    p = np.clip((t - a) / (b - a), 0, 1); return p * p * (3 - 2 * p)

def make(prog, resolve, out, bpm=96, length=30.0, seed=5):
    global rng; rng = np.random.default_rng(seed)
    beat = 60 / bpm; bar = 4 * beat; buf = np.zeros((int(length * SR), 2))
    S1, G, B, R = 2.5, 7.5, 20.0, 25.0
    t = 0.0; b = 0
    while t < length - .05:
        inres = t >= R - .01
        name = resolve[min(int((t - R) / bar), len(resolve) - 1)] if inres else prog[b % len(prog)]
        ch = chord(name, 3); top = [n + 12 for n in ch]
        dur = min(bar, length - t)
        # strings: quiet from S1, gentle in groove, smooth swell into the resolve
        if t >= S1 - .01:
            g = .10 + .06 * smooth(t, S1, G) + .16 * smooth(t, B - 1, R) + (.04 if inres else 0)
            cut = 1800 + 1400 * smooth(t, B - 1, R)
            add(buf, strings([n2f(n) for n in (ch[0], *top)], dur, cut), t, g)
        else:
            add(buf, strings([n2f(n) for n in top], dur, 900, att=1.4), t, .06)
        # piano: broken chord + simple melody, mid register (no high sparkle)
        arp = [ch[0] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12]
        steps = 4 if t < G else 8
        for k in range(steps):
            nn = arp[k % 4]; tt = t + k * (bar / steps)
            if tt < length - .2: add(buf, piano(n2f(nn), 2.0, .55 if t < G else .38), tt, .30, -.25 if k % 2 else .2)
        mel = [ch[1] + 24, ch[2] + 24, ch[1] + 24, ch[0] + 24] if not inres else [ch[2] + 24, ch[1] + 24, ch[0] + 24, ch[0] + 24]
        if t >= S1 - .01:
            for k, nn in enumerate(mel):
                if k in (0, 2) or t >= G:
                    add(buf, piano(n2f(nn), 2.4, .5), t + k * beat, .26, .1)
        # drums
        if S1 - .01 <= t < G:
            add(buf, kick(.3 + .15 * float(smooth(t, S1, G))), t)
        if t >= G - .01:
            dens = 2 if t < B else 4 if t < R - .01 else 2
            for k in range(4):
                tt = t + k * beat
                ramp = .35 + .65 * float(smooth(tt, G, G + 5))
                if k % (4 // dens) == 0: add(buf, kick((.75 if t < B else .55 + .25 * float(smooth(tt, B, R))) * ramp), tt)
                if k in (1, 3): add(buf, brush(.32 * ramp), tt, 1, .15)
                if t < R - .01: add(buf, shaker(.06), tt + beat / 2, 1, -.35)
            add(buf, bass(n2f(ch[0] - 12), dur), t, .42 * (.4 + .6 * float(smooth(t, G, G + 5))))
        b += 1; t += bar
    # soft tom fill leading into the resolve (low pitches, gentle crescendo)
    for k in range(8):
        tt = R - bar / 2 + k * beat / 4
        add(buf, tom(110 - 7 * k, .25 + .05 * k), tt, 1, (k - 4) * .08)
    buf = reverb(buf)
    for c in range(2): buf[:, c] = lp2(buf[:, c], 9000)  # tame the highs
    fade = np.ones(len(buf)); fo = int(2.2 * SR); fade[-fo:] = np.linspace(1, 0, fo) ** 1.6
    fi = int(.2 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    buf *= fade[:, None]; buf = np.tanh(buf * 1.1) / np.tanh(1.1); buf /= np.max(np.abs(buf)) / .89
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    if sys.argv[1] == 'web': make(['Am', 'F', 'C', 'G'], ['C', 'C'], sys.argv[2], seed=11)
    else: make(['Dm', 'Bb', 'F', 'C'], ['F', 'F'], sys.argv[2], seed=23)
