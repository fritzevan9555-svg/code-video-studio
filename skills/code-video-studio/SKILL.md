---
name: code-video-studio
description: Master router for the unified Code Video Studio plugin combining 10 complete video-making kits (Every Frame is Code, Video Shotcraft, Marketing Videos, Cinematic Video, Video Motion Craft, Motion Lab, ESCAPEMENT Blender Python, Big Wiz Netflix-style evidence-board documentary, Fern-style documentary, and Paper Collage Film). Use when the user wants to make, edit, animate, score, transcribe, or render any programmatic video or documentary and hasn't named a specific sub-skill, or wants to compare/combine workflows across these 10 kits.
---

# Code Video Studio (Master Router)

All 10 source kits are bundled inside this single plugin with zero files stripped. Read this router to pick the right workflow(s), then open the specific sibling skill's `SKILL.md` (and its own `references/`, `scripts/`, `template/`, `examples/`).

## Which skill to use

| Goal / Video Type | Primary Skill | Source Kit |
|---|---|---|
| Pure HTML/JS/Canvas 2D/WebGL/Three.js/GLSL/Web Audio films, pixel art, chiptune, ACE-Step electronic music, talking characters, voiced/silent vertical shorts, papercraft/diorama/paint/craft/anatomy, browser games, MP4 via Playwright+FFmpeg | [`motion-kit`](../motion-kit/SKILL.md) | `kiselas/every-frame-is-code` |
| Product promo from real web/app captures, 125 shot recipe cards + 125 demos (+ `_legacy`), Ink Press template, Freesound SFX sourcing, beat sync, Motion Workbench, JianYing/CapCut export, Upload-Post publishing | [`video-shotcraft`](../video-shotcraft/SKILL.md) | `Vincentwei1021/video-shotcraft` |
| Cinematic launch/ad films combining Remotion + optional AI B-roll, 3D devices, reference-measured motion grammar, dual 16:9/9:16 + light/dark contexts, supersampled renders | [`marketing-videos`](../marketing-videos/SKILL.md) (workspace) + [`remotion-marketing-video`](../remotion-marketing-video/SKILL.md), [`motion-from-reference`](../motion-from-reference/SKILL.md), [`device-3d-stage`](../device-3d-stage/SKILL.md), [`ai-cinematic-broll`](../ai-cinematic-broll/SKILL.md), [`video-audio-stack`](../video-audio-stack/SKILL.md) | `sub-level/marketing-videos` |
| Company/product history, milestone retrospective, brand anthem, escalating `timeline.json`-driven documentary motion graphics with numpy synthesized score + automated DOM layout QA probe (`qa.mjs`) | [`cinematic-video`](../cinematic-video/SKILL.md) | `mylxsw/cinematic-video-skill` |
| Remotion + FFmpeg/Whisper hybrid craft workflow (12 non-negotiable motion laws, game/app clean-plate capture, beat sync, zero-download SFX kit, footage trim/jump-cut/caption/overlay scripts) | [`video-motion-craft`](../video-motion-craft/SKILL.md) | `vibegameengine/video-motion-craft` |
| Multi-pipeline lab sharing one `package.json`: Remotion + Three.js/R3F + GSAP + Motion Canvas + Satori thumbnails, plus footage analysis, highlights, whisper.cpp transcription, raster-to-SVG tracing, and 12 official `remotion-*` skills | [`motion-lab`](../motion-lab/SKILL.md) (workspace) + [`raster-to-svg`](../raster-to-svg/SKILL.md), [`video-analyze`](../video-analyze/SKILL.md), [`video-highlights`](../video-highlights/SKILL.md), [`video-transcribe`](../video-transcribe/SKILL.md), [`remotion-best-practices`](../remotion-best-practices/SKILL.md) (routes to the other 11 `remotion-*` skills) | `berlinify/motion-lab` |
| Procedural 3D cinematic film built entirely in headless Blender 5.2 Python (models, materials, lighting, camera, GPU lock guard, exposure checks, numpy+ffmpeg EDL edit/grade/mix reference) | [`escapement-blender-film`](../escapement-blender-film/SKILL.md) | `Leonxlnx/escapement` |
| Guided 4-stage Netflix-style evidence-board documentary (1080p continuous camera, pinned cards, maps, precision-anchored red marks, stamps, vintage 2D silent-film inserts, synthesized drone/SFX, -14 LUFS mux, 60s-20m) | [`bigwiz-netflix-style-documentary`](../bigwiz-netflix-style-documentary/SKILL.md) | `bigwiz-netflix-style-documentary.zip` |
| Fern-style documentary reenactment (faceless red rim-lit silhouettes, pale sculpted statue people, paper maps/evidence boards, ~148 wpm calm narration, ElevenLabs + Nano Banana + Seedance + Cairo/Pillow `cards.py` + `assemble.py`) | [`fern-style`](../fern-style/SKILL.md) | `fern-style-kit.zip` |
| Real 3D paper-collage explainer film in Three.js (halftone newsprint cut-outs with scissor borders, torn edges, shadows, lens blur, hand rip, camera diving through holes, ransom-note words, one-take VO, Mona Lisa reference, 1080p60) | [`paper-collage-film`](../paper-collage-film/SKILL.md) | `paper-collage-film.zip` |

