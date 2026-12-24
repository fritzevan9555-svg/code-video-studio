# Prompt pack

Two steps for every AI shot:
1. Make a **still frame** with an image model (we used Nano Banana 3 at 2K, 16:9). Check it against the style bible before you animate it.
2. **Animate that still** with Seedance 2.5, using the still as the start frame. Make a 480p draft first. If you like the draft, finalize that same draft at 1080p, which keeps the exact motion. Don't regenerate at 1080p from scratch, because you'll get a different take.

Make the first red still and the first statue still, approve them, then pass them as image references to every later still of the same look. That keeps the whole video consistent.

---

## A. Red silhouette still

```xml
<inputs>
- subject: [who, how many, what they're doing]
- props: [car / display case / bag - optional]
- reference: your approved red still (image reference)
</inputs>
<direction>
- [N] [people] [action] on a pitch-black void
- rendered as glowing red rim-lit silhouettes: deep red bodies, intense bright red edge light on shoulders, heads and clothing folds
- faces stay dark, soft red bloom and haze, film grain
- props outlined only by red rim light
- only red and black, no other colours
</direction>
<structure>
- framing: knees-up or full body, figures at different depths, slightly overlapping
- camera: low, looking slightly up
- lots of black negative space
- 16:9, 2K
</structure>
<gotchas>
- write "different figures and layout than the reference" or it copies the reference composition
- no text, no insignia
</gotchas>
```

**Example (shot 5):** Pitch-black void. A sedan with open doors outlined only by red rim light, and three masked men in balaclavas and jackets leaping out of it, rendered as glowing red rim-lit silhouettes: deep red bodies, intense bright red edge light on shoulders, heads and clothing folds, soft red bloom and haze. One raises a hammer toward a glass display case that is also outlined in red. Only red and black, no other colors. Match the references' red silhouette style exactly, film grain. Different figures and poses than the references. No text.

## B. Pale statue still

```xml
<inputs>
- subject: [who, what they wear, what they're doing]
- set: [photoreal location]
- reference: your approved statue still (image reference)
</inputs>
<direction>
- cinematic 3D-render documentary still
- statue-people: skin, face and hair one matte off-white grey stone material, fully sculpted features and sculpted hair, no skin tone, no pupils
- realistic clothing fabric
- photoreal set, practical lights
- muted desaturated filmic grade, teal shadows, warm amber practicals, shallow depth of field, visible film grain
</direction>
<structure>
- camera at chest height, slightly off-centre
- clear unobstructed view - nothing between camera and subject
- 16:9, 2K
</structure>
<gotchas>
- "fully sculpted features" matters: without it you get blank shop-mannequin heads, which look cheap
- no text, no logos, no readable signage
</gotchas>
```

**Example (shot 9):** Cinematic 3D-render documentary still. Two pale statue men in dark tailored suits walk side by side through the door of an elegant London jeweler on a grey day. Statue-people: skin, face and hair one matte off-white grey stone material, fully sculpted features and slicked-back sculpted hair, no skin tone, no pupils; realistic suits. Classic dark wood and glass display cases, brass fittings, soft grey daylight from the street windows. Camera inside the store facing the entrance at chest height, clear unobstructed view with nothing between camera and the men. Match the references exactly: muted filmic grade, film grain, shallow depth of field. No text, no logos.

## C. No-people still

```xml
<inputs>
- scene: [aerial / corridor / CCTV view / object close-up]
- reference: your approved statue still (for the grade)
</inputs>
<direction>
- cinematic 3D-render documentary still, no people visible
- same muted filmic grade as the reference, film grain
- vehicles: generic, unbranded, no badges, no logo, no recognisable brand design
</direction>
<structure>
- 16:9, 2K
- for CCTV: high static angle, slight fisheye, light noise, cold grey-green tint, still cinematic quality
</structure>
<gotchas>
- if a car is the subject of the crash, hide it behind blinding headlight glare ("a dark anonymous boxy silhouette behind two blinding headlight flares, no grille, no badge")
- no timestamps or text (add those later in code if you want them)
</gotchas>
```

