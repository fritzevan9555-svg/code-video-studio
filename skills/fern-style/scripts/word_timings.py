"""Word-level timestamps for a voiceover (faster-whisper).

usage: python word_timings.py voiceover.mp3 words.json [model]
  model defaults to small.en (use medium.en on a fast PC for better accuracy)
output: [{"w": "word", "s": start_sec, "e": end_sec}, ...]
needs: pip install faster-whisper numpy   and ffmpeg on PATH
"""
import sys, json, subprocess
import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
model = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "small.en", device="auto", compute_type="int8")
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
segs, _ = model.transcribe(audio, word_timestamps=True, beam_size=5, language="en")
words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(words, open(out, "w"), indent=0)
print(len(words), "words, last word ends at", words[-1]["e"], "s")