## Complete skill index (32 skills inside this plugin)

- **Router:** `code-video-studio`
- **Every Frame is Code:** `motion-kit`
- **Video Shotcraft:** `video-shotcraft`
- **Marketing Videos:** `marketing-videos`, `remotion-marketing-video`, `motion-from-reference`, `device-3d-stage`, `ai-cinematic-broll`, `video-audio-stack`
- **Cinematic Video:** `cinematic-video`
- **Video Motion Craft:** `video-motion-craft`
- **Motion Lab:** `motion-lab`, `raster-to-svg`, `video-analyze`, `video-highlights`, `video-transcribe`, `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-interactivity`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade`
- **ESCAPEMENT:** `escapement-blender-film`
- **Big Wiz Documentary:** `bigwiz-netflix-style-documentary`
- **Fern Style:** `fern-style`
- **Paper Collage Film:** `paper-collage-film`

## Workflow isolation rules (important)

Each source kit has its own style/process rules that can conflict if applied globally. **Always obey only the active workflow's rules** (never leak them across unrelated tasks):

- `bigwiz-netflix-style-documentary`: requires the exact H1 banner `# **NETFLIX STYLE DOCUMENTARIES PIPELINE**` on line 1 when activated, plus its 4-stage discovery flow (note: uses em-dashes in its own guides).
- `marketing-videos`: bans em-dashes in on-screen copy/docs/comments, requires human approval on AI stills before video generation, and mandates dual 16:9/9:16 context editions + supersampled delivery.
- `fern-style`: mandates explicit **STOP** approval gates before spending AI generation credits, faceless red/statue subjects only, real textures only, and real music/SFX only.
- `video-shotcraft`: mandates choosing between Template (Ink Press), Autonomous, or Co-creation mode before full promos (unless user specifies one or asks for SFX-only), plus independent review and opening Motion Workbench on delivery.
- `video-motion-craft`: enforces 12 non-negotiable motion laws (no linear easing, 2–3 properties per entrance, stagger, 5 layers, Ken Burns, deterministic PRNG, clean-plate capture).
- `cinematic-video`: enforces `timeline.json` as single source of truth, fact-checking up to today's date, `qa.mjs` returning `FAILS 0 / N`, and contact-sheet eye pass.
- `motion-kit`: enforces `00-agent-brief.md` (pure `draw(ctx, t)`, plan as data first, draft iteration, contact sheet + still inspection).
- `paper-collage-film`: enforces user approval on script, look test, and storyboard/costs before spending credits, one visual idea + one colour hero, archival material first, no plain cuts, and 15 fps stop-motion pieces against a smooth camera.

## Combining kits cleanly

You can pair complementary skills deliberately (for example: `video-shotcraft` shot cards + `video-motion-craft` FFmpeg edit scripts; `motion-lab`'s `video-transcribe`/`video-analyze` + `remotion-marketing-video`; `motion-kit`'s procedural audio/shaders + `cinematic-video`'s `qa.mjs`; `escapement-blender-film`'s GPU lock & exposure check for custom Blender shots). When pairing two kits, state which kit's rules govern timing, styling, and QA so conflicts are resolved explicitly.
