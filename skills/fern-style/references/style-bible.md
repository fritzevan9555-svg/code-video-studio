# Style bible

The look this kit recreates: the cinematic reenactment parts of fern's armchair documentaries (youtube.com/@fern-tv). fern makes those scenes by hand with a team of 3D animators. This kit gets close to that look with AI image and video models plus code-drawn graphics. It's a recreation of the look, not fern's process and not their assets.

## 1. The three looks

Every person on screen is faceless. That's the core of the style, and it's also what keeps AI video consistent, because a face that doesn't exist can't drift between shots.

### A. Red silhouettes (use the most)
- People are deep-red bodies with a bright red rim light on the shoulders, hair and clothing folds, set in a pure black void.
- Faces stay dark, with soft red bloom and haze.
- Only red and black, with no other colour in the frame.
- Props such as cars and display cases are drawn only as red outlines.
- Use it for criminals, groups, "who are these men", flashbacks and anything you don't have a real image for.

### B. Pale statue people
- Skin, face and hair are a single matte off-white or grey stone material.
- Features are fully sculpted (nose, lips, brows, slicked-back hair), with no skin tone and no pupils.
- Clothes are realistic fabric: suits, coats, gloves.
- They stand in photoreal sets with real lighting.
- Use it for detectives, staff, victims and the thieves "in daylight".

### C. No people
- Aerials, empty corridors, security-camera views, cars, smashing glass, and close-ups of hands and objects (jewellery, jars, bags).
- Cars must be generic with no badges. Branded-looking cars get blocked by copyright filters (see the prompt pack).

## 2. Grade and frame
- **Grade:** muted and desaturated. Teal-green shadows, warm amber practical lights (desk lamps, display spots), and soft roll-off on the highlights.
- **Lens:** shallow depth of field, slight softness at the edges, and visible film grain baked into the still.
- **Frame:** a 2:1 letterbox. On 1920×1080 that's 60 px black bars at the top and bottom, added in the edit.
- **Camera:** it always moves, but slowly. Use slow push-ins, slow dollies backward in front of walking people, slow sideways slides and aerial drifts. Avoid handheld shake and avoid cuts inside a clip.

## 3. Graphics (the code shots)
fern cuts the 3D scenes with 2D graphics built from paper on a dark surface:
- **Maps:** printed paper maps with light-grey land, black sea and thin grey borders, on torn paper cards with a drop shadow.
- **Red marks:** dashed routes, rings around places, and countries filled red.
- **Typewriter tags:** small white torn-paper tags in bold typewriter capitals ("LONDON", "MAY 2003").
- **Green tape labels:** for names and places ("BAYSWATER APARTMENT").
- **Evidence boards:** photos with white borders, red pins and red string, plus an evidence tag.
- **Title slams:** a big quoted tag that slams onto the board ("PINK PANTHERS").
- **Background:** a real dark texture (concrete or old paper) that drifts slowly, plus a soft vignette. Never use flat digital black, film-grain particles or speckle noise.
- **Card surfaces:** real paper fibres and faint stains multiplied over every card and tag. Keep it subtle, never crumpled paper.

`scripts/cards.py` draws all five card types from a JSON file, and the textures are in `assets/textures`.

## 4. Pacing
- A new shot every 3 to 5 seconds. Longer is fine only when something keeps happening, as in the map with dots popping.
- Cut only in the gaps between words, using the timings from `words.json`.
- **Mix for a 75–90 s piece:** about 60–70% AI shots (roughly half red, a third statue, the rest no-people) and 25–30% code graphics. Reuse a strong red shot for the final fade.
- Every on-screen word lands exactly when the narrator says it: city tags, counters, titles.
- End on a red silhouette shot fading to black over 1.5 s.

## 5. Sound
- **Narrator:** one voice for the whole video, calm and dry (see the narration guide).
- **Music:** a real track, never AI-generated, and a new one for every video. Tense hip-hop or trap or cinematic tension works well. Keep it about 7–8 dB under the voice, ducked further while he talks.
- **Clip sound:** each AI clip's own sound (glass, engines, footsteps, room tone) stays in, low.
- **SFX:** real recordings only, with one hit per graphic action. Use a paper slide when a card comes in, a pin press when a tag lands, a photo drop on the evidence board and a heavy rubber stamp on the title slam. Don't put a sound on every shot.
- **Loudness:** −14 LUFS integrated.
