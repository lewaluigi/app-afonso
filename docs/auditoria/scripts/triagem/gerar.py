# Gera docs/auditoria/TRIAGEM.md e calcula as contagens a partir dos relatórios. python3 -I gerar.py
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
REL = {'PAI':(1,'1-pai-madrugada'),'AVO':(2,'2-avo'),'MAE':(3,'3-pediatra'),'DAD':(4,'4-dados'),'ASS':(5,'5-assistente'),'GRA':(6,'6-graficos'),'DES':(7,'7-design')}
NOMES = {1:'1 Pai de madrugada',2:'2 Avó',3:'3 Mãe no pediatra',4:'4 Dados',5:'5 Assistente',6:'6 Gráficos',7:'7 Design'}
orig = {}
for pre,(n,f) in REL.items():
    t = (R/(f+'.md')).read_text()
    for m in re.finditer(r'^### ((?:PAI|AVO|MAE|DAD|ASS|GRA|DES)-\d+): (.*?)$(.*?)(?=^### |^## |\Z)', t, re.M|re.S):
        orig[m[1]] = int(re.search(r'Gravidade:\**\s*(\d)', m[3])[1])

# (gravidade, ids de origem, título, passos curtos, nota)
E = []
def e(g, ids, titulo, passos, nota=''): E.append((g, ids.split(), titulo, passos, nota))
# ---- gravidade 1
e(1,'PAI-01 DAD-01 DES-07','«Apagar» na folha de edição apaga num toque, sem confirmação, sem «Anular» e sem forma de recuperar','Registar biberão 90 ml; tocar no registo; «Apagar». Aviso «Apagado» sem botões; continua apagado depois de recarregar; importar o JSON exportado antes dá «0 registos importados».','É um toque deliberado num botão vermelho ou de apagar, mas colado a «Guardar». Ao deslizar há «Anular» (6 s, segundo PAI-01). A variante com cópia cifrada (DAD-01) não foi reverificada.')
e(1,'MAE-01 GRA-03 DAD-10','O PDF para o pediatra omite a medicação não configurada (Paracetamol); o resumo em texto não diz dose nem hora','Registar Paracetamol e febre; Diário, Semana, «PDF para o pediatra». Só aparece «Vitamina D: registada em 7 dos últimos 7 dias».','DAD-10 (gravidade 3, resumo em texto sem dose nem hora) juntou-se aqui; a parte do texto não foi reverificada.')
e(1,'MAE-03 GRA-01','O assistente ignora o nome do medicamento: conta todos e dá a última toma de outro','Ter 6 tomas de Paracetamol e 22 de Vitamina D. «Quantas vezes dei paracetamol este mês?» responde 28. «Quando foi o último paracetamol?» responde Vitamina D às 09:00.','Risco clínico: pode levar a decidir mal a dose seguinte.')
e(1,'MAE-02 GRA-02','Perguntas sobre «o último mês» respondem com o dia de hoje ou o último registo','Com 39,2 °C no início do mês e 36,7 °C ontem, «Que febre teve no último mês?» responde «Temperatura · hoje … 36,7 °C»; nos medicamentos, só a Vitamina D.','A etiqueta «hoje» está visível, mas a pergunta não é respondida nem recusada.')
e(1,'MAE-04 GRA-06','Médias diárias dividem sempre por 7, com dias anteriores ao primeiro registo e o dia de hoje a meio','8 biberões de 100 ml ontem e 1 hoje; Semana e PDF mostram média 129 ml e 1,3 refeições.')
e(1,'ASS-01','«Perímetro cefálico» escrito na barra vira febre de 39,5 °C ou altura, ou perde-se','Escrever «Perímetro cefálico 39,5» (fica temperatura 39,5 «Febre»); «A cabeça mede 39» (fica altura 39 cm); frase da consulta perde a cabeça.','Visível na folha de confirmação; a frase completa da consulta tem aviso.')
e(1,'ASS-07','Correções por texto criam registos novos em vez de corrigir','«Fralda com xixi», depois «Engano, era cocó»: ficam duas fraldas. «O último biberão foi às 10h30, não às 11»: nasce um biberão às 15:00 sem ml.','A segunda frase tem aviso «Não percebi: foi».')
e(1,'ASS-06','«Adormeceu às 10 e acordou hoje às 6» deixa o bebé a dormir','Escrever a frase, confirmar 22:00 e guardar: sono sem fim e uma nota «acordou hoje às 6».')
e(1,'GRA-04','Depois dos 6 meses, ecrã e PDF apresentam uma medição antiga como a última','Bebé de 9 meses, pesos 3,4, 4,9 e 6,35 (semeados): PDF diz «Última medição: 4,9»; o ecrã avalia o percentil dessa. Só com o peso recente, o PDF não tem página de crescimento.','A frase partida «A última medição está .» do relatório não foi reproduzida.')
e(1,'DAD-02','Sonos sobrepostos somam-se sem aviso','Diário, + Adicionar, Sono 08:00 a 11:00 e outro 09:00 a 11:00: «5h 00m» de sono em 3 horas.','Variante com dois telemóveis não reverificada.')
e(1,'ASS-02','Minutos por lado divididos a meio','«Dez minutos de cada lado» guarda 5+5; «12 à esquerda e depois 8 à direita» guarda 6+6.')
e(1,'AVO-02','Uma pergunta sobre ontem é guardada como refeição de sólidos','«mostra o que comeu ontem», «Sim, às 12:36», «Guardar»: sólidos «mostra o que ontem».','Há dois ecrãs antes de guardar e «Anular» no aviso final.')
e(1,'PAI-02','No ecrã de madrugada o mosaico «Fralda» conta só o último xixi','Xixi às 02:00, cocó às 05:00, ecrã de madrugada: «Fralda 3h 00m». O ecrã normal diz «Cocó agora mesmo».')
e(1,'ASS-05','«Biberão de 150 mas só bebeu 100» cria dois biberões (250 ml)','Escrever a frase, «Fórmula», guardar.','A folha mostra «2 registos».')
e(1,'ASS-03','Hora de início e de fim da mamada não dão a duração','«Começou a mamar às 14h20 e acabou às 14h45»: pergunta a duração e guarda 14:20 a 14:30.')
e(1,'ASS-04','«Menos um quarto» e «menos dez» são ignorados','«Às três menos um quarto» propõe 15:00; «onze menos um quarto» 11:00; «duas menos dez» 14:00.','A app pergunta a hora, mas já com o valor errado.')
e(1,'GRA-05','«Últimos 7 dias» no assistente soma 8 dias','Biberões diários; «Quantos ml de biberão nos últimos 7 dias?»: 6000 ml em 60 biberões; as 7 barras da Semana somam 5200.')
e(1,'ASS-09','«No rabinho» é lido como «banho» e a temperatura perde-se','«Trinta e sete e seis no rabinho» fica só a nota «37 e 6 nora banho».')
e(1,'ASS-08','Sono de duração zero quando falta o início','«Acordou há 5 minutos, tinha adormecido às duas», «Saltar», guardar: 14:55 a 14:55.','Tem avisos «Falta a hora» e «Não percebi».')
e(1,'ASS-11','«Ontem» entra no nome do medicamento','«Dei-lhe o ben-u-ron ontem às quatro da tarde»: medicamento «Ben-u-ron ontem».')
e(1,'ASS-10','«Fralda seca» é guardada com fezes duras','Escrever «Fralda seca», «Saltar», guardar: cons = dura, sem xixi nem cocó (com «Os dois»: xixi e cocó, dura).')
e(1,'ASS-12','Duas fraldas com duas horas viram uma, à hora atual','«Duas fraldas de xixi esta manhã, uma às 8 e outra às 10»: uma fralda às 15:00.','Há aviso «Não percebi», com botão «Registar».')
e(1,'ASS-13','Água é registada como biberão de leite','«Deu um gole de água, uns 20 ml»: só oferece Fórmula ou Leite materno; conta como refeição.')
# ---- gravidade 2
e(2,'MAE-05 GRA-07','Não há forma de mostrar ou exportar o último mês','PDF, resumo e ligação só cobrem 7 dias (PDF: 16/12 a 22/12); não há escolha de período.','É uma função em falta. Ligação e resumo não reverificados em separado.')
e(2,'MAE-06','A lista de Saúde corta aos 40 registos sem avisar','Mais de 40 temperaturas e tomas; Bebé: 40 linhas exatas, sem «ver mais».','O histórico continua no Diário, dia a dia. Uma febre antiga desaparece quando há 40 registos mais recentes; no meu ensaio a de 06/12 ainda cabia.')
# ---- gravidade 3 (ajustados)
e(3,'AVO-01','Com letra a 150% ou mais, o aviso de registo sai partido e tapa o ecrã','Letra base 32 px; biberão 90: aviso de 1079 px de altura, uma letra por linha; a 24 px, 274 px.','BAIXADO de 2 para 3: o registo fica guardado, o aviso sai em menos de 7 s e «Anular» fica parcialmente visível (y de -28 a 67). Reproduzido.')
e(3,'AVO-03','«O que o bebé comeu ontem?» não é percebida e só oferece «hoje»','Escrever a frase num contexto limpo: «Queres saber…» com «Refeições · hoje».','BAIXADO de 2 para 3: «quanto comeu ontem?» e o Diário respondem. Reproduzido; «o que comeu ontem» respondeu bem quando feita depois de outras perguntas e falhou em contexto limpo.')
e(3,'AVO-04','«Peito» de outra hora grava 10 minutos à esquerda por omissão','Registo de outra hora, Peito, mudar só o início, Guardar.','BAIXADO de 1 para 3: a 100% o campo com «10» está visível antes de «Guardar»; só com letra a 200% fica fora do ecrã. Reproduzido.')
e(3,'AVO-05 AVO-06','Não há ajuda de utilização: «ajuda» não é percebida e a página Ajuda só tem diagnósticos','Escrever «ajuda»: «Não percebi nenhum registo». Mais, Ajuda: diagnósticos, versão e privacidade.','BAIXADO de 2 para 3: em Mais há o cartão «O que esta app faz», que explica as funções. Reproduzido. Visto na triagem (uma vez): esse cartão fala em «Início», «Histórico» e «Definições», nomes que os separadores não têm.')
# ---- gravidade 3 (não reverificados)
def n(g, ids, t, p=''): e(g, ids, t, p, 'NR')
n(3,'PAI-04 DES-01','Cronómetro da mama parte o número (madrugada e letra grande)','Cronómetro a mais de 10 min na madrugada, ou letra «Muito grande».')
n(3,'PAI-06 AVO-08','Botões «Ligar 112» ficam no fim das folhas','Folha de febre; «Quando procurar ajuda urgente».')
n(3,'MAE-09 DAD-07','Imperial mistura unidades (PDF, Peso, avisos de febre em °C)','Unidades Imperial; PDF e temperatura.')
n(3,'GRA-12 GRA-13 DES-16','Gráficos sem estado vazio, sem valores ou legenda, texto minúsculo','Semana sem dados; Peso; «quanto comeu hoje?».')
n(3,'AVO-10 DES-02 DES-03','Palavras, datas e nomes partidos ou cortados com letra grande','Letra grande: Diário, Bebé, Lembretes.')
n(3,'AVO-11 DES-12','Campo de «Perguntar» estreito, texto de ajuda cortado, tapa sugestões','Hoje, Perguntar.')
n(3,'AVO-14 DES-08','Erros e confirmações só em aviso curto, sem assinalar o campo','Guardar formulário incompleto.')
n(3,'PAI-03','Tempos sem legenda no ecrã de madrugada')
n(3,'PAI-05','Aviso anterior tapa botões da folha da temperatura')
n(3,'PAI-07','«Editar» no aviso «Apagado» não faz nada')
n(3,'PAI-08','Com alertas e cronómetros, os mosaicos da madrugada saem do ecrã')
n(3,'PAI-09','Cronómetro de mamada esquecido é guardado sem aviso')
n(3,'AVO-07','Definições e Ajuda escondidas atrás do círculo com a inicial')
n(3,'AVO-09','Com letra grande quase não se vê conteúdo em Hoje')
n(3,'AVO-12','Registar algo de ontem exige «Registo de outra hora»')
n(3,'AVO-13','«Só ver» sem explicação de como obter o código')
n(3,'DAD-03','Registos de um bebé não são enviados enquanto se vê o outro')
n(3,'DAD-04','Dois pais sem rede duplicam a toma de vitamina')
n(3,'DAD-05','Registo apagado volta se o outro telemóvel o editar depois')
n(3,'DAD-06','Tema, tamanho do texto e unidades são por bebé')
n(3,'DAD-08','Entrar com convite avisa como se houvesse registos')
n(3,'DAD-09','Reposição conta registos que ninguém vê')
n(3,'MAE-07','Sem gráfico de temperatura ou medicação; dia antigo custa muitos toques')
n(3,'MAE-08','Sem tabela de medições no PDF nem percentis no resumo')
n(3,'ASS-14','Nota com sobras da frase do peso')
n(3,'ASS-15','«Afinal foram 120» e «Apaga o último registo» não são aceites')
n(3,'ASS-16','«Não percebi bem a hora» sem ter sido dita hora')
n(3,'ASS-17','Vacina e soro ficam em texto solto')
n(3,'ASS-18','«Já não tem febre» abre o ecrã de emergência')
n(3,'ASS-19','«Quando mamou pela última vez?» ignora o biberão')
n(3,'ASS-20','Expressões de tempo vagas ficam à hora atual ou perdem-se')
n(3,'GRA-08','Resumo de dia passado dá PDF da semana atual e mistura dados de hoje')
n(3,'GRA-09','Fraldas não aparecem na barra de 24 horas')
n(3,'GRA-10','«Mais longo» pode exceder o sono total do dia')
n(3,'GRA-11','Fraldas por dia, intervalo e crescimento no mês sem resposta direta')
n(3,'DES-04','Iniciais dos dias em português nas outras línguas')
n(3,'DES-05','«→ Direita» por traduzir no cronómetro')
n(3,'DES-06','«Dar outra vez» num medicamento nunca dado')
n(3,'DES-09','Alvos abaixo de 44 px na confirmação do texto')
n(3,'DES-10','Hora cortada em formato de 12 horas')
# ---- gravidade 4
n(4,'PAI-11 DAD-13','«1 refeições»')
n(4,'MAE-10 GRA-15','Cor das fezes repetida dezenas de vezes')
n(4,'GRA-14 DES-15','Pontos das fraldas tapam o centro do Relógio')
n(4,'PAI-10','«Perguntar» colado aos mosaicos')
n(4,'ASS-21','Nome do medicamento truncado')
n(4,'MAE-11','Eixos de crescimento com valores pouco redondos')
n(4,'DAD-11','Ponto decimal em vez de vírgula')
n(4,'DAD-12','CSV imperial com carácter invisível e separadores misturados')
n(4,'DES-11','Quatro textos abaixo do contraste 4,5:1')
n(4,'DES-13','Diagnóstico do microfone com rótulo na vertical')
n(4,'DES-14','Traduções que ficam em português')
n(4,'DES-17','Controlos diferentes para a mesma função')
n(4,'DES-18','Hierarquia fraca e cor de ação igual à do sono')

