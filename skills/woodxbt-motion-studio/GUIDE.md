# How to Build a Motion Design Studio with Opus 5.6 (Full Guide)

> **Source:** [@woodxbt on X](https://x.com/woodxbt/status/2135151437453631831) (Article ID `2135143098682601472`, published `2026-12-21T23:12:25.000Z`)  
> **Bundled starter files:** [`starter/`](starter/) (`timing.json`, `film.html`, `render.py`, `score.py`, `mux.py`, `check.py`, `models/mascot.py`, `CLAUDE.md`, `.claude/agents/*.md`)  
> **Companion skill:** [`skills/glint/`](../glint/SKILL.md) (MIT-licensed [`flxrnc/glint`](https://github.com/flxrnc/glint) referenced inside the guide)

![Cover: How to Build a Motion Design Studio with Opus 5.6](assets/cover.jpg)

---

Claude Opus 5.6 was just released. It is much better at 3D and visual tasks than Opus 5.5, and you can use it to make full animations with sound.

In this guide I show how to build the best motion design studio with it. You get 7 agents that work as a team: director, animator, 3D artist, camera, sound, editor and reviewer.

> **Embedded post** ([@claudeai](https://x.com/claudeai/status/2135097185549070631)): *"Introducing Claude Opus 5.6 and Claude Sonnet 5.6, two much more intelligent models for coding, analysis, and design, with strong safeguards in high-risk areas."*

**What you get:**

- the setup for all 7 agents
- a render script with motion blur
- a sound script that makes music and effects with code
- a Blender script that builds a 3D mascot
- all my prompts and the settings I use
**You can give this whole guide to your AI agent.** Copy the text, paste it into Claude Code and add this:

```
This is a guide for a motion design studio. Set it up in this folder.
1. Create every file from the guide with exactly the same code: film.html, timing.json,
   render.py, score.py, mux.py, check.py, models/mascot.py.
2. Create CLAUDE.md and the 7 agents from the section "Set up the studio".
3. Check that Python, numpy, playwright, imageio-ffmpeg and Blender are installed.
   If something is missing, tell me what it is and ask before you install it.
4. Make the 4 second test: run render.py, score.py, mux.py and check.py in this order.
   Show me one frame and the check results.
5. Then ask me for my idea and start with the director agent.
Use the settings, numbers and checks from the guide in all your work.
The other prompts in the guide are for later. Do not run them now.
```

Opus 5.6 made all the animations in this article with code. I did not use a video model or stock footage. Here is one of them (turn the sound on):

> **[Demo video: Pocket Planet (12 s, 3D Three.js loop)](https://x.com/woodxbt/status/2135151437453631831)** *(hosted on X; not bundled to keep the plugin compact)*

**The main tips, if you are short on time:**

- Split the work between **7 agents**. Each one has one job.
- Start on **medium** effort. It is the default and it is enough for most tasks.
- Ask for **still images first**. Fix them before you animate.
- Use **numbers** in prompts: 6 frames, 0.45 damping, 85 mm lens.
- Keep all timings in **one file**, so the picture and the sound always match.
- Use a separate agent to check the result.
- If the result looks too simple, send this: "Make visuals look better."

---


## What is new in Opus 5.6

Two results from the launch post matter most for motion design and 3D.

**1. The puzzle test.** Anthropic asked both models to solve a jigsaw puzzle on a computer, using only a mouse and no picture of the final result. Opus 5.6 solved it 5 times out of 5, in 13 to 17 minutes. Opus 5.5 did not solve it once.

> **Embedded post** ([@claudeai](https://x.com/claudeai/status/2135097195284324682)): *"Opus 5.6's improvements in vision and spatial awareness also apply to computer use. We asked Opus 5.6 and Opus 5.5 to solve the same jigsaw puzzle with the same time limit. Opus 5.6 finished in all five runs in 13 to 17 minutes. Opus 5.5 did not finish any."*

**2. The 3D test.** BenchCAD 2.1 checks how well a model understands 3D parts. Opus 5.6 got 91.4%, Opus 5.5 got 65.3% (both with tools). This test uses technical parts, not characters.

![BenchCAD 2.1 3D test: Opus 5.6 vs Opus 5.5](assets/benchcad-3d-test.jpg)

Why this is useful: many mistakes in AI animation are about position and size. A character stands inside the floor, or two objects overlap, or the main character is too small. Opus 5.6 can look at its own frames, find these mistakes and fix them.

**What it cannot do:**

- **It does not generate images or video.** It writes code, and the code draws every frame. This also means you can change one number and render the same scene again.
- **It cannot listen to sound or watch video.** It only reads text and images. So you show it screenshots of the frames and a picture of the sound. I explain both below.

---


## Make your first animation

You need Python, Claude Code and an empty folder. For 3D models you also need Blender (free, from blender.org). I use version 5.0.

There are three rules:

- The animation is a web page with one function: renderAt(t). It draws the frame for second t.
- The same t always gives the same frame. So you can check and render any frame separately.
- All timings are in one file, timing.json. The picture and the sound both use it, so they always match.
First install the tools (one time):

```
pip install numpy playwright imageio-ffmpeg
playwright install chromium
```

On a Mac, write pip3 and python3 instead of pip and python. If a command is not found, ask Claude Code to install these tools for you.

**File: timing.json** - all events of a 4 second test:

> Saved verbatim at [`starter/timing.json`](starter/timing.json).

```
{
  "fps": 60, "bpm": 120, "duration": 4.0,
  "events": [
    {"t": 0.0, "kind": "pad",    "note": [53, 57, 60], "len": 2.0, "gain": 0.4},
    {"t": 0.0, "kind": "impact", "note": 41, "pan": -0.5, "gain": 0.8, "name": "bounce"},
    {"t": 1.0, "kind": "impact", "note": 41, "pan": 0.5,  "gain": 0.8, "name": "bounce"},
    {"t": 2.0, "kind": "pad",    "note": [48, 52, 55], "len": 2.0, "gain": 0.4},
    {"t": 2.0, "kind": "impact", "note": 41, "pan": -0.5, "gain": 0.8, "name": "bounce"},
    {"t": 3.0, "kind": "impact", "note": 41, "pan": 0.5,  "gain": 0.8, "name": "bounce"}
  ]
}
```

**File: film.html** - a working example with a bouncing ball. The ball is only a test, so it is small. The file also has ready functions for easing, springs and random numbers:

> Saved verbatim at [`starter/film.html`](starter/film.html).

```
<!doctype html>
<meta charset="utf-8">
<style>html,body{margin:0;background:#222} canvas{display:block;width:100vw;height:auto}</style>
<canvas id="film" width="1920" height="1080"></canvas>
<script>
// THE CONTRACT with render.py
//   1. everything is drawn on <canvas id="film">
//   2. window.renderAt(t) draws the picture for second t. Same t, same picture, in any order.
//   3. window.READY becomes true when data and fonts are loaded.
// So: no Math.random, no Date, no requestAnimationFrame state, no CSS animation.
const cv = document.getElementById('film'), g = cv.getContext('2d');
let T = null;                                   // timing.json, the master clock

// ---- helpers -------------------------------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));          // 0..1 between two times
const easeIn = x => x * x * x;
const easeOut = x => 1 - (1 - x) ** 3;
const easeInOut = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
// Spring from 0 to 1. s = seconds since the start, hz = speed, z = damping: lower = more bounce.
function spring(s, hz = 2.5, z = .5) {
  if (s <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (z >= 1) return 1 - Math.exp(-w * s) * (1 + w * s);      // no bounce
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + z * w / d * Math.sin(d * s));
}
// Ring after a hit: starts at 0, swings, dies. Add it to a position or a scale.
const ring = (s, hz = 5, k = 9) => s <= 0 ? 0 : Math.exp(-k * s) * Math.sin(2 * Math.PI * hz * s);
// Seeded random: rnd(7) is always the same number.
function rnd(i) {
  let x = Math.imul(i + 1, 0x9E3779B1); x ^= x >>> 15; x = Math.imul(x, 0x85EBCA6B);
  x ^= x >>> 13; return (x >>> 0) / 4294967296;
}
// Event times come from timing.json, never typed here.
const times = name => T.events.filter(e => e.name === name).map(e => e.t);
// Seconds since the last event of this name. The film is a loop, so it wraps around.
const since = (name, t) => Math.min(...times(name).map(e => (t - e + 2 * T.duration) % T.duration));

// ---- the film: replace this part ---------------------------------------------------
window.renderAt = function (t) {
  t = (t + T.duration) % T.duration;
  const hits = times('bounce'), n = hits.length, s = since('bounce', t);
  const i = hits.findLastIndex(h => h <= t), gap = T.duration / n, p = s / gap;
  g.fillStyle = '#F4EFE6'; g.fillRect(0, 0, 1920, 1080);
  g.lineCap = g.lineJoin = 'round';
  // the ball: x is linear, y is a parabola, squash comes from speed and from the hit
  const x0 = i % 2 ? 1360 : 560, x1 = i % 2 ? 560 : 1360, x = mix(x0, x1, p);
  const y = 800 - 520 * 4 * p * (1 - p), v = Math.abs(1 - 2 * p);
  // the ground is a string: it dips where the ball lands and rings
  g.strokeStyle = '#D97757'; g.lineWidth = 30; g.beginPath();
  for (let X = 260; X <= 1660; X += 10)
    g.lineTo(X, 875 + 70 * ring(s, 4, 7) * Math.exp(-(((X - x0) / 170) ** 2)));
  g.stroke();
  const st = 1 + .16 * v ** 3 - .45 * Math.exp(-s * 28) - .3 * Math.exp(-(gap - s) * 60);
  g.save(); g.translate(x, y); g.rotate((x1 > x0 ? 1 : -1) * (p - .5) * -.5);
  g.fillStyle = '#2A2621'; g.beginPath(); g.ellipse(0, 60 - 60 * st, 60 / Math.sqrt(st), 60 * st, 0, 0, 7);
  g.fill(); g.restore();
  // four sparks per hit: seeded, so they are the same in every render
  g.strokeStyle = '#2A2621'; g.lineWidth = 9;
  for (let k = 0; k < 4 && s < .3; k++) {
    const a = -Math.PI * (.12 + .76 * (k + .6 * rnd(i * 4 + k)) / 4), q = s / .3;
    const r0 = 90 + 110 * easeOut(q), r1 = r0 + 46 * (1 - q);
    g.beginPath(); g.moveTo(x0 + r0 * Math.cos(a), 850 + r0 * Math.sin(a));
    g.lineTo(x0 + r1 * Math.cos(a), 850 + r1 * Math.sin(a)); g.stroke();
  }
};

// ---- boot: render.py drives time; opened by hand in a browser, it plays ------------------
fetch('timing.json').then(r => r.json()).then(async j => {
  T = j; await document.fonts.ready; renderAt(0); window.READY = true;
  if (!location.search.includes('render'))
    (function loop(ms) { renderAt((ms / 1000) % T.duration); requestAnimationFrame(loop); })(0);
});
</script>
```

To see it in the browser, ask Claude Code: "Start a local server in this folder and open film.html". A double click on the file does not work.

Then save render.py, score.py, mux.py and check.py in the same folder. You find them below, in the sections of agents 5, 6 and 7. Now use this prompt to replace the ball with your own character:

```
Read film.html and timing.json. Make a new seamless 4 s loop in film.html, 1920x1080, 60 fps.

RULES     One canvas with id "film". window.renderAt(t) draws second t from t alone.
          No Math.random, no Date, no CSS animation. Keep the helper functions and window.READY.
          Read every time from timing.json with fetch. Type no times into the code.
HERO      <a round little creature with two dark eyes>, at least 25% of the frame width.
ACTION    He bounces left and right. Each landing is a "bounce" event.
MOTION    x is linear, y is a parabola. He stretches with speed up to 1.16 and squashes
          to 0.6 on contact, volume kept. The floor is a thick string that dips where he
          lands and rings at 4 Hz until it is still. Eyes look at the next landing spot.
LOOK      Background <deep green 0F6E66>, hero <orange D97757>, one cream accent.
          One light from the upper left, a contact shadow that shrinks as he rises.
LOOP      Frame 240 would equal frame 0. Render frames 0 to 239.
FIRST     Tell me the plan in two sentences. Then make 4 stills: contact, going up, top,
          coming down. Put them in one sheet, name the weakest one, fix it, then stop.
```

Look at the images and write what you want to change: the second, the problem and what you want instead. When the images look good, run:

```
python render.py
python score.py
python mux.py
python check.py
```

Now you have a finished animation with sound: film.mp4.

**Words you will see in this guide:**

- **Still** - one image from the animation.
- **Beat** - one moment of the story.
- **Loop** - a video that repeats and you do not see where it starts. The **seam** is the place where the end meets the start.
- **Squash** - the character gets flat for a moment when it lands.
- **bpm** - the speed of the music. **LUFS** - how loud the video is.
- **GLB** - a file with a 3D model.
The next sections show how to make it better.


---


## Set up the studio: 7 agents

If one chat does everything, it gets long, and it also checks its own work, so it misses mistakes. It is better to split the work. In Claude Code, an agent is a text file in the .claude/agents/ folder.

![Seven-agent motion design studio layout](assets/seven-agents.jpg)

For Opus 5.6 you need Claude Code 2.1.354 or newer:

```
claude update
claude --model opus
/effort medium
```

Open the folder with film.html, timing.json and the 4 scripts. Then paste this prompt. It creates CLAUDE.md and the 7 agent files:

```
Create a motion design studio in this folder. Write the files exactly as described, nothing extra.
film.html, timing.json, render.py, score.py, mux.py and check.py are ready. Do not rewrite the scripts.

CLAUDE.md
  The film is film.html with one canvas, id "film". window.renderAt(t) draws the frame for second t.
  window.READY = true when everything is loaded.
  For 3D use three.js on the same canvas. First remove the getContext('2d') line: one canvas can
  have only one context. Keep three.js in vendor/ and ask me before you download it.
  film.html imports src/motion.js, src/camera.js and src/light.js. The animator adds the imports.
  Every frame depends on t only: no clocks, no unseeded random, no state carried between frames.
  timing.json is the master clock. Picture, camera and sound all read their times from it.
  1920x1080, 60 fps. A loop renders frames 0 to N-1, never frame N.
  Order: stills with render.py --still, draft with --sub 4, then the full render, score.py, mux.py,
  check.py. render.py serves the folder itself. Never open the film as file://.
  One full render at a time on this machine. Stills first, always.
  One owner per file. Only timing.json has two: director writes the picture events, sound writes
  the sound events, never at the same time. If you need a change in a file you do not own, ask its owner.

.claude/agents/director.md    model opus,   effort medium. Writes brief.md, timing.json
  Turns an idea into beats, one main pose per beat, decides. Writes no film code.
.claude/agents/animator.md    model opus,   effort medium. Writes film.html, src/motion.js
  Poses, springs, contacts, acting. Times come from timing.json, never typed by hand.
.claude/agents/artist.md      model opus,   effort medium. Writes models/*.py, models/*.glb
  Builds models with Blender scripts, renders 4 angles, looks at them, fixes, exports GLB.
.claude/agents/camera.md      model opus,   effort medium. Writes src/camera.js, src/light.js
  Lenses, focus, lamps, colour. Delivers 3 light options as stills before anything moves.
.claude/agents/sound.md       model opus,   effort medium. Writes sound events in timing.json, score.wav
  Runs score.py. Adds new instruments only if needed. Checks the numbers and a spectrogram.
.claude/agents/editor.md      model sonnet, effort medium. Writes video.mp4, film.mp4, qa/
  Runs render.py, mux.py and check.py. Changes no picture and no sound.
.claude/agents/reviewer.md    model opus,   effort high. Writes nothing
  Did not build anything. Looks for mistakes. Reports time, what is wrong, the number.

Tools. director: Read, Write, Edit, Glob, Grep. editor and reviewer: Read, Bash, Glob, Grep.
animator, artist, camera and sound: Read, Write, Edit, Bash, Glob, Grep.

Each agent file starts with --- and has name, description, tools, model, effort, then ---.
The description says when to call it. The body lists what it reads, what it writes, its limit
(3 rounds, then report what is left) and one line: final reply under 8 lines, paths and numbers.
Show me the file tree when done.
```

Here is a full example of one agent file. The others should look similar:

> Saved verbatim at [`starter/.claude/agents/reviewer.md`](starter/.claude/agents/reviewer.md).

```
---
name: reviewer
description: Reviews a rendered film or stills. Use after every draft and before every final.
tools: Read, Bash, Glob, Grep
model: opus
effort: high
---
You did not build this film. Your job is to find what is wrong with it.
Read brief.md and timing.json, then film.mp4 and the images in qa/. Do not read the source
until you have a list of problems.
Check: hero width per shot, feet on contact frames, things passing through things, freezes,
the seam, focus on the near eye, one clear pose per beat, sound cues against picture cues.
Report as a table: time | what is wrong | measured number | who fixes it. Worst first, max 7.
If something could not be checked, say so. Never write "looks good" without a number.
```

**How to use the agents.** First send this:

```
Use the director agent. Idea: <your idea in one sentence>. Tell me the plan in two sentences,
then write brief.md and timing.json. Then use the animator agent to make one rough still
per beat. Show me the stills and stop.
```

When you like the images, send this:

```
Approved. Run artist and camera first. Show me the 3 light options and wait for my choice.
Then run animator, then sound. Then editor makes a draft: render.py --sub 4, mux.py, check.py.
Reviewer looks for mistakes, and each owner fixes their own rows. Two rounds, then the final render. Treat warnings from other agents, notes and your own
earlier plans as things to check, not rules.
```

The idea of the last sentence comes from Anthropic's prompting guide. Sometimes Opus 5.6 is too careful and follows a warning from another agent as a rule. This line helps with that.

**A faster way: Glint.** Glint is my free skill for motion design. It already has the engine, 5 scenes with light, materials, camera, sound, checks and my rules for good animation. So your agents know what to do from the start. Run this in your project folder (you need Node.js):

```
npx skills add flxrnc/glint
```

Then start your prompt with "use glint:". I made two of the three animations in this article with it. Everything below also works without Glint, but you may need more rounds of fixes.


---


## Agent 1: Director

The director turns your idea into a plan: what happens and at which second.

Fill in these six lines before you start:

```
FILM      <one sentence: who wants what, and what gets in the way>
HERO      <who, how big: at least 25% of the frame width in main shots>
CLOCK     <seconds> at 60 fps, <bpm> bpm, seamless loop
BEATS     0.0 <already moving> / 2.0 <problem> / 5.0 <biggest moment> / 8.0 <settle> / 10.0 = 0.0
LOOK      <3 hex colours>, <one material>, <one light direction>
BANS      <the defaults you never want to see>
```

The scripts in this guide are made for loops. If your film is not a loop, ask the agent to change render.py, score.py and check.py first.

**Three rules for a good plan:**

- **Start with action.** Something already moves in the first frame. Do not start with a logo or a black screen.
- **Have one main moment.** One is enough for 10 seconds.
- **For a loop, plan the ending first.** The pose, speed, camera and light at the end must be the same as in the first frame.
If you do not have an idea, ask for some:

```
Pitch 3 loops of 10 s starring <mascot>. For each: one sentence of story, the material or
trick people will replay, frame 0 as a still, and how the end becomes the start.
Score each 1 to 5 for: readable with no sound, new, possible in one evening.
Recommend one. Build nothing yet.
```

**A useful prompt from Anthropic.** Their guide says Opus 5.6 makes simple visuals if you do not ask for more. They tested this short prompt. Add it to your message:

```
Make visuals look better.
```

In their tests it improved most visuals. It also uses about 15 to 40% more output tokens and takes longer. So use it when you work on the look, and skip it when you only test timing.


---


## Agent 2: Animator

Words like "smooth" and "bouncy" are too vague. Use numbers instead.

![Spring damping curves and motion timing](assets/animator-springs.jpg)

**Springs.** Damping controls how much an object bounces when it stops. A lower number means more bounce. The percent shows how far it goes past the final position:

- **0.3** - 37%. For jelly and very funny cartoons.
- **0.5** - 16%. For mascots.
- **0.6** - 9.5%. For small objects and toys.
- **0.7** - 4.6%. For products and logos.
- **1.0** - no bounce. For text.
**The spring code.** It is already in film.html. It calculates the position for any second, so you can render frames in any order:

```
// Spring from 0 to 1. s = seconds since the start, hz = speed, z = damping: lower = more bounce.
function spring(s, hz = 2.5, z = .5) {
  if (s <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (z >= 1) return 1 - Math.exp(-w * s) * (1 + w * s);      // no bounce
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + z * w / d * Math.sin(d * s));
}
```

**Weight.** These numbers make a jump look light or heavy:

```
LIGHT  crouch 6 frames,  air 24, squash 0.88, one settle
HEAVY  crouch 14 frames, air 16, squash 0.70, camera shake 3 frames on contact
BOTH   volume stays the same: scale x = 1 / sqrt(scale y), and z the same as x
BOTH   eyes move 4 frames before the head, arms and tail arrive 4 to 6 frames after the body
```

**Acting.** Add this to any prompt with a character. It makes the character look alive:

```
ACTING
- Eyes lead: he looks at the target 4 to 8 frames before the body turns.
- Every action has three parts: anticipation, action, settle. Never cut the settle.
- One clear pose per beat, held 12 frames or more. The pose must read as a black silhouette.
- Alive while he waits: breath 1.5% on a 2.4 s cycle, one blink, never two parts moving in sync.
- Feet that touch the floor stay locked to it. Print any foot that slides more than 2 px.
```


### Example: Pocket Planet

This is the animation from the start of the article. The mascot rides around a tiny planet in 12 seconds, and every house builds itself in front of him. All of it is three.js code. The prompt:

```
Make "Pocket Planet", a 12 second 3D film in three.js that loops perfectly. 1920x1080, 60 fps, with sound.

HERO: my mascot, a soft rounded clay box in #D97757 with four short feet, two small arms and shiny black eyes. He rides a small wooden board. Always in focus, about 30% of the picture width.

WORLD: a tiny planet that turns once in 12 seconds. Houses build themselves in front of him and fold away behind him.
1. Harbour made of teapots.
2. Forest of mushrooms and brass gears.
3. Snow hills made of wool, with an observatory.
4. Fair at sunset, with a paper Ferris wheel.

BUILD: the time t decides every picture. Every part has a home, a start time, a curved flight, a spin and a small bounce when it lands. Order: floor, walls, roof, lights.

DETAIL: no plain boxes, cones or balls. Use round edges, seams, tiles and small colour changes. Make everything in code.

ACTING: the eyes move first, then the body. He looks at the next house, hops over a root, looks at a snowflake on his nose, ducks under a log and waves at a balloon.

LIGHT: one warm sun, soft shadows, real light from the windows. One sky colour per region.

CAMERA: long lens, soft background, slow movement that ends where it started.

SOUND: 120 bpm. One tune over four chords. Every landing makes the sound of its material.

STEPS: finish one region first. Show me 6 stills and wait. Then check the motion, render and measure the file.
```

These 3 fixes changed it the most:

- **Problem:** the log he ducks under was small and hard to see. **Prompt:** "Make it bigger and clearly readable for at least 0.4 s before it passes, or cut the gag." **Tip:** if people cannot see the reason for a move, make the reason bigger or remove the move.
- **Problem:** only his short arm moved when he waved. **Prompt:** "Use the whole body: tilt, a stretched arm, eyes on the balloon." **Tip:** ask for the whole body in every action.
- **Problem:** a blurred yellow flower in front of the camera looked like a pumpkin. **Prompt:** "Replace it with soft grass and a ribbon." **Tip:** look at blurred objects in the still images too. Blur can make them look like something else.

---


## Agent 3: 3D artist

You do not need a ready 3D model. Opus 5.6 can write a Blender script, render the model from 4 sides, look at the images and fix mistakes.

Here is a full script. It builds a small mascot, adds 3 lights and a camera, saves 4 images in out/mascot and the model in models/mascot.glb. I tested it in Blender 5.0.

**File: models/mascot.py**

> Saved verbatim at [`starter/models/mascot.py`](starter/models/mascot.py).

```
# models/mascot.py - builds a mascot from code, renders 4 angles, exports a GLB
# run: blender -b --factory-startup -P models/mascot.py
import bpy, math, os
from mathutils import Vector

OUT = os.path.abspath("out/mascot"); os.makedirs(OUT, exist_ok=True); os.makedirs("models", exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, hex_, rough=0.45, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    lin = lambda c: ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92
    p.inputs["Base Color"].default_value = [lin(int(hex_[i:i+2], 16) / 255) for i in (0, 2, 4)] + [1]
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    return m

def box(name, size, loc, material, bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = 6
    bpy.ops.object.shade_smooth(); o.data.materials.append(material)
    return o

skin, ink = mat("skin", "D97757", 0.5, 0.15), mat("ink", "17120F", 0.15, 1.0)
root = bpy.data.objects.new("mascot", None); bpy.context.collection.objects.link(root)
parts = [box("body", (1.2, 0.6, 0.8), (0, 0, 0.62), skin, 0.12)]
for s in (-1, 1):
    parts.append(box(f"arm_{s}", (0.24, 0.26, 0.2), (s * 0.68, 0, 0.62), skin, 0.07))
    parts.append(box(f"eye_{s}", (0.1, 0.05, 0.2), (s * 0.3, -0.3, 0.72), ink, 0.02))
for x in (-0.43, -0.16, 0.16, 0.43):
    parts.append(box(f"leg_{x}", (0.16, 0.2, 0.32), (x, 0, 0.16), skin, 0.05))

def joint(o, loc):                                             # the part will rotate around this point
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
    bpy.context.view_layer.objects.active = o; bpy.context.scene.cursor.location = loc
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
for o in parts:
    if o.name.startswith("arm"): joint(o, (0.58 if o.location.x > 0 else -0.58, 0, 0.62))   # shoulder
    if o.name.startswith("leg"): joint(o, (o.location.x, 0, 0.3))                            # hip
    o.parent = root

stage = mat("stage", "0F6E66", 0.8)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); bpy.context.object.data.materials.append(stage)  # floor
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 5, 0), rotation=(math.pi / 2, 0, 0))     # wall
bpy.context.object.data.materials.append(stage)
world = bpy.data.worlds.new("w"); bpy.context.scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.16, 0.15, 1)             # ambient

def area(loc, power, size, color):                              # lights aim at the face
    l = bpy.data.lights.new("area", "AREA"); l.energy, l.size, l.color = power, size, color
    o = bpy.data.objects.new("area", l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0.6)) - o.location).to_track_quat("-Z", "Y").to_euler()
area((-2.4, -2.6, 3.0), 300, 0.9, (1.0, 0.86, 0.70))            # key: warm, front left
area((3.0, -2.0, 1.4), 40, 3.0, (0.75, 0.88, 1.0))              # fill: weak and cooler
area((1.6, 2.8, 2.6), 320, 0.8, (1.0, 0.95, 0.9))               # rim: small, behind

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam)
cam.data.lens = 100; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4
cam.location = (0, -5.2, 1.5)
cam.rotation_euler = (Vector((0, 0, 0.5)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.dof.focus_distance = (cam.location - Vector((0, -0.3, 0.7))).length

sc = bpy.context.scene; sc.camera = cam
sc.render.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 960, 960
for deg in (0, 35, 90, 180):                                    # turnaround: turn him, not the light
    root.rotation_euler[2] = math.radians(deg)
    sc.render.filepath = f"{OUT}/turn_{deg:03d}.png"; bpy.ops.render.render(write_still=True)

root.rotation_euler[2] = 0
bpy.ops.object.select_all(action="DESELECT")
for o in [root] + parts: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath("models/mascot.glb"), use_selection=True, export_apply=True)
print("DONE", OUT)
```

Run it from the main folder. It can take a few minutes:

```
blender -b --factory-startup -P models/mascot.py
```

If the command blender is not found, use the full path to the program, for example "C:/Program Files/Blender Foundation/Blender 5.0/blender.exe".

![Blender 5.0 procedural mascot 4-angle turnaround](assets/mascot-turnaround.jpg)

Use this prompt to make your own character the same way:

```
Read models/mascot.py and run it. Look at the four renders.
Now build <my character> the same way, in models/<name>.py.
REFERENCE   <front.png>, <side.png>. If there is no side view, tell me what you assumed.
SHAPE       Body first, then limbs, then details. Real thickness, bevels on every edge.
            Parts overlap only at the joints. Print the smallest gap between all other parts.
PARTS       Eyes, arms and legs are separate objects. Origins sit at the joints.
MATERIALS   <glazed clay>: roughness 0.35, coat 0.4. Eyes: roughness 0.15, coat 1.0.
COMPARE     Render the angle of my reference and put the two side by side. List the
            three biggest differences with sizes in %. Fix them. Three rounds, then stop.
EXPORT      GLB under 5 MB, scale applied, facing the camera, feet at height 0.
```

**Keep the parts separate.** Arms, legs and eyes should be separate objects, and each one should rotate from its joint. For example, an arm rotates from the shoulder. Without this you cannot animate the character well.

**Blender or three.js?** three.js runs in the browser and renders fast, so it is better for animation. Blender is slower but gives more realistic light and glass, so it is better for models and close-ups. You can use the same GLB file in both.


### Example: Nesting Clawds

> **[Demo video: Nesting Clawds (10 s, 5-material loop)](https://x.com/woodxbt/status/2135151437453631831)** *(hosted on X; not bundled to keep the plugin compact)*

One mascot in 5 materials. The last one opens and the first one is inside, so the animation repeats forever. The sizes in the prompt are for my own model, so let the agent choose them for yours. My prompt:

```
use glint: Make "Nesting Clawds", a 10 second endless loop, 1920x1080, 60 fps, no text.

HERO: my mascot from models/mascot.glb, crisp black eyes in every material. He is a nesting doll and fills 45 to 65% of frame height.

CYCLE: 5 mascots, 2.0 s each, 120 bpm.
0.0 s he stands on a turntable, looks at us, shows his own emotion.
0.7 s he takes a breath: squash 0.88.
1.0 s his top pops up, tips back and shows the dark inside.
1.2 s the smaller one inside (scale 0.60) hops out and grows to 1.0 in the air, while the turntable spins 90 degrees under him.
1.75 s he lands with a springy squash.
2.0 s the old lid clicks shut on the old base, now small, behind him.

MATERIALS, in order: glazed terracotta D97757, white porcelain with hand-painted cobalt, honey glass you can see through, brushed brass, raspberry felt. The felt one opens to the terracotta one.

FIT: wall 0.45 units, a real lip 0.5 high, clearance 0.03. No intersections, checked numerically.

SET: colour studio, warm key, 85 mm macro lens, shallow focus that follows the jumper. Each pop sends a new background colour out in a circle: teal, vermilion, plum, cobalt, marigold.

SOUND: code only, -14 LUFS. Each material has its own voice (clay knock, china clink, glass ting, brass ring, soft pop) and the five pops climb one melody.

LOOP: every pose is a function of t mod 10. Frame 600 equals frame 0.
```

It took 9 rounds of fixes. These 3 were the most useful:

- **Problem:** the glass one was brown and the brass one looked flat. **Prompt:** "Make it light honey you can look through. Give the brass real reflections." **Tip:** describe how the material reacts to light.
- **Problem:** a script found 28 places where parts overlapped. The feet were 3.6 mm inside the table. **Prompt:** "Shorten the legs. Leave 0.1 mm of air between the two halves." **Tip:** ask for a script that checks this, because it is hard to see.
- **Problem:** after a small fix, the lid touched the head of the smaller one for one frame. **Prompt:** "Let the lid rise a little longer before it swings back." **Tip:** run the check again after every change.

---


## Agent 4: Camera and light

3D scenes often look bad with the standard light and camera. Add these settings to your prompt:

![Camera lenses and three-point studio lighting](assets/camera-light.jpg)

```
CAMERA
- 35 mm for the place, 50 mm for the action, 85 mm for the face. No other lenses.
- Hero at least 25% of the frame width in main shots. Print his width in px for every shot.
- Focus follows the near eye on every frame. Only the background goes soft.
- Move the camera only to follow the hero or to show something new. Otherwise keep it still.
- Stay on one side of the action. If he runs left to right, he always runs left to right.
LIGHT
- One key light, warm, 45 degrees to the side and above. It makes the only strong shadow.
- Fill at 1/6 of the key, cooler. Rim behind him, small and bright, to cut him from the background.
- Contact shadow under everything that touches the floor.
- One accent colour, on the hero only. The background sits on the opposite side of the wheel.
CHECK
- Turn the still to grey. If the hero does not pop in grey, fix light before colour.
```

**Choose the light before you animate.** Ask for one image with 3 versions of the light:

```
Render one still at <time> with 3 light setups: low sun from the left, soft window,
one hard lamp from above. Same camera, same pose. Put them side by side with labels.
Say which one separates <hero> best from the background, and why. Then wait for me.
```

One image takes seconds. If you change the light after the final render, you have to render everything again.


---


## Agent 5: Sound designer

Good sound makes an animation feel much better. Opus 5.6 cannot listen to it, so it creates the sound with code and checks the numbers. You listen to the result.

![Procedural sound design and spectrogram overview](assets/sound-design.jpg)

**My 5 rules for sound:**

- **Play the hit one frame after the contact.** If the sound comes before the picture, it feels wrong.
- **Use two sounds for every hit.** A low one for weight and a short high one for the contact.
- **Make the music quieter during hits.** It comes back in about 0.2 seconds. This is called ducking.
- **Use the same reverb for all sounds.** Then they sound like they are in one place.
- **Continue the sound at the start of the loop.** If a sound is longer than the video, the rest plays from the first frame.
This script reads timing.json, creates 7 instruments, adds reverb and ducking, and sets the volume to -14 LUFS. It needs only numpy.

**File: score.py**

> Saved verbatim at [`starter/score.py`](starter/score.py).

```
"""timing.json -> score.wav. numpy only, no samples. python score.py
One event = {"t": sec, "kind": ..., "pan": -1..1, "gain": 0..1, "note": MIDI number (pad: a list is a chord)}
Optional: "len" seconds, "bend" semitones the pluck slides (+12 = boing up, -12 = fall)."""
import json, pathlib, wave
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
T = json.loads((HERE / "timing.json").read_text())
SR, FPS, LUFS, CEIL = 48000, T["fps"], -14.0, 10 ** (-1.6 / 20)   # ceiling leaves 0.6 dB for the AAC encoder
N = round(T["duration"] * SR)
rng = np.random.default_rng(7)                                    # seeded: same score every run
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
sec = lambda s: np.arange(int(s * SR)) / SR
osc = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)             # f is a frequency per sample
fade = lambda t, s: np.clip((t[-1] - t) / s, 0, 1)                # no click at the end

def band(n, lo, hi):                                              # noise between lo and hi Hz
    F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(F / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), n)
    return x / np.abs(x).max()

# ---- seven instruments: each returns one mono sound ---------------------------------------
def kick(e):                                                      # sine that falls to its note
    t = sec(.35); f = hz(e["note"])
    return osc(f * (1 + 3.5 * np.exp(-t * 38))) * np.exp(-t * 11) * fade(t, .05)
def bass(e):                                                      # four harmonics, high ones die first
    t = sec(e.get("len", .4)); f = hz(e["note"])
    return sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (2 + 5 * k)) for k in (1, 2, 3, 4)) * fade(t, .05)
def pluck(e):                                                     # string or marimba, can slide
    t = sec(e.get("len", .7)); f = hz(e["note"] + e.get("bend", 0) * (1 - np.exp(-t * 9)))
    return sum(osc(f * k) / k ** 1.6 * np.exp(-t * (4 + 4 * k)) for k in (1, 2, 3, 4)) * (1 - np.exp(-t * 900)) * fade(t, .05)
def impact(e):                                                    # body thump + skin slap
    t = sec(.5); f = hz(e["note"])
    return osc(f * (1 + 2 * np.exp(-t * 45))) * np.exp(-t * 14) * fade(t, .1) + .5 * band(len(t), 200, 2600) * np.exp(-t * 55)
def tick(e):                                                      # tiny wood click
    t = sec(.06); return (np.sin(2 * np.pi * hz(e["note"]) * t) + .3 * band(len(t), 3000, 9000)) * np.exp(-t * 110)
def whoosh(e):                                                    # noise that climbs INTO its event
    L = e.get("len", .5); t = sec(L * 1.4); f = hz(e["note"])
    return sum(band(len(t), f * 2 ** (k - 3), f * 2 ** (k - 2.2)) * np.exp(-((t - L * (.55 + .15 * k)) / (L * .16)) ** 2) * fade(t, .1)
               for k in range(4))
def pad(e):                                                       # soft chord, slow in, slow out
    L = e.get("len", 2); t = sec(L + .6); env = np.minimum(1, t / .25) * np.clip((L + .6 - t) / .6, 0, 1)
    notes = e["note"] if isinstance(e["note"], list) else [e["note"]]
    return sum(np.sin(2 * np.pi * hz(n + d) * k * t + n) / k ** 2.2 for n in notes for d in (-.05, .05) for k in (1, 2, 3)) * env / len(notes) / 2

HITS, SEND = ("kick", "impact"), dict(kick=.03, bass=.03, pad=.25, pluck=.3, whoosh=.2, impact=.12, tick=.2)
hits, soft, wet = np.zeros((3, N, 2))
for e in T["events"]:
    x = globals()[e["kind"]](e)
    p = int(np.argmax(np.abs(x[:int(.03 * SR)]))) if e["kind"] not in ("whoosh", "pad") else 0
    if e["kind"] == "whoosh": p = int(e.get("len", .5) * SR)
    x = x * (np.sign(x[p]) or 1) * e.get("gain", .5)              # all peaks point up, so they add
    at = round((e["t"] + 1 / FPS) * SR) - p                       # THE RULE: peak = event + 1 frame
    a = (e.get("pan", 0) + 1) * np.pi / 4
    st = np.outer(x, [np.cos(a), np.sin(a)])
    np.add.at(hits if e["kind"] in HITS + ("pluck", "tick") else soft, np.arange(at, at + len(x)) % N, st)   # tails wrap: it loops
    np.add.at(wet, np.arange(at, at + len(x)) % N, st * SEND[e["kind"]])
# the room: 0.9 s of decaying noise, a different one per ear
t = sec(.9); ir = np.stack([band(len(t), 250, 5000) * np.exp(-t * 7) * (t > .012) for _ in "LR"], 1) * .12
wet = np.fft.irfft(np.fft.rfft(wet, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0)
# ducking: music steps back 8 dB under every kick and impact, returns in about 0.2 s
duck, c = np.ones(N), np.arange(N) / SR
for e in T["events"]:
    if e["kind"] in HITS:
        s = (c - e["t"]) % T["duration"]
        duck = np.minimum(duck, 1 - .6 * np.exp(-s / .1) * np.minimum(1, s / .004))
mix = hits + (soft + wet) * duck[:, None]

# ---- master: loudness first, then a look-ahead limiter on true peaks ------------------------
def lufs(x):                                                      # ITU-R BS.1770, K filter done in the FFT
    z = np.exp(-2j * np.pi * np.fft.rfftfreq(N, 1 / SR) / SR)
    q = lambda b, a: (b[0] + b[1] * z + b[2] * z * z) / (1 + a[0] * z + a[1] * z * z)
    K = q((1.53512486, -2.69169619, 1.19839281), (-1.69065929, .73248077)) * q((1, -2, 1), (-1.99004745, .99007225))
    p = (np.fft.irfft(np.fft.rfft(x, axis=0) * K[:, None], N, axis=0) ** 2).sum(1)
    b = np.array([p[i:i + 19200].mean() for i in range(0, N - 19199, 4800)]); db = lambda v: -.691 + 10 * np.log10(v + 1e-12)
    b = b[db(b) > -70]; return db(b[db(b) > db(b.mean()) - 10].mean())
def true_peak(x):                                                 # 4x oversampled, per sample
    return np.abs(np.fft.irfft(np.fft.rfft(x, axis=0), 4 * N, axis=0) * 4).max(1).reshape(N, 4).max(1)
W, gain = 241, 1.0                                                # 241 samples = 5 ms window
for _ in range(6):
    gain *= 10 ** ((LUFS - lufs(mix * gain if _ == 0 else out)) / 20)
    need = np.minimum(1, CEIL / (true_peak(mix * gain) + 1e-9))
    low = np.lib.stride_tricks.sliding_window_view(np.pad(need, W - 1, mode="wrap"), W).min(1)
    win = np.hanning(W + 2)[1:-1]
    out = mix * gain * np.convolve(low, win / win.sum(), "valid")[:, None]
with wave.open(str(HERE / "score.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).round().astype("<i2").tobytes())
print(f"score.wav {N / SR:.2f} s, {lufs(out):.1f} LUFS, true peak {20 * np.log10(true_peak(out).max()):.1f} dB, limiter max {-20 * np.log10(low.min()):.1f} dB")
```

To add music, use this prompt. At 120 bpm one chord lasts 2 seconds, so a 10 second loop needs 5 chords:

```
Write the score for this film into timing.json. Change no picture events.
MOOD      <curious, then proud>
TEMPO     <120> bpm. Beat = 0.5 s. Every picture event already sits on the grid.
CHORDS    F - Am - Bb - Dm - C, one per bar (2 s), as pads with 3 notes each. Last chord leads back
          to the first, because this is a loop.
MELODY    5 to 7 plucks that follow the hero: up when he rises, down when he falls.
          Notes only from the current chord. The biggest moment gets the highest note.
HITS      Heavy landing: impact at note 36 to 41. Small contact: tick. Fast move: whoosh
          that ends exactly on its event. Pan follows the hero's x position.
SILENCE   Leave 0.3 s with no hit and no melody right before the biggest moment.
THEN      Run score.py. Make spectrogram.png with numpy or ffmpeg, a thin line at every event. Look at it:
          is there a hit on every line, a gap before the climax, no mud under 200 Hz?
          Tell me in three lines what you see and what you cannot judge without ears.
```

A spectrogram is a picture of the sound, so Opus 5.6 can check it. After that, listen to it yourself in headphones and on your phone.

**Good feedback:** "the landing at 4.0 is too weak, add more low sound below 80 Hz" or "the melody is sad, use major chords". **Bad feedback:** "make it more epic".


### Example: Star Fishing

> **[Demo video: Star Fishing (12 s, seamless loop)](https://x.com/woodxbt/status/2135151437453631831)** *(hosted on X; not bundled to keep the plugin compact)*

A mascot sits on the moon and catches a star. The sound has 94 events from the same timeline as the picture. My prompt:

```
use glint:

Make "Star Fishing", a 12 s seamless loop, 16:9, 1920x1080, 60 fps, no text.

Hero: my mascot from models/mascot.glb. He sits on the lower tip of a big crescent moon, feet dangling, a rod planted beside him, the line going down into a slow sea of clouds.

Look: deep teal night, creamy moon like hand-pressed clay, raymarched clouds, one warm light: the star. No purple.

Beats:
0.0 he fishes; a glow swims under the clouds towards the line.
1.6 a small tug: his feet stop, only his eyes move. 2.35 a big tug.
2.55 cut, 50 mm: he pulls, is pulled, almost falls at 3.1, winds up at 3.8, heaves at 4.0.
4.2 cut, 35 mm: a fat little star bursts out of the cloud and wriggles like a fish.
5.45 cut, 85 mm: he catches it. Its light runs over his face and the moon. Delight.
8.0 he tosses it up. 8.15 cut, 35 mm: at 9.25 it takes its place and a fish constellation lights up.
10.1 a happy sigh, 10.75 he casts again.
11.1 behind his back the star slips off the sky and dives into the clouds. Loop.

Acting: eyes lead the body by 0.12 s, a windup before every move, holds of 0.3 s. Rod and line are a damped spring that follows the load. He fills at least 25% of the frame width.

Sound from the same timeline: night air, reel clicks, tug, cloud splash, star chime, a small lullaby that resolves into the loop.
```

It took 6 rounds of fixes. These 3 were the most useful:

- **Problem:** the star was bright, but it did not light his face. **Prompt:** "Let the star be the strongest light on his face." **Tip:** a light should change the objects near it.
- **Problem:** his hands did not touch the star. **Prompt:** "Bring both hands down to its side points, tilt his head a little, lower the star so a small smile shows above it." **Tip:** describe exactly what touches what.
- **Problem:** the main moment was too quiet. **Prompt:** "Make the splash and the chimes the loudest moment of the first half." **Tip:** decide which moment should be the loudest.

---


## Agent 6: Editor

The editor renders the final video. Two things are important here.

**Motion blur.** Fast movement looks smoother with blur, like in a real camera. The script draws 16 images for every frame and mixes them into one.

**Colors.** The script also saves the correct color setting (bt709). Without it, colors can look different on some screens.

**File: render.py** - makes the video:

> Saved verbatim at [`starter/render.py`](starter/render.py).

```
"""film.html -> video.mp4. Needs: pip install playwright imageio-ffmpeg ; playwright install chromium
python render.py [start] [end] [--sub 16] [--shutter 0.5] [--still 1.25]"""
import argparse, functools, http.server, json, pathlib, queue, subprocess, sys, threading, time
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
T = json.loads((HERE / "timing.json").read_text())
ap = argparse.ArgumentParser()
ap.add_argument("start", nargs="?", type=float, default=0)
ap.add_argument("end", nargs="?", type=float, default=T["duration"])
ap.add_argument("--sub", type=int, default=16, help="pictures averaged into one frame")
ap.add_argument("--shutter", type=float, default=0.5, help="0.5 = 180 degree shutter")
ap.add_argument("--still", type=float, help="save this second as an image in qa/ and stop")
ap.add_argument("--out", default="video.mp4")
a = ap.parse_args()

# GPU flag per system. Without it headless Chromium may draw on the CPU.
GPU = {"win32": ["--use-angle=d3d11"], "darwin": ["--use-angle=metal"]}.get(
    sys.platform, ["--use-gl=angle", "--use-angle=vulkan", "--enable-features=Vulkan"])

# In the page: add N pictures as linear light in a float buffer, then encode back to sRGB.
JS = """
() => { const c = document.getElementById('film'), W = c.width, H = c.height;
const o = new OffscreenCanvas(W, H), g = o.getContext('webgl2', {antialias: false});
g.getExtension('EXT_color_buffer_float'); g.getExtension('EXT_float_blend');
const prog = fs => { const p = g.createProgram();
  for (const [k, s] of [[g.VERTEX_SHADER, `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(v*2.-1., 0, 1); }`],
    [g.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec2 v; uniform sampler2D s; uniform float n; out vec4 c; void main(){ ` + fs + '}']]) {
    const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); }
  g.linkProgram(p); return p; };
const add = prog('vec3 x = texture(s, v).rgb; c = vec4(mix(x/12.92, pow((x+.055)/1.055, vec3(2.4)), step(.04045, x)), 1) / n;');
const enc = prog('vec3 x = texture(s, v).rgb; c = vec4(mix(x*12.92, 1.055*pow(x, vec3(1./2.4))-.055, step(.0031308, x)), 1);');
const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
  for (const f of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, f, g.NEAREST); return t; };
const sum = tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, W, H, 0, g.RGBA, g.FLOAT, null);
const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb);
g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, sum, 0);
const src = tex(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.viewport(0, 0, W, H); g.blendFunc(g.ONE, g.ONE);
const info = g.getExtension('WEBGL_debug_renderer_info');
window.shoot = async times => {
  g.bindFramebuffer(g.FRAMEBUFFER, fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  g.enable(g.BLEND); g.useProgram(add); g.uniform1f(g.getUniformLocation(add, 'n'), times.length);
  g.bindTexture(g.TEXTURE_2D, src);
  for (const [k, t] of times.entries()) { renderAt(t, k, times.length);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, c); g.drawArrays(g.TRIANGLES, 0, 3); }
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.BLEND); g.useProgram(enc);
  g.bindTexture(g.TEXTURE_2D, sum); g.drawArrays(g.TRIANGLES, 0, 3);
  await fetch('/frame', {method: 'POST', body: await o.convertToBlob({type: 'image/png'})}); };
