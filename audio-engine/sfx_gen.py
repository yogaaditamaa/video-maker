"""
Shared audio engine: generate starter synthesized SFX files in Asset/sfx/
so the Clip Editor has clean baseline sound effects ready out-of-the-box.
Users can replace or add their own .mp3 / .wav files in Asset/sfx/ anytime.

Run from repo root:
  python audio-engine/sfx_gen.py
"""
import math
import struct
import wave
import random
from pathlib import Path

SFX_DIR = Path("Asset") / "sfx"
SAMPLE_RATE = 44100


def write_wav(path: Path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            clamped = max(-1.0, min(1.0, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))


def gen_pop():
    """Punchy UI / text pop sound (0.14s)."""
    dur = 0.14
    n = int(SAMPLE_RATE * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 320.0 + 780.0 * math.exp(-t * 38.0)
        env = math.exp(-t * 28.0) * min(1.0, t / 0.005)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        out.append(0.85 * env * math.sin(phase))
    return out


def gen_boom():
    """Deep cinematic / vine-style sub bass boom (0.95s)."""
    dur = 0.95
    n = int(SAMPLE_RATE * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 42.0 + 115.0 * math.exp(-t * 14.0)
        env = math.exp(-t * 3.8) * min(1.0, t / 0.008)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        val = math.sin(phase) + 0.35 * math.sin(2.0 * phase) * math.exp(-t * 9.0)
        # Soft saturation for punch
        val = math.tanh(val * 1.4)
        out.append(0.9 * env * val)
    return out


def gen_whoosh():
    """Fast transition whoosh (0.38s)."""
    dur = 0.38
    n = int(SAMPLE_RATE * dur)
    out = []
    rng = random.Random(42)
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Bell envelope peaking around 0.16s
        env = math.sin(math.pi * (t / dur)) ** 1.6
        # Simple low-pass filter sweeping up then down
        alpha = 0.04 + 0.28 * math.sin(math.pi * (t / dur))
        noise = rng.uniform(-1.0, 1.0)
        prev = prev + alpha * (noise - prev)
        out.append(0.85 * env * prev * 2.2)
    return out


def gen_ding():
    """Crisp highlight / correct answer ding (0.65s)."""
    dur = 0.65
    n = int(SAMPLE_RATE * dur)
    out = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 6.5) * min(1.0, t / 0.004)
        val = (
            0.65 * math.sin(2.0 * math.pi * 1046.5 * t)
            + 0.25 * math.sin(2.0 * math.pi * 2093.0 * t)
            + 0.10 * math.sin(2.0 * math.pi * 3136.0 * t)
        )
        out.append(0.8 * env * val)
    return out


def gen_riser():
    """Short tension riser for cinematic reveal (1.2s)."""
    dur = 1.2
    n = int(SAMPLE_RATE * dur)
    out = []
    rng = random.Random(99)
    phase = 0.0
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        progress = t / dur
        freq = 110.0 * (4.5 ** progress)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = (progress ** 2.2) * (1.0 if progress < 0.96 else max(0.0, (1.0 - progress) / 0.04))
        noise = rng.uniform(-1.0, 1.0)
        alpha = 0.03 + 0.35 * progress
        prev = prev + alpha * (noise - prev)
        val = 0.5 * math.sin(phase) + 0.6 * prev
        out.append(0.85 * env * val)
    return out


def gen_record_scratch():
    """Comedic quick freeze / record scratch sting (0.32s)."""
    dur = 0.32
    n = int(SAMPLE_RATE * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        progress = t / dur
        # Rapid pitch wobble downward
        freq = 900.0 - 700.0 * progress + 260.0 * math.sin(2.0 * math.pi * 18.0 * t)
        freq = max(90.0, freq)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = math.sin(math.pi * progress) ** 0.7
        val = math.tanh(2.2 * math.sin(phase))
        out.append(0.75 * env * val)
    return out


def main():
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    catalog = {
        "pop.wav": gen_pop,
        "boom.wav": gen_boom,
        "whoosh.wav": gen_whoosh,
        "ding.wav": gen_ding,
        "riser.wav": gen_riser,
        "record_scratch.wav": gen_record_scratch,
    }
    for filename, fn in catalog.items():
        target = SFX_DIR / filename
        if not target.exists():
            write_wav(target, fn())
            print(f"[CREATED] {target}")
        else:
            print(f"[EXISTS]  {target}")


if __name__ == "__main__":
    main()
