"""Align kata naskah (timing-input.json, teks benar) ke timestamp kata Whisper.
Whisper sering salah dengar kata ("Kleptor", "zong") dan menggabung angka
("tujuh ratus sembilan puluh" -> "798"). Jadi: timestamp diambil dari
Whisper, teks diambil dari naskah, disejajarkan dengan difflib.
Blok replace (mis. angka gabungan) dibagi rata dalam rentang waktunya.
Output: src/words.json {L01: [{w, f0, f1}, ...]} frame video absolut 30fps.

Pakai (dari folder project film):
    python3 <skill>/scripts/align_words.py --app-dir .

Butuh faster-whisper (model 'base', bahasa 'id'). Kalau tidak ada di
python sistem, script mencoba venv clipper (--venv) sebagai fallback.
Di Windows: install faster-whisper sendiri atau jalankan script ini di VM.
"""
import argparse
import difflib
import json
import re
import sys
from pathlib import Path


def load_whisper(venv: str | None):
    try:
        from faster_whisper import WhisperModel
        return WhisperModel
    except ImportError:
        if not venv:
            raise
        sys.path.insert(0, venv)
        from faster_whisper import WhisperModel
        return WhisperModel


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--app-dir", default=".",
                    help="folder project film (berisi src/timing.json, src/timing-input.json, public/audio)")
    ap.add_argument("--venv", default=None,
                    help="path site-packages venv yang berisi faster-whisper (fallback kalau tidak ada di python sistem)")
    ap.add_argument("--model", default="base")
    args = ap.parse_args()

    WhisperModel = load_whisper(args.venv)
    base = Path(args.app_dir)
    timing = json.loads((base / "src" / "timing.json").read_text(encoding="utf-8"))
    tinput = json.loads((base / "src" / "timing-input.json").read_text(encoding="utf-8"))

    texts = {}
    for s in tinput["scenes"].values():
        for ln in s:
            texts[ln["id"]] = ln["text"]

    starts = {}
    for s in timing["scenes"].values():
        for ln in s["lines"]:
            starts[ln["id"]] = ln["start"]

    def norm(w: str) -> str:
        return re.sub(r"[^a-z0-9%]", "", w.lower())

    def script_words(text: str):
        return [w.strip("—") for w in re.split(r"\s+", text) if w.strip("—")]

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    out = {}
    for lid in sorted(texts):
        audio = str(base / "public" / "audio" / f"{lid}.mp3")
        segments, _ = model.transcribe(audio, language="id", word_timestamps=True)
        wtokens = []  # (text, f0, f1)
        for seg in segments:
            for w in (seg.words or []):
                wtokens.append((
                    w.word.strip(),
                    starts[lid] + round(w.start * 30),
                    starts[lid] + round(w.end * 30),
                ))
        sw = script_words(texts[lid])
        sm = difflib.SequenceMatcher(a=[norm(w) for w in sw], b=[norm(t[0]) for t in wtokens], autojunk=False)
        aligned = []
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    aligned.append({"w": sw[i1 + k], "f0": wtokens[j1 + k][1], "f1": wtokens[j1 + k][2]})
            elif tag in ("replace", "insert"):
                # kata naskah tanpa pasangan 1:1 — bagi rata rentang waktu blok Whisper
                if j2 > j1:
                    f0, f1 = wtokens[j1][1], wtokens[j2 - 1][2]
                elif aligned:
                    f0 = f1 = aligned[-1]["f1"] + 2
                else:
                    f0 = f1 = starts[lid] + 24
                n = i2 - i1
                span = max(1, f1 - f0)
                for k in range(n):
                    a = f0 + round(span * k / n)
                    b = f0 + round(span * (k + 1) / n)
                    aligned.append({"w": sw[i1 + k], "f0": a, "f1": max(b, a + 1)})
            # tag == "delete": token Whisper ekstra — buang
        out[lid] = aligned
        print(f"{lid}: {len(sw)} kata naskah -> {len(aligned)} ter-align | "
              f"caption: {' '.join(a['w'] for a in aligned)[:110]}")

    (base / "src" / "words.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("OK -> src/words.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
