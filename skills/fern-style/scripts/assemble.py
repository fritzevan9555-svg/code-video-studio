"""Cut the final video: shots on the voiceover timeline + music (auto-ducked) + SFX.

usage:  python assemble.py edit.json
needs:  ffmpeg on PATH

edit.json (paths relative to the json file) - see examples/edit.example.json
  voiceover     paced voiceover (wav/mp3)
  music         a real music track (Mixkit/Pixabay/etc). New track for every video.
  music_volume  0.20 = about 7-8 dB under the narrator before ducking (default 0.20)
  clip_volume   level of each AI clip's own sound (glass, footsteps...) (default 0.16)
  letterbox     true = 60 px black bars top and bottom (Fern's ~2:1 look)
  shots         [{"file": "...", "in": 0.0, "out": 3.1, "align": "start|end", "fade_out": false, "mute": false}]
                in/out = where the shot sits on the voiceover timeline (cut on word gaps)
                align "end" = use the END of the clip (when the action happens late, e.g. a crash)
  sfx           [{"file": "...", "at": 46.3, "peak_db": -7, "hit_at": 0.0}]
                at = timeline second the hit should land; hit_at = where the hit is inside the sfx file
  out           output mp4
Final loudness is normalised to -14 LUFS (YouTube / X).
"""
import json, os, subprocess, sys

cfg_path = os.path.abspath(sys.argv[1]); base = os.path.dirname(cfg_path); C = json.load(open(cfg_path))
P = lambda p: os.path.join(base, p)
work = P(C.get('work_dir', '_assemble_tmp')); os.makedirs(work, exist_ok=True)

def dur_of(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True, check=True).stdout)
def has_audio(f):
    return bool(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', f],
                               capture_output=True, text=True).stdout.strip())

LB = ",drawbox=x=0:y=0:w=iw:h=60:color=black:t=fill,drawbox=x=0:y=ih-60:w=iw:h=60:color=black:t=fill" if C.get('letterbox', True) else ""
cv = C.get('clip_volume', 0.16); segs = []
for i, s in enumerate(C['shots']):
    f = P(s['file']); d = round(s['out']-s['in'], 3); L = dur_of(f)
    if L < d-0.05: print(f"WARNING shot {i+1}: clip is {L:.2f}s but slot is {d:.2f}s - last frame will freeze")
    ss = max(0, L-d-0.05) if s.get('align') == 'end' else 0
    vf = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps=24,tpad=stop_mode=clone:stop_duration=2" + LB
    af = f"aresample=48000,volume={0 if s.get('mute') else cv}"
    if s.get('fade_out'):
        vf += f",fade=t=out:st={max(0, d-1.5)}:d=1.5"; af += f",afade=t=out:st={max(0, d-1.5)}:d=1.5"
    out = os.path.join(work, f'seg{i:03d}.mkv')
    if has_audio(f):
        cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(ss), '-i', f, '-t', str(d), '-vf', vf, '-af', af+",apad"]
    else:
        cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(ss), '-i', f, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
               '-t', str(d), '-vf', vf, '-map', '0:v', '-map', '1:a']
    subprocess.run(cmd+['-ac', '2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-c:a', 'pcm_s16le', '-ar', '48000', out], check=True)
    segs.append(out); print(f"shot {i+1}/{len(C['shots'])} ok ({d:.2f}s)")

lst = os.path.join(work, 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.basename(x)}'\n" for x in segs))
video = os.path.join(work, 'video.mkv')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video], check=True)
T = dur_of(video)

inputs = ['-i', video, '-i', P(C['voiceover'])]
fc = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[vo][vosc]']
mix = ['[0:a]', '[vo]']
if C.get('music'):
    inputs += ['-i', P(C['music'])]
    fc += [f"[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{T},volume={C.get('music_volume', 0.20)},"
           f"afade=t=in:st=0:d=0.8,afade=t=out:st={max(0, T-3)}:d=3[mus0]",
           '[mus0][vosc]sidechaincompress=threshold=0.04:ratio=4:attack=30:release=400[mus]']
    mix.append('[mus]')
else:
    fc[0] = '[1:a]aresample=48000,aformat=channel_layouts=stereo[vo]'
first = len(inputs)//2
for k, e in enumerate(C.get('sfx', [])):
    f = P(e['file'])
    pk = float(subprocess.run(['ffmpeg', '-nostdin', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
               .stderr.split('max_volume: ')[1].split(' dB')[0])
    ms = int(max(0, e['at']-e.get('hit_at', 0))*1000)
    inputs += ['-i', f]
    fc.append(f"[{first+k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={e.get('peak_db', -14)-pk}dB,adelay={ms}|{ms}[s{k}]")
    mix.append(f'[s{k}]')
fc.append(''.join(mix)+f'amix=inputs={len(mix)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]')
out = P(C['out']); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
                '-movflags', '+faststart', out], check=True)
print('done:', out, f'{dur_of(out):.2f}s')
