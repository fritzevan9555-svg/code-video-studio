"""Measures the finished film.mp4, not the source. python check.py [film.mp4]"""
import json, pathlib, re, subprocess, sys
import imageio_ffmpeg
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
T, FF = json.loads((HERE / "timing.json").read_text()), imageio_ffmpeg.get_ffmpeg_exe()
film = sys.argv[1] if len(sys.argv) > 1 else str(HERE / "film.mp4")
fps, SR, bad = T["fps"], 48000, 0
def run(*a): return subprocess.run([FF, "-hide_banner", *a], capture_output=True)
def say(ok, name, text):
    global bad; bad += not ok; print("PASS" if ok else "FAIL", name.ljust(12), text)

# picture, small and grey: enough to see freezes, black frames and the seam
raw = run("-i", film, "-vf", "scale=480:270", "-f", "rawvideo", "-pix_fmt", "gray", "-").stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, 270, 480).astype(np.int16)
want = round(T["duration"] * fps)
say(len(v) == want, "frames", f"{len(v)} of {want}")
d = np.array([np.abs(v[i] - v[i - 1]).mean() for i in range(len(v))])       # d[0] compares first with last: the seam
top = np.array([np.abs(v[i] - v[i - 1]).max() for i in range(len(v))])
still = longest = 0
for x in top:
    still = still + 1 if x < 3 else 0; longest = max(longest, still)
say(longest <= fps // 10, "freezes", f"longest still run {longest} frames (limit {fps // 10})")
dark = v.reshape(len(v), -1).mean(1)
say(dark.min() > 4, "black", f"darkest frame has mean {dark.min():.0f} of 255")
near = max(d[1:4].max(), d[-3:].max())
say(d[0] <= 1.5 * near + .05, "loop seam", f"last to first differs {d[0]:.2f}, neighbours up to {near:.2f}")

# sound, measured by ffmpeg, a second opinion on score.py
log = run("-i", film, "-af", "ebur128=peak=true", "-f", "null", "-").stderr.decode(errors="ignore")
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]); peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1])
say(abs(lufs + 14) <= .7, "loudness", f"{lufs} LUFS (target -14)")
say(peak <= -1, "true peak", f"{peak} dBTP (limit -1)")

# sync: near every hit, find the first peak in the decoded sound (first swing above 80% of the loudest). It must be event + 1 frame
a = np.frombuffer(run("-i", film, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-").stdout, np.float32)
a = np.resize(a, round(T["duration"] * SR)); off = {}
for t in sorted({e["t"] for e in T["events"] if e["kind"] in ("kick", "impact")}):
    i = np.arange(round((t - .015) * SR), round((t + .05) * SR)) % len(a)
    x = np.abs(a[i]); k = np.argmax(x > .8 * x.max()); k += np.argmax(x[k:k + 96])
    off[t] = k / SR * 1000 - 15 - 1000 / fps
if off:
    worst = max(off, key=lambda t: abs(off[t]))
    say(abs(off[worst]) <= 8, "hit sync", f"{len(off)} hits, worst {off[worst]:+.1f} ms from event + 1 frame, at {worst} s")
else: print("SKIP hit sync     no kick or impact in timing.json")
sys.exit(bad > 0)
