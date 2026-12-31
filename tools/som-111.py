#!/usr/bin/env python3
"""111: as frases de trabalho ditas por vozes artificiais livres em pt-PT e ouvidas pelo reconhecimento sem internet da app (Vosk).

Oito gravações por frase: mulher, homem, depressa, devagar, baixinho, com choro, com televisão e com água a correr.
A mulher é a voz MBROLA pt1 (espeak-ng). O homem é a voz Piper pt_PT-tugão, se for dada; sem ela, a pt1 com o tom mais grave.
Os ruídos são imitações feitas aqui, com semente fixa, 10 dB abaixo da voz: não substituem um telemóvel numa casa.

Uso: python3 tools/som-111.py <modelo do Vosk> <frases.jsonl> <saida.jsonl> [--piper voz.onnx] [--wav pasta] [--so-som] [--palavras lista.json]
       --palavras: ouve só as palavras dos registos, como a opção «Só palavras de registos» da app
       --frases: ouve duas vezes, livre e com as frases dos registos (web-beta/vozgram.js), como a app da 111
"""
import json, os, subprocess, sys, types
import numpy as np
A = sys.argv; op = lambda k: A[A.index(k) + 1] if k in A else None
PIPER, WAV, SO = op('--piper'), op('--wav'), '--so-som' in A
if not PIPER: m = types.ModuleType('piper'); m.PiperVoice = m.SynthesisConfig = None; sys.modules['piper'] = m
import importlib.util
sp = importlib.util.spec_from_file_location('pf', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'piper-falado.py')); pf = importlib.util.module_from_spec(sp); sp.loader.exec_module(pf)
SR = pf.SR
GR = None
if op('--palavras'):
    import re
    GR = json.dumps([x.lower() for x in json.load(open(op('--palavras'), encoding='utf-8')) if re.fullmatch(r"[^\W\d_][^\W\d_'-]{0,29}", x)][:2000] + ['[unk]'], ensure_ascii=False)
    pf.KaldiRecognizer = (lambda K: lambda m, sr: K(m, sr, GR))(pf.KaldiRecognizer)


FR = json.dumps(json.load(open(op('--frases'), encoding='utf-8')) + ['[unk]'], ensure_ascii=False) if op('--frases') else None


def ouve(model, d):
    """As hipóteses da escuta livre e, à frente, as da escuta com as frases dos registos: escolhe a app (nbPick)."""
    a = pf.hear(model, d)
    if not FR or not any(a): return a
    K = pf.KaldiRecognizer; pf.KaldiRecognizer = lambda m, sr: K(m, sr, FR)
    try: b = [' '.join(x.replace('[unk]', ' ').split()) for x in pf.hear(model, d)]
    finally: pf.KaldiRecognizer = K
    return [x for x in a[:5] if x] + [{'text': x, 'f': 1} for x in dict.fromkeys(b[:5]) if x] or ['']


def espeak(t, tom, vel):
    r = subprocess.run(['espeak-ng', '-v', 'mb-pt1', '-p', str(tom), '-s', str(vel), '--stdout', t], capture_output=True).stdout
    sr = int.from_bytes(r[24:28], 'little'); return pf.resample(np.frombuffer(r[44:len(r) - (len(r) - 44) % 2], np.int16).astype(float) / 32768, sr, SR)


def agua(n):
    """Uma torneira: ruído largo, com mais agudos, e umas gotas mais fortes."""
    f = np.fft.rfft(pf.rng.normal(size=n)); w = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(f * np.clip(w / 1500, .15, 1) * (w < 7000), n); return x * (1 + .4 * np.sin(2 * np.pi * np.arange(n) / SR * 3.1))


def main():
    from vosk import Model
    L = [json.loads(x) for x in open(A[2], encoding='utf-8') if x.startswith('{')]; model = None if SO else Model(A[1]); voz = pf.PiperVoice.load(PIPER) if PIPER else None
    homem = (lambda t, v=1.0: pf.say(voz, t, v)) if voz else (lambda t, v=1.0: espeak(t, 5, 160 / v)); mulher = lambda t, v=1.0: espeak(t, 50, 160 / v)
    tv = np.concatenate([espeak(t, p, 175) for t, p in (('Boa noite. O governo anunciou hoje novas medidas para os transportes públicos em Lisboa e no Porto.', 10), ('Amanhã esperam-se aguaceiros no litoral e descida da temperatura no interior.', 60), ('E agora o desporto, com a vitória da equipa da casa por duas bolas a uma.', 30))])
    if WAV: os.makedirs(WAV, exist_ok=True)
    with open(A[3], 'w', encoding='utf-8') as o:
        for i, f in enumerate(L):
            t = f['f']; M, H = mulher(t), homem(t); fundo = lambda x, g: x * g + pf.rng.normal(size=len(x)) * .0025
            V = {'mulher': M, 'homem': H, 'depressa': mulher(t, .72), 'devagar': homem(t, 1.35), 'baixinho': fundo(M, .06), 'choro': pf.mix(H, pf.cry(len(H))), 'televisao': pf.mix(M, np.resize(np.roll(tv, -int(pf.rng.integers(0, len(tv)))), len(M))), 'agua': pf.mix(H, agua(len(H)))}
            for z, x in V.items():
                d = pf.pcm(x)
                if WAV:
                    import wave
                    with wave.open(os.path.join(WAV, f'{i:04d}-{z}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d)
                if not SO: o.write(json.dumps({'i': i, 'z': z, 'alts': ouve(model, d)}, ensure_ascii=False) + '\n')
            o.flush()
            if i % 25 == 24: print(i + 1, 'frases', flush=True)


if __name__ == '__main__': main()
