---
name: fern-style
description: Make a fern-style documentary video (faceless red silhouettes, pale statue people, paper maps and evidence boards, calm narrator at ~148 wpm) from a true story, with AI stills, Seedance clips and code graphics. Use when the user asks for a fern-style video, scene or documentary.
---

# Fern-style documentary

Recreates the look of fern's documentary reenactments with AI. Read these before you start, and follow them:
- `references/style-bible.md`: looks, grade, graphics, pacing, sound
- `references/prompt-pack.md`: every still and motion prompt, gotchas, costs
- `references/narration-guide.md`: script rules, template, voice, pacing

Never claim fern uses AI. Never use fern's footage or frames.

## Steps

Stop for the user's approval wherever it says **STOP**. Before you spend any generation credits, say what you'll generate and what it costs.

1. **Story.** Ask for the story, or propose 3 from proven outliers in the niche: famous cases or top videos from recent months, never generic ideas. **STOP**.
2. **Script.** 200–230 words, following the narration guide: present tense, one-line beats, one setup question, ominous last line, no CTA. Fact-check every date, name and number with sources, and list them. **STOP**.
3. **Voiceover.** One ElevenLabs take with the guide's settings (Multilingual v2, stability 0.6, similarity 0.8, style 0, speed 1.0, no tags). Send it. **STOP** if they want a different voice.
4. **Timing.** Run `scripts/word_timings.py`, then `scripts/pace_voiceover.py --auto` (target 148 wpm). Report the resulting wpm and length.
5. **Shot plan.** Write a table with #, time in–out (cut on word gaps from `words_paced.json`), the line, the shot, and the look (red, statue, no-people or graphic). Follow the style bible: a shot every 3–5 s, about 65% AI and 30% graphics, red the most-used look, and a red fade-out ending. Include the cost estimate (stills about 0.75 each, drafts about 3 credits per second, 1080p about 16 credits per second). **STOP**.
6. **Stills.** Generate the first red and first statue stills, then **STOP** for approval. Generate the rest with the approved stills as image references, using the prompt pack. Check each one against the style bible and redo misses (faces, branded cars, blocked camera path, layout) before you show them.
7. **Clips.** Make Seedance 480p drafts from each still, each 0.5–1 s longer than its slot. Check every draft frame by frame for faces gaining skin or eyes, objects blocking the lens, the action not happening, or the layout reading wrong. Show them. **STOP**. Then finalize the approved drafts at 1080p (or 720p), passing the original prompt and start frame again.
8. **Graphics.** Write `cards.json` (see `examples/cards.example.json`) with every on-screen word timed to the moment it's spoken (word time minus card start). Run `scripts/cards.py`. Show them. **STOP**.
9. **Edit.** Choose a real music track the user hasn't used before, and real SFX: a paper slide per card, a pin per tag, a stamp per title slam. Write `edit.json` (see `examples/edit.example.json`) and run `scripts/assemble.py`. Check a contact sheet and confirm −14 LUFS before delivering.

## Rules
- Everyone is faceless: red silhouettes or pale statues. Never realistic faces.
- Background textures must be real and visible (concrete or old paper), never flat black, grain particles or speckle noise.
- Cars: unbranded, or hidden behind headlight glare.
- Use real music and real SFX only, and a new music track for every video.
- Every on-screen word lands on the narrator's word.
