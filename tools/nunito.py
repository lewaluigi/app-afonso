"""Faz web-beta/nunito.js: a letra Nunito, só com os caracteres do relatório, em três espessuras.
Uso: python3 tools/nunito.py <Nunito variável .ttf> <OFL.txt> web-beta/nunito.js   (precisa de fonttools; a letra vem de github.com/google/fonts, ofl/nunito)"""
import io,base64,zlib,json,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
CH={0x80:0x20ac,0x85:0x2026,0x8c:0x152,0x91:0x2018,0x92:0x2019,0x93:0x201c,0x94:0x201d,0x95:0x2022,0x96:0x2013,0x97:0x2014,0x9c:0x153}
codes={**{c:c for c in range(32,127)},**CH,**{c:c for c in range(160,256) if c!=173}}
out={}
for w in (500,700,800):
    f=TTFont(sys.argv[1]); f=instantiateVariableFont(f,{'wght':w})
    o=subset.Options(); o.layout_features=[]; o.hinting=False; o.name_IDs=[0,1,2,3,4,5,6,13,14]; o.notdef_outline=True; o.drop_tables+=['GSUB','GPOS','GDEF','STAT','gasp','DSIG','avar']
    s=subset.Subsetter(o); s.populate(unicodes=list(codes.values())); s.subset(f); t=io.BytesIO(); f.save(t); b=t.getvalue(); z=zlib.compress(b,9); cm=f.getBestCmap(); hm=f['hmtx']; u=f['head'].unitsPerEm
    W=[round(hm[cm[codes[c]]][0]*1000/u) if c in codes and codes[c] in cm else 0 for c in range(32,256)]
    miss=[hex(v) for v in codes.values() if v not in cm]
    h=f['hhea'];hd=f['head'];os2=f['OS/2']
    out[w]=dict(l=len(b),z=base64.b64encode(z).decode(),w=W,bb=[round(x*1000/u) for x in(hd.xMin,hd.yMin,hd.xMax,hd.yMax)],a=round(h.ascent*1000/u),d=round(h.descent*1000/u),c=round(os2.sCapHeight*1000/u))
    print(w,len(b),len(z),len(out[w]['z']),miss,out[w]['bb'],out[w]['a'],out[w]['d'],out[w]['c'],os2.fsType)
js="""'use strict';
// Nunito, a letra do relatório para o pediatra (relatorio.js). Só os caracteres que um PDF em WinAnsi escreve, em três espessuras, para o
// PDF sair igual sem internet. Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito), licença SIL Open Font
// License 1.1: o texto está no fim. Feito por tools/nunito.py; não se escreve à mão.
// w: larguras de 32 a 255, em milésimos; l: tamanho do ficheiro TrueType; z: o ficheiro comprimido (zlib) em base64
const NUNITO = {
"""+",\n".join(f"  {w}: {{ l: {o['l']}, bb: {json.dumps(o['bb'])}, a: {o['a']}, d: {o['d']}, c: {o['c']}, w: '{' '.join(map(str,o['w']))}',\n    z: '{o['z']}' }}" for w,o in out.items())+"\n};\n/*\n"+open(sys.argv[2]).read().replace("*/","* /")+"*/\n"
open(sys.argv[3],'w').write(js); print('nunito.js',len(js))
