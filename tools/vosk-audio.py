#!/usr/bin/env python3
"""Voz sintética para o teste de ponta a ponta do Vosk (tests/voz/vosk-audio.js).

Para cada frase: espeak-ng (vozes MBROLA, mais naturais) grava a frase, o ffmpeg passa-a a 16 kHz mono e junta ruído
rosa ao nível pedido, e o Vosk (o mesmo modelo pequeno que o APK de testes descarrega) ouve-a com até 5 alternativas.

Uso: python3 tools/vosk-audio.py <pasta do modelo> <voz> <entrada.json> <saida.json>
  entrada: [{"id": ..., "text": ..., "noise": 0.0}]   saída: [{"id", "noise", "alts": [texto, ...]}]
"""
import json, os, subprocess, sys, tempfile, wave
from vosk import Model, KaldiRecognizer, SetLogLevel

SetLogLevel(-1)


def say(voice, text, noise, out):
    raw = out + '.raw.wav'
    subprocess.run(['espeak-ng', '-v', voice, '-s', '140', '-w', raw, text], check=True, capture_output=True)
    if noise > 0:
        # pink noise under the voice (amplitude 0 to 1), as in a room with a fan or a hood
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-f', 'lavfi', '-i', f'anoisesrc=c=pink:a={noise}:r=16000',
               '-filter_complex', '[0:a]aresample=16000,aformat=channel_layouts=mono[s];[s][1:a]amix=inputs=2:duration=first:normalize=0',
               '-ar', '16000', '-ac', '1', out]
    else:
        cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-ar', '16000', '-ac', '1', out]
    subprocess.run(cmd, check=True)
    os.remove(raw)


def hear(model, path):
    wf = wave.open(path, 'rb')
    r = KaldiRecognizer(model, wf.getframerate())
    r.SetMaxAlternatives(5)
    parts = []
    while True:
        d = wf.readframes(4000)
        if not d:
            break
        if r.AcceptWaveform(d):
            parts.append(json.loads(r.Result()))
    parts.append(json.loads(r.FinalResult()))
    # the sentences one after the other; for each, its alternatives (the first is Vosk's own choice)
    seqs = [[a.get('text', '') for a in (p.get('alternatives') or [{'text': p.get('text', '')}])] for p in parts]
    seqs = [s for s in seqs if any(s)]
    if not seqs:
        return ['']
    # whole-text alternatives: each sentence's alternative k with the others' first ones (at most 5)
    out = [' '.join(s[0] for s in seqs).strip()]
    for i, s in enumerate(seqs):
        for alt in s[1:]:
            t = ' '.join(alt if j == i else x[0] for j, x in enumerate(seqs)).strip()
            if t not in out:
                out.append(t)
            if len(out) >= 5:
                return out
    return out


def main():
    model_dir, voice, src, dst = sys.argv[1:5]
    model = Model(model_dir)
    items = json.load(open(src, encoding='utf-8'))
    res = []
    with tempfile.TemporaryDirectory() as tmp:
        for it in items:
            wav = os.path.join(tmp, 'f.wav')
            try:
                say(voice, it['text'], float(it.get('noise', 0)), wav)
                res.append({'id': it['id'], 'noise': it.get('noise', 0), 'alts': hear(model, wav)})
            except Exception as e:  # one phrase that fails is reported, the others go on
                res.append({'id': it['id'], 'noise': it.get('noise', 0), 'alts': [''], 'err': str(e)[:200]})
    json.dump(res, open(dst, 'w', encoding='utf-8'), ensure_ascii=False)


if __name__ == '__main__':
    main()
