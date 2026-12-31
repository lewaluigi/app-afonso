'use strict';
/* O que o tools/verificar.js corre, por zona. Um teste novo entra aqui e em docs/MAPA-DE-TESTES.md. */
const DADOS102B = [['1', 'soVer,mataRegisto,hora,relogioEmpate,cheioToques,sairVoltar'], ['2', 'verSemRede,mataEntrar,segundos,definicoes,cheioFamilia,janelaFecha'], ['3', 'mataImporta,mataAtualiza,mes,folhaAberta,notaLonga,ficheiroReal'], ['4', 'mataImportaFamilia,mataRemove,mesmoRegisto,desfazer,tresBebes']];
// sim101 fica de fora (corre-se à mão): com um telemóvel ainda na 101, a 101 guarda só a última versão e um campo pode voltar atrás
const DADOS102C = [['1', 'simCerto,simRede,simTres'], ['2', 'simSegundos,simRelogio,respostaPerdida'], ['3', 'migracao,oscila,relogiosPertos,relogioAdiantado,corridaEEdicao,sonoInicioEFim,nuncaTocados,enviosAMais,anular']];
const DADOS102 = [['versoes', 'versoes,familiaAntiga,relogio,relogio101'], ['copias', 'copia,cheio,familiaRepoe'], ['familia', 'familia,meio'], ['janelas', 'janelas,janelaImporta,janelasCheio,janelaVelha,misturaCalada'], ['bebes', 'bebes,bebeParado']];
module.exports = ({ add, app, A, V }) => {
  // base: a app abre, registar, navegar, tempo de resposta
  app('base', 'app'); app('base', 'registo'); app('base', 'facil'); app('base', 'demonstracao'); for (const [k, c] of [['1', 'convites'], ['2', 'contraste,frescos'], ['3', 'linha,leite,partilhar'], ['4', 'separada'], ['5', 'folhas']]) add('base', 't109-demo-' + k, ['node', A('t109-demo'), c]); add('base', 't109-fralda', ['node', A('t109-fralda')]); add('base', 't109-hoje', ['node', A('t109-hoje')]); /* 109: sem convites, botões legíveis, dados frescos, linha no topo, partilhar */ app('assistente', 'guia-textos'); app('assistente', 'npal'); app('base', 'tempo', { so: true });
  // dados: cópias, sincronização, versões antigas
  app('copia', 'copia'); app('copia', 'robustez'); add('copia', 'dois-bebes', ['node', A('dois-bebes')]); add('copia', 'adversarial', ['node', A('adversarial')]); add('sincronizacao', 'adversarial3', ['node', A('adversarial3')]); add('sincronizacao', 'adversarial4', ['node', A('adversarial4')]); add('sincronizacao', 'mutacoes', ['node', A('mutacoes')]); add('copia', 'adversarial5', ['node', A('adversarial5')]); add('copia', 'adversarial6', ['node', A('adversarial6')]); add('copia', 'adversarial7', ['node', A('adversarial7')]); add('copia', 'adversarial8', ['node', A('adversarial8'), 'dozeOutro,dozeNoite,dozeEuMesmo,voltarAEntrar,pessoas,sonoDuplo,tempos']); add('copia', 'adversarial2', ['node', A('adversarial2')]); app('sincronizacao', 'servidor'); app('sincronizacao', 'migrar'); add('sincronizacao', 'convite', ['node', A('convite')]); add('sincronizacao', 'lerqr', ['node', A('lerqr')]); // «Ler QR» e «Abrir na app» (104)
  app('dados', 'dados');
  // dados seguros e só no telemóvel (103): apagar, cópias internas, estragos, recuperar, versões; e a rede
  for (const [k, c] of [['1', 'apagar,copias,espaco'], ['2', 'estragado,apagado'], ['3', 'versoes'], ['4', 'importar,remover,pasta']]) add('salvar', 'salvar-' + k, ['node', A('salvar'), c], { t: 60 });
  add('salvar', 'soaqui', ['node', A('soaqui')]);
  for (const [k, c] of [['1', 'cheio_estragado,idb_pendurada,oito_meses,registos_invalidos,lista_bebes'], ['2', 'remover_sem_copia,remover_a_registar,relogio_bebe_removido,apagado_idb_falha_uma_vez,saltar_e_voltar,svid_estragado,copias_ilegiveis,esconder_no_arranque,idb_volta'], ['3', 'github_repor,aviso_apagado,segundo_telemovel,fecha_logo,ficar_so,apagados_todos,base_futura,ficheiro_futuro,valores_estranhos']]) add('salvar', 'perdas-' + k, ['node', 'tests/assistente/salvar2/perdas.js', c], { t: 90 });
  for (const [k, c] of [['1', 'cinco_minutos_depois,repartido,versao_antiga,so_apagados,vazio_com_apagados,remover_estragado'], ['2', 'outro_bebe,pendente,sete_dias,alterado,duas_vezes,mal_escrita,repor_na_familia,chavetas,familia_sem_copias,lugar_ocupado'], ['3', 'removido_repartido,rui_fica,saltar_relogio,vazio_da_lista,da_lista_o_mais_recente,so_na_antiga,saltado_fica,doze_soltas,vazio_dois_no_lugar,vazio_so_o_segundo,dois_lugares,marca_do_removido']]) add('salvar', 'juntar-' + k, ['node', 'tests/assistente/salvar2/juntar.js', c], { t: 90 }); // o que o verificador independente encontrou
  for (const [k, c] of [['1', 'registo'], ['2', 'varios,editar,cronometro,outroBebe,lugar,numero'], ['3', 'primeiroUso,apagadoAntes,estragado'], ['4', 'registaLogo,semBase,cheio,depois102,lugar102,perfilFamilia'], ['5', 'outroDepois,duasMortes'], ['6', 'bebeNovo,doisSemCopia,primeiroSemBase,estragadoPerdido'], ['7', 'aposRecuperar,segundoComCopia'], ['8', 'aposSaltar,doisVazios']]) add('salvar', 'morta-' + k, ['node', 'tests/assistente/salvar2/morta.js', c], { t: 60 }); // T-103m: a app morta logo depois de um registo
  for (const [k, c] of [['1', 'tres_janelas,janela_reaberta'], ['2', 'lugar_ocupado,familia,copia_cifrada'], ['3', 'velha_separa,velha_noutro_bebe'], ['4', 'velha_removidos,velha_diario,controlo_marca_certa'], ['5', 'proposta_diz'], ['6', 'velha_tarde,lugar_perdido'], ['7', 'familia_real,familia_pergunta,familia_certa,familia_controlo'], ['8', 'perda_parcial,recuperado_perdeu,relogio_adiantado,familia_corrigida,familia_convite']]) add('salvar', 'marcas-' + k, ['node', 'tests/assistente/salvar2/marcas.js', c], { t: 90 }); // T-105q, T-105r, T-105s, T-105t: ninguém herda nada de quem esteve no mesmo lugar
  for (const f of ['atualizar-partida', 'corte', 'voltar', 'aviso-anular', 'linguas']) add('salvar', 'dados-' + f, ['node', `tests/assistente/salvar2/${f}.js`], { t: f === 'atualizar-partida' ? 240 : 90 });
  add('salvar', 'recarga', ['node', 'tests/assistente/salvar2/recarga.js'], { t: 60 }); // T-105w: nunca há recargas sem fim, nem com uma folha aberta ou texto por guardar; sem rede abre a versão que já lá está
  add('salvar', 'dados-arranque', ['node', 'tests/assistente/salvar2/arranque.js'], { t: 60, so: true }); // T-104v: os ficheiros pedem-se todos ao mesmo tempo
  // a passagem do GitHub para a família: contagens, falha em cada pedido, dois telemóveis, registos durante, telemóvel cheio
  for (const [n, f, x] of [['contagens', '01-contagens'], ['falhas-1', '02-falhas-em-cada-pedido', 'antes,perdida'], ['falhas-2', '02-falhas-em-cada-pedido', '500,fecha-antes,fecha-depois'], ['dois-telemoveis', '04-dois-telemoveis'], ['durante', '05-durante', 'registos,outrajanela,duasapassar,lento,desligar,entraameio'], ['telemovel', '06-telemovel'], ['quem-nao-usa', '07-quem-nao-usa'], ['visita', '08-visita-e-ficheiro-bom'], ['cheio', '09-cheio-continua-as-claras']]) add('passagem', 'passagem-' + n, ['node', 'tests/assistente/passagem/' + f + '.js', ...(x ? [x] : [])]);
  for (const [n, f, x] of [['sem-acesso', '04-casos', 'token404'], ['por-ler', '06-mais', 'semLerApagar'], ['outro-bebe', '06-mais', 'outroBebe'], ['token-expirado', '08-token-expirado'], ['outro-ja-passou', '09-outro-ja-passou'], ['marca', '13-marca'], ['adversarial', '14-adversarial']]) add('passagem', 'passagem-' + n, ['node', 'tests/assistente/passagem2/' + f + '.js', ...(x ? [x] : [])]);
  // T-103o: o que a caça aos erros encontrou (mudança da hora, hora repetida, trocar de bebé sem espaço, recebido e não mostrado)
  for (const [k, c] of [['1', 'AC'], ['2', 'BD']]) add('dados', 'caca-casos-' + k, ['node', 'tests/assistente/caca/casos.js', 'web-beta', c]);
  for (const v of ['63', '81', '83', '101']) add('dados', 'versao-' + v, ['bash', 'tests/assistente/versoes.sh', v]);
  // o ensaio do tester de dados independente, em cinco partes
  for (const [k, c] of DADOS102) add('dados', 'dados102-' + k, ['node', A('dados102'), c]);
  for (const [k, c] of DADOS102C) add('dados', 'dados102c-' + k, ['node', A('dados102c'), c]); // o terceiro: ao calhas, respostas perdidas e relógios errados
  add('dados', 'dados102d-1', ['node', A('dados102d'), 'cheioERecebe,maisDeDoze,maisDeDozeBotoes,doisBebesJuntar,mataNaJuncao']); add('dados', 'dados102d-2', ['node', A('dados102d'), 'volume,regressoFamilia,copia102na101,muitosSemRede']);
  add('dados', 'dados102e', ['node', A('dados102e'), 'presoEFecha,semVersao,juntaCheia,adobro,cem,desligaVolta']); // o quinto (à mão: donos, cheiaEnvia, quaseCheio e quemRegista, com limites conhecidos no relatório)
  // as marcas de receção da 108 (decisão 17): exatamente uma por telemóvel; o filtro dos oito ensaios antigos apanha os erros de propósito; e os oito outra vez, sem filtro, com as marcas desligadas
  add('sincronizacao', 'marcas-uma', ['node', 'tests/assistente/marcas/uma.test.js'], { t: 60 }); add('sincronizacao', 'marcas-erros', ['node', 'tests/assistente/marcas/volta.js', 'erros'], { t: 90 });
  for (const [k, f, ...x] of [['b-3', 'b', DADOS102B[2][1]], ['c-1', 'c', DADOS102C[0][1]], ['c-2', 'c', DADOS102C[1][1]], ['d-1', 'd', 'cheioERecebe,maisDeDoze,maisDeDozeBotoes,doisBebesJuntar,mataNaJuncao'], ['d-2', 'd', 'volume,regressoFamilia,copia102na101,muitosSemRede'], ['e', 'e', 'presoEFecha,semVersao,juntaCheia,adobro,cem,desligaVolta'], ['e-cheio', 'e', 'donos', 'SO102=1', 'CASO=1', 'SEM=1-6'], ['e-cheio2', 'e', 'donos', 'SO102=1', 'CASO=1', 'SEM=7-12']]) add('marcas', 'desligadas-' + k, ['node', 'tests/assistente/marcas/volta.js', 'desligadas', 'dados102' + f, ...x], { t: 300 });
  add('dados', 'dados102e-cheio', ['node', A('dados102e'), 'donos', 'SO102=1', 'CASO=1', 'SEM=1-6']); add('dados', 'dados102e-cheio2', ['node', A('dados102e'), 'donos', 'SO102=1', 'CASO=1', 'SEM=7-12']);
  for (const f of ['e3-espaco', 'e8-bloqueio', 'e9-grande', 'e10-reinicia', 'e11-ultima', 'e12-simulador', 'e13-verificacao', 'e14-motor', 'e15-campos', 'e16-vindos-da-101']) add('dados', 'dados12-' + f.split('-')[1], ['node', 'tests/assistente/dados12/' + f + '.js']); // o do décimo segundo tester: ecrã bloqueado, telemóvel sem espaço, registo grande demais
  for (const [k, c] of DADOS102B) add('dados', 'dados102b-' + k, ['node', A('dados102b'), c]); // o segundo ensaio: tempo, mortes a meio, dois a mudar o mesmo
  // assistente
  app('assistente', 'guia'); app('assistente', 'nlu'); app('assistente', 'respostas', { so: true }); /* mede o tempo de cada resposta (menos de 100 ms) */ app('assistente', 'numeros'); // numeros: períodos, medicação, PDF e resumo contra um cálculo independente
  app('assistente', 'medicamentos', { t: 60 }); // um medicamento nunca é trocado por outro (104): registar, perguntar, corrigir e apagar entre nomes parecidos
  app('assistente', 'percebe', { t: 75 }); // registos por texto e voz certos (104): variantes nas cinco línguas, corrigir e apagar por texto
  app('assistente', 'corrigir-guardado', { t: 60 }); // corrigir e apagar pela barra o que já está guardado (T-104c): dia, nome, tipo e dose
  app('assistente', 'varios'); // T-104x: vários registos numa frase, valores e horas errados, medicamento negado, erros a gravar
  app('assistente', 't111-comentarios'); // 111: nenhum comentário a engolir código
  add('fala', 'rapido-111', ['node', 'tests/voz/111/rapido.test.js'], { t: 180, so: true }); // 111: resposta abaixo de meio segundo com o processador 4 vezes mais lento
  app('assistente', 't111-doses'); app('assistente', 't111-lembrar'); app('assistente', 't111-aprende'); app('assistente', 't111-escuta'); app('assistente', 't111-sentido'); app('assistente', 't111-corpo'); app('assistente', 't111-linguas'); app('assistente', 't111-seguro'); app('assistente', 't111-causas'); app('assistente', 't111-apagar-lembrete'); app('assistente', 't111-corrigir-dose'); // 111: aprende formas de falar, e nunca medicamentos, doses, febre nem perigos
  app('assistente', 'dose-ouvida', { t: 420 }); // T-104x: a quantidade ouvida, o botão «Ouvi», «Voltar», a frase à vista, «papá» e as hipóteses
  add('voz', 'regras-prontas', ['node', V + 'regras-prontas.test.js']); // T-105p: uma frase não prende o ecrã a preparar regras que não lhe servem, e nenhuma que lhe sirva fica de fora
  add('fala', 'calado', ['node', A('calado')]); // T-105i a T-105k: o que se cala como conversa nunca leva um registo atrás, nem o «não» de uma toma
  app('assistente', 'perigo-conversa'); // T-104z: quedas e engasgos na conversa contínua, e o centro antivenenos de cada país confirmado
  app('assistente', 't107-perigo'); // T-107w: todos os sinais de alarme com «muito», por outra ordem, aos pares e com «o que faço?»
  app('assistente', 'aviso-registo'); // T-105n: a ajuda da febre mostra o registo contado na mesma frase e avisa se ficar por guardar
  app('assistente', 'medidas'); // T-104p: pesos em gramas e medidas impossíveis, em todas as entradas, no gráfico e no PDF
  app('assistente', 'toxicos'); // T-104x: lixívia, detergente ou uma pilha engolidos mandam ligar para a emergência, e nunca ficam como biberão
  app('assistente', 'pergunta-periodo'); // T-104z: as opções de período dizem o que foi pedido
  app('assistente', 'doses'); // doses: a dose escrita ou dita é a que fica (T-103q)
  for (const k of ['b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']) add('assistente', 'rede-' + k, ['node', A('rede'), '{url}', '--so500', '--conj=rede-500' + k + '.json'], { t: 45 });
  app('assistente', 'rede', { t: 60 }); // T-103t: nenhum medicamento dito ou escrito é gravado sem confirmação própria nem se perde sem aviso
  app('linguas', 'lingua-escolha'); app('linguas', 'brasil'); app('linguas', 'linguas', { longo: true });
  add('app', 'caixa', ['node', A('caixa')]); // (tem o seu próprio servidor e a pasta como argumento: com o endereço nem arrancava)
  add('app', 'graficos', ['node', A('graficos')]); add('app', 'desenho', ['node', A('desenho')]);
  // 107: cronometros
  app('dados', 't107-crono', { t: 60 }); // T-107a a T-107o: o modelo dos cronómetros, e o que ainda conta fora das somas
  // 107 fim: cronometros
  // 107: sincronizacao
  add('sincronizacao', 't107-dados-sinc-1', ['node', A('t107-dados-sinc'), 'cop,fora,meds,acaso'], { t: 60 }); add('sincronizacao', 't107-dados-sinc-2', ['node', A('t107-dados-sinc'), 'medsVelhas,conta'], { t: 90 }); add('sincronizacao', 't107-dados-sinc-3', ['node', A('t107-dados-sinc'), 'medsTres'], { t: 60 }); // T-107p a T-107s: os três casos raros de perda, e com um telemóvel na 104, 105 ou 106
  add('sincronizacao', 't107-dados-temp', ['node', A('t107-dados-temp')], { t: 40 }); add('sincronizacao', 't107-dados-meia', ['node', A('t107-dados-meia')], { t: 40 }); // T-107t: uma temperatura impossível nunca é a máxima; T-107u: só o app.js é o da versão anterior
  // 107 fim: sincronizacao
  // 107: temas
  add('app', 't107-cores', ['node', A('t107-cores')], { t: 120 }); // T-107c: cores com nome, contraste em todos os temas e modos, escolha por telemóvel, animações
  // 107 fim: temas
  // 107: hoje
  for (const x of ['arco,botao,proxima,parado,cartoes,medicacao', 'tempo,modos,volume,meio,total,soma,avisos', 'acesso', 'icone', 'estreita']) add('app', 'hoje-' + x.split(',')[0], ['node', A('t107-hoje'), x], { t: 180 });
  // 107 fim: hoje
  // 107: registos
  // 107 fim: registos
  // 107: semana
  add('app', 't107-semana', ['node', A('t107-semana')], { t: 25 }); // T-107w: sete dias lado a lado, e que dias entram na média
  // 107 fim: semana
  // 107: voz
  add('voz', 't107-cronometros', ['node', V + 'acoes/cronometros.js']); // T-107v: que frases pedem um cronómetro, e que relatos nunca o pedem
  add('voz', 't110-voz', ['node', A('t110-voz')], { t: 120 }); // pedir um lembrete a falar, nas cinco línguas: fica por confirmar e nunca grava uma toma
  app('voz', 't107-voz'); // T-107v: o cronómetro começa a meio da gravação, com a hora certa, uma só vez
  add('voz', 't107-acoes', ['node', V + 'acoes/acoes.js']); // T-107v41: que ação pede cada frase, em cinco línguas; zero ordens inventadas em nove mil frases
  app('voz', 't107-voz-acoes'); // T-107v42 a 47: as ordens na página, com Anular, confirmação, o que é só do dedo e as respostas a uma folha
  app('voz', 't107-voz-quanto'); // T-107v60 a 66: a quantidade dita a um biberão (onças, emendas, zeros a mais) e as frases que faziam outra coisa
  app('voz', 't107-voz-confirma'); // T-107v67: todas as ações que pedem confirmação, uma a uma: nada muda nem sai antes da resposta
  app('voz', 't107-voz-sono'); // T-107v51: o sono contado depois de acontecer, mostrado antes de gravar, com a hora perguntada quando falta
  add('voz', 't107-lista', ['node', V + 'acoes/lista.js']); // T-107v41: cada ação da app tem frase ou justificação, e docs/VOZ-ACOES.md está em dia
  add('voz', 't107-medir', ['node', V + 'acoes/medir.js']); // T-107v49: as ordens com erros de reconhecimento imitados; zero inventadas e zero que mexam em dados sem perguntar
  app('voz', 't107-voz-hora'); // T-107v47: cada ação da lista dita, do início ao fim, sem tocar no ecrã
  for (const [k, c] of [['1', 'gravacao,pergunta'], ['2', 'frase,claras,controlo'], ['3', 'seguidas,caminhos'], ['4', 'voltas']]) add('voz', 't107-voz-quantidade-' + k, ['node', A('t107-voz-quantidade'), c], { t: 240 }); // T-107v70 a 77: uma quantidade sem nome com um medicamento por perto pergunta sempre; «bebeu 120» e «5 ml de leite» gravam como sempre
  for (const [k, c] of [['1', 'matriz'], ['2', 'pagina'], ['3', 'soltas,claras,nome,falso']]) add('voz', 't107-voz-dose-' + k, ['env', 'SO=' + c, 'node', A('t107-voz-dose')], { t: 420 }); // T-107v80 a 84: a quantidade colada a «de <medicamento>» é a dose, nunca leite; o nome sai limpo; «Corrigido.» só quando mudou
  add('voz', 't108-dose-biberao', ['env', 'ML=1', 'node', A('t108-dose-biberao')], { t: 180 }); // T-108v60: uma quantidade dita com o biberão nunca aparece como dose ouvida do medicamento
  add('voz', 't107-ronda10', ['node', A('t107-ronda10')], { t: 240 }); // T-107x: a dose dita com o medicamento é a oferecida; dois medicamentos seguidos; a lista por guardar volta depois do aviso
  // 107 fim: voz
  // 107: android
  add('app', 't107-android', ['node', A('t107-android')]);
  // 107 fim: android
  // 107: linguas
  // 107 fim: linguas
  // 107: inventario
  add('app', 'inventario', ['node', A('t107-inventario')], { t: 240 }); // T-107-27: nada do que a 106 tinha desaparece
  // (Ensaios, escritos antes do código: atualizar e voltar atrás com as versões verdadeiras, dois telemóveis, app morta, uma hora aberta, um caso de ecrã por ponto do pedido)
  for (const v of ['104', '105', '106']) add('atualizacao', 't107-atualizar-' + v, ['node', A('t107-atualizar'), v], { t: 20 });
  for (const v of ['104', '105', '106', '107']) for (const [k, c] of [['1', 'passa,pausa,pausaTroca,semRede,relogios'], ['2', 'aoMesmoTempo,novos,redeFraca,identificam']]) add('sincronizacao', `t107-dois-${v}-${k}`, ['env', 'V=' + v, 'node', A('t107-dois'), c], { t: 25 });
  add('dados', 't107-morta-1', ['node', A('t107-morta'), 'morta,relogio,mudanca,meiaNoite'], { t: 30 }); add('dados', 't107-morta-2', ['node', A('t107-morta'), 'meio'], { t: 40 });
  add('app', 't107-hora-hoje', ['node', A('t107-hora'), 'hoje'], { t: 45 }); add('app', 't107-hora-ecra', ['node', A('t107-hora'), 'ecra'], { t: 45 });
  for (const [k, c] of [['1', 'n1,n2,n3,n4'], ['2', 'n5,n6,n7,n8,n9'], ['3', 'n10,n11,n12,n13,n14']]) add('app', 't107-toques-' + k, ['node', A('t107-toques'), c], { t: 45 });
  // 107 fim: inventario
  // 108: entrada
  add('app', 't108-margens', ['node', A('t108-margens')], { t: 90 }); // T-108a: a barra do Android não tapa nada
  for (const [k, c] of [['1', 'dois,cheio,relogios,tarde,atropelo,ilegivel,iguais,copiado,voltar,bebes,soVer,poupado,copias'], ['2', 'velhas'], ['3', 'acaso'], ['4', 'mistura']]) add('sincronizacao', 't108-partilha-' + k, ['node', A('t108-partilha'), c], { t: 90 }); // T-108b: o que os outros telemóveis confirmaram
  add('sincronizacao', 't108-partilha-convite', ['node', A('t108-partilha-convite')], { t: 90 }); // T-108c: «Tenho um convite»
  // 108 fim: entrada
  // 108: saude
  add('app', 't108-saude', ['node', A('t108-saude')]); // T-108s, g, f: sintomas com botões, alergias, alimentos experimentados
  for (const v of ['v104,v105', 'v106,v107,novos']) add('sincronizacao', 't108-saude-' + v.slice(0, 4), ['node', A('t108-saude-versoes'), v]); // T-108v: com as versões antigas verdadeiras, dois telemóveis e sem internet
  add('sincronizacao', 't108-saude-dois', ['node', A('t108-dois'), 'mesmaAlergia,eSintoma']); // T-108-8 e 24: dois telemóveis mudam a mesma alergia e o mesmo sintoma
  // 108 fim: saude
  // 108: familia
  add('app', 't108-turno-1', ['node', A('t108-turno'), 'folha,passa,recebe,texto,horario'], { t: 60 }); add('app', 't108-turno-2', ['node', A('t108-turno'), 'quem,lembretes,limpeza'], { t: 60 }); add('app', 't108-turno-3', ['node', A('t108-turno'), 'acesso'], { t: 120 }); // T-108-13 a 16: passar o turno e o horário
  add('app', 't108-calmo-1', ['node', A('t108-calmo'), 'liga,ecras,inicio,respostas,seguranca,acompanhar,soVer,fora'], { t: 90 }); add('app', 't108-calmo-2', ['node', A('t108-calmo'), 'acesso'], { t: 90 }); // T-108-17 a 20: modo calmo e o que quero acompanhar
  for (const x of ['iguais', 'refeicoes', 'casos']) add('app', 't108-relatorio-' + x, ['node', A('t108-relatorio'), x], { t: 90 }); // T-108r: o relatório do pediatra no desenho novo, com os mesmos números da 107 e nenhuma refeição escondida
  add('app', 't108-folha-1', ['node', A('t108-folha'), 'vazia,cheia,escreve,sai,privada,limpeza'], { t: 60 }); add('app', 't108-folha-2', ['node', A('t108-folha'), 'acesso'], { t: 90 }); // T-108-21 a 23: a folha para quem fica com o bebé
  add('sincronizacao', 't108-familia-dois', ['node', A('t108-familia-dois')], { t: 120 }); // T-108-15, 21, 34: turno, confirmações e folha entre telemóveis, com as versões 104 a 107 verdadeiras
  // 108 fim: familia
  // 108: voz
  app('voz', 't108-voz-acoes', { t: 200 }); // T-108v1 a 8: passar o turno, modo calmo, folha, sintomas que passaram, alergias e horário do turno, a falar; o que apaga ou sai pergunta primeiro
  app('voz', 't108-voz-frases', { t: 200 }); // T-108v10 a 14: relatos que não começam cronómetro, respostas a «Quanto bebeu?» e «De que lado?», e um biberão a contar que não dá dois registos, nas cinco línguas
  app('voz', 't108-voz-notas', { t: 200 }); // T-108v20 a 25: as notas do verificador da 107 (metades e casas decimais, leite dito em mãos livres, recusas)
  add('assistente', 't108-olhos', ['node', A('t108-olhos')], { t: 60 }); // T-108s: «olhos fechados e mole» sem verbo mostra o 112, e a leitura dos registos fica igual
  // 108 fim: voz
  // 108: geral
  add('base', 't108-menos', ['node', A('t108-menos')], { t: 60 }); // T-108-07, 30 e 31: primeiros dados, menos toques, hora em dois toques
  for (const x of ['quantias,consulta', 'totais,dados']) add('base', 't108-desenho-' + x.split(',')[0], ['node', A('t108-desenho'), x], { t: 60 }); // T-108 design: quantidades, totais do Diário, próxima consulta e dados em grupos
  // 108 fim: geral
  // 108: ensaios
  // (fora da lista: t108-versoes aberto*, que mostra o que as versões antigas não sabem dizer e já não se pode mudar nelas; t108-toques e t108-historias, à mão; t108-arranque compara tempos e corre sozinho, à mão)
  for (const c of ['escondidos', 'simples', 'madrugada', 'tudo']) add('atualizacao', 't109-vem108-' + c, ['node', A('t109-vem108'), c]); // 109: quem vem da 108 publicada mantém as escolhas do Hoje
  for (const v of ['104', '105', '106', '107']) { add('atualizacao', 't108-versoes-' + v, ['node', A('t108-versoes'), `le${v},volta${v}`], { t: 40 }); add('sincronizacao', 't108-proposta-' + v, ['node', A('t108-versoes'), 'proposta' + v], { t: 20 }); } // T-108-34: os dados novos lidos pelas versões verdadeiras, e o vaivém com dois meses de registos
  for (const v of ['104', '105', '106', '107', '108']) add('sincronizacao', 't110-dados-' + v, ['node', A('t110-dados'), ['junta', 'atualiza', 'meio', 'recua', 'copia'].map(c => c + v).join()], { t: 60 }); // os lembretes novos, com as versões verdadeiras na família, a atualizar, a recuar e na cópia de segurança
  add('sincronizacao', 't110-motor', ['node', A('t110-motor')], { t: 60 }); // quando toca, quando está atrasado, saltar, o fim, os avisos e os telemóveis que ainda não os tocam
  for (const [k, c, s] of [['1', 'uma,separados,pergunta,ultima,verificador'], ['2', 'matriz'], ['3', 'acaso', '1-16'], ['4', 'acaso', '17-32']]) add('sincronizacao', 't110-hora-' + k, ['node', A('t110-hora'), c, ...(s ? ['SEM=' + s] : [])], { t: 60 }); // uma toma conta só para uma hora, a pergunta de qual foi, a última toma, e os dois telemóveis com um sem internet ou desligado
  for (const [k, c] of [['1', 'cada,horas,dias,uma,erros'], ['2', 'atrasado,muda,lista,outro,qual'], ['3', 'ecras']]) add('linguas', 't110-folha-' + k, ['node', A('t110-folha'), c], { t: 90 }); add('sincronizacao', 't110-avisos', ['node', A('t110-avisos')], { t: 60 }); // a folha «Novo lembrete» e o Hoje; os avisos com a app fechada, do lado da página
  for (const v of ['104', '105', '106', '107', '108']) add('sincronizacao', 't108-dois-' + v, ['env', 'V=' + v, 'node', A('t108-dois'), 'contrato'], { t: 60 }); // T-108-34: dois telemóveis mudam ao mesmo tempo, sem internet
  add('sincronizacao', 't108-dois-partes', ['node', A('t108-dois'), 'espera'], { t: 60 }); // T-108-4, 8, 13 e 24: confirmação, sintomas, passagem de turno e alergias entre dois telemóveis, pelos botões
  add('app', 't108-inventario', ['node', A('t108-inventario'), 'ecras'], { t: 240 }); add('voz', 't108-inventario-voz', ['node', A('t108-inventario'), 'voz']); // T-108-35: nada do que a 107 tem desaparece
  // 108 fim: ensaios
  // voz
  for (const f of ['mic-extras', 'hipoteses', 'frases', 'aprender', 'corrigir', 'vosk-oferta', 'vosk', 'hora-entre', 'pixel-94', 'repetidas', 'voz', 'conversa', 'nano', 'nano-frases']) app('voz', f);
  add('fala', 'ponta-a-ponta', ['node', V + 'ponta-a-ponta.test.js'], { so: true }); // microfone imitado em tempo real: ao lado de provas pesadas falha por falta de processador
  add('fala', 't111-palavras', ['node', V + '111/palavras.test.js']); // 111: palavras pequenas, ordem e números por extenso dão sempre o mesmo registo
  add('fala', 'voz-essencial', ['node', V + 'correr.js', '--essencial', '--relatorio', '{saida}/voz-essencial.md'], { so: true }); // cinco línguas ao mesmo tempo: a par das «conversas», que são outras cinco, passou do tempo (52098425100)
  add('fala', 'falado-pt', ['node', V + 'falado.js', '--certas', V + 'conjuntos/falado-pt-certas.json']); // as 300 frases faladas: as que já saem certas não podem voltar atrás
  add('fala', 'tester-f1', ['node', V + 'falado.js', '--conjunto', V + 'conjuntos/tester-f1.txt', '--certas', V + 'conjuntos/tester-f1-certas.json']); add('fala', 'adversarial-voz', ['node', A('adversarial-voz')]);
  add('fala', 'tester-f2', ['node', V + 'falado.js', '--conjunto', V + 'conjuntos/tester-f2.txt', '--certas', V + 'conjuntos/tester-f2-certas.json']); add('fala', 'tester-f2b', ['node', V + 'falado.js', '--conjunto', V + 'conjuntos/tester-f2b.txt', '--certas', V + 'conjuntos/tester-f2b-certas.json']);
  for (const x of ['tester-f3', 'tester-f3b', 'tester-f4', 'tester-f5', 'tester-f5b', 'tester-f6']) add('voz', x, ['node', V + 'falado.js', '--conjunto', V + `conjuntos/${x}.txt`, '--certas', V + `conjuntos/${x}-certas.json`]);
  add('fala', 'horas-duvidosas', ['node', V + 'horas-duvidosas.test.js']); // T-106h: a hora que vem de palavras duvidosas, ou em que as hipóteses não concordam, fica a amarelo com pergunta
  add('fala', 'conversa-casos', ['node', V + 'conversa-casos.js']);
  add('fala', 'conversas', ['node', V + 'conversas.js', '--n', '5000', '--relatorio', '{saida}/conversas.md'], { longo: true });
  // publicação
  add('atualizacao', 'atualizar', ['node', A('atualizar')]); add('atualizacao', 'atualizar-live', ['node', A('atualizar'), '--pasta', 'web']); // a publicação também o corre com o live, que pode ser de uma versão anterior (51910781385)
  add('atualizacao', 'misturas', ['node', 'tests/assistente/salvar2/misturas.js', '24'], { t: 420 });
  for (const v of ['a998118', '9c47843', '3c1b154', '4f6e1c3', 'c65c666']) add('atualizacao', 'misturas-' + v, ['env', 'DE=' + v, 'node', 'tests/assistente/salvar2/misturas.js', '6'], { t: 600 }); // T-104x: com as versões de teste anteriores, em que a dose vinha escrita, com a 103, a 104 e a 105
  add('atualizacao', 'sw-apk', ['node', A('sw-apk')]);
  add('atualizacao', 'nomes', ['node', A('nomes')]); // T-106q
  add('sincronizacao', 'esquema', ['bash', 'tests/servidor/esquema-local.sh']);
  add('publicacao', 'emulador-arranque', ['node', 'tests/emulador/arranque.test.js']);
  add('publicacao', 'emulador-pagina', ['node', 'tests/emulador/pagina.test.js']); // a página que o emulador abriu é a deste commit, e o site que não saiu
  add('publicacao', 'ficheiro-cifrado', ['node', 'tests/emulador/claro.test.js']);
  add('publicacao', 'porta', ['node', 'tests/publicacao/porta.test.js']); // só se publica com «Verificar tudo» verde no mesmo commit
  add('publicacao', 'play', ['python3', 'tests/play/verificar.py']);
};
