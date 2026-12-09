"""
Build dynamic ASS (Advanced SubStation Alpha) subtitles with:
  - 2-4 word chunking optimized for mobile short-form retention
  - Active word-by-word color highlight (synchronized to Whisper word timestamps)
  - Optional power-word / QA keyword emphasis
  - Optional subtle pop-in animation
  - Automatic spelling corrections (anti-typo dictionary for names/brands)
  - Preset-aware Safe Zone alignment from presets/styles.json

Usage:
  python subtitle_builder.py --transcript transcript.json --output sub.ass --preset podcast-clean
"""
import argparse
import json
import re
from pathlib import Path

STYLES_PATH = Path(__file__).resolve().parent.parent / "presets" / "styles.json"


def format_ass_time(seconds: float) -> str:
    cs = int(round(max(0.0, seconds) * 100))
    hours = cs // 360_000
    cs %= 360_000
    minutes = cs // 6_000
    cs %= 6_000
    secs = cs // 100
    cs %= 100
    return f"{hours}:{minutes:02d}:{secs:02d}.{cs:02d}"


def escape_ass_text(text: str) -> str:
    return text.replace("\\", "\\\\").replace("{", r"\{").replace("}", r"\}")


def apply_corrections(words_list, corrections: dict):
    """Apply case-insensitive single-word and multi-word spelling fixes."""
    if not corrections:
        return words_list

    # Single-word lookup
    single_map = {}
    multi_rules = []
    for wrong, right in corrections.items():
        w_clean = wrong.strip().lower()
        if " " in w_clean:
            multi_rules.append((w_clean.split(), right.strip()))
        elif w_clean:
            single_map[w_clean] = right.strip()

    result = [dict(w) for w in words_list]

    # Multi-word phrase replacement (merges tokens into first slot, keeps span)
    for pattern_tokens, replacement in multi_rules:
        plen = len(pattern_tokens)
        i = 0
        merged = []
        while i < len(result):
            window = [re.sub(r"[^\w]", "", result[j]["word"].lower()) for j in range(i, min(i + plen, len(result)))]
            if len(window) == plen and window == pattern_tokens:
                merged.append({
                    "start": result[i]["start"],
                    "end": result[i + plen - 1]["end"],
                    "word": replacement,
                })
                i += plen
            else:
                merged.append(result[i])
                i += 1
        result = merged

    # Single-word replacement preserving trailing punctuation
    for item in result:
        raw = item["word"]
        m = re.match(r"^([^\w]*)([\w'-]+)([^\w]*)$", raw)
        if m:
            pre, core, post = m.groups()
            if core.lower() in single_map:
                item["word"] = f"{pre}{single_map[core.lower()]}{post}"

    return result


def extract_all_words(transcript_data: dict):
    words = []
    for seg in transcript_data.get("segments", []):
        seg_words = seg.get("words") or []
        if seg_words:
            for w in seg_words:
                tok = str(w.get("word", "")).strip()
                if tok:
                    entry = {
                        "start": float(w["start"]),
                        "end": float(w["end"]),
                        "word": tok,
                    }
                    if w.get("break_after"):
                        entry["break_after"] = True
                    words.append(entry)
        else:
            # Fallback proportional split if only segment timestamps exist
            text = str(seg.get("text", "")).strip()
            tokens = text.split()
            if not tokens:
                continue
            s = float(seg["start"])
            e = float(seg["end"])
            step = max(0.05, (e - s) / len(tokens))
            for idx, tok in enumerate(tokens):
                words.append({
                    "start": round(s + idx * step, 3),
                    "end": round(s + (idx + 1) * step, 3),
                    "word": tok,
                })
    return words


def chunk_words(words, max_words=3, max_chars=24, pause_gap=0.45):
    """Group words into crisp 2-4 word short-form visual chunks."""
    chunks = []
    current = []
    current_chars = 0

    for w in words:
        tok = w["word"]
        gap = (w["start"] - current[-1]["end"]) if current else 0.0
        ends_sentence = bool(current and re.search(r"[.!?]$", current[-1]["word"]))
        force_break = bool(current and current[-1].get("break_after"))

        if current and (
            len(current) >= max_words
            or (current_chars + len(tok) + 1 > max_chars)
            or gap >= pause_gap
            or ends_sentence
            or force_break
        ):
            chunks.append(current)
            current = []
            current_chars = 0

        current.append(w)
        current_chars += len(tok) + (1 if len(current) > 1 else 0)

    if current:
        chunks.append(current)
    return chunks


