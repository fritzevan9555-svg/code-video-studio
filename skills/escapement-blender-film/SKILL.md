---
name: escapement-blender-film
description: Reference architecture and complete Python codebase for ESCAPEMENT, a 36-second cinematic car short film built entirely with headless Blender 5.2 Python (procedural 3D models, materials, lighting, camera moves, GPU lock guard, exposure checks, multi-agent act logs, and numpy/ffmpeg EDL edit/grade/mix pipeline). Use when creating procedural Blender Python films or adapting ESCAPEMENT's architecture, GPU guard, exposure checker, or EDL/audio mixing scripts.
---

# ESCAPEMENT (Blender Python Reference Film)

This skill preserves the complete `Leonxlnx/escapement` repository as a reference architecture for building procedural 3D cinematic films with headless Blender Python + FFmpeg/numpy. It is a film codebase (not a generic CLI tool), ideal to study and adapt for your own Blender Python shorts.

## Where to start

1. Read [`README.md`](README.md) for the film overview, requirements, reproduction steps, and honest hardware/render caveats.
2. Read [`BRIEF.md`](BRIEF.md) for the production bible given to the five parallel act-builder agents and director agent.
3. Inspect [`shotlist.json`](shotlist.json) for shot IDs, scripts, cut lengths, and handles.
4. Study [`notes/`](notes/) (`act1.md`–`act5.md`) for real multi-pass agent critique and iteration logs.
5. Reference stills live in `docs/` (`contact_sheet.jpg`, `still_01.jpg`–`still_10.jpg`).

## Directory guide

- `lib/` — shared toolkit (`common.py` incl. compositor roll-off) + procedural act generators (`act1_kit.py`, `act2lib.py`, `canyon.py`, `canyon_slot.py`, `car.py`, `desk.py`, `desk_more.py`, `desk_tex.py`, `tbillow.py`, `tclouds.py`, `temple.py`, `tgeo.py`, `tmat.py`)
- `shots/` — one Python script per act (`act1_gears.py`, `act2_car.py`, `act3_canyon.py`, `act4_temple.py`, `act5_carlines.py`, `act5_desk.py`) accepting `--shot <ID>`
- `tools/` — render runner & GPU mutex (`rb.py`, `gpu_guard.py`, `render_queue.py`), QC (`exposure_check.py`, `latest_grid.py`), edit/grade/mix (`make_edl.py`, `make_cues.py`, `edit.py`, `mix.py`, `assemble.py`), Windows sleep helper (`stay_awake.ps1`)
- `edit/` — final `edl.json`, `cues.json`, `trims.json`
- `audio/` — `manifest.json` (source URLs, licenses, authors for Mixkit & Freesound CC0 audio; audio files are not redistributed) and `music_analysis.json` (120 BPM beat grid)

## Key engineering patterns to reuse

- **Global GPU lock (`tools/rb.py` + `tools/gpu_guard.py`):** always serialize Blender EEVEE renders so concurrent processes never crash an iGPU.
- **Measured exposure (`tools/exposure_check.py`):** score stills for clipped highlights, lifted blacks, and dull colour before launching full renders.
- **Code-driven conform, grade, halation, grain, letterbox & mix (`tools/edit.py`, `tools/mix.py`, `tools/assemble.py`):** keep edit/mix reproducible and cut to the music beat grid.
- **Cross-platform note:** the original project was tuned for Windows + Blender 5.2 + AMD Radeon 780M. On macOS/Linux, adjust Blender binary path, `stay_awake.ps1` (skip/replace with OS equivalent), sample counts, and volumetric settings.
