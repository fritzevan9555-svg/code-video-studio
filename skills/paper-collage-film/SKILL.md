---
name: paper-collage-film
description: Make a premium paper-collage explainer film in real 3D paper (three.js) - halftone newsprint cut-outs with scissor borders, torn edges, soft shadows, lens blur, a hand ripping the hero off the wall, a camera that dives through the holes, one-take voice, paper sounds and quiet music. Proven on "The Mona Lisa: the empty wall" (50 s, 2026-12-22). Use when the user asks for a collage explainer, a paper, cut-out, newspaper or ransom-note style video, "like the Mona Lisa video", "the collage style", or a history, crime or true-story explainer in this look, 16:9 or 9:16. Not for flat still collages or posters, and not for mascot Reels.
---


> **Plugin path pointer:** Inside Code Video Studio, `new.sh` lives in this skill folder (`~/.gemini/config/plugins/code-video-studio/skills/paper-collage-film/new.sh`).
# Paper collage film

`references/look.jpg` is the quality bar: open it first. `references/monalisa/` holds the full film code, storyboard, script and image prompts to borrow from.

**What makes it better than an ordinary collage:** the paper is real geometry with real light. Pieces have thickness, curl and shadows, the camera moves through them in one continuous take, and one idea holds the whole film together.

## Rules that decide the quality
1. **One visual idea.** Find the object the story is about and make its absence, shape or edge the thing every scene lives in (Mona Lisa: her ripped-out silhouette is a red hole). First and last shot should match, with one change.
2. **One colour hero.** Everything is black-and-white newsprint plus one red. Only the hero is in full colour.
3. **Real material first.** Period photos and front pages from Wikimedia Commons beat generated ones. Check each licence; CC BY needs a credit. Generate only what archives cannot give.
4. **Fill the frame.** At least three depth layers in every shot: backing scraps, subject, something near the lens.
5. **No plain cuts.** Change place by going through a hole or doorway, or by papers slapping over the lens and parting. No fades, no floating drift.
6. **Each spoken word gets its picture on that word.** Key words also land as ransom-note letters.
7. **Never invent.** Fact-check every line, keep single-source claims out of the voice-over, and don't put a real person somewhere they were not. Invented faces must be nobody.

## Steps, with the user's OK where marked
1. **Topic and script.** A true story with a twist, 40-55 s, plain spoken lines, a planned silence before the biggest line. Read it aloud: it should sound like a person. **Show script: wait for OK.**
2. **Look test.** Build only the main shot (5-8 s) with real pieces. **Show it: wait for OK.** This is where the style is won.
3. **Storyboard** of all shots (stills from the engine or a board), plus the list of missing pictures with prompts and the credit cost of pictures and voice. **Wait for OK before any credits.**
4. **Voice.** One continuous take. `vo.py gen` (ElevenLabs, about 1 credit per character) or `vo.py free` (Kokoro, runs on this computer at no cost), then `vo.py join`. Ask which one the user wants; every shot is timed from `audio/vo/words_final.json`. Lengthen a gap only inside measured silence.
5. **Build, still, fix.** Set after set, `cap.cjs still` at every key time and at every join.
6. **Sound, draft, checks**, send, rate it honestly out of 10 with upgrades. Then the final at **1080p 60 fps** (4K files are usually too large to post).

## First time on this computer
Check for these and install what is missing, telling the user first: ffmpeg; Python with `numpy scipy opencv-python pillow rembg onnxruntime`; Node.js with `npm i playwright` in the project folder; Edge or Chrome. `new.sh` needs bash (Git Bash on Windows). Keys stay in environment variables, never in chat or files.

## Start a project
```bash
bash ~/.claude/skills/paper-collage-film/new.sh "<project folder>"
cd "<project folder>"
python scripts/commons.py find "Louvre 1911"                         # titles, sizes, licences
python scripts/commons.py get "File.jpg" raw/hero.jpg 2400
python scripts/mask.py raw/hero.jpg raw/hero_mask.png
python scripts/prep.py                                                # then LOOK at stills/tex.jpg
node scripts/cap.cjs still stills/a "0.3 2.8 3.7 4.2 5.7 7.5" && python scripts/check.py stills/a
```
The starter film plays straight away: crowd, hand rip, hero flies off, dive through the hole. Set `HERO_W` in `web/film.js` to the width that `tear_set` prints.

## Tools
**Pieces, `scripts/collage.py`:** `base` `cutout` `split` `torn` `panel` `wall` `word` `tear_set` `shards` `sheet`. The docstring shows each call. 19 people seen from behind (A-S), six loose hats with matching bare heads, and a pinching hand come with the project (`web/tex`), all dressed for 1900-1915: make new people for other periods.

