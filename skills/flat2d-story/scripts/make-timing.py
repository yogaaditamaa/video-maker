#!/usr/bin/env python3
"""Buat src/timing.json dari durasi audio ASLI (ffprobe).

Pakai (dari folder project film):
    python3 <skill>/scripts/make-timing.py \
        --input src/timing-input.json --audio-dir public/audio \
        --out src/timing.json

Input (timing-input.json):
    {
      "fps": 30, "lead_frames": 24, "gap_frames": 18,
      "scene_gap_frames": 24, "hold_frames": 36,
      "scenes": {
        "S1": [{"id": "L01", "speaker": "Ari", "text": "..."}],
        "S2": [{"id": "L03", "speaker": "Ari", "text": "..."}]
      }
    }

Aturan (dari video "Gue Kira Gue Jenius" yang sudah terbukti):
  - Baris pertama tiap scene mulai lead_frames setelah scene dimulai.
  - Jeda gap_frames antar baris dalam satu scene.
  - Akhir scene = akhir baris terakhir + scene_gap_frames,
    kecuali scene terakhir + hold_frames (freeze frame penutup).
  - Durasi tiap baris = durasi MP3 asli x fps, dibulatkan. JANGAN tebak
    durasi dari jumlah kata — TTS Indonesia lebih lambat dari perkiraan
    (naskah 55 detik jadi 93,5 detik di video contoh).
"""
import argparse
import json
import math
import subprocess
import sys
from pathlib import Path


def probe_duration(path: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip():
        raise RuntimeError(f"ffprobe gagal untuk {path}: {r.stderr.strip()}")
    return float(r.stdout.strip())


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input", default="src/timing-input.json")
    ap.add_argument("--audio-dir", default="public/audio")
    ap.add_argument("--out", default="src/timing.json")
    ap.add_argument("--fps", type=int, default=None)
    args = ap.parse_args()

    cfg = json.loads(Path(args.input).read_text(encoding="utf-8"))
    fps = args.fps or cfg.get("fps", 30)
    lead = cfg.get("lead_frames", 24)
    gap = cfg.get("gap_frames", 18)
    scene_gap = cfg.get("scene_gap_frames", 24)
    hold = cfg.get("hold_frames", 36)
    audio_dir = Path(args.audio_dir)

    scenes_in = cfg["scenes"]
    if not scenes_in:
        print("timing-input.json tidak punya scene", file=sys.stderr)
        return 2

    out_scenes = {}
    cursor = 0
    total_lines = 0
    print(f"{'ID':<6}{'Speaker':<12}{'Durasi(s)':>10}{'Start':>8}{'Frames':>8}")
    for si, (scene_id, lines) in enumerate(scenes_in.items()):
        is_last = si == len(scenes_in) - 1
        scene_start = cursor
        line_start = scene_start + lead
        out_lines = []
        for line in lines:
            audio = audio_dir / f"{line['id']}.mp3"
            if not audio.exists():
                print(f"ERROR: audio tidak ada: {audio}", file=sys.stderr)
                return 2
            dur = probe_duration(audio)
            if dur <= 0:
                print(f"ERROR: durasi 0 untuk {audio}", file=sys.stderr)
                return 2
            frames = max(15, int(round(dur * fps)))
            out_lines.append({
                "id": line["id"], "speaker": line.get("speaker", ""),
                "start": line_start, "frames": frames})
            print(f"{line['id']:<6}{line.get('speaker', ''):<12}{dur:>10.2f}{line_start:>8}{frames:>8}")
            line_start += frames + gap
            total_lines += 1
        scene_end = (out_lines[-1]["start"] + out_lines[-1]["frames"]
                     + (hold if is_last else scene_gap))
        out_scenes[scene_id] = {
            "start": scene_start, "end": scene_end,
            "frames": scene_end - scene_start, "lines": out_lines}
        cursor = scene_end

    out = {"fps": fps, "scenes": out_scenes, "totalFrames": cursor}
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(out, indent=1), encoding="utf-8")
    print(f"\n{total_lines} baris, {len(out_scenes)} scene, "
          f"total {cursor} frame = {cursor / fps:.2f} detik @ {fps}fps")
    print(f"Ditulis ke {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