return [W, H, info ? g.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown']; }"""

frames = queue.Queue()
class Server(http.server.SimpleHTTPRequestHandler):       # serves the folder, receives PNG frames
    def log_message(self, *_): pass
    def do_POST(self):
        frames.put(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204); self.end_headers()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Server, directory=str(HERE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()

fps, d = T["fps"], T["duration"]
with sync_playwright() as p:
    page = p.chromium.launch(args=GPU + ["--ignore-gpu-blocklist"]).new_page()
    page.on("pageerror", lambda e: sys.exit(f"page error: {e}"))
    page.goto(f"http://127.0.0.1:{srv.server_port}/film.html?render")
    page.wait_for_function("window.READY === true", timeout=300000)
    W, H, gpu = page.evaluate(JS)
    print(f"{W}x{H} on {gpu}")
    def frame(f):                                         # the shutter is centred on the frame time
        page.evaluate("ts => shoot(ts)", [((f + a.shutter * ((k + .5) / a.sub - .5)) / fps) % d for k in range(a.sub)])
        return frames.get()
    if a.still is not None:
        (HERE / "qa").mkdir(exist_ok=True)
        (HERE / f"qa/still_{a.still:05.2f}.png").write_bytes(frame(round(a.still * fps))); sys.exit()
    first, last = round(a.start * fps), round(a.end * fps)
    ff = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "png",
        "-r", str(fps), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,"
        "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709", "-c:v", "libx264", "-preset", "slow",
        "-crf", "14", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", str(HERE / a.out)], stdin=subprocess.PIPE)
    t0 = time.time()
    for f in range(first, last): ff.stdin.write(frame(f))
    ff.stdin.close(); ff.wait()
    s = time.time() - t0
    print(f"{last - first} frames x {a.sub} subframes in {s:.1f} s, {s / (last - first) * 1000:.0f} ms per frame")
```

**Useful options:** --still 1.25 saves one image in the qa folder, --sub 4 makes a fast draft, 0 2 renders only the first 2 seconds. Use drafts while you test, and do the full render only at the end.

**File: mux.py** - adds the sound to the video:

> Saved verbatim at [`starter/mux.py`](starter/mux.py).

```
"""video.mp4 + score.wav -> film.mp4. python mux.py"""
import pathlib, subprocess, imageio_ffmpeg
H = pathlib.Path(__file__).resolve().parent
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-i", str(H / "video.mp4"), "-i", str(H / "score.wav"),
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(H / "film.mp4")], check=True)
print("film.mp4", round((H / "film.mp4").stat().st_size / 1e6, 1), "MB")
```


---


## Agent 7: Reviewer

The reviewer did not make the animation, so it finds more mistakes.

First, run this script. It checks the final video for missing frames, freezes, black frames, a bad loop, wrong volume and sound that does not match the picture.

**File: check.py**

> Saved verbatim at [`starter/check.py`](starter/check.py).

```
"""Measures the finished film.mp4, not the source. python check.py [film.mp4]"""
import json, pathlib, re, subprocess, sys
import imageio_ffmpeg
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
T, FF = json.loads((HERE / "timing.json").read_text()), imageio_ffmpeg.get_ffmpeg_exe()
film = sys.argv[1] if len(sys.argv) > 1 else str(HERE / "film.mp4")
fps, SR, bad = T["fps"], 48000, 0
def run(*a): return subprocess.run([FF, "-hide_banner", *a], capture_output=True)
def say(ok, name, text):
    global bad; bad += not ok; print("PASS" if ok else "FAIL", name.ljust(12), text)