**Film, `web/engine.js`:** everything is a pure function of time.
| Call | Does |
|---|---|
| `set(x,y,z,from,to)` | a place; put the next one 11-14 units behind the last and offset, hidden outside its times |
| `card(set,file,height,x,y,z,rot,{in,out,kin,kout,turn,pivot,live})` | a piece. `kin`: slap, up, left, right, fold (pop-up book, with `pivot:'bottom'`), none. `kout`: L R U D fly. `live(m,s,w)` adds motion |
| `word(set,prefix,count,height,x,y,z,step,t0)` | ransom letters slapping on one by one |
| `scrap(set,file,width,x,y,z,rot)` | background paper, always there |
| `crowd(set,rows,{enter,leave,hats})` | rows of people who lean and tiptoe; `hats` = time they throw them |
| `tear(set,prefix,w,h,x,y,z,{at,hand,startTorn})` | the rip, about 1.7 s from `at`. `.back(s,t0,t1)` inside `pose` flies the hero home |
| `wallWithHole(...)` | four cards round an opening the camera can pass through |
| `film({camera,hits,sharp,pose,light})` | camera keys `[t, x,y,z, lookX,lookY, focusDistance, ease]`; `hits` shake; `sharp` ranges get less motion blur; `light(t)` sets sun, fill, x, colour, flash |

The camera never stops: joins are just keys that carry on into the next set. Pieces step at 15 fps (stop-motion) while the camera stays smooth. Keep that contrast, also at 60 fps.

**Sound, `scripts/sound.py`:** `Mix(length, vo, vo_at)`, `.cue(name, file, time, level)`, `.music(...)`, `.write()` and `beats(track)`. Files start at their real onset, so hits land on time. Put sounds in `audio/sfx/` (Pixabay has free ones: paper rip, page turn, newspaper, book slap, low impact). Use a different file for each action, and a deep hit under big landings.

**Music:** save a track in `audio/music/`. The Mona Lisa film used "Midnight Tiptoe" by VitMatNotes, free on Pixabay (100 bpm, first beat at 0.012 s). Start it on the first big action, stop it dead at the reveal, bring it back for the return, and line up the track's own last note with the last movement. About 20 dB under the voice, louder only after the last word.

**Render and check:**
```bash
node scripts/cap.cjs seq frames 0 50 3 & python scripts/mix.py & wait      # about 1 min for 50 s
python scripts/check.py frames 30 "7.3 7.6 7.8"                             # blinks, dark frames, sheet of the joins
bash scripts/final.sh frames 30 renders/draft-v1.mp4 draft
node scripts/cap.cjs seq frames 10 14                                       # redraw only the seconds you changed
FPS=60 node scripts/cap.cjs seq frames60 0 50 4 && bash scripts/final.sh frames60 60 renders/final-1080p60.mp4
```
Vertical: `W=1080 H=1920` before `cap.cjs`. The width shows only a third as much, so pull the camera back or stack words above and below the hero.

## Pictures from an AI model
Ask for one subject type per image, on a transparent background, several people with wide gaps (then `split`). Show the prompts and the cost first. This is optional: with no image model, use archive photos or change the shot. Shared ending that matched the archive photos:
> Black-and-white press photograph taken in [PLACE] in [YEAR] on a glass-plate camera: slightly soft focus, visible grain, strong contrast, flat daylight. Isolated on a fully transparent background with clean edges and no ground shadow. Nothing cropped off by the frame. No text, no border, no colour.

## Mistakes already made, don't repeat them
- **Words cut off at the frame edge.** Check every word at its last moment on screen, not when it lands. Letters need a step of about 0.75 x their height.
- **The picture misses the word:** police pushed to the edges just as the voice named them. Look at a still at each key word's time.
- **Slides too fast:** give a move between pictures 0.75 s or more, hold 0.4 s, and list the range in `sharp`.
- **Dead stretches:** anything on screen longer than 2 s needs a small story (search the room, lean in to see, a camera flash).
- **Pieces that blink out:** something flying at the camera must pass the lens before it is hidden.
- **Camera meets a wall:** any set it flies through needs an opening (`wallWithHole`) and no scraps across it.
- **Flying objects over the hero's face:** throw them to the sides, big enough to read against busy newsprint.
- **Hats taken off need hair underneath**; use the `bare*` heads.
- **Effects too quiet:** trust the printed report. You cannot hear the film, so say that and tell the user exactly what to listen for.
- **A blank wait at load** means a missing file: `cap.cjs` prints `MISSING tex/...`.
- Never delete frames with wildcards; write to a new folder.
