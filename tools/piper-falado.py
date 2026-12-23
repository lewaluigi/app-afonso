#!/usr/bin/env python3
"""Áudio das frases faladas em pt-PT (tests/voz/conjuntos/falado-pt.txt), ouvido pelo Vosk.

Cada frase é dita pelo Piper com uma voz de português europeu (pt_PT-tugão-medium), a três velocidades, e ouvida quatro
vezes: sem ruído, com choro de bebé, com a televisão (outras vozes ao fundo) e com a rua. Os ruídos são feitos aqui, com
semente fixa, a RUIDO dB abaixo da voz. O Vosk é o modelo português pequeno que a app descarrega, com 5 alternativas.
O choro, a televisão e a rua são imitações: isto não substitui um telemóvel real.

Uso: python3 tools/piper-falado.py <voz.onnx> <modelo do Vosk> <frases.txt> <saida.jsonl> [n]
     python3 tools/piper-falado.py <voz.onnx> --gravar <frases.txt> <pasta> [n]   (só o som, para tools/ouvir.py)
"""
import io, json, os, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig
from vosk import KaldiRecognizer, Model, SetLogLevel

SetLogLevel(-1)
SR, RUIDO = 16000, 10.0
rng = np.random.default_rng(20261222)


def resample(x, a, b):
    n = int(len(x) * b / a)
    if b < a:  # low-pass before going down, so the high sounds do not fold back
        k = np.arange(-32, 33); c = b / a * 0.95
        h = np.sinc(c * k) * c * np.hamming(65); x = np.convolve(x, h / h.sum(), 'same')
    return np.interp(np.arange(n) * a / b, np.arange(len(x)), x)


def say(voice, text, speed=1.0, pitch=1.0):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        voice.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=speed))
    b.seek(0)
    with wave.open(b) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    return resample(x, sr * pitch, SR)


def cry(n):
    """A baby crying: bursts of about a second, a harmonic tone that rises and falls around 450 Hz, a breath between."""
    out, i = np.zeros(n), 0
    while i < n:
        d = int(SR * rng.uniform(0.6, 1.3)); t = np.arange(d) / d
        f = rng.uniform(380, 520) * (1 + 0.35 * np.sin(np.pi * t)) * (1 + 0.02 * np.sin(2 * np.pi * 6 * t * d / SR))
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = sum(np.sin(k * ph) * g for k, g in ((1, 1), (2, .8), (3, .9), (4, .5), (5, .35), (6, .25), (7, .15))) + 0.3 * rng.normal(size=d)
        s *= np.sin(np.pi * np.clip(t * 1.05, 0, 1)) ** 0.5; m = min(d, n - i); out[i:i + m] += s[:m]; i += d + int(SR * rng.uniform(0.15, 0.5))
    return out


def street(n):
    """Traffic: low rumble, with cars passing (a wide noise that swells and fades)."""
    w = rng.normal(size=n + SR); r = np.fft.irfft(np.fft.rfft(w) / np.maximum(np.fft.rfftfreq(n + SR, 1 / SR), 30) ** 0.8, n + SR)[:n]; r /= r.std()
    t = np.arange(n) / SR; c = rng.uniform(0, n / SR); return r * (0.6 + 1.4 * np.exp(-((t - c) / 1.2) ** 2))


def mix(x, z):
    a = np.sqrt((x[np.abs(x) > 0.02] ** 2).mean() if (np.abs(x) > 0.02).any() else 1e-4); z = z[:len(x)]
    return x + z / (np.sqrt((z ** 2).mean()) + 1e-9) * a * 10 ** (-RUIDO / 20)


def pcm(x):
    x = np.concatenate([np.zeros(SR // 3), x, np.zeros(SR // 2)]); x = x / max(1, np.abs(x).max()) * 0.95
    return (x * 32767).astype(np.int16).tobytes()


def hear(model, d):
    r = KaldiRecognizer(model, SR); r.SetMaxAlternatives(5); parts = []
    for i in range(0, len(d), 8000):
        if r.AcceptWaveform(d[i:i + 8000]): parts.append(json.loads(r.Result()))
    parts.append(json.loads(r.FinalResult()))
    seqs = [[a.get('text', '') for a in p.get('alternatives', [])] for p in parts]; seqs = [s for s in seqs if any(s)]
    if not seqs: return ['']
    out = [' '.join(s[0] for s in seqs).strip()]
    for i, s in enumerate(seqs):
        for alt in s[1:]:
            t = ' '.join(alt if j == i else q[0] for j, q in enumerate(seqs)).strip()
            if t not in out: out.append(t)
    return out[:5]


def guarda(voice, L, tv, dst):
    """The same sounds, kept in files, so that several recognizers hear exactly the same. And 10 of each noise with nobody speaking."""
    os.makedirs(dst, exist_ok=True)
    def grava(nome, x):
        with wave.open(os.path.join(dst, nome + '.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm(x))
    for i, f in enumerate(L):
        x = say(voice, f['f'], (0.85, 1.0, 1.15)[i % 3]); k = int(rng.integers(0, len(tv)))
        Z = {'sem': None, 'choro': cry(len(x)), 'televisao': np.resize(np.roll(tv, -k), len(x)), 'rua': street(len(x))}
        for z, w in Z.items(): grava(f'{i:04d}-{z}', x if w is None else mix(x, w))
    for j in range(10):
        n = int(SR * 4)
        for z, w in {'sem': rng.normal(size=n) * .02, 'choro': cry(n), 'rua': street(n)}.items(): grava(f'x{j:03d}-{z}', w / (np.sqrt((w ** 2).mean()) + 1e-9) * (.0005 if z == 'sem' else .05))
    print(len(os.listdir(dst)), 'ficheiros')


def main():
    onnx, md, src, dst = sys.argv[1:5]; n = int(sys.argv[5]) if len(sys.argv) > 5 else 10 ** 9; gravar = md == '--gravar'
    voice, model = PiperVoice.load(onnx), None if gravar else Model(md)
    L = [json.loads(x) for x in open(src, encoding='utf-8') if x.startswith('{')][:n]
    tv = np.concatenate([say(voice, t, 0.9, p) for t, p in (('Boa noite. O governo anunciou hoje novas medidas para os transportes públicos em Lisboa e no Porto.', .85), ('Amanhã esperam-se aguaceiros no litoral e descida da temperatura no interior.', 1.18), ('E agora o desporto, com a vitória da equipa da casa por duas bolas a uma.', .92))])
    if gravar: return guarda(voice, L, tv, dst)
    with open(dst, 'w', encoding='utf-8') as o:
        for i, f in enumerate(L):
            x = say(voice, f['f'], (0.85, 1.0, 1.15)[i % 3]); k = int(rng.integers(0, len(tv)))
            Z = {'sem': None, 'choro': cry(len(x)), 'televisao': np.resize(np.roll(tv, -k), len(x)), 'rua': street(len(x))}
            for z, w in Z.items(): o.write(json.dumps({'i': i, 'z': z, 'alts': hear(model, pcm(x if w is None else mix(x, w)))}, ensure_ascii=False) + '\n')
            if i % 25 == 24: print(f'{i + 1} frases ouvidas', flush=True)


if __name__ == '__main__':
    main()
