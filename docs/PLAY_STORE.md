# Preparação para a Play Store

Estado em novembro de 2026. As regras da Google mudam: confirma cada ponto na Play Console antes de submeter.

## O que a Google exige

| Requisito | Estado |
|---|---|
| Conta de programador (taxa única de 25 USD, identidade verificada) | Por criar |
| Conta pessoal nova: teste fechado com 12 testadores durante 14 dias seguidos antes da produção | Por fazer |
| Pacote em formato AAB (não APK) | Falta: o fluxo atual gera APK |
| API de destino Android 16 (nível 36) e páginas de 16 KB | A confirmar na compilação |
| Chave de assinatura própria, com Play App Signing | Falta: hoje usa-se uma chave de testes |
| Política de privacidade num endereço público | Rascunho em `privacidade.html` |
| Formulário de segurança dos dados | Respostas preparadas abaixo |
| Classificação etária | Por preencher (questionário na consola) |
| Declaração de apps de saúde | Por preencher: categoria "Saúde e fitness", sem funções médicas |
| Ficha da loja: nome, descrições, ícone 512 px, imagem de destaque 1024×500, capturas de ecrã | Por fazer |

Uma conta de organização dispensa o teste de 12 testadores, mas exige número D-U-N-S.

## Decisões a tomar

1. **Nome público e identificador.** O identificador atual é `pt.afonso.tracker` e não pode mudar depois de publicado. Convém escolher um nome neutro antes da primeira submissão.
2. **Conta pessoal ou de organização.**
3. **Contacto público** (email de suporte) para a ficha e para a política de privacidade.
4. **Sincronização sem GitHub** (ver `CONTAS_E_SINCRONIZACAO.md`). Sem isto, a app na loja só serve um telemóvel.

## Trabalho técnico em falta

- Fluxo `release.yml` que gera AAB assinado com chave de produção guardada em segredos.
- Trocar o carregamento remoto (`server.url`) por ficheiros incluídos no pacote. A Google aceita apps web embrulhadas, mas rejeita as que são só uma página remota sem valor próprio, e a app tem de abrir sem rede na primeira vez.
- Rever permissões: INTERNET, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK. Cada uma precisa de justificação.
- Ecrã de primeira utilização com o aviso de que a app não substitui aconselhamento médico.
- Opção "apagar todos os meus dados" dentro da app (exigida quando houver contas).

## Segurança dos dados: respostas previstas

Válidas enquanto não houver contas na nuvem.

- A app recolhe dados? **Não** saem do telemóvel por defeito.
- Com sincronização ligada: dados de saúde e registos do bebé vão para um repositório privado do próprio utilizador. A app não os envia ao programador.
- Partilha com terceiros: **não**.
- Publicidade e análise de utilização: **não há**.
- Voz: o reconhecimento é feito pelo serviço do sistema ou do browser. Tem de constar da política.
- Eliminação: o utilizador apaga os dados no telemóvel e no seu repositório.

Quando houver contas, estas respostas mudam e a política também.

## Conteúdo de saúde

A Google exige que apps com informação de saúde indiquem fontes e não façam alegações médicas. Antes da produção, um pediatra ou enfermeiro deve rever o guia nas quatro línguas. O guião de revisão está em `REVISAO_CLINICA.md`.

## Ordem sugerida

1. Decidir nome, identificador e conta.
2. Fechar a sincronização sem GitHub.
3. Gerar AAB com chave de produção e passar a teste interno.
4. Revisão clínica do guia.
5. Ficha da loja, política e formulários.
6. Teste fechado com 12 pessoas durante 14 dias.
7. Pedido de acesso à produção.
