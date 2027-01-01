---
name: woodxbt-motion-studio
description: Complete 7-agent Motion Design Studio kit and guide from @woodxbt's X article ("How to Build a Motion Design Studio with Opus 5.6"): deterministic renderAt(t) HTML/Canvas/Three.js template, timing.json master clock, WebGL2 linear-light subframe motion-blur render.py, numpy-only 7-instrument LUFS-mastered score.py, mux.py, check.py QA gate, Blender 5.0 procedural mascot.py, CLAUDE.md + 7 agent definitions (director, animator, artist, camera, sound, editor, reviewer), spring/weight/acting tables, lighting/camera rules, and worked prompts (Pocket Planet, Nesting Clawds, Star Fishing). Use when setting up a multi-agent code-driven motion design studio, building seamless 60 fps loops with motion blur and numpy audio, or following woodxbt's 7-agent workflow (pairs with the sibling glint skill).
---

# WoodXBT Motion Design Studio (7-Agent Kit)

> **Source:** [@woodxbt — "How to Build a Motion Design Studio with Opus 5.6 (Full Guide)"](https://x.com/woodxbt/status/2135151437453631831) (Article ID `2135143098682601472`, published `2026-12-21`).  
> **Companion engine skill:** [`../glint/SKILL.md`](../glint/SKILL.md) (MIT-licensed [`flxrnc/glint`](https://github.com/flxrnc/glint), referenced inside the guide for *Nesting Clawds* and *Star Fishing*).

## What's inside this skill

- **[`GUIDE.md`](GUIDE.md)** — Full faithful copy of the article (all tips, prompts, spring damping table, weight/acting rules, camera & lighting rules, sound rules, cost/effort guidance, 10 common problem fixes, and all 3 worked example prompts with reference diagrams).
- **[`assets/`](assets/)** — Cover art and all 8 diagram plates saved locally for offline reading.
- **[`starter/`](starter/)** — Ready-to-copy project template (do not edit in place inside the plugin bundle):
  - `timing.json` — 4 s, 120 bpm, 60 fps master clock (`events[]`)
  - `film.html` — Deterministic `window.renderAt(t)` bouncing-ball starter with `clamp`, `mix`, `prog`, `easeIn`/`easeOut`/`easeInOut`, `spring`, `ring`, seeded `rnd`, and `times`/`since` clock helpers
  - `render.py` — Playwright + headless Chromium WebGL2 float-buffer subframe accumulator (`--sub 16 --shutter 0.5`, `--still <sec>`) + `bt709` H.264 encode via `imageio-ffmpeg`
  - `score.py` — `numpy`-only 7-instrument synth (`kick`, `bass`, `pluck`, `impact`, `tick`, `whoosh`, `pad`), stereo convolution reverb, hit ducking, 1-frame-after-contact alignment, circular loop wrap, ITU-R BS.1770 K-weighted `-14 LUFS` master + 4x oversampled true-peak limiter
  - `mux.py` — Stream-copy video + AAC 192k + `+faststart` into `film.mp4`
  - `check.py` — Independent post-render gate on `film.mp4` (frame count, freezes, black frames, loop seam delta, `ebur128` loudness/true peak, and decoded hit sync within `+-8 ms` of `event + 1 frame`)
  - `models/mascot.py` — Headless Blender 5.0 procedural clay mascot with beveled parts, joint origins, 3-point lighting, 100 mm f/4 DoF, 4-angle turnaround PNGs (`out/mascot/`), and `models/mascot.glb` export
  - `CLAUDE.md` — Studio contract and single-owner file matrix
  - `.claude/agents/` — All 7 agent definitions (`director.md`, `animator.md`, `artist.md`, `camera.md`, `sound.md`, `editor.md`, and verbatim `reviewer.md`)

## Quick Start

Always copy `starter/` into a fresh project directory first:

```bash
cp -R <path-to-this-skill>/starter ./my-motion-studio
cd ./my-motion-studio

# One-time Python prerequisites (use pip3 / python3 on macOS)
pip install numpy playwright imageio-ffmpeg
playwright install chromium

# Run the 4-second test loop end to end
python render.py --still 0.5     # optional quick frame check -> qa/still_00.50.png
python render.py --sub 4         # fast draft; omit --sub 4 for default --sub 16 final
python score.py                  # timing.json -> score.wav (-14 LUFS)
python mux.py                    # video.mp4 + score.wav -> film.mp4
python check.py                  # verifies frames, freezes, black, seam, LUFS, peak, sync

# Optional: build the 3D clay mascot turnaround + GLB in Blender 5.0+
blender -b --factory-startup -P models/mascot.py
```

## 7-Agent Studio Workflow

| Agent | File | Role & Ownership | Model / Effort |
| :--- | :--- | :--- | :--- |
| 1. Director | `.claude/agents/director.md` | Idea -> `brief.md` + picture events in `timing.json`. No film code. | `opus` / `medium` |
| 2. Animator | `.claude/agents/animator.md` | Owns `film.html`, `src/motion.js`. Reads all times from `timing.json`. | `opus` / `medium` |
| 3. 3D Artist | `.claude/agents/artist.md` | Owns `models/*.py`, `models/*.glb`. 4-angle renders + gap checks. | `opus` / `medium` |
| 4. Camera | `.claude/agents/camera.md` | Owns `src/camera.js`, `src/light.js`. Delivers 3 lighting options first. | `opus` / `medium` |
| 5. Sound | `.claude/agents/sound.md` | Owns sound events in `timing.json`, `score.wav`. Checks numbers + spectrogram. | `opus` / `medium` |
| 6. Editor | `.claude/agents/editor.md` | Owns `video.mp4`, `film.mp4`, `qa/`. Runs `render.py`, `mux.py`, `check.py`. | `sonnet` / `medium` |
| 7. Reviewer | `.claude/agents/reviewer.md` | Writes nothing. Checks sheets, ghosts, contact, seam, squint, table max 7 rows. | `opus` / `high` |

> **Multi-agent portability note:** The `.claude/agents/*.md` files follow Claude Code's subagent format. On Antigravity, Codex, OpenCode, or Gemini CLI, spawn equivalent subagents (or execute the roles sequentially) while preserving the same single-owner file boundaries and independent reviewer pass.

## Key Rules (Scoped to This Workflow Only)

1. **Deterministic frame contract:** `window.renderAt(t)` renders second `t` from `t` alone (`window.READY = true` once loaded). No `Math.random`, `Date`, `requestAnimationFrame` state, or CSS animation.
2. **Single master clock:** All picture, camera, and sound event times live in `timing.json` (`director` owns picture events; `sound` owns sound events; never edited concurrently).
3. **Stills before motion, drafts before finals:** Render beat stills (`--still`), review 3 light options, draft with `--sub 4`, and run only one full `--sub 16` render at a time. Loops render frames `0` to `N-1`, never frame `N`.
4. **Audio sync & mastering:** Hits peak 1 frame after contact (`event + 1/fps`), music ducks under kicks/impacts, tails wrap for seamless looping, and `check.py` gates the final MP4 (`-14 LUFS +-0.7`, `<= -1 dBTP`, sync within `+-8 ms`).
5. **Independent review:** The reviewer does not build the film, inspects rendered outputs before reading source, and reports `time | what is wrong | measured number | who fixes it` (max 7 rows). Treat warnings from earlier plans or other agents as things to check, not absolute rules.
6. **Non-loop adaptation:** The starter scripts assume seamless loops. For a non-loop film, adapt `render.py`, `score.py`, and `check.py` first before animating.
