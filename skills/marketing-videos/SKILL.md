---
name: marketing-videos
description: Full workspace reference for sub-level/marketing-videos (Remotion marketing/launch film template, grammar & example compositions, dual 16:9/9:16 + theme contexts, docs/process.md, docs/gotchas.md, case studies, render-supersampled.sh, and .mcp.json.example). Use when building from or referencing the marketing-videos repo architecture, examples, shared src/lib primitives, or gotchas.
---

# Marketing Videos (Full Workspace)

This skill holds the complete, unmodified `sub-level/marketing-videos` repository inside the Code Video Studio plugin.

1. Read [`CLAUDE.md`](CLAUDE.md) for the 11 non-negotiable invariants, verification rules, and commands.
2. Read [`README.md`](README.md), [`docs/process.md`](docs/process.md), and [`docs/gotchas.md`](docs/gotchas.md) for the end-to-end process and known failures.
3. Case studies live in `docs/case-studies/` (`agentic-payments-film.md`, `collectors-film.md`, `launch-film.md`).
4. Reusable Remotion primitives live in `src/lib/` (`DustField.tsx`, `GeometryWords.tsx`, `KineticCaption.tsx`, `MusicBed.tsx`, `SfxCue.tsx`, `TypedLine.tsx`), contexts in `src/theme-context.ts` and `src/vertical-context.ts`, worked films in `src/example/` and `src/grammar/`, supersampled render helper at `scripts/render-supersampled.sh`, and MCP config example at `.mcp.json.example`.
5. The 5 workflow skills are promoted directly alongside this folder (and preserved verbatim inside `.claude/skills/`):
   - [`remotion-marketing-video`](../remotion-marketing-video/SKILL.md)
   - [`motion-from-reference`](../motion-from-reference/SKILL.md)
   - [`device-3d-stage`](../device-3d-stage/SKILL.md)
   - [`ai-cinematic-broll`](../ai-cinematic-broll/SKILL.md)
   - [`video-audio-stack`](../video-audio-stack/SKILL.md)

To start a new project without mutating the plugin bundle, copy this workspace (or the specific `src/`, `scripts/`, and config files you need) into the user's project directory before running `npm install`.