usados = [i for x in E for i in x[1]]
assert sorted(usados) == sorted(orig), (set(orig)-set(usados), set(usados)-set(orig), [i for i in usados if usados.count(i)>1])
pers = lambda ids: sorted({REL[i[:3]][0] for i in ids})
# ordem: gravidade, nº de personas; empates pela ordem acima (risco, juízo da triagem)
E.sort(key=lambda x:(x[0], -len(pers(x[1]))))
ids_new = [f'T-{k:02d}' for k in range(1,len(E)+1)]

def tabela():
    L = ['| | G1 | G2 | G3 | G4 | Total |','|---|---|---|---|---|---|']
    def linha(nome, fa, fd):
        a=[sum(1 for i,g in orig.items() if g==s and fa(i)) for s in (1,2,3,4)]
        d=[sum(1 for x in E if x[0]==s and fd(x)) for s in (1,2,3,4)]
        L.append(f'| {nome} | '+' | '.join(f'{p} → {q}' for p,q in zip(a,d))+f' | {sum(a)} → {sum(d)} |')
    linha('**Total (únicos)**', lambda i:True, lambda x:True)
    for k,v in NOMES.items(): linha(v, lambda i:REL[i[:3]][0]==k, lambda x:k in pers(x[1]))
    return '\n'.join(L)

