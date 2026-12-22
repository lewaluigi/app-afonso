'use strict';
/* O que o tools/verificar.js corre, por zona. Um teste novo entra aqui e em docs/MAPA-DE-TESTES.md. */
module.exports = ({ add, app, A, V }) => {
  // base: a app abre, registar, navegar, tempo de resposta
  app('base', 'app'); app('base', 'registo'); app('base', 'facil'); app('assistente', 'npal'); app('base', 'tempo', { so: true });
  // dados: cópias, sincronização, versões antigas
  app('copia', 'copia'); app('copia', 'robustez'); add('copia', 'dois-bebes', ['node', A('dois-bebes')]); add('copia', 'adversarial', ['node', A('adversarial')]); add('sincronizacao', 'adversarial3', ['node', A('adversarial3')]); add('copia', 'adversarial2', ['node', A('adversarial2')]); app('sincronizacao', 'servidor'); app('sincronizacao', 'migrar');
  app('dados', 'dados');
  for (const v of ['63', '81', '83', '101']) add('dados', 'versao-' + v, ['bash', 'tests/assistente/versoes.sh', v]);
  // assistente
  app('assistente', 'guia'); app('assistente', 'nlu'); app('assistente', 'respostas');
  app('linguas', 'lingua-escolha'); app('linguas', 'brasil'); app('linguas', 'linguas', { longo: true });
  app('app', 'caixa'); add('app', 'graficos', ['node', A('graficos')]);
  // voz
  for (const f of ['mic-extras', 'hipoteses', 'frases', 'aprender', 'corrigir', 'vosk-oferta', 'vosk', 'hora-entre', 'pixel-94', 'repetidas', 'voz', 'conversa', 'nano', 'nano-frases']) app('voz', f);
  add('voz', 'ponta-a-ponta', ['node', V + 'ponta-a-ponta.test.js']);
  add('voz', 'voz-essencial', ['node', V + 'correr.js', '--essencial', '--relatorio', '{saida}/voz-essencial.md']);
  add('voz', 'conversas', ['node', V + 'conversas.js', '--n', '5000', '--relatorio', '{saida}/conversas.md'], { longo: true });
  // publicação
  add('atualizacao', 'atualizar', ['node', A('atualizar')]); add('atualizacao', 'sw-apk', ['node', A('sw-apk')]);
  add('sincronizacao', 'esquema', ['bash', 'tests/servidor/esquema-local.sh']);
  add('publicacao', 'regras', ['node', 'tools/regras.js']);
  add('publicacao', 'emulador-arranque', ['node', 'tests/emulador/arranque.test.js']);
  add('publicacao', 'ficheiro-cifrado', ['node', 'tests/emulador/claro.test.js']);
  add('publicacao', 'play', ['python3', 'tests/play/verificar.py']);
};
