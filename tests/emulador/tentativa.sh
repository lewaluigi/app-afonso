#!/bin/bash
# Parte C: uma tentativa no emulador. Uso:
#   tentativa.sh correr <n> <argumentos do correr.js>   dentro do emulador arrancado; escreve emulador-saida/tentativa-<n>/estado
#   tentativa.sh fechar <n>                             depois da tentativa: diz se é preciso outra e, se for, limpa e espera
#   tentativa.sh veredicto                              no fim: bloqueia (exit 1) ou não
# Estados: passou · falhou (uma verificação da app falhou com o emulador vivo: bloqueia, sem repetir) ·
#   caiu (o emulador arrancou e deixou de responder a meio, sem nenhuma verificação falhada antes: repete) ·
#   nao-testado (a imagem do emulador não corre este APK: não há o que repetir; não bloqueia, mas di-lo) ·
#   parcial (a app instala e abre, mas o WebView deste Android é antigo demais para o teste ver a página; não bloqueia, mas di-lo) ·
#   sem ficheiro (o emulador não chegou a arrancar: repete).
# Com VERSAO (só ao publicar), o veredicto também bloqueia se o emulador não abriu essa versão da página, com os ficheiros
# deste commit (pagina.js). Com PUBLICAR, em qualquer dos Android: se o site não saiu (SITE_NAO_SAIU) diz isso, e não uma
# falha da app; e um emulador que não arranca bloqueia também:
# se se repete, ou se sai sem ele, é o dono que decide.
# «passou» exige que o teste tenha chegado ao fim (resultado.json com "completo": true), não só a saída 0.
set -u
BASE=emulador-saida; MAX=3; ESPERA=${ESPERA:-30}
dito() { cat "$BASE/tentativa-$1/estado" 2>/dev/null || echo nao-arrancou; }
vivo() { local i; for i in 1 2 3 4 5; do [ "$(timeout 20 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r\n')" = 1 ] && return 0; [ $i = 5 ] || sleep "${VIVO:-6}"; done; return 1; }
case "$1" in
  correr)
    N=$2; shift 2; D="$BASE/tentativa-$N"; mkdir -p "$D"
    vivo || { echo "tentativa $N: o emulador não responde, nada foi testado"; exit 1; }
    echo a-testar > "$D/estado"
    # in the background only to write down who it is: "fechar" stops it if the step was cut (timeout leads its own group)
    timeout -k 30 "${LIMITE:-35m}" node tests/emulador/correr.js "$@" --saida "$D" & T=$!; echo "$$ $T" > "$D/pids"; wait $T; C=$?
    if [ -s "$D/falhas.txt" ]; then E=falhou
    elif [ $C = 0 ] && grep -q '"completo": true' "$D/resultado.json" 2>/dev/null; then E=passou
    elif [ $C = 3 ]; then E=caiu
    elif [ $C = 4 ]; then E=nao-testado
    elif [ $C = 5 ] && grep -q '"parcial": true' "$D/resultado.json" 2>/dev/null; then E=parcial
    elif vivo; then E=falhou
    else E=caiu; fi
    echo "$E" > "$D/estado"; echo "tentativa $N: $E (o teste saiu com $C)"; [ $E = passou ];;
  fechar)
    N=$2; R=nao
    # a step cut by its time limit leaves the test running: it would use the next emulator and write over this result
    if read -r P T < "$BASE/tentativa-$N/pids" 2>/dev/null; then
      ! cat "/proc/$P/cmdline" 2>/dev/null | tr '\0' ' ' | grep -q "tentativa.sh correr $N" || kill -9 "$P" 2>/dev/null
      ! cat "/proc/$T/cmdline" 2>/dev/null | tr '\0' ' ' | grep -q "correr.js" || kill -9 -- "-$T" 2>/dev/null
    fi
    E=$(dito "$N")
    # stopped in the middle (the step ran out of time): a failed check seen before that still counts
    if [ "$E" = a-testar ]; then if [ -s "$BASE/tentativa-$N/falhas.txt" ]; then E=falhou; else E=caiu; fi; echo $E > "$BASE/tentativa-$N/estado"; fi
    case "$E" in nao-arrancou|caiu) [ "$N" -ge $MAX ] || R=sim;; esac
    echo "tentativa $N: $E · repetir: $R"; echo "repetir=$R" >> "${GITHUB_OUTPUT:-/dev/null}"
    if [ $R = sim ]; then
      echo "::warning::Emulador, tentativa $N de $MAX: $E. Nova tentativa do zero."
      timeout 20 adb emu kill >/dev/null 2>&1; pkill -9 -f qemu-system >/dev/null 2>&1; timeout 20 adb kill-server >/dev/null 2>&1
      sleep $((ESPERA * N)); timeout 60 adb start-server || true
    fi;;
  veredicto)
    # publishing, and the site of this commit did not go out: nothing was tested, and it is not a failure of the app
    if [ -n "${PUBLICAR:-}" ] && [ -n "${SITE_NAO_SAIU:-}" ]; then
      M="O site não saiu: $SITE_NAO_SAIU. A app não foi testada no emulador, e o APK também não sai. Não é uma falha da app."
      echo "::error title=O site não saiu::$M"; echo "$M" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; echo "estado=site" >> "${GITHUB_OUTPUT:-/dev/null}"; exit 1
    fi
    T=""; F=nao-arrancou; Q=0; for N in $(seq $MAX); do E=$(dito "$N"); T="$T $N:$E"
      case "$E" in passou|falhou|nao-testado|parcial) F=$E; break;; caiu|a-testar) [ ! -e "$BASE/tentativa-$N/app-aberta" ] || Q=$((Q + 1));; esac; done
    # it died every time with the app already open: that may be the app's doing, and it is not "it did not start". Lost
    # before the app was opened, it says nothing about the app.
    [ $Q -lt $MAX ] || F=falhou
    case "$F" in
      passou) M="Emulador: a app passou (tentativas:$T)"; L=notice; C=0;;
      parcial) M="Emulador: a app instala e abre, mas a página da app NÃO foi testada neste Android (WebView antigo). Tentativas:$T"; L=warning; C=0;;
      falhou) M="Emulador: a app falhou nos testes, a publicação fica bloqueada (tentativas:$T)"; L=error; C=1;;
      *) P="não arrancou ou caiu nas $MAX tentativas (tentativas:$T)"
        [ $F != nao-testado ] || P="esta imagem do emulador não corre o APK"
        [ "${PRONTO:-true}" = true ] || P="as ferramentas do teste (npm, driver do Playwright ou APK publicado) não se conseguiram descarregar"
        if [ -n "${PUBLICAR:-}" ] && [ $F != nao-testado ]; then L=error; C=1; M="Emulador indisponível: $P. O APK NÃO foi testado no emulador e não sai. Não é uma falha da app. Não se repete nem se publica sem ele por iniciativa própria: decide o dono"
        else L=warning; C=0; M="Emulador indisponível: $P. O APK NÃO foi testado no emulador e a publicação não fica bloqueada"; fi
        F=indisponivel;;
    esac
    # publishing (VERSAO): only with the page of this version really opened. Not seen, or seen another: the APK does not go out
    if [ -n "${VERSAO:-}" ] && [ $C = 0 ]; then
      VI=$(grep -o '"appVer": *[0-9]*' "$BASE/tentativa-$N/resultado.json" 2>/dev/null | grep -o '[0-9]*$' | head -1)
      PG=$(sed -n 's/.*"pagina": *"\([^"]*\)".*/\1/p' "$BASE/tentativa-$N/resultado.json" 2>/dev/null | head -1)
      if [ "$F" != passou ] || [ "$VI" != "$VERSAO" ]; then F=versao; L=error; C=1; M="O APK não sai: o emulador não abriu a versão $VERSAO da página (abriu: ${VI:-nenhuma}). $M"
      elif [ "$PG" != igual ]; then F=versao; L=error; C=1; M="O APK não sai: a página que o emulador abriu tem o número $VERSAO, mas não é a deste commit (${PG:-sem resposta}). $M"; fi
    fi
    echo "::$L title=Emulador::$M"; echo "$M" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; echo "estado=$F" >> "${GITHUB_OUTPUT:-/dev/null}"; exit $C;;
  *) echo "uso: tentativa.sh correr|fechar|veredicto"; exit 2;;
esac
