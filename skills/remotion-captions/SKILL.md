---
name: remotion-captions
description: Transcribing, displaying and animating captions
version: 4.0.537
---


> **Plugin workspace pointer:** Repo-root files referenced below (`CLAUDE.md`, `src/`, `scripts/thumbnail.tsx`, `public/fonts/`, `package.json`, `vite.config.ts`) live in [`../motion-lab/`](../motion-lab/). Any skill-local `scripts/` (previously `.claude/skills/<name>/scripts/`) sit directly inside this skill folder.
All captions must be processed in JSON. The captions must use the [`Caption`](https://www.remotion.dev/docs/captions/caption.md) type which is the following:

```ts
import type { Caption } from "@remotion/captions";
```

This is the definition:

```ts
type Caption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
  pageBreakAfter?: boolean;
};
```

## Generating captions

To transcribe video and audio files to generate captions, load the [transcribe-captions.md](transcribe-captions.md) file for more instructions.

## Displaying captions

To display captions in your video, load the [display-captions.md](display-captions.md) file for more instructions.

## Importing captions

To import captions from a .srt file, load the [import-srt-captions.md](import-srt-captions.md) file for more instructions.

## Post-creation

After you're done, load this skill: Remotion Best Practices

If not alreay done, open the Remotion Studio, unless instructed otherwise.
