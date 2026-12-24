"""One-take ElevenLabs voice-over with word times. Lines come from script.json: {"voice":"id","lines":[...],"speak":[["1911","nineteen eleven"]]}
  python vo.py gen   -> audio/vo/take.mp3 + words.json   (spends about 1 credit per character: ask first)
  python vo.py free [voice] -> the same two files from Kokoro, a free voice on this computer (default am_michael)
       needs: pip install kokoro-onnx soundfile faster-whisper, plus kokoro-v1.0.onnx and voices-v1.0.bin in ~/.cache/kokoro (or KOKORO_DIR)
  python vo.py join  -> audio/vo/vo.wav (edges trimmed, optional tempo, -16 LUFS) + words_final.json
Key comes from ELEVENLABS_API_KEY and is never written anywhere.
"""
import base64, json, os, subprocess, sys, urllib.request
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "audio" / "vo"
CFG = json.loads((ROOT / "script.json").read_text(encoding="utf-8")); VOICE = CFG.get("voice", "nPczCjzI2devNBz1zQrb")  # default Brian
LINES = CFG["lines"]
SPEAK = CFG.get("speak", [])


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True, check=True).stdout


def dur(f):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)))


def gen():
    text = "\n\n".join(LINES)
    for a, b in SPEAK:
        text = text.replace(a, b)
    body = {"text": text, "model_id": "eleven_v4",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.78, "style": 0.3, "use_speaker_boost": True}}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), method="POST",
        headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        j = json.load(r)
    DIR.mkdir(parents=True, exist_ok=True)
    (DIR / "take.mp3").write_bytes(base64.b64decode(j["audio_base64"]))
    a = j.get("alignment") or j["normalized_alignment"]
    words, w = [], None
    for ch, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if ch.isspace():
            if w: words.append(w)
            w = None
            continue
        if not w: w = {"w": "", "s": s, "e": e}
        w["w"] += ch; w["e"] = e
    if w: words.append(w)
    (DIR / "words.json").write_text(json.dumps(words, indent=1))
    print(f"take.mp3 {dur(DIR / 'take.mp3'):.2f}s, {len(words)} words, {len(text)} chars")


def free(voice="am_michael", speed=1.0):
    import numpy as np
    import soundfile as sf
    from faster_whisper import WhisperModel
    from kokoro_onnx import Kokoro
    d = Path(os.environ.get("KOKORO_DIR", Path.home() / ".cache" / "kokoro"))
    m, v = d / "kokoro-v1.0.onnx", d / "voices-v1.0.bin"
    if not (m.exists() and v.exists()):
        sys.exit(f"Put kokoro-v1.0.onnx and voices-v1.0.bin in {d} (from the kokoro-onnx releases on GitHub)")
    text = " ".join(LINES)
    for a, b in SPEAK:
        text = text.replace(a, b)
    DIR.mkdir(parents=True, exist_ok=True)
    audio, rate = Kokoro(str(m), str(v)).create(text, voice=voice, speed=speed, lang="en-us")
    sf.write(str(DIR / "take.wav"), audio, rate)
    sh("ffmpeg", "-v", "error", "-y", "-i", str(DIR / "take.wav"), "-b:a", "192k", str(DIR / "take.mp3"))
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(DIR / "take.wav"), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(pcm, word_timestamps=True, condition_on_previous_text=False, initial_prompt=text)
    heard = [(w.word, w.start, w.end) for g in segs for w in g.words]
    # keep only the script's own words: the recogniser can invent words in the silence at the end
    norm = lambda x: "".join(c for c in x.lower() if c.isalnum())
    script, at = text.split(), {}
    for b in SequenceMatcher(None, [norm(x) for x in script], [norm(h[0]) for h in heard], autojunk=False).get_matching_blocks():
        for k in range(b.size):
            at[b.a + k] = heard[b.b + k][1:]
    if not at:
        sys.exit("Could not match the recording to the script")
    known, total, words = sorted(at), len(audio) / rate, []
    for n, w in enumerate(script):
        if n not in at:  # share the gap between the nearest matched words
            lo = max((k for k in known if k < n), default=None); hi = min((k for k in known if k > n), default=None)
            a = at[lo][1] if lo is not None else 0.0; z = at[hi][0] if hi is not None else total
            c = (hi if hi is not None else len(script)) - (lo if lo is not None else -1) - 1; q = n - (lo if lo is not None else -1) - 1
            s0, e0 = a + (z - a) * q / c, a + (z - a) * (q + 1) / c
        else:
            s0, e0 = at[n]
        words.append({"w": w, "s": round(float(s0), 3), "e": round(float(e0), 3)})
    (DIR / "words.json").write_text(json.dumps(words, indent=1))
    print(f"take.mp3 {dur(DIR / 'take.mp3'):.2f}s, {len(at)} of {len(script)} words matched" + ("" if len(at) == len(script) else ", the rest are estimated"))


def join(tempo=1.0):
    words = json.loads((DIR / "words.json").read_text())
    start = max(0, words[0]["s"] - 0.08)
    end = words[-1]["e"] + 0.35
    af = f"atrim={start}:{end},asetpts=PTS-STARTPTS"
    if abs(tempo - 1) > 1e-3:
        af += f",atempo={tempo}"
    af += ",loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000"
    sh("ffmpeg", "-v", "error", "-y", "-i", str(DIR / "take.mp3"), "-af", af, "-ac", "2", str(DIR / "vo.wav"))
    fin = [{"w": x["w"], "s": round((x["s"] - start) / tempo, 3), "e": round((x["e"] - start) / tempo, 3)} for x in words]
    (DIR / "words_final.json").write_text(json.dumps(fin, indent=1))
    print(f"vo.wav {dur(DIR / 'vo.wav'):.2f}s (tempo {tempo})")


if __name__ == "__main__":
    {"gen": gen, "free": lambda: free(*sys.argv[2:3]), "join": lambda: join(float(sys.argv[2]) if len(sys.argv) > 2 else 1.0)}[sys.argv[1]]()
