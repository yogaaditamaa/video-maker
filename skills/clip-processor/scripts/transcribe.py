"""
Auto-transcribe audio/video to word-level timestamps JSON + SRT.
Supports:
  1. faster-whisper (recommended, true word-level timestamps, runs locally)
  2. FFmpeg built-in whisper.cpp filter (if a GGML .bin model exists in Asset/models/)

Usage:
  python transcribe.py --input path/to/video.mp4 --output path/to/transcript.json --language id --model small
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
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
MODELS_DIR = Path("Asset") / "models"


def format_srt_time(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    hours = ms // 3_600_000
    ms %= 3_600_000
    minutes = ms // 60_000
    ms %= 60_000
    secs = ms // 1000
    ms %= 1000
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def write_srt(segments, srt_path: Path):
    lines = []
    for idx, seg in enumerate(segments, 1):
        start_s = format_srt_time(seg["start"])
        end_s = format_srt_time(seg["end"])
        text = seg["text"].strip()
        if text:
            lines.append(f"{idx}\n{start_s} --> {end_s}\n{text}\n")
    srt_path.write_text("\n".join(lines), encoding="utf-8")


def decode_audio_ffmpeg(input_path: Path, sample_rate: int = 16000):
    """Decode audio stream to mono float32 numpy array via FFmpeg (avoids PyAV metadata_errors incompatibility)."""
    import numpy as np

    cmd = [
        FFMPEG_BIN,
        "-nostdin",
        "-hide_banner",
        "-loglevel", "error",
        "-i", str(input_path),
        "-vn",
        "-ac", "1",
        "-ar", str(sample_rate),
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "pipe:1",
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0:
        err = res.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"FFmpeg audio decode failed: {err}")
    audio = np.frombuffer(res.stdout, dtype=np.float32).copy()
    return audio


def _install_av_open_compat():
    """Patch av.open if installed PyAV rejects faster-whisper's metadata_errors kwarg."""
    try:
        import av
        import inspect
        sig = inspect.signature(av.open)
        if "metadata_errors" not in sig.parameters:
            orig_open = av.open
            if not getattr(orig_open, "_clip_compat_patched", False):
                def _compat_open(*args, **kwargs):
                    kwargs.pop("metadata_errors", None)
                    return orig_open(*args, **kwargs)
                _compat_open._clip_compat_patched = True
                av.open = _compat_open
    except Exception:
        pass


def _is_audio_non_silent(audio_input, silence_threshold_db: float = -50.0) -> bool:
    """Return True if decoded audio has non-silent energy (or if audio was not pre-decoded)."""
    if isinstance(audio_input, str):
        return True
    try:
        import numpy as np
        if getattr(audio_input, "size", 0) == 0:
            return False
        rms = float(np.sqrt(np.mean(np.square(audio_input, dtype=np.float64))))
        rms_db = 20.0 * math.log10(max(rms, 1e-12))
        return rms_db > silence_threshold_db
    except Exception:
        return True


def _compute_temporal_coverage(segments, duration: float) -> float:
    """Compute fraction of total duration covered by merged speech segments."""
    if duration <= 0.0 or not segments:
        return 0.0
    intervals = []
    for seg in segments:
        s = max(0.0, float(seg.get("start", 0.0)))
        e = min(duration, float(seg.get("end", 0.0)))
        if e > s:
            intervals.append((s, e))
    if not intervals:
        return 0.0
    intervals.sort()
    merged_dur = 0.0
    cur_s, cur_e = intervals[0]
    for s, e in intervals[1:]:
        if s <= cur_e:
            cur_e = max(cur_e, e)
        else:
            merged_dur += cur_e - cur_s
            cur_s, cur_e = s, e
    merged_dur += cur_e - cur_s
    return merged_dur / duration


def _collect_faster_whisper_segments(raw_segments):
    segments = []
    full_text_parts = []
    for seg in raw_segments:
        words = []
        if seg.words:
            for w in seg.words:
                token = w.word.strip()
                if token:
                    words.append({
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3),
                        "word": token,
                    })
        text = seg.text.strip()
        if text:
            full_text_parts.append(text)
            segments.append({
                "start": round(float(seg.start), 3),
                "end": round(float(seg.end), 3),
                "text": text,
                "words": words,
            })
    return segments, full_text_parts


