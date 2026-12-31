p='falado.js';s=open(p).read();ins=open('../../../111/o-pt/ins.txt').read()
defs='''// (111 · v3) what may be thought to have happened; what a nappy had; how tall and how big the head; and whether what is left still tells something of the baby
const CP_ALGO = '\\\\b(?:coco|cocozinho|xixi|chichi|caca|poia|gases|fome|sono|soninho|cansad[oa]|fralda|mijo|birra)\\\\b', CP_XC = '\\\\b(?:coco|cocozinho|xixis?|chichis?|caca|mijo|urina|molhad[oa]|encharcad[oa]|fralda)\\\\b';
const CP_HT = '(?:(?:quarenta|cinquenta|sessenta|setenta|oitenta)(?: e (?:uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove))?(?: e meio)?|[4-9]\\\\d(?:[.,]\\\\d)?)(?! ?(?:ml|mililitros|min|minutos|gotas|gramas|graus|quilos|kg|horas?|\\\\d|e (?:\\\\d|meia)))';
const cpNum = w => { const W = NLU_NUM.pt.w; let n = 0; for (const p of falaFlat(w).trim().split(/\\s+/)) { if (/^\\d+$/.test(p)) n += +p; else if (p !== 'e') { if (W[p] == null) return null; n += W[p]; } } return n; };
const CP_SOME = '\\\\b(?:mam(?:ou|ar|ada|a)|beb(?:eu|er)|com(?:eu|er)|papou|dorm(?:iu|ir|e)|fralda|coco|xixi|chichi|caca|molhad[oa]|encharcad[oa]|tir(?:ei|ou)|mudei|troquei|dei|deu|demos|adormeceu|acordou|biberao|mamadeira|tomou|levou|pegou|fez|banho|pes(?:a|ou)|mede|mediu|minutos|ml|mililitros|esquerd[oa]|direit[oa]|graus|jantou|almocou|lanchou|provou|sesta)\\\\b', cpRest = s => cpHas(CP_SOME, s);
'''
assert s.count('const CP_R = [\n')==1
s=s.replace('const CP_R = [\n',defs+'const CP_R = [\n'+ins)
open(p,'w').write(s)
