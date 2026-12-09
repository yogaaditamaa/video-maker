"""
Auto Clip Processor v2 — Multi-Segment Jump-Cut + 4 Preset Styles + Dynamic ASS Subtitles +
SFX/BGM Mixing + Purely Brief-Driven Watermark (Asset/ Priority) + Bold Hook Thumbnail + Caption.

Usage:
  python auto_clipper.py --brief path/to/brief.json
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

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
ASSET_DIR = Path("Asset")
SFX_DIR = ASSET_DIR / "sfx"
BGM_DIR = ASSET_DIR / "bgm"
STYLES_PATH = Path(__file__).resolve().parent.parent / "presets" / "styles.json"
SCRIPTS_DIR = Path(__file__).resolve().parent


def run_cmd(cmd, quiet=False):
    result = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode != 0:
        print(f"[ERROR] Command failed: {' '.join(str(c) for c in cmd)}")
        print(result.stderr[-2500:])
        return False
    if not quiet and result.stdout.strip():
        print(result.stdout.strip())
    return True


def parse_timestamp(ts) -> float:
    """Convert 'HH:MM:SS.mmm', 'MM:SS', or numeric seconds to float seconds."""
    if ts is None:
        return 0.0
    if isinstance(ts, (int, float)):
        return float(ts)
    s = str(ts).strip()
    parts = s.split(":")
    try:
        if len(parts) == 3:
            return float(parts[0]) * 3600 + float(parts[1]) * 60 + float(parts[2])
        if len(parts) == 2:
            return float(parts[0]) * 60 + float(parts[1])
        return float(s)
    except ValueError:
        return 0.0


def _parse_rate_float(rate_str) -> float:
    if not rate_str:
        return 0.0
    s = str(rate_str).strip()
    if "/" in s:
        num_s, den_s = s.split("/", 1)
        try:
            den = float(den_s)
            return float(num_s) / den if den > 0 else 0.0
        except ValueError:
            return 0.0
    try:
        return float(s)
    except ValueError:
        return 0.0


def probe_media_details(media_path) -> dict:
    """Probe detailed video and audio stream metadata via ffprobe."""
    default_info = {
        "width": 1080,
        "height": 1920,
        "v_dur": 0.0,
        "a_dur": 0.0,
        "has_audio": False,
        "sar": "1:1",
        "fps": 0.0,
        "pix_fmt": None,
        "sample_rate": None,
        "channels": None,
    }
    p = Path(media_path) if media_path else None
    if not p or not p.exists():
        return default_info

    cmd = [
        FFPROBE_BIN,
        "-v", "error",
        "-show_entries",
        "stream=codec_type,width,height,sample_aspect_ratio,r_frame_rate,pix_fmt,duration,nb_frames,sample_rate,channels:format=duration",
        "-of", "json",
        str(p),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0 or not res.stdout.strip():
        return default_info

    try:
        info = json.loads(res.stdout)
    except Exception:
        return default_info

    streams = info.get("streams") or []
    vstream = next((s for s in streams if s.get("codec_type") == "video"), None)
    astream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fmt = info.get("format") or {}

    fmt_dur = float(fmt.get("duration") or 0.0)
    fps = _parse_rate_float(vstream.get("r_frame_rate")) if vstream else 0.0

    v_dur = 0.0
    if vstream:
        if vstream.get("duration"):
            v_dur = float(vstream["duration"])
        elif fmt_dur > 0:
            v_dur = fmt_dur
        elif vstream.get("nb_frames") and fps > 0:
            try:
                v_dur = float(vstream["nb_frames"]) / fps
            except ValueError:
                v_dur = 0.0
    elif fmt_dur > 0:
        v_dur = fmt_dur

    a_dur = 0.0
    if astream:
        if astream.get("duration"):
            a_dur = float(astream["duration"])
        elif fmt_dur > 0:
            a_dur = fmt_dur

    sr = astream.get("sample_rate") if astream else None
    ch = astream.get("channels") if astream else None

    return {
        "width": int(vstream.get("width") or 1080) if vstream else 1080,
        "height": int(vstream.get("height") or 1920) if vstream else 1920,
        "v_dur": v_dur,
        "a_dur": a_dur,
        "has_audio": astream is not None,
        "sar": (vstream.get("sample_aspect_ratio") or "1:1") if vstream else "1:1",
        "fps": fps,
        "pix_fmt": vstream.get("pix_fmt") if vstream else None,
        "sample_rate": int(sr) if sr else None,
        "channels": int(ch) if ch else None,
    }


def has_audio_stream(media_path) -> bool:
    return probe_media_details(media_path)["has_audio"]


def get_media_info(media_path):
    cmd = [
        FFPROBE_BIN,
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height:format=duration",
        "-of", "json",
        str(media_path),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    try:
        info = json.loads(res.stdout)
        stream = (info.get("streams") or [{}])[0]
        w = int(stream.get("width", 1080))
        h = int(stream.get("height", 1920))
        dur = float(info.get("format", {}).get("duration", 0.0))
        return w, h, dur
    except Exception:
        return 1080, 1920, 0.0


def escape_ffmpeg_filter_path(path: Path) -> str:
    """Escape Windows path for FFmpeg filter options like ass='...'."""
    s = str(path.resolve()).replace("\\", "/")
    s = s.replace(":", r"\:").replace("'", r"\'")
    return s


def resolve_asset_file(spec, search_dir: Path, label: str = "ASSET", allow_fuzzy: bool = None):
    """
    Resolve an asset (watermark, sfx, bgm):
    - None / empty / 'none' -> None
    - Direct existing path -> use directly
    - Filename or keyword -> check search_dir first (priority reuse!)
    - Disables fuzzy substring matching when an explicit path or file extension is provided,
      and never fuzzily resolves prohibited MotionKlip default watermarks.
    """
    if not spec:
        return None
    spec_str = str(spec).strip()
    if not spec_str or spec_str.lower() in {"none", "null", "false", "no", "tanpa"}:
        return None

    direct = Path(spec_str)
    if direct.exists() and direct.is_file():
        return str(direct)

    if search_dir.exists():
        exact = search_dir / direct.name
        if exact.exists() and exact.is_file():
            print(f"[{label}] Memakai file yang sudah ada di {search_dir}/: {exact}")
            return str(exact)

        if allow_fuzzy is None:
            allow_fuzzy = not ("/" in spec_str or "\\" in spec_str or "." in direct.name)

        if allow_fuzzy:
            # Match normalized keyword against non-prohibited asset stems
            prohibited_wm = {"watermark_motionklip.png", "watermark_drive.png"}
            norm_kw = spec_str.lower().replace("_", "").replace("-", "").replace(" ", "")
            for f in search_dir.iterdir():
                if not f.is_file() or f.suffix.lower() in {".md", ".txt", ".json"}:
                    continue
                if f.name.lower() in prohibited_wm:
                    continue
                norm_stem = f.stem.lower().replace("_", "").replace("-", "").replace(" ", "")
                if norm_kw == norm_stem or norm_kw in norm_stem or norm_stem in norm_kw:
                    print(f"[{label}] Cocok dengan file di {search_dir}/: {f}")
                    return str(f)

    print(f"[WARN] {label} '{spec}' tidak ditemukan secara lokal maupun di {search_dir}/. Dilewati.")
    return None


def download_yt(url, output_path):
    print(f"[DOWNLOAD] Mengunduh video dari YouTube: {url}...")
    cmd = [
        "yt-dlp",
        "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "-o", str(output_path),
        url,
    ]
    return run_cmd(cmd)


def load_font(preferred_paths, size: int):
    for p in preferred_paths:
        path = Path(p)
        if path.exists():
            try:
                return ImageFont.truetype(str(path), size)
            except Exception:
                continue
    return ImageFont.load_default()


def wrap_text_to_width(draw: ImageDraw.ImageDraw, text: str, font, max_width: int):
    words = text.split()
    lines = []
    current = []
    for w in words:
        trial = " ".join(current + [w])
        bbox = draw.textbbox((0, 0), trial, font=font)
        if current and (bbox[2] - bbox[0]) > max_width:
            lines.append(" ".join(current))
            current = [w]
        else:
            current.append(w)
    if current:
        lines.append(" ".join(current))
    return lines


def parse_hex_rgba(hex_str: str):
    s = hex_str.lstrip("#")
    if len(s) == 6:
        return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)
    if len(s) == 8:
        return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), int(s[6:8], 16))
    return (255, 255, 255, 255)


def render_title_overlay_png(text: str, title_cfg: dict, thumb_cfg: dict, out_png: Path, canvas_w=1080, canvas_h=1920):
    """Render crisp Top Title Bar or 3-Second Bold Hook overlay as transparent 1080x1920 PNG."""
    img = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    style = title_cfg.get("style", "white_bar")
    font_paths = thumb_cfg.get("font_paths", ["Asset/fonts/Montserrat-Black.ttf", "Asset/fonts/Poppins-ExtraBold.ttf", "Asset/fonts/impact.ttf", "Asset/fonts/ariblk.ttf", "Asset/fonts/arialbd.ttf"])
    font_size = int(title_cfg.get("font_size", 40))
    font = load_font(font_paths, font_size)

    y_pos = int(title_cfg.get("y_pos", 135))
    max_text_w = canvas_w - 140

    if style == "white_card_red_bar":
        font_size = int(title_cfg.get("font_size", 44))
        font = load_font(font_paths, font_size)
        pad_x = int(title_cfg.get("pad_x", 28))
        pad_y = int(title_cfg.get("pad_y", 20))
        accent_w = int(title_cfg.get("accent_w", 14))
        x_pos = int(title_cfg.get("x_pos", 70))
        max_card_w = canvas_w - x_pos - 70
        lines = wrap_text_to_width(draw, text, font, max_card_w - accent_w - pad_x * 2)[:2]
        line_h = int(font_size * 1.22)
        max_tw = 0
        for line in lines:
            bbox = draw.textbbox((0, 0), line, font=font)
            max_tw = max(max_tw, bbox[2] - bbox[0])
        card_w = min(max_card_w, accent_w + pad_x * 2 + max_tw)
        card_h = max(int(title_cfg.get("height", 84)), len(lines) * line_h + pad_y * 2)
        bg_rgba = parse_hex_rgba(title_cfg.get("bg_color", "#FFFFFF"))
        txt_rgba = parse_hex_rgba(title_cfg.get("text_color", "#111111"))
        accent_rgba = parse_hex_rgba(title_cfg.get("accent_color", "#D61F26"))

        # Subtle drop shadow + white card + red left accent bar
        draw.rectangle([(x_pos + 4, y_pos + 4), (x_pos + card_w + 4, y_pos + card_h + 4)], fill=(0, 0, 0, 90))
        draw.rectangle([(x_pos, y_pos), (x_pos + card_w, y_pos + card_h)], fill=bg_rgba)
        draw.rectangle([(x_pos, y_pos), (x_pos + accent_w, y_pos + card_h)], fill=accent_rgba)

        total_h = len(lines) * line_h
        cur_y = y_pos + (card_h - total_h) // 2 - 2
        tx = x_pos + accent_w + pad_x
        for line in lines:
            draw.text((tx, cur_y), line, font=font, fill=txt_rgba)
            cur_y += line_h

    elif style in {"white_bar", "dark_glass_bar"}:
        lines = wrap_text_to_width(draw, text.upper(), font, max_text_w)
        line_h = int(font_size * 1.25)
        bar_h = max(int(title_cfg.get("height", 110)), len(lines) * line_h + 36)
        bg_rgba = parse_hex_rgba(title_cfg.get("bg_color", "#FFFFFF"))
        txt_rgba = parse_hex_rgba(title_cfg.get("text_color", "#111111"))

        if style == "dark_glass_bar":
            draw.rounded_rectangle([(48, y_pos), (canvas_w - 48, y_pos + bar_h)], radius=24, fill=bg_rgba)
        else:
            draw.rectangle([(0, y_pos), (canvas_w, y_pos + bar_h)], fill=bg_rgba)

        total_h = len(lines) * line_h
        cur_y = y_pos + (bar_h - total_h) // 2
        for line in lines:
            bbox = draw.textbbox((0, 0), line, font=font)
            tw = bbox[2] - bbox[0]
            tx = (canvas_w - tw) // 2
            draw.text((tx, cur_y), line, font=font, fill=txt_rgba)
            cur_y += line_h

    elif style == "hook_3s_bold":
        # Two-line high-contrast Yellow + White bold hook with heavy black outline
        lines = wrap_text_to_width(draw, text.upper(), font, max_text_w)[:2]
        line_h = int(font_size * 1.2)
        cur_y = y_pos
        col1 = parse_hex_rgba(title_cfg.get("line1_color", "#FFD400"))
        col2 = parse_hex_rgba(title_cfg.get("line2_color", "#FFFFFF"))
        for idx, line in enumerate(lines):
            bbox = draw.textbbox((0, 0), line, font=font)
            tw = bbox[2] - bbox[0]
            tx = (canvas_w - tw) // 2
            fill_col = col1 if idx == 0 else col2
            draw.text(
                (tx, cur_y),
                line,
                font=font,
                fill=fill_col,
                stroke_width=10,
                stroke_fill=(0, 0, 0, 255),
            )
            cur_y += line_h

    img.save(str(out_png), "PNG")
    return out_png


def render_hook_thumbnail_from_image(base_image_path: Path, thumb_out: Path, line1: str, line2: str, thumb_cfg: dict):
    """Burn 2-line bold yellow/white hook text onto a clean extracted frame."""
    img = Image.open(base_image_path).convert("RGBA")
    w, h = img.size
    draw = ImageDraw.Draw(img)
    font_paths = thumb_cfg.get("font_paths", ["Asset/fonts/Montserrat-Black.ttf", "Asset/fonts/Poppins-ExtraBold.ttf", "Asset/fonts/impact.ttf", "Asset/fonts/ariblk.ttf", "Asset/fonts/arialbd.ttf"])
    stroke_w = int(thumb_cfg.get("outline_width", 12))
    col1 = parse_hex_rgba(thumb_cfg.get("line1_color", "#FFD400"))
    col2 = parse_hex_rgba(thumb_cfg.get("line2_color", "#FFFFFF"))
    stroke_col = parse_hex_rgba(thumb_cfg.get("outline_color", "#000000"))

    def fit_font(text, max_w, start_size=92):
        size = start_size
        while size >= 44:
            f = load_font(font_paths, size)
            bbox = draw.textbbox((0, 0), text, font=f, stroke_width=stroke_w)
            if (bbox[2] - bbox[0]) <= max_w:
                return f
            size -= 4
        return load_font(font_paths, 44)

    base_y = int(h * 0.67)
    max_w = int(w * 0.88)

    if line1:
        t1 = line1.upper().strip()
        f1 = fit_font(t1, max_w, 94)
        b1 = draw.textbbox((0, 0), t1, font=f1, stroke_width=stroke_w)
        x1 = (w - (b1[2] - b1[0])) // 2
        draw.text((x1, base_y), t1, font=f1, fill=col1, stroke_width=stroke_w, stroke_fill=stroke_col)
        base_y += (b1[3] - b1[1]) + 18

    if line2:
        t2 = line2.upper().strip()
        f2 = fit_font(t2, max_w, 82)
        b2 = draw.textbbox((0, 0), t2, font=f2, stroke_width=stroke_w)
        x2 = (w - (b2[2] - b2[0])) // 2
        draw.text((x2, base_y), t2, font=f2, fill=col2, stroke_width=stroke_w, stroke_fill=stroke_col)

    img.convert("RGB").save(str(thumb_out), "JPEG", quality=93)
    return True


def render_hook_thumbnail(video_path: Path, thumb_out: Path, thumb_time: str, line1: str, line2: str, thumb_cfg: dict):
    """Extract frame and optionally burn 2-line bold yellow/white hook text onto thumbnail.jpg."""
    raw_thumb = thumb_out.with_suffix(".raw.jpg")
    cmd = [
        FFMPEG_BIN, "-y",
        "-ss", str(thumb_time),
        "-i", str(video_path),
        "-vframes", "1",
        "-q:v", "2",
        str(raw_thumb),
    ]
    if not run_cmd(cmd, quiet=True) or not raw_thumb.exists():
        return False

    if not line1 and not line2:
        raw_thumb.replace(thumb_out)
        return True

    ok = render_hook_thumbnail_from_image(raw_thumb, thumb_out, line1, line2, thumb_cfg)
    raw_thumb.unlink(missing_ok=True)
    return ok


def build_compacted_clip(input_video: Path, compacted_out: Path, segments=None, start_time=None, end_time=None):
    """
    Step 1: Cut & compact video (supports multi-segment jump-cuts OR single start/end cut).
    Produces a clean 30fps compacted intermediate MP4 with timeline starting at 0.0s
    and normalized 48kHz stereo audio (synthesizing bounded silence if source lacks audio).
    """
    details = probe_media_details(input_video)
    src_has_audio = details["has_audio"]
    src_dur = details["v_dur"]

    if segments and len(segments) > 0:
        fc_parts = []
        concat_inputs = []
        valid_idx = 0
        for seg in segments:
            s = parse_timestamp(seg.get("start", 0))
            e = parse_timestamp(seg.get("end", s + 1))
            if e <= s:
                continue
            seg_dur = e - s
            fc_parts.append(f"[0:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS[v{valid_idx}]")
            if src_has_audio:
                fc_parts.append(
                    f"[0:a]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS,"
                    f"aformat=sample_rates=48000:channel_layouts=stereo[a{valid_idx}]"
                )
            else:
                fc_parts.append(
                    f"anullsrc=channel_layout=stereo:sample_rate=48000:duration={seg_dur:.6f},"
                    f"asetpts=PTS-STARTPTS[a{valid_idx}]"
                )
            concat_inputs.append(f"[v{valid_idx}][a{valid_idx}]")
            valid_idx += 1

        n = len(concat_inputs)
        if n == 0:
            return False
        fc_parts.append(f"{''.join(concat_inputs)}concat=n={n}:v=1:a=1[vout][aout]")
        cmd = [
            FFMPEG_BIN, "-y",
            "-i", str(input_video),
            "-filter_complex", ";".join(fc_parts),
            "-map", "[vout]", "-map", "[aout]",
            "-r", "30", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(compacted_out),
        ]
        return run_cmd(cmd, quiet=True)

    # Single cut or full video
    s_sec = parse_timestamp(start_time) if start_time is not None else 0.0
    dur = None
    if end_time is not None:
        e_sec = parse_timestamp(end_time)
        dur = e_sec - s_sec
        if dur <= 0:
            print(f"[ERROR] Durasi single-cut tidak valid (start={start_time}, end={end_time}, dur={dur:.3f}s).")
            return False
    elif src_dur > 0:
        dur = max(0.1, src_dur - s_sec)

    cmd = [FFMPEG_BIN, "-y"]
    if start_time is not None:
        cmd.extend(["-ss", str(start_time)])
    cmd.extend(["-i", str(input_video)])
    if end_time is not None:
        if start_time is not None:
            cmd.extend(["-t", f"{dur:.3f}"])
        else:
            cmd.extend(["-to", str(end_time)])

    if src_has_audio:
        cmd.extend([
            "-af", "aformat=sample_rates=48000:channel_layouts=stereo",
            "-r", "30", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(compacted_out),
        ])
    else:
        safe_dur = max(0.1, dur if dur is not None else src_dur)
        cmd.extend([
            "-f", "lavfi",
            "-i", f"anullsrc=channel_layout=stereo:sample_rate=48000:duration={safe_dur + 0.5:.6f}",
            "-map", "0:v:0", "-map", "1:a:0",
            "-shortest",
            "-r", "30", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(compacted_out),
        ])
    return run_cmd(cmd, quiet=True)


def build_base_layout_filter(
    layout_mode: str,
    preset: dict,
    canvas_w: int,
    canvas_h: int,
    is_landscape: bool,
    force_reframe: bool,
    src_w: int,
    src_h: int,
    video_scale_mode: str = None,
    facecam_crop: dict = None,
    facecam_layout: dict = None,
    facecam_placement: str = None,
    safe_zone: dict = None,
    out_label: str = "vbase",
) -> str:
    """Build shared base canvas layout filtergraph for both Step 3 render and Step 4 hook thumbnail."""
    if not (is_landscape or force_reframe):
        return (
            f"[0:v]scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=decrease,"
            f"pad={canvas_w}:{canvas_h}:(ow-iw)/2:(oh-ih)/2:black[{out_label}]"
        )

    eff_layout = layout_mode or preset.get("layout", "blurred_center")
    eff_scale_mode = video_scale_mode or preset.get("video_scale_mode", "fit_width")

    if eff_layout == "gameplay_facecam_dual":
        valid_fc = (
            isinstance(facecam_crop, dict)
            and float(facecam_crop.get("w") or 0) > 0
            and float(facecam_crop.get("h") or 0) > 0
            and src_w >= 4
            and src_h >= 4
        )
        if not valid_fc:
            print("[WARN] gameplay_facecam_dual dipilih tetapi facecam_crop tidak valid/kosong; fallback ke blurred_center (fit_width).")
            eff_layout = "blurred_center"
            eff_scale_mode = "fit_width"
        else:
            fc_x = max(0, min(int(facecam_crop.get("x", 0)), src_w - 2))
            fc_y = max(0, min(int(facecam_crop.get("y", 0)), src_h - 2))
            fc_w = max(2, min(int(facecam_crop.get("w", 0)), src_w - fc_x))
            fc_h = max(2, min(int(facecam_crop.get("h", 0)), src_h - fc_y))

            sz = safe_zone or {}
            top_dead = int(sz.get("top_dead_zone_px", 220))
            bottom_dead = int(sz.get("bottom_dead_zone_px", 440))
            right_dead = int(sz.get("right_dead_zone_px", 160))
            left_margin = int(sz.get("left_margin_px", 70))
            safe_bottom = canvas_h - bottom_dead
            safe_right_x = canvas_w - right_dead

            fc_cfg = dict(facecam_layout) if isinstance(facecam_layout, dict) else {}
            placement = str(fc_cfg.get("position") or facecam_placement or "top").strip().lower()
            blur_sigma = preset.get("blur_sigma", 30)
            bg_dark = preset.get("bg_darken", -0.22)
            border_px = max(0, int(fc_cfg.get("border_px", 4)))
            border_color = fc_cfg.get("border_color", "white")
            gap = int(fc_cfg.get("gap", 22))
            gp_h = max(2, (int(round(src_h * (canvas_w / max(1, src_w)))) // 2) * 2)

            if placement == "custom" and isinstance(fc_cfg.get("box"), dict):
                box = fc_cfg["box"]
                box_w = max(2, (int(box.get("w", 360)) // 2) * 2)
                box_h = max(2, (int(box.get("h", 360)) // 2) * 2)
                inner_max_w = max(2, box_w - 2 * border_px)
                inner_max_h = max(2, box_h - 2 * border_px)
                fc_x_expr = str(int(box.get("x", left_margin)))
                fc_y_out = int(box.get("y", top_dead + 10))
                gp_y = int(fc_cfg.get("gameplay_y", (canvas_h - gp_h) // 2))
            elif placement == "pip_top_left":
                max_w = int(fc_cfg.get("max_width", 360))
                max_h = int(fc_cfg.get("max_height", 360))
                inner_max_w = max(2, max_w - 2 * border_px)
                inner_max_h = max(2, max_h - 2 * border_px)
                fc_x_expr = str(int(fc_cfg.get("facecam_x", max(left_margin, 160))))
                fc_y_out = int(fc_cfg.get("facecam_y", top_dead + 20))
                gp_y = int(fc_cfg.get("gameplay_y", (canvas_h - gp_h) // 2))
            elif placement == "pip_top_right":
                max_w = int(fc_cfg.get("max_width", 360))
                max_h = int(fc_cfg.get("max_height", 360))
                inner_max_w = max(2, max_w - 2 * border_px)
                inner_max_h = max(2, max_h - 2 * border_px)
                scale_f = min(inner_max_w / fc_w, inner_max_h / fc_h)
                total_fc_w = max(2, (int(fc_w * scale_f) // 2) * 2) + 2 * border_px
                default_x = max(160, safe_right_x - total_fc_w - 10)
                fc_x_expr = str(int(fc_cfg.get("facecam_x", default_x)))
                fc_y_out = int(fc_cfg.get("facecam_y", top_dead + 20))
                gp_y = int(fc_cfg.get("gameplay_y", (canvas_h - gp_h) // 2))
            elif placement == "bottom":
                max_w = int(fc_cfg.get("max_width", min(760, safe_right_x - 160)))
                max_h = int(fc_cfg.get("max_height", 430))
                inner_max_w = max(2, max_w - 2 * border_px)
                inner_max_h = max(2, max_h - 2 * border_px)
                scale_f = min(inner_max_w / fc_w, inner_max_h / fc_h)
                total_fc_w = max(2, (int(fc_w * scale_f) // 2) * 2) + 2 * border_px
                total_fc_h = max(2, (int(fc_h * scale_f) // 2) * 2) + 2 * border_px
                gp_y = int(fc_cfg.get("gameplay_y", top_dead + 15))
                fc_y_out = int(fc_cfg.get("facecam_y", min(safe_bottom - total_fc_h, gp_y + gp_h + gap)))
                fc_x_out = int(fc_cfg.get("facecam_x", max(160, min(safe_right_x - total_fc_w, (canvas_w - total_fc_w) // 2))))
                fc_x_expr = str(fc_x_out)
            else:
                # Default "top" placement inside safe zone (x in 160..920, y in 220..1480)
                max_w = int(fc_cfg.get("max_width", min(760, safe_right_x - 160)))
                max_h = int(fc_cfg.get("max_height", 430))
                inner_max_w = max(2, max_w - 2 * border_px)
                inner_max_h = max(2, max_h - 2 * border_px)
                scale_f = min(inner_max_w / fc_w, inner_max_h / fc_h)
                total_fc_w = max(2, (int(fc_w * scale_f) // 2) * 2) + 2 * border_px
                total_fc_h = max(2, (int(fc_h * scale_f) // 2) * 2) + 2 * border_px
                fc_y_out = int(fc_cfg.get("facecam_y", top_dead + 10))
                default_gp_y = fc_y_out + total_fc_h + gap
                if default_gp_y + gp_h > safe_bottom:
                    default_gp_y = max(fc_y_out + total_fc_h + 8, safe_bottom - gp_h)
                gp_y = int(fc_cfg.get("gameplay_y", default_gp_y))
                fc_x_out = int(fc_cfg.get("facecam_x", max(160, min(safe_right_x - total_fc_w, (canvas_w - total_fc_w) // 2))))
                fc_x_expr = str(fc_x_out)

            border_filter = (
                f",pad=iw+{2 * border_px}:ih+{2 * border_px}:{border_px}:{border_px}:{border_color}"
                if border_px > 0 else ""
            )
            if eff_scale_mode == "fullscreen_crop" or fc_cfg.get("gameplay_fullscreen"):
                return (
                    f"[0:v]split=2[gpsrc][fcsrc];"
                    f"[gpsrc]scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=increase,crop={canvas_w}:{canvas_h}[v_gp];"
                    f"[fcsrc]crop={fc_w}:{fc_h}:{fc_x}:{fc_y},"
                    f"scale={inner_max_w}:{inner_max_h}:force_original_aspect_ratio=decrease:flags=lanczos,"
                    f"scale='trunc(iw/2)*2':'trunc(ih/2)*2'{border_filter}[fc];"
                    f"[v_gp][fc]overlay={fc_x_expr}:{fc_y_out}[{out_label}]"
                )
            return (
                f"[0:v]split=3[bgsrc][fgsrc][fcsrc];"
                f"[bgsrc]scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=increase,crop={canvas_w}:{canvas_h},gblur=sigma={blur_sigma},eq=brightness={bg_dark}[bg];"
                f"[fgsrc]scale={canvas_w}:-2:flags=lanczos[fg];"
                f"[fcsrc]crop={fc_w}:{fc_h}:{fc_x}:{fc_y},"
                f"scale={inner_max_w}:{inner_max_h}:force_original_aspect_ratio=decrease:flags=lanczos,"
                f"scale='trunc(iw/2)*2':'trunc(ih/2)*2'{border_filter}[fc];"
                f"[bg][fg]overlay=(W-w)/2:{gp_y}[v_gp];"
                f"[v_gp][fc]overlay={fc_x_expr}:{fc_y_out}[{out_label}]"
            )

    if eff_layout == "split_vertical":
        half_h = canvas_h // 2
        return (
            f"[0:v]split=2[sl][sr];"
            f"[sl]crop=iw/2:ih:0:0,scale={canvas_w}:{half_h}:force_original_aspect_ratio=increase,crop={canvas_w}:{half_h}[topv];"
            f"[sr]crop=iw/2:ih:iw/2:0,scale={canvas_w}:{half_h}:force_original_aspect_ratio=increase,crop={canvas_w}:{half_h}[botv];"
            f"[topv][botv]vstack=inputs=2[{out_label}]"
        )

    blur_sigma = preset.get("blur_sigma", 35)
    bg_dark = preset.get("bg_darken", -0.20)
    fg_filter = (
        f"scale={int(canvas_w * 1.15)}:-2,crop={canvas_w}:ih"
        if eff_scale_mode == "fit_width_zoom"
        else f"scale={canvas_w}:-2"
    )
    return (
        f"[0:v]split=2[bgsrc][fgsrc];"
        f"[bgsrc]scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=increase,crop={canvas_w}:{canvas_h},gblur=sigma={blur_sigma},eq=brightness={bg_dark}[bg];"
        f"[fgsrc]{fg_filter}[fg];"
        f"[bg][fg]overlay=(W-w)/2:(H-h)/2[{out_label}]"
    )


def build_audio_filtergraph(
    has_main_audio: bool,
    clip_dur: float,
    audio_gain_db=None,
    bgm_idx=None,
    bgm_volume_db=None,
    preset=None,
    sfx_list=None,
    out_label: str = "amixed",
):
    """Build main audio + optional gain + BGM + SFX + limiter filtergraph."""
    fc_parts = []
    if has_main_audio:
        gain_filter = f",volume={float(audio_gain_db):+.2f}dB" if audio_gain_db is not None else ""
        fc_parts.append(f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asetpts=PTS-STARTPTS{gain_filter}[amain]")
    else:
        fc_parts.append(
            f"anullsrc=channel_layout=stereo:sample_rate=48000:duration={max(0.1, clip_dur):.6f},"
            f"asetpts=PTS-STARTPTS[amain]"
        )
    audio_streams = ["[amain]"]

    if bgm_idx is not None:
        db = bgm_volume_db if bgm_volume_db is not None else (preset or {}).get("bgm_default_db", -26)
        fade_in_d = min(0.6, max(0.05, clip_dur * 0.2))
        fade_out_d = min(1.4, max(0.05, clip_dur * 0.35))
        fade_out_start = max(0.0, clip_dur - fade_out_d)
        fc_parts.append(
            f"[{bgm_idx}:a]atrim=0:{clip_dur:.3f},asetpts=PTS-STARTPTS,"
            f"aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={db}dB,afade=t=in:st=0:d={fade_in_d:.3f},afade=t=out:st={fade_out_start:.3f}:d={fade_out_d:.3f}[abgm]"
        )
        audio_streams.append("[abgm]")

    for s_i, sfx in enumerate(sfx_list or []):
        delay_ms = max(0, int(round(sfx["time"] * 1000)))
        vol = sfx["volume"]
        fc_parts.append(
            f"[{sfx['idx']}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={vol:.2f},adelay={delay_ms}|{delay_ms}[asfx{s_i}]"
        )
        audio_streams.append(f"[asfx{s_i}]")

    if len(audio_streams) > 1:
        fc_parts.append(
            f"{''.join(audio_streams)}amix=inputs={len(audio_streams)}:duration=first:dropout_transition=0:normalize=0,"
            f"alimiter=limit=0.85:attack=5:release=50:level=disabled[{out_label}]"
        )
        return fc_parts, f"[{out_label}]"
    elif has_main_audio:
        fc_parts.append(f"[amain]alimiter=limit=0.85:attack=5:release=50:level=disabled[{out_label}]")
        return fc_parts, f"[{out_label}]"
    else:
        return fc_parts, "[amain]"


def measure_loudnorm_stats(
    compacted_mp4: Path,
    has_main_audio: bool,
    clip_dur: float,
    target_lufs: float,
    audio_gain_db=None,
    bgm_path=None,
    bgm_volume_db=None,
    preset=None,
    sfx_events=None,
):
    """Run Pass 1 loudnorm measurement on the mixed main body audio before Step 3 encode."""
    if not has_main_audio and not bgm_path and not sfx_events:
        return None

    cmd = [FFMPEG_BIN, "-y", "-i", str(compacted_mp4)]
    next_idx = 1

    p1_bgm_idx = None
    if bgm_path:
        cmd.extend(["-stream_loop", "-1", "-i", bgm_path])
        p1_bgm_idx = next_idx
        next_idx += 1

    p1_sfx = []
    for ev in (sfx_events or []):
        sfx_path = resolve_asset_file(ev.get("file"), SFX_DIR, label="SFX")
        if sfx_path:
            cmd.extend(["-i", sfx_path])
            p1_sfx.append({
                "idx": next_idx,
                "time": parse_timestamp(ev.get("time", 0.0)),
                "volume": float(ev.get("volume", 0.75)),
                "name": Path(sfx_path).name,
            })
            next_idx += 1

    audio_fc, mixed_pad = build_audio_filtergraph(
        has_main_audio=has_main_audio,
        clip_dur=clip_dur,
        audio_gain_db=audio_gain_db,
        bgm_idx=p1_bgm_idx,
        bgm_volume_db=bgm_volume_db,
        preset=preset,
        sfx_list=p1_sfx,
        out_label="amixed",
    )
    target_i = float(target_lufs)
    audio_fc.append(
        f"{mixed_pad}loudnorm=I={target_i:.1f}:TP=-1.5:LRA=7:linear=true:print_format=json[ap1]"
    )

    cmd.extend([
        "-filter_complex", ";".join(audio_fc),
        "-map", "[ap1]",
        "-vn",
        "-t", f"{max(0.1, clip_dur) + 0.5:.3f}",
        "-f", "null", "-",
    ])
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        print("[WARN] Pass 1 loudnorm gagal; fallback ke audio tanpa loudnorm.")
        return None

    # Parse last JSON block emitted by loudnorm
    stderr_txt = res.stderr or ""
    last_lbrace = stderr_txt.rfind("{")
    last_rbrace = stderr_txt.rfind("}")
    if last_lbrace == -1 or last_rbrace <= last_lbrace:
        print("[WARN] Pass 1 loudnorm JSON tidak ditemukan; fallback ke audio tanpa loudnorm.")
        return None
    try:
        stats = json.loads(stderr_txt[last_lbrace:last_rbrace + 1])
        required_keys = ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")
        parsed = {}
        for k in required_keys:
            val = float(stats[k])
            if not (val == val and abs(val) != float("inf")):
                return None
            parsed[k] = stats[k]
        if float(parsed["input_i"]) <= -70.0:
            return None
        return parsed
    except Exception:
        return None


def process_clip(
    input_video,
    output_dir,
    output_filename_base,
    preset_name="podcast-clean",
    start_time=None,
    end_time=None,
    segments=None,
    title_bar_text=None,
    auto_subtitle=False,
    subtitle_ass_path=None,
    subtitle_corrections=None,
    subtitle_keywords=None,
    whisper_model="small",
    whisper_device="auto",
    whisper_no_vad=True,
    sfx_events=None,
    bgm_spec=None,
    bgm_volume_db=None,
    watermark_spec=None,
    watermark_position="auto",
    watermark_rect=None,
    watermark_opacity=None,
    watermark_loop=True,
    watermark_scale=None,
    watermark_key_color=None,
    watermark_key_similarity=0.08,
    watermark_key_blend=0.05,
    watermark_despill=False,
    watermark_enable=None,
    layout_mode=None,
    video_scale_mode=None,
    color_grade="__PRESET__",
    title_bar_y_pos=None,
    title_bar_override=None,
    facecam_crop=None,
    facecam_layout=None,
    facecam_placement=None,
    punch_zoom_events=None,
    end_template_path=None,
    final_delivery_dir=None,
    final_delivery_filename=None,
    skip_thumbnail=False,
    caption_content=None,
    required_hashtags=None,
    thumbnail_time="00:00:02",
    thumbnail_hook_line1=None,
    thumbnail_hook_line2=None,
    run_inspect=True,
    force_reframe=False,
    audio_gain_db=None,
    target_lufs=-14.0,
):
    styles_cfg = json.loads(STYLES_PATH.read_text(encoding="utf-8"))
    canvas_w = styles_cfg["canvas"]["width"]
    canvas_h = styles_cfg["canvas"]["height"]
    safe_zone = styles_cfg.get("safe_zone", {})
    preset = styles_cfg["presets"].get(preset_name, styles_cfg["presets"]["podcast-clean"])
    thumb_cfg = styles_cfg.get("thumbnail", {})

    # Validate optional post-Step-3 end_template_path before rendering
    end_tpl_str = str(end_template_path).strip() if end_template_path else ""
    use_end_template = bool(end_tpl_str) and end_tpl_str.lower() not in {"none", "null", "false", "no", "tanpa"}
    resolved_end_template = None
    tmpl_info = None
    if use_end_template:
        resolved_end_template = resolve_asset_file(end_tpl_str, ASSET_DIR, label="END_TEMPLATE")
        if not resolved_end_template or not Path(resolved_end_template).exists():
            print(f"[ERROR] End template tidak ditemukan: {end_template_path}")
            return False
        tmpl_info = probe_media_details(resolved_end_template)
        if tmpl_info["v_dur"] <= 0:
            print(f"[ERROR] End template tidak valid atau durasi <= 0: {resolved_end_template}")
            return False

    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    final_video = output_path / f"{output_filename_base}.mp4"
    final_caption = output_path / "caption.txt"
    final_thumb = output_path / "thumbnail.jpg"
    final_ass = output_path / f"{output_filename_base}.ass"

    with tempfile.TemporaryDirectory(prefix="clip_work_") as tmp_str:
        tmp_dir = Path(tmp_str)
        compacted_mp4 = tmp_dir / "compacted.mp4"

        print(f"[1/5] Cutting & compacting video (preset={preset_name})...")
        if not build_compacted_clip(Path(input_video), compacted_mp4, segments=segments, start_time=start_time, end_time=end_time):
            return False

        comp_info = probe_media_details(compacted_mp4)
        src_w, src_h, clip_dur = comp_info["width"], comp_info["height"], comp_info["v_dur"]
        is_landscape = src_w > src_h

        # Step 2: Dynamic ASS Subtitle generation (if requested and no prebuilt .ass passed)
        active_ass = None
        if subtitle_ass_path and Path(subtitle_ass_path).exists():
            active_ass = Path(subtitle_ass_path)
        elif auto_subtitle:
            print("[2/5] Auto-transcribing & building dynamic ASS subtitle...")
            transcript_json = tmp_dir / "transcript.json"
            t_cmd = [
                sys.executable,
                str(SCRIPTS_DIR / "transcribe.py"),
                "--input", str(compacted_mp4),
                "--output", str(transcript_json),
                "--language", "id",
                "--model", whisper_model,
                "--device", str(whisper_device or "auto"),
            ]
            if whisper_no_vad:
                t_cmd.append("--no-vad")
            if run_cmd(t_cmd, quiet=False) and transcript_json.exists():
                sub_cmd = [
                    sys.executable,
                    str(SCRIPTS_DIR / "subtitle_builder.py"),
                    "--transcript", str(transcript_json),
                    "--output", str(final_ass),
                    "--preset", preset_name,
                ]
                if subtitle_corrections:
                    corr_file = tmp_dir / "corrections.json"
                    corr_file.write_text(json.dumps(subtitle_corrections, ensure_ascii=False), encoding="utf-8")
                    sub_cmd.extend(["--corrections", str(corr_file)])
                if subtitle_keywords:
                    sub_cmd.extend(["--keywords", ",".join(subtitle_keywords)])
                if run_cmd(sub_cmd, quiet=False) and final_ass.exists():
                    active_ass = final_ass
            else:
                print("[WARN] Auto-subtitle dilewati karena transcribe.py belum tersedia/gagal.")
        else:
            print("[2/5] Subtitle otomatis tidak diaktifkan untuk klip ini.")

        # Step 3: Build FFmpeg visual + audio filtergraph (main body only; NEVER touches end_template)
        print("[3/5] Rendering final clip with preset layout, overlays, subtitles & audio...")
        inputs = [FFMPEG_BIN, "-y", "-i", str(compacted_mp4)]
        next_idx = 1

        # Optional Title Bar / 3s Hook PNG overlay
        title_idx = None
        title_cfg = dict(preset.get("title_bar", {}))
        if isinstance(title_bar_override, dict):
            title_cfg.update({k: v for k, v in title_bar_override.items() if v is not None})
        if title_bar_y_pos is not None:
            title_cfg["y_pos"] = int(title_bar_y_pos)
        if title_bar_text and title_cfg.get("enabled", False):
            title_png = tmp_dir / "title_overlay.png"
            render_title_overlay_png(title_bar_text, title_cfg, thumb_cfg, title_png, canvas_w, canvas_h)
            inputs.extend(["-i", str(title_png)])
            title_idx = next_idx
            next_idx += 1

        # Optional Watermark (PURELY from brief + Asset/ priority)
        wm_idx = None
        wm_is_video = False
        wm_info = None
        wm_path = resolve_asset_file(watermark_spec, ASSET_DIR, label="WATERMARK")
        if wm_path:
            wm_info = probe_media_details(wm_path)
            wm_ext = Path(wm_path).suffix.lower()
            image_exts = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"}
            video_exts = {".mov", ".mp4", ".webm", ".mkv", ".avi", ".gif"}
            wm_is_video = (wm_ext in video_exts) or (wm_ext not in image_exts and wm_info.get("v_dur", 0.0) > 0.1)
            if wm_is_video and watermark_loop:
                inputs.extend(["-stream_loop", "-1", "-i", wm_path])
            else:
                inputs.extend(["-i", wm_path])
            wm_idx = next_idx
            next_idx += 1

        # Optional BGM
        bgm_idx = None
        bgm_path = resolve_asset_file(bgm_spec, BGM_DIR, label="BGM")
        if bgm_path:
            inputs.extend(["-stream_loop", "-1", "-i", bgm_path])
            bgm_idx = next_idx
            next_idx += 1

        # Optional SFX events
        resolved_sfx = []
        for ev in (sfx_events or []):
            sfx_path = resolve_asset_file(ev.get("file"), SFX_DIR, label="SFX")
            if sfx_path:
                inputs.extend(["-i", sfx_path])
                resolved_sfx.append({
                    "idx": next_idx,
                    "time": parse_timestamp(ev.get("time", 0.0)),
                    "volume": float(ev.get("volume", 0.75)),
                    "name": Path(sfx_path).name,
                })
                next_idx += 1

        fc = [
            build_base_layout_filter(
                layout_mode=layout_mode,
                preset=preset,
                canvas_w=canvas_w,
                canvas_h=canvas_h,
                is_landscape=is_landscape,
                force_reframe=force_reframe,
                src_w=src_w,
                src_h=src_h,
                video_scale_mode=video_scale_mode,
                facecam_crop=facecam_crop,
                facecam_layout=facecam_layout,
                facecam_placement=facecam_placement,
                safe_zone=safe_zone,
                out_label="vbase",
            )
        ]
        vcur = "vbase"

        # Optional Color Grade (sentinel "__PRESET__" preserves preset default; null/"none" disables)
        if color_grade == "__PRESET__":
            eff_color_grade = preset.get("color_grade")
        elif color_grade is None or str(color_grade).strip().lower() in {"", "none", "null", "false", "off"}:
            eff_color_grade = None
        else:
            eff_color_grade = str(color_grade).strip()
        if eff_color_grade:
            fc.append(f"[{vcur}]{eff_color_grade}[vgrade]")
            vcur = "vgrade"

        # Optional Subtle Slow Zoom-In (cinematic-deeptalk)
        motion = preset.get("motion", {})
        if motion.get("slow_zoom") and clip_dur > 1.0:
            end_s = float(motion.get("slow_zoom_end_scale", 1.07))
            delta = max(0.01, end_s - 1.0)
            pad_w = int(canvas_w * end_s)
            pad_h = int(canvas_h * end_s)
            fc.append(
                f"[{vcur}]scale={pad_w}:{pad_h},"
                f"crop=w='iw/(1+{delta:.4f}*min(t/{clip_dur:.3f},1))':h='ih/(1+{delta:.4f}*min(t/{clip_dur:.3f},1))':"
                f"x='(iw-ow)/2':y='(ih-oh)/2',scale={canvas_w}:{canvas_h}[vzoom]"
            )
            vcur = "vzoom"

        # Optional Opt-In Punch Zoom pulses (ONLY when allow_punch_zoom is true AND punch_zoom_events provided)
        if motion.get("allow_punch_zoom") and punch_zoom_events and clip_dur > 0.5:
            terms = []
            max_scale = 1.0
            for ev in punch_zoom_events:
                if not isinstance(ev, dict):
                    continue
                t0 = max(0.0, parse_timestamp(ev.get("time", 0.0)))
                dur_ev = max(0.08, float(ev.get("duration", 0.35)))
                s_ev = max(1.01, float(ev.get("scale", motion.get("punch_zoom_scale", 1.15))))
                max_scale = max(max_scale, s_ev)
                delta_ev = s_ev - 1.0
                terms.append(
                    f"between(in_time,{t0:.3f},{t0 + dur_ev:.3f})*{delta_ev:.4f}*sin(PI*(in_time-{t0:.3f})/{dur_ev:.3f})"
                )
            if terms:
                scale_expr = f"min({max_scale:.4f},1+({'+'.join(terms)}))"
                fc.append(
                    f"[{vcur}]fps=30,"
                    f"zoompan=z='{scale_expr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                    f"d=1:s={canvas_w}x{canvas_h}:fps=30,setsar=1[vpunch]"
                )
                vcur = "vpunch"

        # Optional Title Bar / 3s Hook PNG Overlay
        if title_idx is not None:
            if title_cfg.get("style") == "hook_3s_bold":
                dur_h = float(title_cfg.get("duration_sec", 3.2))
                fc.append(f"[{vcur}][{title_idx}:v]overlay=0:0:enable='between(t,0,{dur_h:.2f})'[vtitle]")
            else:
                fc.append(f"[{vcur}][{title_idx}:v]overlay=0:0[vtitle]")
            vcur = "vtitle"

        # Optional Watermark Overlay (watermark_rect evaluated BEFORE is_full_overlay; supports looped/keyed video bumpers)
        if wm_idx is not None:
            wm_w = wm_info["width"] if wm_info else 1080
            wm_h = wm_info["height"] if wm_info else 1920
            is_full_overlay = wm_w >= canvas_w * 0.8 and wm_h >= canvas_h * 0.8
            pos_map = {
                "auto": "(W-w)/2:240",
                "top-center": "(W-w)/2:240",
                "top-left": "50:240",
                "top-right": "(W-w-170):240",
                "bottom-center": "(W-w)/2:(H-h-460)",
                "bottom-left": "50:(H-h-460)",
                "bottom-right": "(W-w-170):(H-h-460)",
                "center": "(W-w)/2:(H-h)/2",
            }
            wm_dict = watermark_rect if isinstance(watermark_rect, dict) else {}
            raw_op = wm_dict.get("opacity") if wm_dict.get("opacity") is not None else watermark_opacity
            opacity = max(0.0, min(1.0, float(raw_op))) if raw_op is not None else 1.0
            key_color = wm_dict.get("key_color") if wm_dict.get("key_color") is not None else watermark_key_color
            key_sim = float(wm_dict.get("key_similarity") if wm_dict.get("key_similarity") is not None else watermark_key_similarity)
            key_blend = float(wm_dict.get("key_blend") if wm_dict.get("key_blend") is not None else watermark_key_blend)
            despill = bool(wm_dict.get("despill") if wm_dict.get("despill") is not None else watermark_despill)
            key_mode = wm_dict.get("key_mode")
            wm_scale_f = wm_dict.get("scale") if wm_dict.get("scale") is not None else watermark_scale
            wm_enable_expr = wm_dict.get("enable") if wm_dict.get("enable") is not None else watermark_enable

            has_rect_fields = any(
                wm_dict.get(k) is not None for k in ("x", "y", "width", "height", "w", "h")
            )

            wm_filters = []
            if wm_is_video:
                wm_filters.append("fps=30,setpts=PTS-STARTPTS")

            scale_filters = []
            if has_rect_fields:
                rw = wm_dict.get("width", wm_dict.get("w"))
                rh = wm_dict.get("height", wm_dict.get("h"))
                rw_i = int(rw) if rw is not None and int(rw) > 0 else None
                rh_i = int(rh) if rh is not None and int(rh) > 0 else None
                if rw_i and rh_i:
                    scale_filters.append(f"scale={rw_i}:{rh_i}:flags=lanczos")
                elif rw_i:
                    scale_filters.append(f"scale={rw_i}:-2:flags=lanczos")
                elif rh_i:
                    scale_filters.append(f"scale=-2:{rh_i}:flags=lanczos")
                elif wm_scale_f is not None:
                    scale_filters.append(f"scale='trunc(iw*{float(wm_scale_f):.4f}/2)*2':-2:flags=lanczos")

                default_coords = pos_map.get(watermark_position, "(W-w)/2:240")
                def_x, def_y = default_coords.split(":", 1)
                wx = wm_dict.get("x")
                wy = wm_dict.get("y")
                x_expr = str(int(wx)) if isinstance(wx, (int, float)) else (str(wx) if wx is not None else def_x)
                y_expr = str(int(wy)) if isinstance(wy, (int, float)) else (str(wy) if wy is not None else def_y)
                coords = f"{x_expr}:{y_expr}"
            elif watermark_position == "full-frame" or (watermark_position == "auto" and is_full_overlay):
                scale_filters.append(f"scale={canvas_w}:{canvas_h}:flags=lanczos")
                coords = "0:0"
            else:
                if wm_scale_f is not None:
                    scale_filters.append(f"scale='trunc(iw*{float(wm_scale_f):.4f}/2)*2':-2:flags=lanczos")
                coords = pos_map.get(watermark_position, "(W-w)/2:240")

            key_filters = []
            has_rgba = False
            use_colorkey = True
            if key_color and str(key_color).strip().lower() not in {"none", "null", "false"}:
                kc = str(key_color).strip()
                if kc.startswith("#"):
                    kc = "0x" + kc[1:]
                is_black = kc.lower() in {"black", "0x000000", "000000"}
                km = str(key_mode).strip().lower() if key_mode else None
                use_colorkey = (km == "colorkey") or (km is None and is_black)
                key_filters.append("format=rgba")
                has_rgba = True
                if use_colorkey:
                    key_filters.append(f"colorkey=color={kc}:similarity={key_sim:.3f}:blend={key_blend:.3f}")
                else:
                    key_filters.append(f"chromakey=color={kc}:similarity={key_sim:.3f}:blend={key_blend:.3f}")
                    if despill:
                        key_filters.append("despill=type=green")

            # For chromakey (green-screen), key before scaling to avoid Lanczos edge halos;
            # for colorkey (black bg), scale first for speed and clean edge feathering.
            if key_filters and not use_colorkey:
                wm_filters.extend(key_filters)
                wm_filters.extend(scale_filters)
            else:
                wm_filters.extend(scale_filters)
                wm_filters.extend(key_filters)

            if opacity < 0.999:
                if not has_rgba:
                    wm_filters.append("format=rgba")
                wm_filters.append(f"colorchannelmixer=aa={opacity:.4f}")

            ov_opts = []
            if wm_is_video and watermark_loop:
                ov_opts.append("shortest=1")
            if wm_enable_expr:
                ov_opts.append(f"enable='{wm_enable_expr}'")
            ov_suffix = (":" + ":".join(ov_opts)) if ov_opts else ""

            if wm_filters:
                fc.append(f"[{wm_idx}:v]{','.join(wm_filters)}[wmproc];[{vcur}][wmproc]overlay={coords}{ov_suffix}[vwm]")
            else:
                fc.append(f"[{vcur}][{wm_idx}:v]overlay={coords}{ov_suffix}[vwm]")
            vcur = "vwm"

        # Optional Dynamic ASS Subtitle Burn-In (staged to ASCII-safe tmp_dir path for Windows FFmpeg 9.1 safety)
        if active_ass is not None:
            staged_ass = tmp_dir / "active_sub.ass"
            shutil.copy2(active_ass, staged_ass)
            ass_esc = escape_ffmpeg_filter_path(staged_ass)
            fc.append(f"[{vcur}]ass='{ass_esc}'[vsub]")
            vcur = "vsub"

        # Audio Graph (Normalized 48kHz stereo voice + optional gain + BGM + SFX + optional two-pass loudnorm)
        audio_fc, audio_map = build_audio_filtergraph(
            has_main_audio=comp_info["has_audio"],
            clip_dur=clip_dur,
            audio_gain_db=audio_gain_db,
            bgm_idx=bgm_idx,
            bgm_volume_db=bgm_volume_db,
            preset=preset,
            sfx_list=resolved_sfx,
            out_label="amixed",
        )
        fc.extend(audio_fc)

        use_loudnorm = (
            target_lufs is not None
            and target_lufs is not False
            and str(target_lufs).strip().lower() not in {"none", "null", "false", "off", "0", ""}
        )
        if use_loudnorm:
            print(f"[3a/5] Running two-pass loudnorm measurement (target={float(target_lufs):.1f} LUFS)...")
            ln_stats = measure_loudnorm_stats(
                compacted_mp4=compacted_mp4,
                has_main_audio=comp_info["has_audio"],
                clip_dur=clip_dur,
                target_lufs=float(target_lufs),
                audio_gain_db=audio_gain_db,
                bgm_path=bgm_path,
                bgm_volume_db=bgm_volume_db,
                preset=preset,
                sfx_events=sfx_events,
            )
            if ln_stats:
                print(
                    f"[LOUDNORM] Pass 1: I={ln_stats['input_i']} LUFS, TP={ln_stats['input_tp']} dBTP, "
                    f"LRA={ln_stats['input_lra']} LU, offset={ln_stats['target_offset']} dB -> Pass 2 linear=true"
                )
                fc.append(
                    f"{audio_map}loudnorm=I={float(target_lufs):.1f}:TP=-1.5:LRA=7:linear=true:"
                    f"measured_I={ln_stats['input_i']}:measured_TP={ln_stats['input_tp']}:"
                    f"measured_LRA={ln_stats['input_lra']}:measured_thresh={ln_stats['input_thresh']}:"
                    f"offset={ln_stats['target_offset']},"
                    f"aformat=sample_rates=48000:channel_layouts=stereo[aout]"
                )
                audio_map = "[aout]"
            else:
                print("[WARN] Melewati Pass 2 loudnorm karena input senyap atau pengukuran gagal.")

        step3_out = (tmp_dir / "main_rendered.mp4") if resolved_end_template else final_video
        step3_crf = "16" if resolved_end_template else "19"

        cmd = inputs + [
            "-filter_complex", ";".join(fc),
            "-map", f"[{vcur}]",
            "-map", audio_map,
            "-r", "30",
            "-c:v", "libx264", "-preset", "fast", "-crf", step3_crf, "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-movflags", "+faststart",
            str(step3_out),
        ]

        if not run_cmd(cmd, quiet=True):
            return False

        # Step 3b: Post-Render End Template Concatenation (strictly AFTER Step 3; ZERO filters/overlays touch template)
        if resolved_end_template:
            print("[3b/5] Concatenating unmodified end-template cleanly...")
            main_info = probe_media_details(step3_out)
            main_dur = max(0.1, main_info["v_dur"])
            tpl_dur = tmpl_info["v_dur"]

            concat_fc = [
                f"[0:v]scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=decrease,"
                f"pad={canvas_w}:{canvas_h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p,setpts=PTS-STARTPTS[v0]",
            ]
            if main_info["has_audio"]:
                concat_fc.append(
                    f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                    f"apad=whole_dur={main_dur:.6f},atrim=0:{main_dur:.6f},asetpts=PTS-STARTPTS[a0]"
                )
            else:
                concat_fc.append(
                    f"anullsrc=channel_layout=stereo:sample_rate=48000:duration={main_dur:.6f},asetpts=PTS-STARTPTS[a0]"
                )

            concat_fc.append(
                f"[1:v]scale='trunc(iw*sar/2)*2':ih,setsar=1,"
                f"scale={canvas_w}:{canvas_h}:force_original_aspect_ratio=decrease:flags=lanczos,"
                f"pad={canvas_w}:{canvas_h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p,setpts=PTS-STARTPTS[v1]"
            )
            if tmpl_info["has_audio"]:
                concat_fc.append(
                    f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                    f"apad=whole_dur={tpl_dur:.6f},atrim=0:{tpl_dur:.6f},asetpts=PTS-STARTPTS[a1]"
                )
            else:
                concat_fc.append(
                    f"anullsrc=channel_layout=stereo:sample_rate=48000:duration={tpl_dur:.6f},asetpts=PTS-STARTPTS[a1]"
                )
            concat_fc.append("[v0][a0][v1][a1]concat=n=2:v=1:a=1[vfinal][afinal]")

            concat_cmd = [
                FFMPEG_BIN, "-y",
                "-i", str(step3_out),
                "-i", str(resolved_end_template),
                "-filter_complex", ";".join(concat_fc),
                "-map", "[vfinal]", "-map", "[afinal]",
                "-r", "30",
                "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                "-movflags", "+faststart",
                str(final_video),
            ]
            if not run_cmd(concat_cmd, quiet=True):
                return False

        # Step 4: Thumbnail (extract from clean pre-subtitle base canvas when hook text is used, or pre-concat step3_out)
        if skip_thumbnail:
            print("[4/5] Pembuatan thumbnail dilewati (skip_thumbnail=True).")
        else:
            print("[4/5] Generating thumbnail & caption...")
            if thumbnail_hook_line1 or thumbnail_hook_line2:
                clean_thumb_mp4 = tmp_dir / "clean_thumb_frame.jpg"
                t_sec = parse_timestamp(thumbnail_time)
                t_fc = build_base_layout_filter(
                    layout_mode=layout_mode,
                    preset=preset,
                    canvas_w=canvas_w,
                    canvas_h=canvas_h,
                    is_landscape=is_landscape,
                    force_reframe=force_reframe,
                    src_w=src_w,
                    src_h=src_h,
                    video_scale_mode=video_scale_mode,
                    facecam_crop=facecam_crop,
                    facecam_layout=facecam_layout,
                    facecam_placement=facecam_placement,
                    safe_zone=safe_zone,
                    out_label="vth",
                )
                thumb_frame_cmd = [
                    FFMPEG_BIN, "-y",
                    "-ss", f"{t_sec:.2f}",
                    "-i", str(compacted_mp4),
                    "-filter_complex", t_fc,
                    "-map", "[vth]",
                    "-vframes", "1", "-q:v", "2",
                    str(clean_thumb_mp4),
                ]
                if run_cmd(thumb_frame_cmd, quiet=True) and clean_thumb_mp4.exists():
                    render_hook_thumbnail_from_image(
                        base_image_path=clean_thumb_mp4,
                        thumb_out=final_thumb,
                        line1=thumbnail_hook_line1,
                        line2=thumbnail_hook_line2,
                        thumb_cfg=thumb_cfg,
                    )
                else:
                    render_hook_thumbnail(
                        video_path=step3_out,
                        thumb_out=final_thumb,
                        thumb_time=thumbnail_time,
                        line1=thumbnail_hook_line1,
                        line2=thumbnail_hook_line2,
                        thumb_cfg=thumb_cfg,
                    )
            else:
                render_hook_thumbnail(
                    video_path=step3_out,
                    thumb_out=final_thumb,
                    thumb_time=thumbnail_time,
                    line1=None,
                    line2=None,
                    thumb_cfg=thumb_cfg,
                )

    if caption_content:
        final_caption.write_text(caption_content.strip() + "\n", encoding="utf-8")

    # Step 5: Generate QA & Manager Inspection Package
    if run_inspect:
        print("[5/5] Building QA & Manager inspection package...")
        insp_cmd = [
            sys.executable,
            str(SCRIPTS_DIR / "inspect_pack.py"),
            "--video", str(final_video),
            "--outdir", str(output_path),
            "--preset", preset_name,
        ]
        if active_ass and active_ass.exists():
            insp_cmd.extend(["--ass", str(active_ass)])
        if final_caption.exists():
            insp_cmd.extend(["--caption", str(final_caption)])
        if sfx_events:
            insp_cmd.extend(["--sfx-json", json.dumps(sfx_events, ensure_ascii=False)])
        if resolved_end_template and Path(resolved_end_template).exists():
            insp_cmd.extend(["--end-template", str(resolved_end_template)])
        if required_hashtags and str(required_hashtags).strip():
            insp_cmd.extend(["--required-hashtags", str(required_hashtags).strip()])
        run_cmd(insp_cmd, quiet=False)

    # Clean final delivery (copies ONLY the final .mp4 deliverable, keeping QA/intermediate files in output_path)
    if final_delivery_dir and str(final_delivery_dir).strip().lower() not in {"none", "null", "false"}:
        delivery_root = Path(final_delivery_dir)
        delivery_root.mkdir(parents=True, exist_ok=True)
        dest_name = final_delivery_filename or final_video.name
        dest_path = delivery_root / dest_name
        shutil.copy2(final_video, dest_path)
        print(f"[DELIVERY] Clean MP4 copied to: {dest_path}")

    print(f"[DONE] Clip package ready: {output_path}")
    return True


def process_brief_json(brief_file):
    brief_path = Path(brief_file)
    data = json.loads(brief_path.read_text(encoding="utf-8"))

    project_name = data.get("project_name", "General")
    output_root = Path(data.get("output_root", "outputs"))
    base_finish_dir = output_root / project_name

    default_preset = data.get("preset", "podcast-clean")
    default_watermark = data.get("watermark_path", data.get("watermark", None))
    default_wm_pos = data.get("watermark_position", "auto")
    default_wm_rect = data.get("watermark_rect", None)
    default_wm_opacity = data.get("watermark_opacity", None)
    default_wm_loop = data.get("watermark_loop", True)
    default_wm_scale = data.get("watermark_scale", None)
    default_wm_key_color = data.get("watermark_key_color", None)
    default_wm_key_sim = data.get("watermark_key_similarity", 0.08)
    default_wm_key_blend = data.get("watermark_key_blend", 0.05)
    default_wm_despill = bool(data.get("watermark_despill", False))
    default_wm_enable = data.get("watermark_enable", None)
    default_auto_sub = bool(data.get("auto_subtitle", True))
    default_whisper_model = data.get("whisper_model", "small")
    default_whisper_device = data.get("whisper_device", "auto")
    default_whisper_no_vad = bool(data.get("whisper_no_vad", True))
    default_layout_mode = data.get("layout_mode", None)
    default_video_scale_mode = data.get("video_scale_mode", None)
    default_color_grade = data["color_grade"] if "color_grade" in data else "__PRESET__"
    default_title_bar_y_pos = data.get("title_bar_y_pos", None)
    default_title_bar_override = data.get("title_bar", None) if isinstance(data.get("title_bar"), dict) else None
    default_facecam_crop = data.get("facecam_crop", None)
    default_facecam_layout = data.get("facecam_layout", None)
    default_facecam_placement = data.get("facecam_placement", None)
    default_end_template = data["end_template_path"] if "end_template_path" in data else data.get("outro_path", None)
    default_final_delivery_dir = data.get("final_delivery_dir", None)
    default_skip_thumbnail = bool(data.get("skip_thumbnail", False))
    default_required_hashtags = data.get("required_hashtags", None)
    default_target_lufs = data["target_lufs"] if "target_lufs" in data else -14.0

    def _fmt_meta_field(val):
        if isinstance(val, list):
            return " ".join(str(x).strip() for x in val if str(x).strip())
        return str(val or "").strip()

    clips = data.get("clips", [])
    print(f"Total clips to process: {len(clips)} | Project: {project_name} | Default Preset: {default_preset}")

    delivered_targets = set()

    for idx, clip in enumerate(clips, 1):
        input_video = clip["input_video"] if "input_video" in clip else data.get("input_video")

        if input_video and ("youtube.com" in input_video or "youtu.be" in input_video):
            draft_folder = Path("projects") / project_name / "source"
            draft_folder.mkdir(parents=True, exist_ok=True)
            downloaded_file = draft_folder / f"source_{idx}.mp4"
            if not downloaded_file.exists():
                download_yt(input_video, downloaded_file)
            input_video = str(downloaded_file)

        folder_name = clip.get("folder_name", f"Clip_{idx:02d}")
        output_filename = clip.get("output_filename", folder_name)

        # Caption builder (list-safe for hashtags/mentions preserving exact order)
        raw_mentions = clip["mentions"] if "mentions" in clip else data.get("mentions", "")
        raw_hashtags = clip["hashtags"] if "hashtags" in clip else data.get("hashtags", "")
        caption_parts = [
            p for p in [
                str(clip.get("hook", "") or "").strip(),
                str(clip.get("description", "") or "").strip(),
                str(clip.get("cta_question", "") or "").strip(),
                _fmt_meta_field(raw_mentions),
                _fmt_meta_field(raw_hashtags),
            ]
            if p
        ]
        caption_text = "\n".join(caption_parts)

        clip_wm = clip["watermark_path"] if "watermark_path" in clip else (
            clip["watermark"] if "watermark" in clip else default_watermark
        )
        clip_end_template = (
            clip["end_template_path"]
            if "end_template_path" in clip
            else (clip["outro_path"] if "outro_path" in clip else default_end_template)
        )
        clip_title_override = clip["title_bar"] if isinstance(clip.get("title_bar"), dict) else default_title_bar_override
        clip_title_y = clip["title_bar_y_pos"] if "title_bar_y_pos" in clip else (
            clip_title_override.get("y_pos") if isinstance(clip_title_override, dict) and "y_pos" in clip_title_override else default_title_bar_y_pos
        )
        clip_req_tags = clip["required_hashtags"] if "required_hashtags" in clip else default_required_hashtags
        if isinstance(clip_req_tags, list):
            clip_req_tags = _fmt_meta_field(clip_req_tags)

        clip_delivery_dir = clip["final_delivery_dir"] if "final_delivery_dir" in clip else default_final_delivery_dir
        delivery_filename = None
        if clip_delivery_dir and str(clip_delivery_dir).strip().lower() not in {"none", "null", "false"}:
            candidate = f"{output_filename}.mp4"
            norm_key = (str(Path(clip_delivery_dir).resolve()), candidate.lower())
            if norm_key in delivered_targets:
                candidate = f"{idx:02d}_{output_filename}.mp4"
                print(f"[WARN] Duplicate delivery filename detected; disambiguating to: {candidate}")
                norm_key = (str(Path(clip_delivery_dir).resolve()), candidate.lower())
            delivered_targets.add(norm_key)
            delivery_filename = candidate

        target_dir = base_finish_dir / folder_name
        print(f"\n=== Processing [{idx}/{len(clips)}]: {folder_name} ===")
        process_clip(
            input_video=input_video,
            output_dir=target_dir,
            output_filename_base=output_filename,
            preset_name=clip["preset"] if "preset" in clip else default_preset,
            start_time=clip.get("start_time"),
            end_time=clip.get("end_time"),
            segments=clip.get("segments"),
            title_bar_text=clip.get("title_bar_text"),
            auto_subtitle=clip["auto_subtitle"] if "auto_subtitle" in clip else default_auto_sub,
            subtitle_ass_path=clip.get("subtitle_ass_path"),
            subtitle_corrections=clip["subtitle_corrections"] if "subtitle_corrections" in clip else data.get("subtitle_corrections"),
            subtitle_keywords=clip.get("subtitle_keywords"),
            whisper_model=clip["whisper_model"] if "whisper_model" in clip else default_whisper_model,
            whisper_device=clip["whisper_device"] if "whisper_device" in clip else default_whisper_device,
            whisper_no_vad=bool(clip["whisper_no_vad"]) if "whisper_no_vad" in clip else default_whisper_no_vad,
            sfx_events=clip.get("sfx_events"),
            bgm_spec=clip["bgm"] if "bgm" in clip else data.get("bgm"),
            bgm_volume_db=clip.get("bgm_volume_db"),
            watermark_spec=clip_wm,
            watermark_position=clip["watermark_position"] if "watermark_position" in clip else default_wm_pos,
            watermark_rect=clip["watermark_rect"] if "watermark_rect" in clip else default_wm_rect,
            watermark_opacity=clip["watermark_opacity"] if "watermark_opacity" in clip else default_wm_opacity,
            watermark_loop=clip["watermark_loop"] if "watermark_loop" in clip else default_wm_loop,
            watermark_scale=clip["watermark_scale"] if "watermark_scale" in clip else default_wm_scale,
            watermark_key_color=clip["watermark_key_color"] if "watermark_key_color" in clip else default_wm_key_color,
            watermark_key_similarity=clip["watermark_key_similarity"] if "watermark_key_similarity" in clip else default_wm_key_sim,
            watermark_key_blend=clip["watermark_key_blend"] if "watermark_key_blend" in clip else default_wm_key_blend,
            watermark_despill=bool(clip["watermark_despill"]) if "watermark_despill" in clip else default_wm_despill,
            watermark_enable=clip["watermark_enable"] if "watermark_enable" in clip else default_wm_enable,
            layout_mode=clip["layout_mode"] if "layout_mode" in clip else default_layout_mode,
            video_scale_mode=clip["video_scale_mode"] if "video_scale_mode" in clip else default_video_scale_mode,
            color_grade=clip["color_grade"] if "color_grade" in clip else default_color_grade,
            title_bar_y_pos=clip_title_y,
            title_bar_override=clip_title_override,
            facecam_crop=clip["facecam_crop"] if "facecam_crop" in clip else default_facecam_crop,
            facecam_layout=clip["facecam_layout"] if "facecam_layout" in clip else default_facecam_layout,
            facecam_placement=clip["facecam_placement"] if "facecam_placement" in clip else default_facecam_placement,
            punch_zoom_events=clip.get("punch_zoom_events"),
            end_template_path=clip_end_template,
            final_delivery_dir=clip_delivery_dir,
            final_delivery_filename=delivery_filename,
            skip_thumbnail=bool(clip["skip_thumbnail"]) if "skip_thumbnail" in clip else default_skip_thumbnail,
            caption_content=caption_text,
            required_hashtags=clip_req_tags,
            thumbnail_time=clip.get("thumbnail_time", "00:00:02"),
            thumbnail_hook_line1=clip.get("thumbnail_hook_line1"),
            thumbnail_hook_line2=clip.get("thumbnail_hook_line2"),
            run_inspect=clip.get("run_inspect", True),
            force_reframe=clip.get("force_reframe", False),
            audio_gain_db=clip.get("audio_gain_db", data.get("audio_gain_db")),
            target_lufs=clip["target_lufs"] if "target_lufs" in clip else default_target_lufs,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Auto Clip Processor v2")
    parser.add_argument("--brief", help="Path to brief.json file")
    args = parser.parse_args()

    if args.brief:
        process_brief_json(args.brief)
    else:
        print("Usage: python auto_clipper.py --brief path/to/brief.json")
