"""Makes the three pieces of music for the site's player: python3 scripts/music.py
Everything is written and synthesised here (plucked strings, soft bowed strings, small bells, a stone room), so there is
nothing to license. Writes public/music/{morning,engraver,sirius}.mp3 with ffmpeg."""
import subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve

SR = 44100
N = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
def hz(note):
    return 440 * 2 ** ((N[note[:-1]] + 12 * (int(note[-1]) + 1) - 69) / 12)

def low(x, f, o=2): return sosfilt(butter(o, min(f, SR * .45), "low", fs=SR, output="sos"), x)
def high(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)

def pluck(f, dur, vel, rng, bright=1.0, decay=1.0):
    """A plucked gut string: a burst of noise going round a loop that softens it each time."""
    n = int(dur * SR)
    period = SR / f - 0.5
    P = int(period); fr = period - P
    exc = np.zeros(n)
    burst = low(rng.uniform(-1, 1, P + 2), (1400 + 5200 * vel) * bright)
    exc[:len(burst)] = burst / (np.abs(burst).max() + 1e-9)
    cut = max(1, int(P * 0.18))  # where along the string the finger is
    exc[cut:] -= 0.75 * exc[:-cut].copy()
    g = 0.5 ** (1 / (f * 0.55 * decay * (220 / f) ** 0.45 + 1))  # half life in turns of the loop
    a = np.zeros(P + 3); a[0] = 1
    for k, w in ((0, .5 * (1 - fr)), (1, .5), (2, .5 * fr)): a[P + k] -= g * w
    y = lfilter([1.0], a, exc)
    y += 0.35 * sosfilt(butter(2, [170, 330], "band", fs=SR, output="sos"), y)  # the wooden body
    y = high(y, 60)
    tail = int(.08 * SR); y[-tail:] *= np.linspace(1, 0, tail)
    return y / (np.abs(y).max() + 1e-9) * vel

def bowed(f, dur, vel, rng, voices=5, warm=1500, attack=1.4, release=2.2):
    """A few soft strings a hair out of tune with each other."""
    n = int((dur + release) * SR); t = np.arange(n) / SR
    out = np.zeros((2, n))
    for v in range(voices):
        cents = rng.normal(0, 5); rate = rng.uniform(4.4, 5.6); ph = rng.uniform(0, 6.28, 40)
        depth = 0.0022 * np.clip((t - .5) / 1.2, 0, 1)
        phase = 2 * np.pi * np.cumsum(f * 2 ** (cents / 1200) * (1 + depth * np.sin(2 * np.pi * rate * t + ph[0]))) / SR
        s = np.zeros(n)
        for h in range(1, 13):
            if f * h > 7000: break
            s += np.sin(h * phase + ph[h]) / h ** 1.25 * np.exp(-f * h / warm / 1.6)
        pan = (v + .5) / voices * .8 + .1
        out[0] += s * np.cos(pan * np.pi / 2); out[1] += s * np.sin(pan * np.pi / 2)
    env = np.clip(t / attack, 0, 1); env = env * env * (3 - 2 * env)
    r = np.clip((dur + release - t) / release, 0, 1); env *= r * r * (3 - 2 * r)
    return out / voices * env * vel

def bell(f, dur, vel):
    """A small gold tag touched by a fingernail."""
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in ((1, 1, 1.6), (2.76, .42, 3.2), (5.4, .2, 6), (8.93, .08, 11)))
    s[:60] *= np.linspace(0, 1, 60)
    return s * vel