def origem(ids): return ', '.join(f'[{i}]({REL[i[:3]][1]}.md)' for i in ids)
out = ['# Triagem da auditoria (versão 102 de testes, commit fac1f8e)','',
'Cada achado de gravidade 1 e 2 foi reproduzido de novo pela triagem, em contextos limpos (Chromium 390 x 844, pt-PT, Europe/Lisbon, rede externa bloqueada), com scripts próprios em `scripts/triagem/` (`t1.js` a `t8.js`). Capturas em `capturas/triagem/`. Onde houve dados semeados por JavaScript, o script di-lo. Os de gravidade 3 e 4 foram apenas juntos e desduplicados (**não reverificado**), exceto os quatro que a triagem baixou de gravidade.','',
'## Os 10 mais graves','']
for k,x in enumerate(E[:10]): out.append(f'{k+1}. **{ids_new[k]}** {x[2]} ({", ".join(x[1])}; personas {", ".join(map(str,pers(x[1])))})')
out += ['','## Contagens (antes → depois da triagem)','',tabela(),'',
'Método: «antes» conta cada achado dos sete relatórios uma vez, na persona do agente que o escreveu. «Depois» conta achados únicos: um achado partilhado conta uma só vez no total e uma vez em cada persona (agente) que o reportou, por isso as linhas das personas somam mais do que o total. A persona é quem reportou, não toda a gente que pode ser afetada. Dentro de cada gravidade ordena-se pelo número de personas; os empates seguem o juízo da triagem sobre o risco.','',
'## Lista completa','']
cab = {1:'Gravidade 1: dados perdidos ou errados',2:'Gravidade 2: erro que impede a tarefa',3:'Gravidade 3: confusão ou demora',4:'Gravidade 4: estética'}
g0=0
for k,x in enumerate(E):
    g,ids,t,p,nota = x
    if g!=g0: out += [f'### {cab[g]}','']; g0=g
    estado = 'não reverificado' if nota=='NR' else 'reproduzido'
    out.append(f'- **{ids_new[k]}** {t}. Origem: {origem(ids)}. Gravidade {g}. Personas: {", ".join(map(str,pers(ids)))}. Estado: {estado}.' + (f' Passos: {p}' if p else '') + (f' Nota: {nota}' if nota and nota!='NR' else ''))
    if g!=(E[k+1][0] if k+1<len(E) else 0): out.append('')