**Example (shot 2, CCTV smash):** High-angle security camera view of a dark empty shopping mall atrium at night: polished marble floor in the foreground, a wall of tall closed glass entrance doors at the far end, the middle glass door cracked in a spiderweb. Pressed against it from outside is a car that is only a dark anonymous boxy silhouette hidden behind two blinding white headlight flares with big lens glare, no grille, no badge, no visible design details at all. A second pair of glaring headlights behind it. No people. Slight fisheye CCTV feel with noise and a cold grey-green tint, cinematic 3D-render quality. No text, no timestamp, no logos.

---

## Seedance motion prompts

Structure: **action**, then **camera**, then **lock the look**, then **sound**.

```xml
<direction>
- [what moves, in order, with physical detail]
- camera: [slow push-in / slow dolly backward in front of them / slow sideways slide / static CCTV] - smooth, no cuts, no shake
- keep the exact look and grade of the start frame
- [red] stays glowing red rim-lit silhouettes on pure black, only red and black
- [statue] faces and hair stay smooth pale stone, never gain skin colour or eyes
</direction>
<build>
- mode: start frame (omni reference) - the still is the first frame
- draft: 480p, length = slot length + 0.5-1 s (min 4 s)
- final: finalize the approved draft at 1080p (same motion)
- audio on: "Sound: [2-3 real sounds]. No music, no speech."
</build>
```

**Examples that worked:**
- **Red, smash:** The red glowing masked men jump out of the car and rush forward; one swings the hammer into the glass display case, red shards flying. Slight slow push-in. Everything stays glowing red rim-lit silhouettes on pure black, only red and black, faces stay dark. No cuts. Sound: car doors, running footsteps, glass smash. No music, no speech.
- **Statue walk:** The two pale statue men walk calmly into the jeweler toward the camera, glancing at the display cases. Camera slowly dollies backward in front of them with a clear unobstructed path, nothing passes in front of the lens. Their faces and hair stay smooth pale stone, never gain skin color or eyes. No cuts. Sound: door chime, footsteps on wood floor, quiet street noise. No music, no speech.
- **CCTV crash:** Static high security-camera shot, camera never moves. The car behind the blinding headlights rams the cracked glass door: the door shatters completely and explodes inward, hundreds of glass shards spraying and skidding across the dark marble floor toward camera. The car, still a dark anonymous shape behind glaring headlights, bursts through and speeds across the atrium, a second pair of headlights following through the broken opening. No people visible. Sound: loud glass shattering, engines revving, tires on marble. No music, no speech.
- **Layout fix:** The car stays outside on the walkway the whole time, it never enters the store. Use a line like this whenever the scene layout could be misread.

## Gotchas we hit (so you don't)
- **Copyright block on cars:** a still where the car looks like a real model got rejected twice. Use unbadged cars, or cars hidden by headlight glare.
- **Object in the camera path:** a column in the foreground meant the dolly passed behind it, and 1.5 s of the clip was just wood. Prompt "clear unobstructed path" and check the still.
- **Glass that doesn't break:** if the doors start open, the cars just drive in. Start on closed, already-cracked glass with the car's nose touching it.
- **Store layout:** a store at the end of the corridor makes a stopping car look like it's inside the shop. Put the shop on the side of the walkway.
- **Realistic CG faces** looked uncanny and off-brand. Stay faceless: red or statue.
- **"Out of credits" with credits left:** that's a submit-rate limit. Wait and resubmit only the failed jobs, which were never created so they can't double-charge.
- **Finalizing a draft** still needs the original prompt and start frame passed in again.

## Cost sheet (our 78 s test)

| Item | Count | Credits |
|---|---|---|
| Still frames (2K) | ~23 incl. redos and tests | ~17 |
| 480p drafts | 15 shots + tests and redos | ~290 |
| 1080p finals | 15 clips, ~71 s | ~1,140 |
| **Total** | | **~1,450** |

Pricing was about 0.75 credits per still, 3 credits per second for 480p drafts and 16 credits per second at 1080p. For a cheaper version, finalize at 720p (about 7 credits per second).
