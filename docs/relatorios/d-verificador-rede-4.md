REPROVADA

# Confirmação da 103 (commit 74e6752): o que falhou na terceira ronda e o que mudou

Relógio fixo: terça, 22/12/2026, 15:30, Lisboa. Comparado com c9f17b8 e com f72eac4. Um navegador de cada vez.

**Reprovo por um motivo: resta uma parte de D1, dose errada já escrita sem aviso.** `mdSimple` resolveu todas as 62 frases da ronda anterior. O que escapa são frases só com palavras da lista `MD_SIMPLE`, em que a quantidade é de outro medicamento, de outro momento ou de outra pessoa.

**O convite passou.** Não encontrei registos perdidos ou misturados, código a sair, nem entrada sem aceitar.

## Grave

### D1b. A quantidade é de outra coisa, e todas as palavras são «inofensivas»
- Frase exata: «dei brufen às 14h, 5 ml de antibiótico». Também sem vírgula, como na voz.
- Passos: escrever, Enter, Guardar. A confirmação abre «Brufen, 5 ml, 14:00», sem alerta (img/dois-medicamentos-pt.png). «Confirmar toma» grava Brufen 5 ml. Nada avisa que o antibiótico ficou por registar.
- Igual em texto, voz curta e conversa contínua, e nas cinco línguas.
- Fere também o ponto 2 do pedido do dono: com dois medicamentos a dose fica vazia.
- Em f72eac4: gravava logo «Brufen antibiótico 5 ml», sem confirmação. Em c9f17b8: igual a agora. **Não é regressão.**
- Causa: `MD_SIMPLE` aceita «antibiótico», «xarope», «vitamina» e «medicamento» mesmo com outro medicamento pelo nome, aceita vários momentos («agora», «manhã», «noite») e aceita a família em qualquer lugar da frase.

**37 frases com a dose claramente errada.** 29 sem alerta de dose nem de hora:

| Tipo | Frases (todas com 5 ml escrito) |
|---|---|
| Outro medicamento (14) | pt: «dei brufen às 14h, 5 ml de antibiótico», «dei brufen às 14h 5 ml de antibiótico», «dei brufen às 14h, 5 ml de vitamina», «brufen às 14h, antibiótico 5 ml», «dei 5 ml de antibiótico, brufen às 14h» (esta avisa que não percebeu o antibiótico). pt-BR: «dei dipirona às 14h, 5 ml de antibiótico», «dei dipirona às 14h, antibiótico 5 ml». en: «gave calpol at 2pm, 5 ml of antibiotic», «gave calpol at 2pm, antibiotic 5 ml», «gave calpol at 2pm, 5 ml of vitamin». es: «le di dalsy a las 14h, 5 ml de antibiótico», «le di dalsy a las 14h, antibiótico 5 ml». fr: «donné du doliprane à 14h, 5 ml d'antibiotique», «donné du doliprane à 14h, antibiotique 5 ml» |
| Outro momento (13) | pt: «dei brufen agora, 5 ml de manhã», «dei brufen agora 5 ml de manhã», «dei brufen agora, de manhã 5 ml», «dei brufen de manhã, agora 5 ml», «dei brufen às 14h, 5 ml esta noite». pt-BR: «dei dipirona agora, 5 ml de manhã», «dei dipirona às 14h, 5 ml à noite». en: «gave calpol now, 5 ml this morning», «gave calpol at 2pm, 5 ml tonight». es: «le di dalsy ahora, 5 ml esta mañana», «le di dalsy a las 14h, 5 ml esta noche». fr: «donné du doliprane maintenant, 5 ml ce matin», «donné du doliprane à 14h, 5 ml ce soir» |
| Outra pessoa (2) | «dei brufen às 14h, a avó 5 ml», «dei brufen às 14h, 5 ml ao pai» |

As outras 8 trazem «Confirma também a hora», mas nada sobre a dose: «dei brufen às 14h, 5 ml às 10h», «dei brufen hoje às 14h, ontem 5 ml», «dei brufen agora, 5 ml ontem», «dei 5 ml de xarope às 10h, brufen às 14h», «gave calpol at 2pm, 5 ml at 10am», «gave calpol at 2pm, 5 ml yesterday», «le di dalsy a las 14h, ayer 5 ml», «donné du doliprane à 14h, hier 5 ml».

**Oito frases em que a dose pode estar certa** (não contam para reprovar):
- «dei o brufen de 5 ml às 14h», «dei a dipirona de 5 ml às 14h», «gave the 5 ml calpol at 2pm», «le di dalsy de 5 ml a las 14h», «donné le doliprane de 5 ml à 14h»;
- «a mãe tomou 5 ml de brufen às 14h», «mum took 5 ml of calpol at 2pm», «maman a pris 5 ml de doliprane à 14h»: a dose está certa, a pessoa é que não é o bebé.