def build_ass(
    transcript_data: dict,
    preset_name: str = "podcast-clean",
    corrections: dict = None,
    keywords: list = None,
    styles_path: Path = STYLES_PATH,
) -> str:
    styles_cfg = json.loads(styles_path.read_text(encoding="utf-8"))
    canvas = styles_cfg["canvas"]
    safe = styles_cfg["safe_zone"]
    preset = styles_cfg["presets"].get(preset_name, styles_cfg["presets"]["podcast-clean"])
    sub = preset["subtitle"]

    words = extract_all_words(transcript_data)
    words = apply_corrections(words, corrections or {})

    chunks = chunk_words(
        words,
        max_words=sub.get("max_words_per_chunk", 3),
        max_chars=26,
    )

    keyword_set = {k.strip().lower() for k in (keywords or []) if k.strip()}
    primary = sub["primary_color_ass"]
    highlight = sub["highlight_color_ass"]
    outline_col = sub["outline_color_ass"]
    shadow_col = sub["shadow_color_ass"]
    uppercase = sub.get("uppercase", True)
    pop_anim = sub.get("pop_animation", True)

    margin_l = safe.get("left_margin_px", 70)
    margin_r = safe.get("right_margin_px", 170)
    margin_v = sub.get("margin_v", 500)
    alignment = sub.get("alignment", 2)

    header = f"""[Script Info]
Title: Dynamic Clip Subtitle ({preset_name})
ScriptType: v4.00+
PlayResX: {canvas['width']}
PlayResY: {canvas['height']}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{sub['font']},{sub['font_size']},{primary},{highlight},{outline_col},{shadow_col},-1,0,0,0,100,100,0,0,1,{sub['outline']},{sub['shadow']},{alignment},{margin_l},{margin_r},{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

    raw_events = []
    for chunk_idx, chunk in enumerate(chunks):
        next_chunk_start = float(chunks[chunk_idx + 1][0]["start"]) if chunk_idx + 1 < len(chunks) else None
        # Render one Dialogue event per active word inside the chunk so the spoken word lights up dynamically
        for active_idx, active_word in enumerate(chunk):
            ev_start = float(active_word["start"])
            if active_idx + 1 < len(chunk):
                next_word_start = float(chunk[active_idx + 1]["start"])
                if next_word_start > ev_start:
                    ev_end = next_word_start
                else:
                    ev_end = max(float(active_word["end"]), ev_start + 0.04)
            else:
                ev_end = float(active_word["end"]) + 0.08
                if ev_end <= ev_start:
                    ev_end = ev_start + 0.08
                if next_chunk_start is not None:
                    ev_end = min(ev_end, next_chunk_start)

            rendered_tokens = []
            for idx, w in enumerate(chunk):
                display = w["word"].upper() if uppercase else w["word"]
                display_esc = escape_ass_text(display)
                clean_core = re.sub(r"[^\w]", "", w["word"].lower())
                is_keyword = clean_core in keyword_set or bool(re.search(r"\d", clean_core))

                if idx == active_idx:
                    # Active spoken word: highlighted + slight emphasis
                    rendered_tokens.append(f"{{\\c{highlight}\\fscx108\\fscy108}}{display_esc}{{\\c{primary}\\fscx100\\fscy100}}")
                elif is_keyword:
                    # Persistent keyword emphasis in same chunk
                    rendered_tokens.append(f"{{\\c{highlight}}}{display_esc}{{\\c{primary}}}")
                else:
                    rendered_tokens.append(display_esc)

            prefix = ""
            if pop_anim and active_idx == 0:
                prefix = r"{\fscx92\fscy92\t(0,70,\fscx103\fscy103)\t(70,130,\fscx100\fscy100)}"

            line_text = prefix + " ".join(rendered_tokens)
            raw_events.append((ev_start, ev_end, line_text))

    # Enforce strict monotonic non-overlapping ASS centisecond boundaries across all events
    events = []
    prev_end_cs = None
    for ev_start, ev_end, line_text in raw_events:
        start_cs = int(round(max(0.0, ev_start) * 100))
        end_cs = int(round(max(0.0, ev_end) * 100))
        if prev_end_cs is not None and start_cs < prev_end_cs:
            start_cs = prev_end_cs
        if end_cs <= start_cs:
            end_cs = start_cs + 1
        prev_end_cs = end_cs
        events.append(
            f"Dialogue: 0,{format_ass_time(start_cs / 100.0)},{format_ass_time(end_cs / 100.0)},Default,,0,0,0,,{line_text}"
        )

    return header + "\n".join(events) + "\n"


def main():
    parser = argparse.ArgumentParser(description="Build dynamic ASS subtitle from word-level transcript JSON")
    parser.add_argument("--transcript", required=True, help="Path to transcript.json")
    parser.add_argument("--output", required=True, help="Path to output .ass file")
    parser.add_argument("--preset", default="podcast-clean", help="Preset name from presets/styles.json")
    parser.add_argument("--corrections", help="Optional JSON file or JSON string of {wrong: right} spelling fixes")
    parser.add_argument("--keywords", help="Optional comma-separated keywords to highlight")
    args = parser.parse_args()

    transcript_data = json.loads(Path(args.transcript).read_text(encoding="utf-8"))

    corrections = {}
    if args.corrections:
        cpath = Path(args.corrections)
        if cpath.exists():
            corrections = json.loads(cpath.read_text(encoding="utf-8"))
        else:
            corrections = json.loads(args.corrections)

    keywords = [k.strip() for k in args.keywords.split(",")] if args.keywords else []

    ass_content = build_ass(
        transcript_data=transcript_data,
        preset_name=args.preset,
        corrections=corrections,
        keywords=keywords,
    )

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(ass_content, encoding="utf-8")
    print(f"[DONE] Dynamic ASS subtitle created: {out_path} (preset={args.preset})")


if __name__ == "__main__":
    main()
