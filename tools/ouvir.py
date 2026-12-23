#!/usr/bin/env python3
"""Ouve os ficheiros de som feitos por tools/piper-falado.py --gravar, com o Vosk ou com o whisper.cpp.

O Vosk ouve como na app (5 alternativas). O Whisper corre com as opções de origem do whisper-cli, em português, sem ajuda
de vocabulário, e dá um só texto. Serve só para medir: o Whisper não faz parte da app.

Uso: python3 tools/ouvir.py <nome> <modelo> <pasta dos sons> <saida.jsonl> [--parte k/n] [--de3] [--so N] [--tempo f.json]
  modelo: pasta do Vosk ou ficheiro ggml-*.bin (com WHISPER=<caminho do whisper-cli>)
  --de3: só uma frase em cada três · --so N: N gravações espalhadas · --tempo: segundos e memória, numa máquina só
"""
import glob, json, os, resource, subprocess, sys, time, wave


def arg(k, d=None): return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d


def main():
    nome, modelo, pasta, saida = sys.argv[1:5]; F = sorted(glob.glob(os.path.join(pasta, '*.wav')))
    base = lambda f: os.path.basename(f)[:-4]
    if '--de3' in sys.argv: F = [f for f in F if base(f)[0] == 'x' or int(base(f).split('-')[0]) % 3 == 0]
    if arg('--so'): V = [f for f in F if base(f)[0] != 'x']; n = int(arg('--so')); F = [V[i * len(V) // n] for i in range(n)]
    if arg('--parte'): k, n = map(int, arg('--parte').split('/')); F = F[k - 1::n]
    som = sum(wave.open(f).getnframes() / 16000 for f in F); t0 = time.time(); R = {}
    if modelo.endswith('.bin'):
        T = os.path.abspath('json-' + nome); os.makedirs(T, exist_ok=True)
        for f in F: os.path.lexists(p := os.path.join(T, os.path.basename(f))) or os.symlink(os.path.abspath(f), p)
        r = subprocess.run([os.environ['WHISPER'], '-m', modelo, '-l', 'pt', '-t', '4', '-oj'] + [os.path.join(T, os.path.basename(f)) for f in F], capture_output=True, text=True, errors='replace')
        if r.returncode: sys.exit(r.stderr[-3000:])
        carregar = next((float(x.split('=')[1].split('ms')[0]) / 1000 for x in r.stderr.splitlines() if 'load time' in x), None)
        for f in F:
            with open(os.path.join(T, os.path.basename(f) + '.json'), encoding='utf-8', errors='replace') as h: R[f] = [' '.join(x['text'].strip() for x in json.load(h)['transcription']).strip()]
        mem = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
    else:
        sys.argv[0] = 'ouvir'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import vosk; from importlib import import_module; hear = import_module('piper-falado').hear
        m = vosk.Model(modelo); carregar = time.time() - t0
        for f in F:
            with wave.open(f) as w: R[f] = hear(m, w.readframes(w.getnframes()))
        mem = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    dt = time.time() - t0
    with open(saida, 'w', encoding='utf-8') as o:
        for f in F: a, z = base(f).split('-'); o.write(json.dumps({'m': nome, 'i': -1 if a[0] == 'x' else int(a), 'z': z, 'alts': R[f]}, ensure_ascii=False) + '\n')
    tam = os.path.getsize(modelo) if os.path.isfile(modelo) else sum(os.path.getsize(os.path.join(d, x)) for d, _, X in os.walk(modelo) for x in X)
    t = {'m': nome, 'n': len(F), 'som': round(som, 1), 's': round(dt, 1), 'carregar': carregar and round(carregar, 2), 'memMB': round(mem / 1024), 'tamMB': round(tam / 1e6, 1)}; print(json.dumps(t))
    if arg('--tempo'): open(arg('--tempo'), 'a').write(json.dumps(t) + '\n')


if __name__ == '__main__': main()
