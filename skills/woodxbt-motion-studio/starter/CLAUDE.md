# Motion Design Studio

The film is `film.html` with one canvas, id `film`. `window.renderAt(t)` draws the frame for second `t`.
`window.READY = true` when everything is loaded.

For 3D use three.js on the same canvas. First remove the `getContext('2d')` line: one canvas can have only one context. Keep three.js in `vendor/` and ask the user before downloading it.

`film.html` imports `src/motion.js`, `src/camera.js` and `src/light.js`. The animator adds the imports.

Every frame depends on `t` only: no clocks, no unseeded random, no state carried between frames.
`timing.json` is the master clock. Picture, camera and sound all read their times from it.

1920x1080, 60 fps. A loop renders frames `0` to `N-1`, never frame `N`.

Order: stills with `render.py --still`, draft with `--sub 4`, then the full render, `score.py`, `mux.py`, `check.py`. `render.py` serves the folder itself. Never open the film as `file://`.

One full render at a time on this machine. Stills first, always.

## File Ownership

One owner per file. Only `timing.json` has two: `director` writes the picture events, `sound` writes the sound events, never at the same time. If you need a change in a file you do not own, ask its owner.

| File(s) | Owner |
| --- | --- |
| `brief.md`, `timing.json` (picture events) | `director` |
| `film.html`, `src/motion.js` | `animator` |
| `models/*.py`, `models/*.glb` | `artist` |
| `src/camera.js`, `src/light.js` | `camera` |
| `timing.json` (sound events), `score.wav` | `sound` |
| `video.mp4`, `film.mp4`, `qa/` | `editor` |
| *(read-only)* | `reviewer` |
