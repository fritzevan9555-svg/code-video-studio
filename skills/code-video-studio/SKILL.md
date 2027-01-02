---
name: code-video-studio
description: Master router for the unified Code Video Studio plugin combining 13 complete video-making kits (Every Frame is Code, Video Shotcraft, Marketing Videos, Cinematic Video, Video Motion Craft, Motion Lab, ESCAPEMENT Blender Python, Big Wiz Netflix-style evidence-board documentary, Fern-style documentary, Paper Collage Film, WoodXBT 7-Agent Motion Design Studio, Glint, and Three.js Cinematic Scenes). Use when the user wants to make, edit, animate, score, transcribe, or render any programmatic video or documentary and hasn't named a specific sub-skill, or wants to compare/combine workflows across these 13 kits.
---

# Code Video Studio (Master Router)

All 13 source kits are bundled inside this single plugin with zero files stripped. Read this router to pick the right workflow(s), then open the specific sibling skill's `SKILL.md` (and its own `references/`, `scripts/`, `template/`, `examples/`).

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
| 7-agent Motion Design Studio kit (`@woodxbt` Opus 5.6 guide): deterministic `renderAt(t)` starter, `timing.json`, WebGL2 linear-light motion-blur `render.py`, numpy 7-instrument `-14 LUFS` `score.py`, `mux.py`, `check.py`, Blender 5.0 `mascot.py`, `CLAUDE.md` + 7 agent definitions, prompts & worked examples | [`woodxbt-motion-studio`](../woodxbt-motion-studio/SKILL.md) | `@woodxbt` X Article `2135151437453631831` |
| Single-object crafted Three.js motion films (glass/brass/porcelain/ice/wood/paper/felt), 5 lighting stages, 1.5× supersampled 16-subframe motion blur & DOF, CLI (`doctor`/`new`/`still`/`preview`/`final`/`sound`/`mux`/`check`), loop/list/launch/ident formats | [`glint`](../glint/SKILL.md) | `flxrnc/glint` |
| Reference-image-to-real-time cinematic Three.js scenes & trailers (cine-lens post chain, golden-hour transmittance, volumetric clouds & cloud sea, god rays, weathered hero materials, shots cut to music, AI-reference loop, offline 4K render, *Last Autumn on Earth* & *Last Harbor* full examples) | [`threejs-cinematic-scenes`](../threejs-cinematic-scenes/SKILL.md) | `michaelheina/threejs-cinematic-skill-for-agents` |

## Complete skill index (35 skills inside this plugin)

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
- **WoodXBT Motion Design Studio:** `woodxbt-motion-studio`
- **Glint:** `glint`
- **Three.js Cinematic Scenes:** `threejs-cinematic-scenes`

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
- `woodxbt-motion-studio`: enforces deterministic `window.renderAt(t)` driven solely by `timing.json`, single-owner file boundaries across 7 agents, 3 lighting options before animation, draft `--sub 4` before `--sub 16` final, hit sync at `event + 1 frame`, and independent reviewer table (max 7 rows).
- `glint`: enforces one hero object (55–70% height) with physical materials, material WOW + frame-0 hook, `CONFLICTS` empty, 16 subframes at 1.5× supersampling, `window.EVENTS`-driven `-14 LUFS` sound, and its on-screen ban list (no containers/plaques/eyebrows/em dashes in copy).
- `threejs-cinematic-scenes`: enforces look-before-you-claim (headless Chrome + SwiftShader check frames after every change), version snapshots in `versions/vN/` (never overwrite approved versions), before/after labelled crops, full cine-lens post chain on day one, every animation as a pure function of trailer time `T`, stepped motion-sequence verification (not stills alone), and showing the final video before publishing.

## Combining kits cleanly

You can pair complementary skills deliberately (for example: `video-shotcraft` shot cards + `video-motion-craft` FFmpeg edit scripts; `motion-lab`'s `video-transcribe`/`video-analyze` + `remotion-marketing-video`; `motion-kit`'s procedural audio/shaders + `cinematic-video`'s `qa.mjs`; `escapement-blender-film`'s GPU lock & exposure check for custom Blender shots). When pairing two kits, state which kit's rules govern timing, styling, and QA so conflicts are resolved explicitly.
