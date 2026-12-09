"""
Generate QA & Manager Inspection Package for a rendered clip:
  1. qa_contact_sheet.jpg — Visual storyboard grid (0.0s, 1.5s, 3.0s, midpoints, SFX moments, and end-0.4s)
     with Safe Zone guide lines so QA & Manager can inspect framing, subtitles, watermark, and visual comfort.
  2. qa_manifest.json — Video specs, audio loudness (volumedetect), parsed subtitle lines (for typo &
     context completeness audit), caption text, SFX timeline, and automated red-flag checks.

Usage:
  python inspect_pack.py --video path/to/clip.mp4 --outdir path/to/out [--ass sub.ass] [--caption caption.txt]
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageStat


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
FFPROBE_BIN = _resolve_bin("FFPROBE_BIN", "ffprobe")


def probe_video(video_path: Path):
    base_err = {
        "width": 0,
        "height": 0,
        "fps": "0/0",
        "duration_sec": 0.0,
        "size_mb": 0.0,
        "duration_exact_sec": 0.0,
        "video_codec": None,
        "pix_fmt": None,
        "sar": None,
        "avg_fps": "0/0",
        "has_audio": False,
        "audio_codec": None,
        "sample_rate": None,
        "channels": None,
    }
    if not video_path or not Path(video_path).exists():
        base_err["probe_error"] = f"File not found: {video_path}"
        return base_err

    cmd = [
        FFPROBE_BIN,
        "-v", "error",
        "-show_entries",
        "stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt,sample_aspect_ratio,sample_rate,channels,duration:format=duration,size",
        "-of", "json",
        str(video_path),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0 or not res.stdout.strip():
        base_err["probe_error"] = (res.stderr or "ffprobe failed").strip()[-300:]
        return base_err
    try:
        info = json.loads(res.stdout)
    except Exception as exc:
        base_err["probe_error"] = f"JSON parse error: {exc}"
        return base_err

    streams = info.get("streams", [])
    vstream = next((s for s in streams if s.get("codec_type") == "video"), {})
    astream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fmt = info.get("format", {})

    raw_dur = float(fmt.get("duration") or vstream.get("duration") or 0.0)
    raw_size = int(fmt.get("size") or 0)
    if raw_size == 0 and Path(video_path).exists():
        raw_size = Path(video_path).stat().st_size

    sr_val = astream.get("sample_rate") if astream else None
    ch_val = astream.get("channels") if astream else None
    return {
        "width": int(vstream.get("width") or 0),
        "height": int(vstream.get("height") or 0),
        "fps": vstream.get("r_frame_rate", "0/0"),
        "duration_sec": round(raw_dur, 2),
        "size_mb": round(raw_size / (1024 * 1024), 2),
        "duration_exact_sec": round(raw_dur, 3),
        "video_codec": vstream.get("codec_name"),
        "pix_fmt": vstream.get("pix_fmt"),
        "sar": vstream.get("sample_aspect_ratio"),
        "avg_fps": vstream.get("avg_frame_rate", "0/0"),
        "has_audio": bool(astream),
        "audio_codec": astream.get("codec_name") if astream else None,
        "sample_rate": int(sr_val) if sr_val else None,
        "channels": int(ch_val) if ch_val else None,
    }


def detect_audio_volume(video_path: Path, start_sec: float = None, duration_sec: float = None, has_audio: bool = True):
    if not has_audio:
        return {"mean_volume_db": None, "max_volume_db": None}
    cmd = [FFMPEG_BIN, "-hide_banner"]
    if start_sec is not None:
        cmd.extend(["-ss", f"{max(0.0, float(start_sec)):.3f}"])
    cmd.extend(["-i", str(video_path)])
    if duration_sec is not None:
        cmd.extend(["-t", f"{max(0.05, float(duration_sec)):.3f}"])
    cmd.extend(["-af", "volumedetect", "-vn", "-f", "null", "-"])
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    mean_m = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", res.stderr)
    max_m = re.search(r"max_volume:\s*([-\d.]+)\s*dB", res.stderr)
    return {
        "mean_volume_db": float(mean_m.group(1)) if mean_m else None,
        "max_volume_db": float(max_m.group(1)) if max_m else None,
    }


def ass_time_to_seconds(ts: str) -> float:
    """Parse ASS timestamp 'H:MM:SS.cc' into float seconds."""
    if not ts:
        return 0.0
    parts = str(ts).strip().split(":")
    try:
        if len(parts) == 3:
            return float(parts[0]) * 3600.0 + float(parts[1]) * 60.0 + float(parts[2])
        if len(parts) == 2:
            return float(parts[0]) * 60.0 + float(parts[1])
        return float(ts)
    except ValueError:
        return 0.0


def parse_ass_subtitles(ass_path: Path):
    """Extract unique visual subtitle chunks & timestamps from dynamic ASS file for QA typo/context review."""
    if not ass_path or not ass_path.exists():
        return []
    lines = ass_path.read_text(encoding="utf-8", errors="replace").splitlines()
    raw_entries = []
    for ln in lines:
        if not ln.startswith("Dialogue:"):
            continue
        parts = ln.split(",", 9)
        if len(parts) < 10:
            continue
        start_s, end_s, raw_txt = parts[1].strip(), parts[2].strip(), parts[9].strip()
        clean_txt = re.sub(r"\{[^}]*\}", "", raw_txt)
        clean_txt = re.sub(r"\\[Nnh]", " ", clean_txt)
        clean_txt = re.sub(r"\s+", " ", clean_txt).strip()
        if clean_txt:
            raw_entries.append({"start": start_s, "end": end_s, "text": clean_txt})

    # Deduplicate consecutive identical chunks (from per-word highlight events)
    deduped = []
    for item in raw_entries:
        if deduped and deduped[-1]["text"] == item["text"]:
            deduped[-1]["end"] = item["end"]
        else:
            deduped.append(item)
    return deduped


def build_contact_sheet(video_path: Path, duration: float, sfx_events: list, out_jpg: Path, end_template_dur: float = 0.0):
    """Extract 12 key storyboard frames (4x3 grid, 1440x1920) covering body, boundary, and tail with Safe Zone guides."""
    if duration <= 0.2:
        return []

    max_ts = max(0.0, duration - 0.05)
    if end_template_dur and end_template_dur > 0 and duration > end_template_dur + 0.5:
        main_dur = duration - end_template_dur
        raw_samples = [
            (0.10, "START"),
            (min(1.50, main_dur * 0.15), "EARLY"),
            (min(3.00, main_dur * 0.25), "3s HOOK"),
            (main_dur * 0.42, "MID 1"),
            (main_dur * 0.60, "MID 2"),
            (main_dur * 0.78, "MID 3"),
            (max(0.10, main_dur - 1.00), "PRE-1s"),
            (max(0.10, main_dur - 0.20), "PRE-TPL"),
            (min(max_ts, main_dur + 0.10), "TPL+0.1s"),
            (min(max_ts, main_dur + end_template_dur * 0.35), "TPL 35%"),
            (min(max_ts, main_dur + end_template_dur * 0.70), "TPL 70%"),
            (max(0.10, duration - 0.18), "TPL END"),
        ]
    else:
        if duration > 3.5:
            tail_anchor = max(0.2, duration - 3.0)
            raw_samples = [
                (0.10, "START"),
                (min(1.50, tail_anchor * 0.18), "EARLY"),
                (min(3.00, tail_anchor * 0.32), "3s HOOK"),
                (tail_anchor * 0.45, "MID 1"),
                (tail_anchor * 0.60, "MID 2"),
                (tail_anchor * 0.74, "MID 3"),
                (tail_anchor * 0.88, "MID 4"),
                (max(0.10, tail_anchor - 0.25), "PRE-3s"),
                (max(0.10, tail_anchor - 0.15), "TAIL-3s"),
                (max(0.10, duration - 2.50), "TAIL 1"),
                (max(0.10, duration - 1.20), "TAIL 2"),
                (max(0.10, duration - 0.20), "END"),
            ]
        else:
            raw_samples = [
                (round(0.05 + (max_ts - 0.05) * (i / 11.0), 2), "START" if i == 0 else ("END" if i == 11 else f"F{i + 1}"))
                for i in range(12)
            ]

    clamped = [
        (round(max(0.0, min(ts, max_ts)), 2), tag)
        for ts, tag in raw_samples
    ]
    clamped.sort(key=lambda item: item[0])

    cell_w, cell_h = 360, 640
    cols, rows = 4, 3
    sheet = Image.new("RGB", (cell_w * cols, cell_h * rows), (18, 18, 18))
    draw_sheet = ImageDraw.Draw(sheet)

    font = None
    _windir = os.environ.get("WINDIR") or os.environ.get("SystemRoot")
    _font_candidates = [Path("Asset") / "fonts" / "arialbd.ttf", Path("Asset") / "fonts" / "impact.ttf"]
    if _windir:
        _font_candidates.append(Path(_windir) / "Fonts" / "arialbd.ttf")
    for _candidate in _font_candidates:
        try:
            if _candidate.exists():
                font = ImageFont.truetype(str(_candidate), 19)
                break
        except Exception:
            continue
    if font is None:
        font = ImageFont.load_default()

    sampled_meta = []
    with tempfile.TemporaryDirectory(prefix="qa_frames_") as tmp_str:
        tmp_dir = Path(tmp_str)
        for idx, (ts, tag) in enumerate(clamped):
            f_path = tmp_dir / f"frame_{idx}.jpg"
            extract_ts = ts
            for attempt_ts in (ts, max(0.0, round(ts - 0.35, 2))):
                cmd = [
                    FFMPEG_BIN, "-y",
                    "-ss", f"{attempt_ts:.2f}",
                    "-i", str(video_path),
                    "-vframes", "1",
                    "-vf", f"scale={cell_w}:{cell_h}:force_original_aspect_ratio=decrease,pad={cell_w}:{cell_h}:(ow-iw)/2:(oh-ih)/2",
                    "-q:v", "3",
                    str(f_path),
                ]
                subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
                if f_path.exists():
                    extract_ts = attempt_ts
                    break
            if not f_path.exists():
                continue

            tile = Image.open(f_path).convert("RGB")
            tdraw = ImageDraw.Draw(tile)

            # Draw subtle UI Safe Zone reference lines (Top 220/1920, Bottom 1480/1920, Right 920/1080)
            top_y = int(cell_h * (220 / 1920))
            bot_y = int(cell_h * (1480 / 1920))
            right_x = int(cell_w * (920 / 1080))
            tdraw.line([(0, top_y), (cell_w, top_y)], fill=(255, 80, 80), width=1)
            tdraw.line([(0, bot_y), (cell_w, bot_y)], fill=(255, 80, 80), width=1)
            tdraw.line([(right_x, top_y), (right_x, bot_y)], fill=(255, 80, 80), width=1)

            # Timestamp badge
            label = f"#{idx + 1} | {extract_ts:.2f}s ({tag})"
            tdraw.rectangle([(0, 0), (cell_w, 34)], fill=(0, 0, 0))
            tdraw.text((8, 7), label, fill=(255, 212, 0), font=font)

            r, c = divmod(idx, cols)
            sheet.paste(tile, (c * cell_w, r * cell_h))
            sampled_meta.append({"index": idx + 1, "time_sec": round(extract_ts, 2), "label": tag})

    # Thin grid border
    for c in range(1, cols):
        draw_sheet.line([(c * cell_w, 0), (c * cell_w, cell_h * rows)], fill=(70, 70, 70), width=2)
    for r in range(1, rows):
        draw_sheet.line([(0, r * cell_h), (cell_w * cols, r * cell_h)], fill=(70, 70, 70), width=2)

    sheet.save(str(out_jpg), "JPEG", quality=90)
    return sampled_meta


def verify_end_template_tail(
    video_path: Path,
    specs: dict,
    subtitles: list,
    end_template_path: Path = None,
    end_template_duration: float = None,
):
    """Verify the appended end-template tail via luma/stddev, blackdetect, SSIM, audio, and subtitle bleed."""
    tpl_specs = None
    tpl_exists = bool(end_template_path and end_template_path.exists())
    if end_template_path is not None:
        tpl_specs = probe_video(end_template_path)

    if end_template_duration is not None and end_template_duration > 0:
        expected_tpl_dur = float(end_template_duration)
    elif tpl_specs and tpl_specs.get("duration_exact_sec", 0.0) > 0:
        expected_tpl_dur = float(tpl_specs["duration_exact_sec"])
    else:
        expected_tpl_dur = 0.0

    clip_dur = float(specs.get("duration_exact_sec") or specs.get("duration_sec") or 0.0)
    red_flags = []

    if expected_tpl_dur <= 0.0:
        red_flags.append("End template duration tidak valid (<= 0s).")
        return {
            "expected_tpl_dur_sec": expected_tpl_dur,
            "main_dur_sec": clip_dur,
            "error": "Invalid end-template duration",
        }, red_flags

    if clip_dur <= expected_tpl_dur + 0.1:
        red_flags.append(f"Durasi video ({clip_dur:.2f}s) tidak lebih panjang dari end-template ({expected_tpl_dur:.2f}s).")

    main_dur = max(0.0, round(clip_dur - expected_tpl_dur, 3))

    # 1. Sample 4 tail frames via FFmpeg + PIL ImageStat (luma & stddev)
    tail_start = min(clip_dur, main_dur + 0.10)
    tail_end = max(tail_start, clip_dur - 0.15)
    luma_vals = []
    stddev_vals = []
    with tempfile.TemporaryDirectory(prefix="qa_tail_") as tmp_str:
        tmp_dir = Path(tmp_str)
        for i in range(4):
            frac = i / 3.0
            ts = tail_start + (tail_end - tail_start) * frac
            f_path = tmp_dir / f"tail_{i}.png"
            cmd = [
                FFMPEG_BIN, "-y",
                "-ss", f"{ts:.3f}",
                "-i", str(video_path),
                "-vframes", "1",
                str(f_path),
            ]
            subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            if f_path.exists():
                gray = Image.open(f_path).convert("L")
                st = ImageStat.Stat(gray)
                luma_vals.append(round(st.mean[0], 2))
                stddev_vals.append(round(st.stddev[0], 2))

    min_luma = min(luma_vals) if luma_vals else None
    max_luma = max(luma_vals) if luma_vals else None
    min_stddev = min(stddev_vals) if stddev_vals else None
    all_black_tail = bool(max_luma is not None and max_luma < 8.0)
    low_variance_tail = bool(min_stddev is not None and min_stddev < 2.0)

    if all_black_tail:
        red_flags.append(f"Segmen end-template tampak hitam pekat (max_luma={max_luma}).")

    # 2. FFmpeg blackdetect on tail
    bd_cmd = [
        FFMPEG_BIN, "-hide_banner",
        "-ss", f"{main_dur:.3f}",
        "-i", str(video_path),
        "-vf", "blackdetect=d=0.5:pix_th=0.10",
        "-an", "-f", "null", "-",
    ]
    bd_res = subprocess.run(bd_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    black_segments = []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", bd_res.stderr):
        black_segments.append({
            "start": round(float(m.group(1)), 3),
            "end": round(float(m.group(2)), 3),
            "duration": round(float(m.group(3)), 3),
        })
    if black_segments:
        red_flags.append(f"Terdeteksi {len(black_segments)} segmen hitam (>=0.5s) pada end-template.")

    # 3. SSIM comparison against reference end template (normalized timebase)
    tail_ssim_all = None
    if tpl_exists:
        w = specs.get("width") or 1080
        h = specs.get("height") or 1920
        ssim_fc = (
            f"[0:v]fps=30,settb=AVTB,setpts=PTS-STARTPTS[tail];"
            f"[1:v]scale='trunc(iw*sar/2)*2':ih,setsar=1,"
            f"scale={w}:{h}:force_original_aspect_ratio=decrease,"
            f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[ref];"
            f"[tail][ref]ssim=eof_action=endall"
        )
        ssim_cmd = [
            FFMPEG_BIN, "-hide_banner",
            "-ss", f"{main_dur:.3f}",
            "-i", str(video_path),
            "-i", str(end_template_path),
            "-filter_complex", ssim_fc,
            "-an", "-f", "null", "-",
        ]
        ssim_res = subprocess.run(ssim_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
        m_ssim = re.search(r"All:([0-9.]+)", ssim_res.stderr)
        if m_ssim:
            tail_ssim_all = round(float(m_ssim.group(1)), 6)
        if tail_ssim_all is None:
            red_flags.append("Gagal menghitung SSIM segmen end-template.")
        elif tail_ssim_all < 0.95:
            red_flags.append(f"End-template kemungkinan tercemar overlay/efek (tail_ssim_all={tail_ssim_all} < 0.95).")
    elif end_template_path is not None:
        red_flags.append(f"File referensi end-template tidak ditemukan: {end_template_path}")

    # 4. Tail audio check
    tail_audio = detect_audio_volume(video_path, start_sec=main_dur, has_audio=specs.get("has_audio", False))
    tpl_audio = None
    if tpl_exists and tpl_specs and tpl_specs.get("has_audio"):
        tpl_audio = detect_audio_volume(end_template_path, has_audio=True)
        if tpl_audio.get("mean_volume_db") is not None and tpl_audio["mean_volume_db"] > -60.0:
            if tail_audio.get("mean_volume_db") is None or tail_audio["mean_volume_db"] < -55.0:
                red_flags.append("Audio end-template hilang atau terlalu senyap pada segmen akhir.")

    # 5. Subtitle bleed check
    bleed_chunks = [
        s for s in (subtitles or [])
        if ass_time_to_seconds(s.get("end", "0")) > main_dur + 0.15
    ]
    if bleed_chunks:
        red_flags.append(
            f"Subtitle berlanjut melewati batas main clip ({main_dur:.2f}s) ke segmen end-template ({len(bleed_chunks)} chunk)."
        )

    report = {
        "expected_tpl_dur_sec": round(expected_tpl_dur, 3),
        "main_dur_sec": main_dur,
        "tail_luma": {
            "samples": luma_vals,
            "min_luma": min_luma,
            "max_luma": max_luma,
            "min_stddev": min_stddev,
            "all_black_tail": all_black_tail,
            "low_variance_tail": low_variance_tail,
        },
        "black_segments": black_segments,
        "tail_ssim_all": tail_ssim_all,
        "tail_audio_loudness": tail_audio,
        "template_audio_loudness": tpl_audio,
        "subtitle_bleed_count": len(bleed_chunks),
        "subtitle_bleed_chunks": bleed_chunks[:5],
    }
    return report, red_flags


def main():
    parser = argparse.ArgumentParser(description="Build QA & Manager inspection pack for a clip")
    parser.add_argument("--video", required=True, help="Path to rendered MP4 video")
    parser.add_argument("--outdir", required=True, help="Directory to save qa_contact_sheet.jpg & qa_manifest.json")
    parser.add_argument("--preset", default="unknown", help="Preset style used")
    parser.add_argument("--ass", help="Optional path to .ass subtitle file")
    parser.add_argument("--caption", help="Optional path to caption.txt")
    parser.add_argument("--sfx-json", help="Optional JSON string of SFX events")
    parser.add_argument("--end-template", default=None, help="Optional path to reference end-template video")
    parser.add_argument("--end-template-duration", type=float, default=None, help="Optional expected end-template duration in seconds")
    parser.add_argument("--required-hashtags", default=None, help="Optional exact hashtag string required in caption.txt")
    args = parser.parse_args()

    video_path = Path(args.video)
    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)

    specs = probe_video(video_path)
    audio = detect_audio_volume(video_path, has_audio=specs.get("has_audio", False))
    subtitles = parse_ass_subtitles(Path(args.ass)) if args.ass else []
    caption_text = Path(args.caption).read_text(encoding="utf-8", errors="replace").strip() if (args.caption and Path(args.caption).exists()) else ""
    sfx_events = json.loads(args.sfx_json) if args.sfx_json else []

    tpl_path = Path(args.end_template) if args.end_template else None
    expected_tpl_dur = 0.0
    if args.end_template_duration is not None and args.end_template_duration > 0:
        expected_tpl_dur = float(args.end_template_duration)
    elif tpl_path and tpl_path.exists():
        expected_tpl_dur = float(probe_video(tpl_path).get("duration_exact_sec") or 0.0)

    contact_sheet = outdir / "qa_contact_sheet.jpg"
    sheet_dur = specs.get("duration_exact_sec") or specs.get("duration_sec") or 0.0
    contact_sheet_samples = build_contact_sheet(
        video_path,
        sheet_dur,
        sfx_events,
        contact_sheet,
        end_template_dur=expected_tpl_dur,
    )

    # Automated Red-Flag Checks for QA
    red_flags = []
    if specs.get("probe_error"):
        red_flags.append(f"FFprobe error: {specs['probe_error']}")
    if specs["width"] != 1080 or specs["height"] != 1920:
        red_flags.append(f"Resolusi bukan 1080x1920 ({specs['width']}x{specs['height']}).")
    if specs["duration_sec"] < 12:
        red_flags.append(f"Durasi terlalu pendek ({specs['duration_sec']}s) — cek apakah konteks nanggung.")
    if specs["duration_sec"] > 75:
        red_flags.append(f"Durasi cukup panjang ({specs['duration_sec']}s) — pertimbangkan pemadatan jump-cut.")
    if not specs.get("has_audio"):
        red_flags.append("Video tidak memiliki audio stream.")
    if specs.get("pix_fmt") and specs["pix_fmt"] != "yuv420p":
        red_flags.append(f"Pixel format bukan yuv420p ({specs['pix_fmt']}).")
    if specs.get("sar") and specs["sar"] not in ("1:1", "0:1"):
        red_flags.append(f"SAR bukan 1:1 ({specs['sar']}).")
    if audio["mean_volume_db"] is not None and audio["mean_volume_db"] < -28.0:
        red_flags.append(f"Audio terlalu pelan (mean {audio['mean_volume_db']} dB).")
    if audio["max_volume_db"] is not None and audio["max_volume_db"] > -0.2:
        red_flags.append(f"Potensi audio clipping (max {audio['max_volume_db']} dB).")
    long_chunks = [s for s in subtitles if len(s["text"].split()) > 5]
    if long_chunks:
        red_flags.append(f"Ada {len(long_chunks)} baris subtitle > 5 kata (berisiko terlalu penuh di layar HP).")

    req_tags = args.required_hashtags.strip() if args.required_hashtags else ""
    required_hashtags_ok = None
    if req_tags:
        required_hashtags_ok = req_tags in caption_text
        if not required_hashtags_ok:
            red_flags.append(f"Caption tidak memuat urutan hashtag wajib: '{req_tags}'.")

    tail_report = None
    if tpl_path is not None or (args.end_template_duration is not None and args.end_template_duration > 0):
        tail_report, tail_flags = verify_end_template_tail(
            video_path=video_path,
            specs=specs,
            subtitles=subtitles,
            end_template_path=tpl_path,
            end_template_duration=args.end_template_duration,
        )
        red_flags.extend(tail_flags)

    manifest = {
        "video_file": video_path.name,
        "preset_used": args.preset,
        "video_specs": specs,
        "audio_loudness": audio,
        "sfx_events": sfx_events,
        "subtitle_chunk_count": len(subtitles),
        "subtitle_opening": subtitles[:3],
        "subtitle_closing": subtitles[-3:] if len(subtitles) > 3 else subtitles,
        "all_subtitle_chunks": subtitles,
        "caption_txt": caption_text,
        "required_hashtags_ok": required_hashtags_ok,
        "contact_sheet": contact_sheet.name,
        "contact_sheet_samples": contact_sheet_samples,
        "end_template_verification": tail_report,
        "automated_red_flags": red_flags,
        "qa_checklist_reminder": [
            "Cek typo nama tokoh/brand di all_subtitle_chunks",
            "Cek subtitle_opening & subtitle_closing agar tidak nanggung",
            "Buka qa_contact_sheet.jpg untuk cek UI Safe Zone (garis merah) & kenyamanan visual",
            "Cek kesesuaian SFX dengan momen lucu/tegang",
            "Verifikasi watermark: HANYA ada jika diminta brief (dan pakai dari Asset/ jika ada)",
        ],
    }

    manifest_path = outdir / "qa_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[QA PACK] Ready: {contact_sheet.name} & {manifest_path.name} (red_flags={len(red_flags)})")


if __name__ == "__main__":
    main()
