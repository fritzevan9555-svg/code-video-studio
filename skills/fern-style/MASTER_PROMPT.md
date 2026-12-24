# Master prompt

Paste this into Claude together with the kit files (or upload the whole folder), and replace the story line.

```xml
<inputs>
- story: [the true story, or "suggest 3 proven ones"]
- length: 75-90 seconds
- kit: the fern-style kit files attached (style-bible.md, prompt-pack.md, narration-guide.md, scripts/)
- tools I have: image model (Nano Banana 3), video model (Seedance 2.5), ElevenLabs, Python + ffmpeg on my PC
</inputs>

<direction>
- recreate the look of fern's documentary reenactments, following style-bible.md exactly
- every person is faceless: glowing red rim-lit silhouettes on black (the most-used look) or pale sculpted statue people in photoreal sets
- graphics are paper maps, evidence boards and typewriter tags on a real concrete or old-paper texture, drawn with scripts/cards.py
- narration follows narration-guide.md: present tense, one-line beats, one setup question, ~148 wpm after pacing
- never claim fern uses AI, never use fern's footage or frames
</direction>

<structure>
1. script (200-230 words, sources listed) - wait for my ok
2. one ElevenLabs take - then word_timings.py + pace_voiceover.py --auto
3. shot plan table: #, time in-out on word gaps, line, shot, look, cost - wait for my ok
4. first red + first statue still - wait for my ok - then the rest, with those two as references
5. 480p drafts, checked frame by frame - wait for my ok - then 1080p finals of the same drafts
6. cards.json -> cards.py, every word timed to the voice - wait for my ok
7. edit.json -> assemble.py with a new real music track and real SFX, -14 LUFS
</structure>

<build>
- stills: 2K, 16:9; drafts: 480p, 0.5-1 s longer than the slot (min 4 s); finals: 1080p
- shots every 3-5 s; ~65% AI shots, ~30% graphics; end on a red shot fading out over 1.5 s
- letterbox 60 px top and bottom; music ~7-8 dB under the voice, ducked
- tell me what each generation step costs before spending credits
</build>

<gotchas>
- unbranded cars only, or cars hidden behind headlight glare (branded cars get copyright-blocked)
- keep the camera path clear of columns or foreground objects
- glass that should smash must start closed and cracked, with the car touching it
- statue faces must "stay pale stone, never gain skin colour or eyes"; red shots must be "only red and black"
- write "different layout than the reference" so stills don't copy the reference composition
- "out of credits" while credits remain = a rate limit: resubmit only the failed jobs
</gotchas>

<start>
- read the three reference files, then start with step 1
</start>
```