def transcribe_with_faster_whisper(
    input_path: Path,
    language: str,
    model_size: str,
    device: str,
    no_vad: bool = False,
):
    from faster_whisper import WhisperModel

    _install_av_open_compat()
    try:
        audio_input = decode_audio_ffmpeg(input_path, sample_rate=16000)
        if audio_input.size == 0:
            return {
                "engine": "faster-whisper",
                "model": model_size,
                "language": language if language != "auto" else "unknown",
                "duration": 0.0,
                "vad_filter": not no_vad,
                "full_text": "",
                "segments": [],
            }
    except Exception as exc:
        print(f"[WARN] FFmpeg audio decode fallback to file path ({exc})", file=sys.stderr)
        audio_input = str(input_path)

    compute_type = "int8" if device == "cpu" else "float16"
    print(f"[WHISPER] Loading faster-whisper model='{model_size}' device='{device}' ({compute_type})...")
    model = WhisperModel(model_size, device=device, compute_type=compute_type)

    use_vad = not no_vad
    print(f"[WHISPER] Transcribing {input_path.name} (language={language}, vad_filter={use_vad})...")
    transcribe_kwargs = {
        "language": None if language == "auto" else language,
        "word_timestamps": True,
        "vad_filter": use_vad,
    }
    if use_vad:
        transcribe_kwargs["vad_parameters"] = {"min_silence_duration_ms": 350}

    raw_segments, info = model.transcribe(audio_input, **transcribe_kwargs)
    segments, full_text_parts = _collect_faster_whisper_segments(raw_segments)

    total_dur = float(info.duration or 0.0)
    if use_vad and total_dur >= 2.0 and _is_audio_non_silent(audio_input):
        coverage = _compute_temporal_coverage(segments, total_dur)
        if coverage < 0.35:
            print(
                f"[WARN] vad_filter=True produced low temporal coverage ({coverage:.1%} < 35%) "
                f"on non-silent audio; retrying with vad_filter=False...",
                file=sys.stderr,
            )
            use_vad = False
            raw_segments, info = model.transcribe(
                audio_input,
                language=None if language == "auto" else language,
                word_timestamps=True,
                vad_filter=False,
            )
            segments, full_text_parts = _collect_faster_whisper_segments(raw_segments)

    return {
        "engine": "faster-whisper",
        "model": model_size,
        "language": info.language,
        "duration": round(float(info.duration), 3),
        "vad_filter": use_vad,
        "full_text": " ".join(full_text_parts),
        "segments": segments,
    }


def find_ggml_model(model_size: str):
    if not MODELS_DIR.exists():
        return None
    for candidate in MODELS_DIR.glob("*.bin"):
        if model_size.lower() in candidate.name.lower():
            return candidate
    bins = list(MODELS_DIR.glob("*.bin"))
    return bins[0] if bins else None


def transcribe_with_ffmpeg_whisper(input_path: Path, language: str, ggml_model: Path, temp_json: Path):
    print(f"[FFMPEG-WHISPER] Using GGML model: {ggml_model}")
    model_esc = str(ggml_model.resolve()).replace("\\", "/").replace(":", r"\:")
    dest_esc = str(temp_json.resolve()).replace("\\", "/").replace(":", r"\:")
    af = f"whisper=model='{model_esc}':language={language}:format=json:destination='{dest_esc}'"
    cmd = [FFMPEG_BIN, "-y", "-i", str(input_path), "-vn", "-af", af, "-f", "null", "-"]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0 or not temp_json.exists():
        raise RuntimeError(f"FFmpeg whisper filter failed:\n{res.stderr}")

    raw_lines = [ln.strip() for ln in temp_json.read_text(encoding="utf-8").splitlines() if ln.strip()]
    segments = []
    full_text_parts = []
    for ln in raw_lines:
        try:
            obj = json.loads(ln)
        except json.JSONDecodeError:
            continue
        text = obj.get("text", "").strip()
        start = float(obj.get("start", 0.0)) / 1000.0 if obj.get("start", 0) > 10000 else float(obj.get("start", 0.0))
        end = float(obj.get("end", start + 1.0)) / 1000.0 if obj.get("end", 0) > 10000 else float(obj.get("end", start + 1.0))
        if text:
            tokens = text.split()
            dur = max(0.1, end - start)
            step = dur / max(1, len(tokens))
            words = [
                {
                    "start": round(start + i * step, 3),
                    "end": round(start + (i + 1) * step, 3),
                    "word": tok,
                }
                for i, tok in enumerate(tokens)
            ]
            full_text_parts.append(text)
            segments.append({"start": round(start, 3), "end": round(end, 3), "text": text, "words": words})

    return {
        "engine": "ffmpeg-whisper",
        "model": ggml_model.name,
        "language": language,
        "duration": segments[-1]["end"] if segments else 0.0,
        "full_text": " ".join(full_text_parts),
        "segments": segments,
    }