class Room:
    def __init__(self, seconds, seed):
        self.rng = np.random.default_rng(seed)
        self.dry = np.zeros((2, int(seconds * SR))); self.wet = np.zeros_like(self.dry)
    def put(self, x, at, pan=.5, gain=1.0, send=.3):
        i = int(max(0, at) * SR)
        if x.ndim == 1: x = np.stack([x * np.cos(pan * np.pi / 2), x * np.sin(pan * np.pi / 2)])
        n = min(x.shape[1], self.dry.shape[1] - i)
        if n <= 0: return
        self.dry[:, i:i + n] += x[:, :n] * gain; self.wet[:, i:i + n] += x[:, :n] * gain * send
    def string(self, note, at, dur=4.0, vel=.6, pan=None, gain=.5, send=.35, bright=1.0, decay=1.0):
        f = hz(note)
        at += self.rng.normal(0, .009); vel = float(np.clip(vel + self.rng.normal(0, .04), .12, 1))
        self.put(pluck(f, dur, vel, self.rng, bright, decay), at, pan if pan is not None else .32 + .36 * np.clip((np.log2(f) - 6.5) / 4, 0, 1), gain, send)
    def bow(self, notes, at, dur, vel=.1, warm=1500, attack=1.4, send=.5):
        for n in notes: self.put(bowed(hz(n), dur, vel, self.rng, warm=warm, attack=attack), at, gain=1, send=send)
    def bell(self, note, at, vel=.08, pan=.6): self.put(bell(hz(note), 4, vel), at, pan, 1, .8)
    def finish(self, name, decay=2.6, wet=.55):
        n = int(decay * 1.5 * SR); t = np.arange(n) / SR
        out = self.dry.copy()
        for c in range(2):
            ir = np.zeros(n)
            noise = self.rng.normal(0, 1, n)
            for f, d in ((900, 1.0), (3200, .62), (9000, .32)):  # high notes die first, as they do between stone walls
                ir += low(noise, f, 1) * np.exp(-6.9 * t / (decay * d))
            ir[:int(.012 * SR)] = 0
            ir /= np.sqrt((ir ** 2).sum())
            out[c] += fftconvolve(high(self.wet[c], 160), ir)[:out.shape[1]] * wet
        out = high(out, 38)
        e = int(3.0 * SR); out[:, -e:] *= np.cos(np.linspace(0, np.pi / 2, e)) ** 2
        rms = np.sqrt((out ** 2).mean()); out = out / rms * 0.105  # the same loudness for all three
        out = np.tanh(out * 1.05) / 1.05
        peak = np.abs(out).max(); out *= min(1, .89 / peak)
        raw = (out.T * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-map_metadata", "-1",
                        "-c:a", "libmp3lame", "-q:a", "5", f"public/music/{name}.mp3"], input=raw, check=True)
        print(name, f"{out.shape[1] / SR:.1f} s", "rms", round(20 * np.log10(np.sqrt((out ** 2).mean())), 1), "peak", round(20 * np.log10(np.abs(out).max()), 1))

def morning():
    """D major, a slow three. A harp figure that opens like shutters, a tune above it from the second time round."""
    b = 60 / 92; bar = 3 * b
    chords = [("D2", "A2 D3 F#3 A3 E4"), ("C#2", "A2 E3 A3 C#4 E4"), ("B1", "F#2 D3 F#3 A3 D4"), ("G1", "D3 G3 B3 D4 F#4"),
              ("E2", "B2 E3 G3 B3 D4"), ("F#2", "C#3 F#3 A3 C#4 E4"), ("G1", "D3 G3 A3 B3 E4"), ("A1", "E3 A3 B3 D4 E4")]
    tune = [[("F#5", 0, 2), ("E5", 2, 1)], [("C#5", 0, 3)], [("D5", 0, 1), ("F#5", 1, 1), ("A5", 2, 1)], [("B5", 0, 2), ("A5", 2, 1)],
            [("G5", 0, 2), ("F#5", 2, 1)], [("E5", 0, 1), ("C#5", 1, 2)], [("D5", 0, 1.5), ("E5", 1.5, 1.5)], [("E5", 0, 3)]]
    late = [[("A5", 0, 2), ("F#5", 2, 1)], [("E5", 0, 2), ("A4", 2, 1)], [("B4", 0, 1), ("D5", 1, 1), ("F#5", 2, 1)], [("G5", 0, 3)],
            [("B5", 0, 1.5), ("A5", 1.5, .5), ("G5", 2, 1)], [("F#5", 0, 2), ("E5", 2, 1)], [("D5", 0, 1), ("B4", 1, 2)], [("A4", 0, 3)]]
    r = Room(5 * 8 * bar + 9, 3)
    for turn in range(5):
        for i, (bass, up) in enumerate(chords):
            t = (turn * 8 + i) * bar + .3; u = up.split()
            swell = .46 + .1 * np.sin((turn * 8 + i) / 40 * np.pi)
            r.string(bass, t, 5, swell + .12, gain=.55, decay=1.3)
            order = [0, 1, 2, 3, 4, 3] if turn % 2 == 0 else [0, 2, 1, 3, 4, 2]
            for k, j in enumerate(order):
                if turn == 0 and k == 5: continue
                r.string(u[j], t + k * b / 2, 4, swell - .06 * (k % 2), gain=.42)
            if turn in (1, 2, 3):
                for n, at, d in (tune if turn != 2 else late)[i]: r.string(n, t + at * b, 4.5, .62, gain=.5, send=.55, bright=.8, decay=1.4)
            if turn >= 1: r.bow([u[1], u[3]], t - .3, bar, .05 if turn < 4 else .035, 1300)
            if turn == 3 and i % 2 == 0: r.bell(u[4][:-1] + "6", t + 2 * b, .035)
    end = 40 * bar + .3
    for k, n in enumerate("D2 A2 D3 F#3 A3 E4 F#4 A4 D5".split()): r.string(n, end + k * .09, 7, .5, gain=.5, send=.6, decay=1.5)
    r.finish("morning")