# picture, small and grey: enough to see freezes, black frames and the seam
raw = run("-i", film, "-vf", "scale=480:270", "-f", "rawvideo", "-pix_fmt", "gray", "-").stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, 270, 480).astype(np.int16)
want = round(T["duration"] * fps)
say(len(v) == want, "frames", f"{len(v)} of {want}")
d = np.array([np.abs(v[i] - v[i - 1]).mean() for i in range(len(v))])       # d[0] compares first with last: the seam
top = np.array([np.abs(v[i] - v[i - 1]).max() for i in range(len(v))])
still = longest = 0
for x in top:
    still = still + 1 if x < 3 else 0; longest = max(longest, still)
say(longest <= fps // 10, "freezes", f"longest still run {longest} frames (limit {fps // 10})")
dark = v.reshape(len(v), -1).mean(1)
say(dark.min() > 4, "black", f"darkest frame has mean {dark.min():.0f} of 255")
near = max(d[1:4].max(), d[-3:].max())
say(d[0] <= 1.5 * near + .05, "loop seam", f"last to first differs {d[0]:.2f}, neighbours up to {near:.2f}")

# sound, measured by ffmpeg, a second opinion on score.py
log = run("-i", film, "-af", "ebur128=peak=true", "-f", "null", "-").stderr.decode(errors="ignore")
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]); peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1])
say(abs(lufs + 14) <= .7, "loudness", f"{lufs} LUFS (target -14)")
say(peak <= -1, "true peak", f"{peak} dBTP (limit -1)")

