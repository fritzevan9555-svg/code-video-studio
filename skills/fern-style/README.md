# Fern-style documentary kit

Free kit by **@caesarscales**. Make fern-style documentary scenes with Claude and AI video: faceless red silhouettes, pale statue people, paper maps and evidence boards, and a calm narrator at fern's pace.

fern (youtube.com/@fern-tv) builds those scenes by hand with a team of 3D animators. This kit recreates the look with AI image and video models plus code-drawn graphics. It contains none of fern's footage, frames or assets.

## What you need
- **Claude** (Pro is enough) for the script, shot plan, prompts and running the scripts.
- **An image model:** we used Nano Banana 3 at 2K, 16:9.
- **A video model:** we used Seedance 2.5, start-frame mode, with 480p drafts finalized at 1080p.
- **ElevenLabs** for the narrator.
- **On your PC:**
  - Python 3.10+ and `pip install faster-whisper cairocffi pillow numpy`
  - ffmpeg on your PATH
  - a typewriter font (Courier 10 Pitch, Courier Prime or Special Elite; set `FONT` in `scripts/cards.py`)
- **Audio:** a real music track and a few real SFX, for example free from Mixkit or Pixabay.

## The pipeline
1. **Story:** pick a true story that's already proven: an outlier video in the niche, or a famous case. Don't use a generic idea.
2. **Script:** about 200–230 words, written to `references/narration-guide.md`. Check every fact.
3. **Voiceover:** one ElevenLabs take, using the voice settings in the narration guide.
4. **Timings:** `scripts/word_timings.py` gives you the start and end of every word.
5. **Pace:** `scripts/pace_voiceover.py --auto` adds beat pauses until the pace is about 148 wpm (fern's average).
6. **Shot plan:** a shot every 3–5 s, cut on word gaps, about 65% AI shots (red, statue, no-people) and about 30% graphics. See the style bible.
7. **Stills:** one image per AI shot, from `references/prompt-pack.md`. Approve the first red and first statue still, then use them as references for the rest.
8. **Clips:** animate each still in Seedance as a 480p draft, then finalize the good drafts at 1080p.
9. **Graphics:** fill in `examples/cards.example.json`, then run `python scripts/cards.py cards.json cards/`.
10. **Edit:** fill in `examples/edit.example.json`, then run `python scripts/assemble.py edit.json`. That cuts everything, adds the letterbox, ducks the music under the voice, places the SFX and normalises to −14 LUFS.

Run the whole thing in Claude: paste `MASTER_PROMPT.md`, or install the skill (`SKILL.md`) and say "make a fern-style video about …".

## What's in here
| Path | What |
|---|---|
| `SKILL.md` | Claude skill: runs the full pipeline with approval stops |
| `MASTER_PROMPT.md` | the same pipeline as one paste-in prompt |
| `references/style-bible.md` | the three looks, grade, graphics language, pacing, sound |
| `references/prompt-pack.md` | still and motion prompts, examples that worked, gotchas, cost sheet |
| `references/narration-guide.md` | fern's measured delivery, script rules, template, voice settings |
| `scripts/word_timings.py` | Whisper word timestamps |
| `scripts/pace_voiceover.py` | adds beat pauses to hit fern's pace |
| `scripts/cards.py` | the 5 graphic card types (route map, evidence board, title slam, dot map, region map) |
| `scripts/assemble.py` | final cut: shots, voice, ducked music, SFX, letterbox, loudness |
| `examples/` | the card and edit configs from our 78 s Pink Panthers test |
| `assets/textures/` | real concrete and old-paper textures (CC0 and public domain) |
| `assets/data/` | world borders from Natural Earth (public domain) |

## Cost
Our 78 s test came to about 1,450 credits, nearly all of it the 1080p finals. Finalize at 720p for roughly half. See the cost sheet in the prompt pack.
