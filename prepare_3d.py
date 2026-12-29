#!/usr/bin/env python3
"""Prepare narration, timing and scene data for the Three.js/Remotion renderer."""
import json, re, sys
from pathlib import Path
import yaml
import render as legacy

ROOT = Path(__file__).resolve().parent

def main():
    if len(sys.argv) != 2 or not re.fullmatch(r'[A-Za-z0-9_-]+', sys.argv[1]):
        raise SystemExit('Uso: python prepare_3d.py NOME_DA_HISTORIA')
    name = sys.argv[1]
    folder = ROOT / 'historias' / name
    source = folder / 'cenas.yaml'
    if not source.exists():
        raise SystemExit(f'História não encontrada: {source}')
    doc = yaml.safe_load(source.read_text(encoding='utf-8'))
    legacy.validar(doc)
    out = ROOT / 'saida' / name
    out.mkdir(parents=True, exist_ok=True)
    public = ROOT / 'renderer3d' / 'public' / 'data'
    public.mkdir(parents=True, exist_ok=True)
    voices = legacy.narracoes(doc, folder, out, True)
    total_original = legacy.montar_tempos(doc, voices)
    # Mix audio against the original scene timing first.
    audio = out / 'audio.wav'
    legacy.mixar(doc['cenas'], voices, total_original, folder, audio)
    # Normalize the complete short to exactly 60 seconds while preserving every spoken line.
    target = 60.0
    scale = target / max(total_original, 0.01)
    for scene in doc['cenas']:
        scene['t0'] *= scale
        scene['t1'] *= scale
    total = target
    # Match the audio duration to the normalized picture timeline.
    normalized_audio = out / 'audio_60s.wav'
    speed = total_original / target
    filters = []
    while speed > 2.0:
        filters.append('atempo=2.0'); speed /= 2.0
    while speed < 0.5:
        filters.append('atempo=0.5'); speed /= 0.5
    filters.append(f'atempo={speed:.8f}')
    import subprocess
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(audio), '-filter:a', ','.join(filters), '-t', str(target), str(normalized_audio)], check=True)
    audio = normalized_audio
    payload = {
        'title': doc.get('titulo', name),
        'format': '9x16',
        'duration': total,
        'fps': 30,
        'characters': doc.get('novos_personagens', {}),
        'scenes': doc['cenas'],
    }
    (public / f'{name}.json').write_text(json.dumps(payload, ensure_ascii=False), encoding='utf-8')
    import shutil
    shutil.copy2(audio, public / f'{name}.wav')
    print(f'Preparado: {name} | {total:.1f}s | {len(doc["cenas"])} cenas | 1080x1920 @ 30fps')

if __name__ == '__main__':
    main()