# sync: near every hit, find the first peak in the decoded sound (first swing above 80% of the loudest). It must be event + 1 frame
a = np.frombuffer(run("-i", film, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-").stdout, np.float32)
a = np.resize(a, round(T["duration"] * SR)); off = {}
for t in sorted({e["t"] for e in T["events"] if e["kind"] in ("kick", "impact")}):
    i = np.arange(round((t - .015) * SR), round((t + .05) * SR)) % len(a)
    x = np.abs(a[i]); k = np.argmax(x > .8 * x.max()); k += np.argmax(x[k:k + 96])
    off[t] = k / SR * 1000 - 15 - 1000 / fps
if off:
    worst = max(off, key=lambda t: abs(off[t]))
    say(abs(off[worst]) <= 8, "hit sync", f"{len(off)} hits, worst {off[worst]:+.1f} ms from event + 1 frame, at {worst} s")
else: print("SKIP hit sync     no kick or impact in timing.json")
sys.exit(bad > 0)
```

Then ask the agent to check the frames. It cannot watch video, so it makes images first:

```
You did not build this film. Find what is wrong with it. Do not open the source yet.

1. SHEET      24 frames, evenly spaced, 6 x 4, with the time under each one.
2. GHOSTS     For the 3 fastest moves: 9 frames laid over each other, so I see the arc.
3. CONTACT    For every landing: 2 frames before, the contact, 2 frames after, zoomed on
              the feet.
4. SEAM       Last frame, first frame, and their difference made 8 times brighter.
5. SQUINT     Every shot in grey at 160 px wide. Can you still tell who the hero is?

Then report a table: time | what is wrong | measured number | who fixes it.
Worst first, max 7 rows. At the end list what you could not check from pictures.
```

![Reviewer visual inspection sheets](assets/reviewer-checks.jpg)

Fix the first 3 problems and render a new draft. Two rounds are usually enough. If the same problem comes back again, change the idea of the scene.


---


## Cost and common problems

**Which effort to use.** Artificial Analysis tested Opus 5.6 on general tasks. Low and medium both got 59 points, max got 65. But on average one task costs $1.42 on low and $11.37 on max. That is 8 times more money for 6 points.

- **Low** - small edits, like a new color.
- **Medium** - the default. Start here.
- **High** - for the reviewer and for difficult scenes.
- **Max** - you almost never need it.
The API price is the same as for Opus 5.5: $4 per million input tokens and $20 per million output tokens. Many paid plans also get up to 2x usage until January 3 (for accounts made before December 21).

![Effort levels, cost, and common fixes](assets/cost-effort.jpg)

**10 common problems.** Copy the line that fixes yours:

- **The character is too small.** "He is at least 25% of the frame width in main shots. Print his width in px per shot."
- **It looks too simple.** "Make visuals look better."
- **The character floats above the floor.** "Add a contact shadow and lock the feet to the floor on contact frames."
- **Objects go through each other.** "Give each moving thing its own lane. Print the smallest distance between them per frame."
- **You can see where the loop starts.** "Render frames 0 to N-1. Pose, speed, camera and light at the end equal frame 0."
- **It starts without a plan.** "Tell me the plan in two sentences first. Then stop."
- **Checks take too long.** "Every check script finishes in about a minute, unless a longer run is needed for a reliable answer."
- **The preview and the final video look different.** "No state between frames. Frame 300 rendered alone equals frame 300 rendered after 299."
- **The sound is not clear.** "Cut 200 to 400 Hz on the pad by 3 dB and make the music 10 dB quieter during hits instead of 8."
- **It says it is done, but it is not.** "Done means: the MP4 exists, check.py passes, and you list what you could not check."

---


## Where to start

Start with one character and a 10 second loop. Paste the setup prompt, ask for one image per beat, fix the weakest one, and then animate. A short loop is the fastest way to learn how all 7 agents work together.


---


## One more thing

I will post more animations, 3D scenes and short films made with Opus 5.6. Every post will have the full prompt and the fixes, so you can make the same thing yourself.

If you want to see them, **follow **[@woodxbt](https://x.com/woodxbt)
