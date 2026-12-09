"""
Extract still frames from a source video at given timestamps.

QA pre-render visual check (render-once pipeline): verify face/product framing,
black frames, and UI Safe Zone from stills instead of rendering a draft video.

Usage (from repo root):
  python scripts/extract_stills.py --video projects/<slug>/source/clip.mp4 \\
      --timestamps 3,12.5,47 --out projects/<slug>/working/stills/
  python scripts/extract_stills.py --video clip.mp4 --timestamps 00:01:03,00:02:10 --out stills/
"""
import argparse
import os
import shutil
import subprocess
from pathlib import Path


def _resolve_bin(env_key: str, exe_name: str) -> str:
    """Resolve an external binary without drive-letter paths.

    Order: $ENV_VAR -> PATH (shutil.which) -> tools/ffmpeg/bin/ (repo-relative) -> bare name.
    """
    env_val = os.environ.get(env_key)
    if env_val and Path(env_val).exists():
        return env_val
    found = shutil.which(exe_name)
    if found:
        return found
    bundled_name = exe_name if os.name != "nt" or exe_name.lower().endswith(".exe") else exe_name + ".exe"
    bundled = Path("tools") / "ffmpeg" / "bin" / bundled_name
    if bundled.exists():
        return str(bundled)
    return exe_name


FFMPEG_BIN = _resolve_bin("FFMPEG_BIN", "ffmpeg")


def parse_timestamp(value: str) -> float:
    """Accept seconds (12.5) or MM:SS / HH:MM:SS."""
    value = value.strip()
    if ":" not in value:
        return float(value)
    parts = [float(p) for p in value.split(":")]
    total = 0.0
    for part in parts:
        total = total * 60.0 + part
    return total


def main():
    parser = argparse.ArgumentParser(description="Extract still frames at given timestamps.")
    parser.add_argument("--video", required=True, help="Path to source video")
    parser.add_argument("--timestamps", required=True,
                        help="Comma-separated timestamps (seconds or MM:SS), e.g. 3,12.5,47")
    parser.add_argument("--out", required=True, help="Output directory for still JPGs")
    args = parser.parse_args()

    video = Path(args.video)
    if not video.exists():
        raise SystemExit(f"[ERROR] Video not found: {video}")
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    timestamps = [parse_timestamp(t) for t in args.timestamps.split(",") if t.strip()]
    for idx, ts in enumerate(timestamps, 1):
        target = out_dir / f"still_{idx:02d}_{ts:g}s.jpg"
        cmd = [FFMPEG_BIN, "-y", "-v", "error", "-ss", str(ts), "-i", str(video),
               "-frames:v", "1", "-q:v", "2", str(target)]
        result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if result.returncode != 0 or not target.exists():
            print(f"[WARN] Failed at {ts}s: {result.stderr.strip()[-300:]}")
            continue
        print(f"[OK] {target}")

    print(f"Done: {len(timestamps)} timestamp(s) -> {out_dir}")


if __name__ == "__main__":
    main()