def check_availability():
    status = {"faster_whisper": False, "ffmpeg_ggml_models": []}
    try:
        import faster_whisper  # noqa: F401
        status["faster_whisper"] = True
    except ImportError:
        pass
    if MODELS_DIR.exists():
        status["ffmpeg_ggml_models"] = [p.name for p in MODELS_DIR.glob("*.bin")]
    return status


def main():
    parser = argparse.ArgumentParser(description="Transcribe audio/video to word-level JSON + SRT")
    parser.add_argument("--input", help="Path to input video/audio file")
    parser.add_argument("--output", help="Path to output JSON file")
    parser.add_argument("--srt", help="Optional path to output SRT file")
    parser.add_argument("--language", default="id", help="Language code (default: id)")
    parser.add_argument("--model", default="small", help="Whisper model size: tiny, base, small, medium (default: small)")
    parser.add_argument("--device", default="cpu", choices=["cpu", "cuda", "auto"], help="Compute device (default: cpu)")
    parser.add_argument("--no-vad", action="store_true", help="Disable Silero VAD filter (recommended for noisy gaming audio or pre-cut clips)")
    parser.add_argument("--check", action="store_true", help="Check available transcription engines")
    args = parser.parse_args()

    if args.check:
        print(json.dumps(check_availability(), indent=2))
        return

    if not args.input or not args.output:
        print("Usage: python transcribe.py --input video.mp4 --output transcript.json [--language id] [--model small]")
        sys.exit(1)

    input_path = Path(args.input)
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    avail = check_availability()
    data = None

    if avail["faster_whisper"]:
        if args.device == "auto":
            try:
                import ctranslate2
                device = "cuda" if ctranslate2.get_cuda_device_count() > 0 else "cpu"
            except Exception:
                device = "cpu"
        else:
            device = args.device

        try:
            data = transcribe_with_faster_whisper(input_path, args.language, args.model, device, no_vad=args.no_vad)
        except Exception as exc:
            if args.device == "auto" and device == "cuda":
                print(f"[WARN] CUDA transcription failed ({exc}); falling back to CPU...", file=sys.stderr)
                data = transcribe_with_faster_whisper(input_path, args.language, args.model, "cpu", no_vad=args.no_vad)
            else:
                raise
    else:
        ggml = find_ggml_model(args.model)
        if ggml:
            temp_raw = output_path.with_suffix(".raw.jsonl")
            data = transcribe_with_ffmpeg_whisper(input_path, args.language, ggml, temp_raw)
            if temp_raw.exists():
                temp_raw.unlink()
        else:
            print(
                "[ERROR] Belum ada engine Whisper lokal terpasang.\n"
                "Solusi 1 (Disarankan): pip install faster-whisper\n"
                "Solusi 2: Taruh file model GGML whisper.cpp (.bin) ke Asset/models/",
                file=sys.stderr,
            )
            sys.exit(2)

    output_path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[DONE] Transcript saved: {output_path} ({len(data['segments'])} segments)")

    srt_path = Path(args.srt) if args.srt else output_path.with_suffix(".srt")
    write_srt(data["segments"], srt_path)
    print(f"[DONE] SRT saved: {srt_path}")


if __name__ == "__main__":
    main()