out += ['## Saíram','',
'Nenhum achado de gravidade 1 ou 2 falhou por inteiro a reprodução. Nenhum foi retirado; o que mudou:','',
'- **Baixados para 3:** AVO-01, AVO-03 e AVO-05/06 (de 2), AVO-04 (de 1). Razões em cada entrada.',
'- **Juntos a outro achado (duplicados):** ' + '; '.join(' + '.join(x[1]) for x in E if len(x[1])>1) + '.',
'- **Partes que saíram ou ficaram por confirmar:** a frase partida «A última medição está .» (GRA-04) não apareceu no meu ensaio; a recuperação por cópia cifrada (DAD-01) e o sono em dobro com dois telemóveis (DAD-02) não foram reverificados (a primeira foi testada com o JSON, o segundo num só telemóvel); a 200% com «Muito grande» (AVO-01) não foi reverificado; em AVO-03, «o que comeu ontem» pode responder bem depois de outras perguntas.','',
'## O que funcionou bem e não deve ser mexido','',
'- Registo rápido: mamada, troca de lado, fralda e biberão em um ou dois toques, botões grandes e em baixo; o toque duplo em «Xixi» não duplicou (PAI, AVO, DES).',
'- «Anular» depois de registar e depois de parar mamada ou sono (PAI, ASS).',
'- Totais por dia certos, incluindo o sono que atravessa a meia-noite, iguais entre Hoje, Diário, Semana, resumo e PDF (PAI, MAE, GRA). Exceção: sonos sobrepostos (DAD-02) e as médias.',
'- Assistente: nada é gravado sem folha de confirmação; percebe quantidades, horas relativas comuns, cor e consistência do cocó, várias ações numa frase; «hoje», «ontem» e «quanto comeu ontem?» respondem certo (ASS, AVO, GRA).',
'- Dados: dois bebés não se misturam; funciona sem rede; partilha (servidor imitado) converge sem perdas; cópia cifrada repõe campo a campo sem duplicar; mudar de língua ou unidades não altera o guardado (DAD).',
'- Curvas da OMS e percentis corretos até aos 6 meses; PDF rápido, sem rede, legível, com perguntas para a consulta; ligação para o pediatra em dois toques (MAE, GRA).',
'- Alerta de febre com 112 e SNS 24; ecrã de madrugada escuro, legível e com alvos grandes (PAI, DES).',
'- Contraste de texto bom (só quatro casos abaixo de 4,5:1); sem deslocação horizontal no tamanho normal nas 5 línguas; cores das fezes com nome (DES).','',
'## Limites da triagem','',
'Sem telemóvel real, microfone, Supabase real nem Android: a letra a 200% é simulada no Chromium. Os scripts dos agentes em `scripts/4-dados/` contêm uma frase-passe fictícia de ensaio; convém retirá-la antes de publicar o ramo.','']
(R/'TRIAGEM.md').write_text('\n'.join(out))
print(tabela()); print(len(E)); print('\n'.join(out[4:16]))
