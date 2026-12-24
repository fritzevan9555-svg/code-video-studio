---
name: motion-lab
description: Full workspace reference for berlinify/motion-lab (Remotion + Three.js/R3F/drei + GSAP + Motion Canvas + Satori/resvg sharing one package.json, promo/payments/captioned/highlights compositions, thumbnail.tsx, bundled fonts, and 16 skills). Use when building from or referencing the motion-lab multi-pipeline setup, compositions, fonts, or Motion Canvas / Satori templates.
---

# Motion Lab (Full Workspace)

This skill holds the complete, unmodified `berlinify/motion-lab` repository inside the Code Video Studio plugin.

1. Read [`CLAUDE.md`](CLAUDE.md) for the three rendering pipelines (Remotion, Motion Canvas, Satori + resvg), version pins, GSAP/Three.js invariants, and commands.
2. Read [`README.md`](README.md) for full requirements, troubleshooting, and project layout.
3. Pipelines and templates:
   - **Remotion:** `src/remotion/` (`Root.tsx`, `GsapTitle.tsx`, `ThreeScene.tsx`, `promo/`, `payments/`, `captioned/`, `highlights/`, `shared/`) + `remotion.config.ts`
   - **Motion Canvas:** `src/motion-canvas/` (`project.ts`, `scenes/intro.tsx`, `tsconfig.json`, `motion-canvas.d.ts`) + `vite.config.ts`
   - **Satori + resvg:** `scripts/thumbnail.tsx`
   - **Bundled fonts:** `public/fonts/` (Inter, JetBrains Mono, Poppins, Vazirmatn Arabic)
   - **Package/skills lockfiles:** `package.json`, `package-lock.json`, `skills-lock.json`, `tsconfig.json`
4. The 16 skills are promoted directly alongside this folder (and preserved verbatim inside `.claude/skills/`):
   - Custom footage/vector tools: [`raster-to-svg`](../raster-to-svg/SKILL.md), [`video-analyze`](../video-analyze/SKILL.md), [`video-highlights`](../video-highlights/SKILL.md), [`video-transcribe`](../video-transcribe/SKILL.md)
   - Official Remotion skills: [`remotion-best-practices`](../remotion-best-practices/SKILL.md), [`remotion-captions`](../remotion-captions/SKILL.md), [`remotion-create`](../remotion-create/SKILL.md), [`remotion-docs`](../remotion-docs/SKILL.md), [`remotion-interactivity`](../remotion-interactivity/SKILL.md), [`remotion-maps`](../remotion-maps/SKILL.md), [`remotion-markup`](../remotion-markup/SKILL.md), [`remotion-multimedia`](../remotion-multimedia/SKILL.md), [`remotion-render`](../remotion-render/SKILL.md), [`remotion-saas`](../remotion-saas/SKILL.md), [`remotion-studio`](../remotion-studio/SKILL.md), [`remotion-upgrade`](../remotion-upgrade/SKILL.md)

To start a new project without mutating the plugin bundle, copy this workspace (or the needed pipeline files) into the user's project directory before running `npm install`.
