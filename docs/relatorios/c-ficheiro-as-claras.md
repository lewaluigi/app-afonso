# Emulador live, API 36, verificação 5: «o ficheiro não tem o nome do bebé nem registos às claras»

Execução: https://github.com/lewaluigi/app-afonso/actions/runs/50934567906 (commit 4fff8ff, 22/12/2026, 00:30 UTC, 43 de 44).

**Conclusão: foi falha do teste, não da privacidade.** A prova é por medida com ficheiros da mesma app. O ficheiro daquela execução não pôde ser aberto a partir daqui (os artefactos do GitHub não são acessíveis), por isso não foi inspecionado diretamente.

## O que o teste fazia
Procurava `/Emu|nappy|"recs"/` no ficheiro inteiro. «Emu» é o nome do bebé de teste. O ficheiro é um JSON com a parte cifrada escrita em base64, e o base64 usa todas as letras: três letras seguidas aparecem por acaso uma vez em cada 262 144 posições.

## A medida
Comando: `node tests/emulador/claro.test.js` (400 cópias feitas pela própria app, `bkMake`, com o mesmo bebé «Emu» e 12 fraldas, cada uma com chave e vetor novos).

- A procura antiga acusou 12 das 400 (3,0%). Por acaso esperavam-se 2,6%, em ficheiros de 6827 letras.
- Nas 12, as letras estavam sempre dentro do base64 (`…yZOJ376ZhhVaEmuGKCpBSisQzrp…`), nunca nos campos legíveis.
- O verificador novo não encontrou nada às claras em nenhuma das 400.

A mesma verificação passou na API 23 nesta execução e na API 23 e 36 da execução anterior, com o mesmo código de cópia (https://github.com/lewaluigi/app-afonso/actions/runs/50930879591).

## O que mudou
`tests/emulador/claro.js` lê o ficheiro como o que ele é, e é mais exigente do que a procura antiga:
- só aceita os campos conhecidos, e cada valor legível tem de ter a forma certa (um campo a mais é uma falha);
- descodifica o base64 e procura nos bytes a palavra-passe, os tipos de registo e o nome (em UTF-8 só textos de 6 bytes ou mais, porque os mais curtos aparecem por acaso);
- recusa uma parte «cifrada» cujos bytes sejam texto.

A procura antiga não via registos sem cifra que estivessem apenas em base64. A nova vê. Dez ficheiros estragados de propósito, todos apanhados.
