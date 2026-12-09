#!/usr/bin/env python3
"""QA ringan untuk video final (tanpa GPU).

Cek: ffprobe (1080x1920, 30fps, ada audio AAC), frame hitam / putih /
beku (>= 12 frame identik), "pop" (lompatan 1 frame di tengah shot),
loudness audio (ebur128), dan lembar kontak 6 frame.

Pakai:
    python3 <skill>/scripts/qa.py <video.mp4> <outdir> [src/timing.json]
    python3 <skill>/scripts/qa.py out/film.mp4 out/qa src/timing.json

Hasil: outdir/qa.json + outdir/sheet.jpg. Keluar 0 kalau PASS, 1 kalau FAIL.
Butuh: ffmpeg, ffprobe, python3 + numpy. Tanpa GPU, tanpa Three.js.
"""
import json
import os
import subprocess
import sys

import numpy as np


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def ffprobe_json(video):
    r = run(["ffprobe", "-v", "error", "-show_streams", "-show_format",
             "-of", "json", video])
    if r.returncode != 0:
        raise RuntimeError(f"ffprobe gagal: {r.stderr.strip()}")
    return json.loads(r.stdout)


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    video, outdir = sys.argv[1], sys.argv[2]
    timing_path = sys.argv[3] if len(sys.argv) > 3 else None
    if not os.path.exists(video):
        print(f"ERROR: video tidak ada: {video}", file=sys.stderr)
        return 2
    os.makedirs(outdir, exist_ok=True)

    probe = ffprobe_json(video)
    vstreams = [s for s in probe["streams"] if s["codec_type"] == "video"]
    astreams = [s for s in probe["streams"] if s["codec_type"] == "audio"]
    v = vstreams[0] if vstreams else {}
    a = astreams[0] if astreams else {}
    fps_num, fps_den = (int(x) for x in v.get("r_frame_rate", "30/1").split("/"))
    fps = fps_num / fps_den if fps_den else 30
    duration = float(probe["format"].get("duration", 0))
    checks = {
        "width_1080": int(v.get("width", 0)) == 1080,
        "height_1920": int(v.get("height", 0)) == 1920,
        "fps_30": abs(fps - 30) < 0.1,
        "video_codec_h264": v.get("codec_name") == "h264",
        "has_audio": bool(astreams),
        "audio_codec_aac": a.get("codec_name") == "aac",
    }
    checks["format_ok"] = all(checks.values())

    # Durasi vs timing.json (kalau ada): toleransi 1 detik.
    timing_note = "tanpa timing.json"
    if timing_path and os.path.exists(timing_path):
        total = json.load(open(timing_path))["totalFrames"]
        expected = total / 30
        checks["duration_matches_timing"] = abs(duration - expected) <= 1.0
        timing_note = (f"timing.json {total} frame = {expected:.2f}s, "
                       f"video {duration:.2f}s")
    else:
        checks["duration_matches_timing"] = True

    # Cut yang direncanakan = awal tiap scene, supaya tidak dilaporkan "pop".
    cuts = set()
    if timing_path and os.path.exists(timing_path):
        for s in json.load(open(timing_path))["scenes"].values():
            cuts.add(int(s["start"]))

    # Decode frame kecil (180x320, portrait) ke grayscale. Resolusi 90x160
    # TERLALU kecil untuk animasi 2D: gerakan idle (bob 2-3px di 1080px)
    # jadi sub-pixel dan tidak terdeteksi — semua jeda antar dialog
    # dilaporkan "beku" padahal video bergerak (ditemukan di test 3 Des 2026).
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", "scale=180:320",
         "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 320, 180).astype(np.float32) / 255.0
    n = len(fr)
    mean = fr.mean((1, 2))
    diff = np.r_[0, np.abs(np.diff(fr, axis=0)).mean((1, 2))]
    # Cek beku: bandingkan frame f dengan f-6 (jendela 0,2 detik), bukan
    # frame berurutan. Animasi 2D bergerak pelan saat idle (bob sinus) —
    # perubahan per frame-nya di bawah ambang, tapi dalam 0,2 detik pasti
    # ada perubahan. Kalau f dan f-6 tetap identik 12 jendela berturut-turut
    # (~0,6 detik), shot itu benar-benar beku. Untuk animasi 2D, cek
    # jendela 6 frame yang setara (gerakan idle 2D terlalu pelan untuk
    # cek per frame).
    near_cut = lambda f: any(abs(f - c) <= 2 for c in cuts)
    issues = []
    for f in range(n):
        if mean[f] < 0.04:
            issues.append([f, "hitam", round(float(mean[f]), 3)])
        if mean[f] > 0.95:
            issues.append([f, "putih", round(float(mean[f]), 3)])
        if f > 0 and 0.09 < diff[f] <= 0.22 and not near_cut(f):
            issues.append([f, "pop", round(float(diff[f]), 3)])
    diff6 = np.zeros(n, dtype=np.float32)
    for f in range(6, n):
        diff6[f] = np.abs(fr[f] - fr[f - 6]).mean()
    run_len = 0
    for f in range(6, n):
        run_len = run_len + 1 if diff6[f] < 0.0008 else 0
        if run_len == 12:
            issues.append([f - 11, "beku>=12", None])

    lo = run(["ffmpeg", "-hide_banner", "-i", video,
              "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    loudness = lo[lo.rfind("Summary:"):] if "Summary:" in lo else "tanpa audio"

    # Lembar kontak: 6 frame merata.
    picks = [int(n * k / 6 + 2) for k in range(6)] if n > 10 else [0]
    sel = "+".join(f"eq(n\\,{p})" for p in picks)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf",
                    f"select='{sel}',scale=270:-1,tile=6x1:padding=4",
                    "-frames:v", "1", os.path.join(outdir, "sheet.jpg")],
                   check=True)

    verdict = "PASS" if checks["format_ok"] and checks["duration_matches_timing"] and not issues else "FAIL"
    result = {
        "video": video, "verdict": verdict, "frames": n,
        "duration_s": round(duration, 2), "fps": round(fps, 2),
        "width": v.get("width"), "height": v.get("height"),
        "video_codec": v.get("codec_name"), "audio_codec": a.get("codec_name"),
        "checks": checks, "timing_note": timing_note,
        "issues": issues, "loudness": loudness[:600],
    }
    json.dump(result, open(os.path.join(outdir, "qa.json"), "w"), indent=1)
    print(f"{n} frame, {duration:.2f}s, {len(issues)} masalah -> {verdict}")
    for x in issues[:40]:
        print(x)
    print(timing_note)
    print(loudness[:600])
    return 0 if verdict == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
