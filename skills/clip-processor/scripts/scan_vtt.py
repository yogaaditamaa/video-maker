"""
Fast VTT & YouTube Heatmap Scanner (0 LLM tokens).
Scans large full-stream .vtt and .info.json files so Analyst & QA never load
multi-megabyte raw transcripts into the AI context window.

Usage:
  1. Scan directory for Top viral candidate windows & heatmap peaks:
     python scan_vtt.py --dir projects/<slug>/source --top 10 --window 90

  2. Slice ONLY a specific 2-3 minute window from a .vtt file for anti-typo/context review:
     python scan_vtt.py --slice-vtt projects/<slug>/source/stream.id.vtt --start 01:26:15 --end 01:29:15
"""
import argparse
import json
import re
from pathlib import Path

VIRAL_KEYWORDS = [
    "polisi", "bintang", "nabrak", "tabrak", "meledak", "mati", "ngakak", "kocak",
    "gila", "anjir", "anjing", "wkwk", "haha", "teriak", "tolong", "kabur", "tembak",
    "maling", "mobil", "balap", "troll", "bug", "glitch", "kaget", "wtf", "astaga",
    "ya allah", "parah", "keren", "epic", "uang", "duit", "rampok", "pukul", "hajar",
    "mampus", "goblok", "bego", "panik", "sial", "anjingg", "buset", "widih", "anjay",
    "viral", "trending", "rahasia", "bongkar", "nyindir", "skakmat", "plot twist",
]


def parse_ts_seconds(ts_str: str) -> float:
    s = str(ts_str).strip()
    parts = s.split(":")
    if len(parts) == 3:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2])
    if len(parts) == 2:
        return int(parts[0]) * 60 + float(parts[1])
    return float(s)


def fmt_ts(sec: float) -> str:
    s = int(max(0, round(sec)))
    return f"{s // 3600:02d}:{(s % 3600) // 60:02d}:{s % 60:02d}"


def parse_vtt_blocks(vtt_path: Path):
    text = vtt_path.read_text(encoding="utf-8", errors="replace")
    blocks = re.split(r"\r?\n\s*\r?\n", text)
    entries = []
    ts_re = re.compile(r"(\d{2}:\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3})")
    for b in blocks:
        m = ts_re.search(b)
        if not m:
            continue
        start_sec = parse_ts_seconds(m.group(1))
        end_sec = parse_ts_seconds(m.group(2))
        lines = b.splitlines()
        txt = " ".join(
            re.sub(r"<[^>]+>", "", ln).strip()
            for ln in lines[1:]
            if not ts_re.search(ln)
        )
        txt = re.sub(r"\s+", " ", txt).strip()
        if txt and (not entries or entries[-1][2] != txt):
            entries.append((start_sec, end_sec, txt))
    return entries


def scan_directory(target_dir: Path, top_n: int, window_sec: int, min_start_sec: int, as_json: bool):
    results = {"directory": str(target_dir), "info_heatmaps": [], "vtt_top_windows": []}

    for info_file in sorted(target_dir.glob("*.info.json")):
        try:
            data = json.loads(info_file.read_text(encoding="utf-8"))
        except Exception:
            continue
        hm = data.get("heatmap") or []
        peaks = []
        if hm:
            sorted_hm = sorted(hm, key=lambda x: x.get("value", 0), reverse=True)
            for x in sorted_hm:
                s = float(x.get("start_time", 0))
                if any(abs(s - p["start_sec"]) < 120 for p in peaks):
                    continue
                peaks.append({
                    "start": fmt_ts(s),
                    "end": fmt_ts(float(x.get("end_time", s + 30))),
                    "start_sec": int(s),
                    "score": round(float(x.get("value", 0)), 3),
                })
                if len(peaks) >= top_n:
                    break
        results["info_heatmaps"].append({
            "file": info_file.name,
            "title": data.get("title", ""),
            "duration_sec": data.get("duration", 0),
            "heatmap_count": len(hm),
            "top_peaks": peaks,
        })

    for vtt_file in sorted(target_dir.glob("*.vtt")):
        entries = parse_vtt_blocks(vtt_file)
        buckets = {}
        for start_sec, _, txt in entries:
            if start_sec < min_start_sec:
                continue
            b = int(start_sec // window_sec) * window_sec
            buckets.setdefault(b, []).append(txt)

        scored = []
        for b, txts in buckets.items():
            joined = " ".join(txts)
            low = joined.lower()
            kw_score = sum(low.count(kw) for kw in VIRAL_KEYWORDS)
            energy_score = min(12, len(joined.split()) // 40)
            scored.append((kw_score + energy_score, b, joined[:240]))
        scored.sort(reverse=True)

        picked = []
        for sc, b, preview in scored:
            if any(abs(b - pb["start_sec"]) < window_sec * 2 for pb in picked):
                continue
            picked.append({
                "start": fmt_ts(b),
                "end": fmt_ts(b + window_sec),
                "start_sec": b,
                "score": sc,
                "preview": preview,
            })
            if len(picked) >= top_n:
                break

        results["vtt_top_windows"].append({
            "file": vtt_file.name,
            "total_entries": len(entries),
            "top_windows": picked,
        })

    if as_json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        return

    for hm in results["info_heatmaps"]:
        print(f"\n[INFO] {hm['file']} | {hm['title']} | dur={hm['duration_sec']}s | heatmap={hm['heatmap_count']}")
        for p in hm["top_peaks"]:
            print(f"  heatmap {p['start']} - {p['end']} (score={p['score']})")

    for v in results["vtt_top_windows"]:
        print(f"\n[VTT] {v['file']} (entries={v['total_entries']})")
        for w in v["top_windows"]:
            print(f"  [{w['start']} - {w['end']}] score={w['score']:2d} | {w['preview']}")


def slice_vtt(vtt_path: Path, start_str: str, end_str: str):
    start_sec = parse_ts_seconds(start_str)
    end_sec = parse_ts_seconds(end_str)
    entries = parse_vtt_blocks(vtt_path)
    print(f"=== VTT SLICE: {vtt_path.name} [{start_str} -> {end_str}] ===")
    for s, e, txt in entries:
        if e >= start_sec and s <= end_sec:
            print(f"[{fmt_ts(s)}] {txt}")


def main():
    parser = argparse.ArgumentParser(description="Fast VTT & Heatmap Scanner (0 LLM tokens)")
    parser.add_argument("--dir", help="Directory containing .vtt / .info.json files")
    parser.add_argument("--top", type=int, default=10, help="Top N candidate windows per file")
    parser.add_argument("--window", type=int, default=90, help="Bucket window size in seconds (default: 90)")
    parser.add_argument("--min-start", type=int, default=120, help="Skip first N seconds of stream (default: 120)")
    parser.add_argument("--json", action="store_true", help="Output compact JSON")
    parser.add_argument("--slice-vtt", help="Path to a single .vtt file to slice")
    parser.add_argument("--start", default="00:00:00", help="Slice start timestamp (HH:MM:SS or MM:SS)")
    parser.add_argument("--end", default="00:05:00", help="Slice end timestamp (HH:MM:SS or MM:SS)")
    args = parser.parse_args()

    if args.slice_vtt:
        slice_vtt(Path(args.slice_vtt), args.start, args.end)
    elif args.dir:
        scan_directory(Path(args.dir), args.top, args.window, args.min_start, args.json)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