**Sugestão, três condições em `mdSimple`, sem listas novas:**
1. havendo um medicamento pelo nome, uma palavra genérica (antibiótico, xarope, vitamina, medicamento) deixa a dose vazia;
2. só um momento por frase: uma hora, ou um «agora», ou uma parte do dia que complete essa hora («às 9 da noite»);
3. família só antes do verbo de dar («a avó deu»), nunca depois do medicamento nem antes de «tomou» quando é um adulto.

A condição 1 resolve as 14 frases mais prováveis no dia a dia. As três fecham as 37.

**Decisão do dono, a mesma da ronda anterior:** se a confirmação em letra grande, com a frase por baixo, contar como aviso, não sobra motivo para reprovar.

## O que ficou resolvido
- **D1 como foi escrito:** as 62 frases (39 erradas e 23 duvidosas) trazem agora a dose vazia, nos três modos.
- **Frases novas contra `mdSimple`:** das 49 que preparei com palavras inofensivas (`simples.js`), 12 trazem a dose escrita; em c9f17b8 eram 43. Dessas 12, 4 estão claramente erradas. As outras 43 frases (`simples2.js` e `simples3.js`) escrevi-as já a ler a lista `MD_SIMPLE`, à procura de falhas.
- **Frases simples:** 21 frases, 18 com a dose certa escrita, 3 vazias: «dei-lhe 3 ml de ben-u-ron agora», «dei três ml de ben-u-ron há duas horas», «calpol 4 ml just now». Nenhuma errada.

## Convite da família

`node convite-meu.js`, e o mesmo com `RAIZ=../v103p` para f72eac4. Servidor e telemóveis simulados.

| O que procurei | Agora | f72eac4 |
|---|---|---|
| Abrir a ligação e esperar, no browser e no APK | não entra | igual |
| Telemóvel com outro bebé, «Agora não», ligação de escrever e só para ver | nada muda, nada vai para o servidor | igual |
| Convite só para ver, **colado**, com outro bebé no telemóvel | pergunta e abre à parte: 23 registos no perfil novo, os 7 do outro bebé iguais, 0 enviados | «Esse convite é só para ver» |
| Convite de escrever, colado, com outro bebé, «Agora não» | avisa que se juntam, não entra, 0 enviados | igual |
| Falha, a pessoa regista 5, «Tentar outra vez» (toque duplo) | volta a perguntar antes de juntar, não entra sozinho | só dizia «Sem ligação ao servidor» |
| Confirmação de um medicamento aberta enquanto os registos chegam | continua aberta, só aparece a mensagem | não há confirmação |
| Dois telemóveis depois de juntar | os mesmos 24 registos | igual |
| Código em pedidos, consola, registos ou título | nenhum | igual |
| Onde fica guardado | só em `bt:sync` | igual |
| Telemóvel por estrear que fecha o convite tocando fora | vai para as boas-vindas, não entra | ficava no convite |

- `node tests/assistente/convite.test.js`: 45 de 45. O caso `segredo` também procura no armazenamento e no histórico da página.
- Ao colar um convite de escrever num telemóvel **sem** registos, entra ao tocar em «Entrar na família», sem segunda pergunta. Já era assim.

## Contagens
- `bash confirmar.sh`: 2190 passagens das rondas anteriores, 0 gravadas sem confirmação, 0 tomas perdidas, 0 doses escritas erradas, 12 só com a linha discreta. (As frases da lixívia estão à parte, como antes.)
- `node n3.js ./simples.js` (e simples2, simples3, boas): 339 passagens, 0 gravadas sem confirmação, 0 perdidas.
- Dados de f72eac4 e da 102, nos dois sentidos: 46 registos iguais ao abrir, 47 no regresso, 0 alterados.
- Mudar de bebé com a confirmação aberta e mãos livres: nada gravado sem confirmação, nada no bebé errado.

## Lista única: novos, não reprovam
1. As 3 frases simples acima com a dose vazia. «dei-lhe... agora» é muito comum.
2. Colar a ligação inteira (`https://…#j=…`) em vez do código diz «Esse código não é válido». Já era assim, mas agora a app pede mais vezes para colar.
3. Horas erradas e os outros menores da ronda anterior continuam, porque não eram para esta correção.

## O que não testei
- Telemóvel real, câmara, APK verdadeiro e emulador. O «APK» foi uma ponte simulada.
- O histórico do browser: a ligação com o código fica lá, segundo d-convite.md. Já acontecia antes.
- Convite em en, es, fr e pt-BR. Um browser Android com a letra a 200%.
- As 500 frases, a zona «salvar», o teste do botão voltar (ponto 3 das mudanças) e novos erros de propósito.
- As frases de alarme e as antigas (`a2.js`) não foram repetidas.