def engraver():
    """A dorian, four in a bar. Short patient notes, like a graver tapping round the edge of a tag."""
    b = 60 / 84; bar = 4 * b
    prog = [("A1", "A3 C4 E4 G4"), ("A1", "A3 B3 E4 F#4"), ("D2", "A3 D4 F#4 A4"), ("D2", "A3 C4 F#4 A4"),
            ("F1", "A3 C4 F4 A4"), ("G1", "G3 B3 D4 G4"), ("C2", "G3 C4 E4 G4"), ("E2", "G3 B3 E4 B4")]
    call = [[("E5", 0), ("D5", 1.5), ("C5", 2), ("B4", 3)], [("A4", 0), ("B4", 1.5), ("C5", 2)], [("D5", 0), ("F#5", 1.5), ("E5", 2), ("D5", 3)], [("C5", 0), ("A4", 2)],
            [("A5", 0), ("G5", 1.5), ("F5", 2), ("E5", 3)], [("D5", 0), ("B4", 1.5), ("G4", 2)], [("E5", 0), ("G5", 1), ("C5", 2.5)], [("B4", 0), ("E5", 2)]]
    r = Room(3.5 * 8 * bar + 8, 7)
    bars = 28
    for i in range(bars):
        bass, up = prog[i % 8]; u = up.split(); t = i * bar + .3; turn = i // 8
        r.string(bass, t, 4, .68, gain=.55, decay=1.1)
        if turn: r.string(bass[:-1] + str(int(bass[-1]) + 1), t + 2.5 * b, 2, .45, gain=.42)
        for k, j in enumerate([0, 1, 2, 1, 3, 1, 2, 1]):
            if turn == 0 and i < 2 and k % 2: continue
            r.string(u[j], t + k * b / 2 + (.03 if k % 2 else 0), 1.3, .5 if k % 4 == 0 else .34, gain=.4, send=.28, bright=1.15, decay=.4)
        if turn in (1, 2):
            for n, at in call[i % 8]:
                r.string(n, t + at * b, 3.2, .62, pan=.42, gain=.5, send=.5, bright=.9, decay=1.2)
                if turn == 2: r.string(n[:-1] + str(int(n[-1]) - 1), t + at * b + .02, 3, .36, pan=.62, gain=.4, send=.5)
        if turn >= 1: r.bow([u[0], u[2]], t - .3, bar, .04 if turn == 1 else .055, 1100, 1.0)
        if i % 4 == 3: r.bell("E6" if i % 8 == 3 else "B5", t + 3.5 * b, .04, .7)
    for k, n in enumerate("A1 E2 A2 E3 A3 B3 E4 A4".split()): r.string(n, bars * bar + .3 + k * .07, 6, .5, gain=.5, send=.55, decay=1.4)
    r.finish("engraver", 2.2, .45)

def sirius():
    """E minor under a night sky, very slow. Long bowed notes, a few plucked ones, bells for the stars."""
    b = 60 / 58; bar = 4 * b
    prog = [("E2", "B2 E3 G3 B3", "F#4"), ("C2", "G2 E3 G3 B3", "E4"), ("G1", "D3 G3 B3 D4", "A4"), ("D2", "A2 F#3 A3 D4", "E4"),
            ("A1", "E3 A3 C4 E4", "G4"), ("C2", "G2 E3 G3 D4", "F#4"), ("B1", "F#2 D3 F#3 A3", "D4"), ("B1", "F#2 D#3 F#3 B3", "D#4")]
    song = [[("B4", 1, 3)], [("G4", 0, 1), ("B4", 1, 1), ("E5", 2, 2)], [("D5", 0, 3), ("B4", 3, 1)], [("A4", 0, 4)],
            [("C5", 0, 1), ("E5", 1, 2), ("G5", 3, 1)], [("F#5", 0, 2), ("E5", 2, 2)], [("D5", 0, 2), ("A4", 2, 2)], [("B4", 0, 4)]]
    r = Room(20 * bar + 9, 11)
    for i in range(20):
        bass, up, top = prog[i % 8] if i < 16 else prog[(0, 1, 2, 3)[i - 16]]
        u = up.split(); t = i * bar + .5
        r.bow([bass[:-1] + str(int(bass[-1]) + 1), u[1], u[3]], t - .5, bar, .07, 1000, 2.0, .7)
        r.string(bass, t, 7, .5, gain=.5, decay=1.8)
        for k, n in enumerate(u + ([top] if i >= 4 else [])): r.string(n, t + b * (.5 + k * .5), 6, .4, gain=.4, send=.6, decay=1.6)
        if 4 <= i < 16:
            for n, at, d in song[(i - 4) % 8]: r.string(n, t + at * b, 6, .56, gain=.5, send=.75, bright=.75, decay=1.7)
        if i % 2: r.bell(top[:-1] + "6", t + b * (2.5 if i % 4 == 1 else 3), .04, .25 if i % 4 == 1 else .78)
    for k, n in enumerate("E2 B2 E3 G3 B3 F#4 B4 E5".split()): r.string(n, 20 * bar + .5 + k * .16, 8, .45, gain=.5, send=.7, decay=1.8)
    r.finish("sirius", 3.4, .7)

if __name__ == "__main__":
    every = {"morning": morning, "engraver": engraver, "sirius": sirius}
    with ProcessPoolExecutor() as p:
        for j in [p.submit(every[n]) for n in (sys.argv[1:] or every)]: j.result()
