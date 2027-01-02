# Code Video Studio — Agent Entry Point

This repository is a single, cross-agent plugin bundling **13 complete programmatic video and documentary kits** as **35 skills** under `skills/` (zero files stripped). It works natively with **Antigravity**, **Claude Code**, **OpenAI Codex CLI**, **OpenCode**, **Gemini CLI**, and any tool following the open **Agent Skills** (`SKILL.md`) standard (Cursor, Windsurf, Cline, Copilot, Goose, Roo, Amp, etc.).

## How to start

1. Read [`skills/code-video-studio/SKILL.md`](skills/code-video-studio/SKILL.md) first when routing across kits or combining workflows.
2. Load only the specific skill(s) needed for the task inside `skills/<skill-name>/SKILL.md`.
3. Never modify files inside the installed plugin bundle when building a user's video — copy the relevant template/workspace (e.g., `skills/video-shotcraft/template/`, `skills/motion-lab/`, `skills/marketing-videos/`, `skills/cinematic-video/template/`, `skills/woodxbt-motion-studio/starter/`, `skills/threejs-cinematic-scenes/example/`, or run `skills/paper-collage-film/new.sh` / `skills/glint/scripts/glint.py new`) into a separate project directory.

## Important isolation rule

Each bundled kit defines its own style, copy, credit-approval, and QA rules (some of which conflict with each other — for example, `bigwiz-netflix-style-documentary` mandates an exact H1 banner line and uses em-dashes, whereas `marketing-videos` forbids em-dashes). **Follow only the active kit's rules** and never apply one kit's mandates globally across unrelated tasks.

## Quick kit map

- **HTML/JS/Canvas/WebGL/Three.js/GLSL/Pixel/Chiptune/ACE-Step/Vertical Shorts:** `skills/motion-kit/SKILL.md`
- **Product promos from real captures + 125 shot cards/demos + Workbench:** `skills/video-shotcraft/SKILL.md`
- **Dual 16:9/9:16 launch films, 3D device stage, AI B-roll, reference motion:** `skills/marketing-videos/SKILL.md` (+ promoted sibling skills)
- **Fact-checked history/milestone films (`timeline.json` + numpy score + `qa.mjs`):** `skills/cinematic-video/SKILL.md`
- **Remotion + FFmpeg/Whisper hybrid motion craft & footage scripts:** `skills/video-motion-craft/SKILL.md`
- **Remotion + R3F + GSAP + Motion Canvas + Satori + footage/SVG/Whisper + 12 `remotion-*` skills:** `skills/motion-lab/SKILL.md` (+ promoted sibling skills)
- **Procedural headless Blender 5.2 Python film reference:** `skills/escapement-blender-film/SKILL.md`
- **Netflix-style evidence-board documentary (60s–20m):** `skills/bigwiz-netflix-style-documentary/SKILL.md`
- **Fern-style silhouette & pale-statue documentary (~148 wpm):** `skills/fern-style/SKILL.md`
- **3D Three.js paper-collage explainer film:** `skills/paper-collage-film/SKILL.md`
- **7-agent Motion Design Studio kit (`@woodxbt` Opus 5.6 guide + starter scripts + Blender mascot):** `skills/woodxbt-motion-studio/SKILL.md`
- **Three.js physical-material motion engine & CLI (`flxrnc/glint`):** `skills/glint/SKILL.md`
- **Reference-image to real-time cinematic Three.js scenes & trailers (`michaelheina/threejs-cinematic-skill-for-agents`):** `skills/threejs-cinematic-scenes/SKILL.md`

See [`README.md`](README.md) for visual previews and installation commands, and [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) for upstream source licenses.
