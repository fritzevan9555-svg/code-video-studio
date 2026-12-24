"""Add Fern-style beat pauses to a voiceover without regenerating it.

ElevenLabs reads ~159 wpm with short gaps; Fern's narration lands ~148 wpm because
he leaves a beat after punchy lines. This inserts silence after chosen words and
shifts every word timing to match.

usage:
  python pace_voiceover.py voiceover.mp3 words.json voiceover_paced.wav words_paced.json \
      --after "minute.,confidence.,sticks.,men?" --pad 0.7
  --after  comma-separated words (exactly as in words.json, punctuation included)
           after which to insert a pause. Use the last word of each paragraph
           and of every one-line beat ("The name sticks.").
  --auto   instead of --after: pick the longest sentence breaks (words ending in . ? !)
           and pad them, longest first, until the pace drops to --target-wpm
  --target-wpm  pace to aim for in --auto mode (default 148, Fern's average)
  --pad    seconds of silence per pause (default 0.7)
"""
import argparse, json, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("audio"); ap.add_argument("words"); ap.add_argument("out_audio"); ap.add_argument("out_words")
ap.add_argument("--after", default=""); ap.add_argument("--auto", action="store_true"); ap.add_argument("--pad", type=float, default=0.7); ap.add_argument("--target-wpm", type=float, default=148)
a = ap.parse_args()

W = json.load(open(a.words))
targets = {x.strip() for x in a.after.split(",") if x.strip()}
cuts = []
if a.auto:
    cands = sorted(((W[i + 1]["s"] - w["e"], i) for i, w in enumerate(W[:-1]) if w["w"][-1:] in ".?!"), reverse=True)
    total = W[-1]["e"]
    for gap, i in cands:
        if len(W) / (total / 60) <= a.target_wpm: break
        cuts.append(round((W[i]["e"] + W[i + 1]["s"]) / 2, 3)); total += a.pad
    cuts.sort()
else:
    for i, w in enumerate(W[:-1]):
        if w["w"] in targets:
            cuts.append(round((w["e"] + W[i + 1]["s"]) / 2, 3))
print("pauses at", cuts)

pts = [0] + cuts; parts = []; fc = ""
for i, s in enumerate(pts):
    e = pts[i + 1] if i + 1 < len(pts) else None
    fc += f"[0:a]atrim=start={s}" + (f":end={e}" if e else "") + f",asetpts=PTS-STARTPTS[s{i}];"
    parts.append(f"[s{i}]")
    if e:
        fc += f"anullsrc=r=44100:cl=mono,atrim=duration={a.pad}[z{i}];"; parts.append(f"[z{i}]")
fc += "".join(parts) + f"concat=n={len(parts)}:v=0:a=1[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.audio, "-filter_complex", fc, "-map", "[o]",
                "-ac", "1", "-ar", "44100", a.out_audio], check=True)

out = []
for w in W:
    k = sum(1 for c in cuts if c <= w["s"])
    out.append({**w, "s": round(w["s"] + k * a.pad, 3), "e": round(w["e"] + k * a.pad, 3)})
json.dump(out, open(a.out_words, "w"), indent=0)
n = len(out); dur = out[-1]["e"]
print(f"{n} words in {dur:.1f}s = {n / (dur / 60):.0f} wpm (Fern averages ~148)")
