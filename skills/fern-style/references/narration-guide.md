# Narration guide

## How fern's narrator sounds (measured)
We measured this from the transcript of "The Jewel Thieves Who Outsmarted the World":
- **Speed:** 144–152 words per minute in every section, pauses included. That's calm and a bit slower than normal talking.
- **Tense:** mostly present tense ("He's arrested and identified as…", "One of the detectives searches the bathroom").
- **One-line beats:** a reveal or punch line gets its own sentence and its own pause ("A blue diamond.").
- **Questions:** used to open the next section ("Are they working alone? Or are they perhaps part of something bigger?").
- **Tone:** dry, slightly wry, never trailer-voice, never shouting.

## Script rules
1. Open on the most visual moment of the story, with the date and place first ("April 2007. Dubai.").
2. Write in present tense, with short sentences of 6–14 words.
3. Every 2–3 sentences, add a one-line beat that lands alone ("Not the cars. The confidence.", "The name sticks.").
4. Add one question before the reveal section ("So who are these men?").
5. End on an open, ominous line, with no CTA ("And for years, nobody can stop them.").
6. Every sentence must be filmable as one of the three looks or a graphic. If you can't picture the shot, rewrite the line.
7. Check every fact (dates, numbers, names) against at least one source before you record.
8. Length: about 150 words per minute of video. 200–230 words gives about 80–90 s.

## Script template
```
[DATE]. [PLACE]. [Visual action in present tense, 2-3 short sentences.]
[The most absurd detail.] The whole thing takes [tiny time].

[Who noticed.] [One-line beat.] [One-line beat.]

[Earlier / bigger event, present tense, 2-3 sentences.] [The reveal detail.]
[One-line beat that names the thing.]

[Scale: numbers + places, one per beat.] [City.] [City.] [City.]
[Strongest single example in one sentence.]

[Setup question?]

[The answer, 1-2 short sentences.]

[Ominous last line.]
```

## Example (our test, ~205 words, 77 s after pacing)
> April 2007. Dubai. It's ten at night when two Audis smash through the glass doors of one of the city's biggest malls. They race down the marble walkway and stop outside a jewelry store. One car reverses straight through the window. Masked men jump out, grab everything they can carry, and disappear. The whole thing takes less than a minute.
>
> Police have seen this before. Not the cars. The confidence.
>
> Four years earlier in London, two well-dressed men walk into a jeweler and walk out with a fortune in diamonds. When detectives search a suspect's apartment, they find a blue diamond ring hidden in a jar of face cream. The exact trick from a Pink Panther movie.
>
> The name sticks.
>
> Over the next decade, the Pink Panthers are linked to more than three hundred robberies. Tokyo. Monaco. Geneva. In Paris, four men, three of them dressed as women, walk into Harry Winston and leave with more than eighty million euros in jewels.
>
> So who are these men?
>
> Most of them come from the same small corner of the Balkans. Many are former soldiers.
>
> And for years, nobody can stop them.

## Voice (ElevenLabs)
- **Voice we used:** `oQV06a7Gn8pbCJh5DXcO`, a calm, mid-pitch, dry male narrator.
- **To find your own:** in the Voice Library, filter to male, middle-aged (or young), American, English, Narrative & Story. Skip deep trailer and audiobook-baritone voices.
- **Settings:**
  - model: Multilingual v2
  - stability: 0.6
  - similarity: 0.8
  - style: 0
  - speaker boost: on
  - speed: 1.0
  - no audio tags
- **One take:** make one take of the whole script. Don't stitch line-by-line takes, because the tone shifts between them.

## Pacing it to fern's speed
ElevenLabs read our script at about 159 wpm, too fast. Don't regenerate. Add beat pauses instead:
```
python scripts/word_timings.py vo/voiceover.mp3 vo/words.json
python scripts/pace_voiceover.py vo/voiceover.mp3 vo/words.json vo/voiceover_paced.wav vo/words_paced.json --auto
```
`--auto` adds 0.7 s pauses at the longest sentence breaks until the pace hits 148 wpm. To choose the beats yourself, use `--after "minute.,sticks.,men?"` instead. Use `words_paced.json` for all your timing from here on.
