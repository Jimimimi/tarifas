"""Turns downloaded recordings into public/voices: trims silence, evens out loudness, writes voices.json.
usage: python3 tools/voice-pack.py <folder with index.json from the download> [-q quiet] [-f redo clips packed before]"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = sys.argv[1]
out = os.path.join(here, 'public', 'voices')
FF = 'ffmpeg'
SETS = {'stavros': ['el', 'm'], 'miltiadis': ['el', 'm'], 'anna': ['el', 'f'], 'chrysa': ['el', 'f'], 'sloane': ['en']}
RATE = 44100
data = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{SETS,PROMPTS}} from '{here}/tools/voice-lines.mjs'; console.log(JSON.stringify({{SETS,PROMPTS}}))"], capture_output=True, text=True, check=True).stdout)
index = json.load(open(os.path.join(raw, 'index.json'), encoding='utf8'))
clips = {}
for c in sorted(index.values(), key=lambda c: c['file']):
    clips[c['voice'], c['prompt']] = c

old = json.load(open(f'{out}/voices.json', encoding='utf8')) if os.path.exists(f'{out}/voices.json') and '-f' not in sys.argv else {'lines': {}, 'secs': {}}
known = old['secs']

def loudness(a):
    """Mean level of the loud parts, in dB."""
    n = RATE // 20
    f = a[: len(a) // n * n].reshape(-1, n)
    e = np.sqrt((f ** 2).mean(1)) + 1e-9
    top = e[e > e.max() * 0.2]
    return 20 * np.log10(np.sqrt((top ** 2).mean()))

def pack(job):
    who, name, i, prompt = job
    c = clips.get((who, prompt))
    if not c:
        return who, name, i, None, 'missing'
    mp3 = f'{out}/{who}/{name}{i}.mp3'
    if known.get(who, {}).get(name) and known[who][name][i] and os.path.exists(mp3) and os.path.getmtime(mp3) > os.path.getmtime(c['file']) and old['lines'][name][i] == data['SETS'][name][i]:
        return who, name, i, known[who][name][i], ''  # packed before
    a = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', c['file'], '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    n = RATE // 100
    e = np.sqrt((a[: len(a) // n * n].reshape(-1, n) ** 2).mean(1))
    on = np.flatnonzero(e > max(e.max() * 0.02, 1e-4))
    if not len(on):
        return who, name, i, None, 'silent'
    a = a[max(0, on[0] - 4) * n : (on[-1] + 9) * n].copy()
    level = loudness(a)
    a *= 10 ** ((-17 - level) / 20)
    # soft limit instead of clipping
    k = np.abs(a) > 0.7
    a[k] = np.sign(a[k]) * (0.7 + 0.25 * np.tanh((np.abs(a[k]) - 0.7) / 0.25))
    f = min(len(a) // 4, RATE // 100)
    a[:f] *= np.linspace(0, 1, f)
    a[-f:] *= np.linspace(1, 0, f)
    os.makedirs(f'{out}/{who}', exist_ok=True)
    subprocess.run([FF, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '64k', mp3], input=a.tobytes(), check=True)
    secs = len(a) / RATE
    spoken = re.sub(r'^\[\w+\] ', '', prompt)
    pace = secs / max(6, len(spoken))
    return who, name, i, round(secs, 2), f'odd length {secs:.1f}s for {len(spoken)} letters' if not 0.035 < pace < 0.17 else ''

jobs = [(w, s, i, p) for w, sets in SETS.items() for s in sets for i, p in enumerate(data['PROMPTS'][s])]
secs = {w: {s: [0] * len(data['SETS'][s]) for s in sets} for w, sets in SETS.items()}
bad = 0
with ThreadPoolExecutor(8) as ex:
    for w, s, i, d, note in ex.map(pack, jobs):
        secs[w][s][i] = d or 0
        if note:
            bad += 1
            if '-q' not in sys.argv: print(w, f'{s}{i}', note, '|', data['PROMPTS'][s][i])
json.dump({'lines': data['SETS'], 'secs': secs}, open(f'{out}/voices.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(jobs), 'lines,', bad, 'to look at')
