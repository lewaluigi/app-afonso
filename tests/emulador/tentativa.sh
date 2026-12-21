#!/bin/bash
# Parte C: uma tentativa no emulador. Uso:
#   tentativa.sh correr <n> <argumentos do correr.js>   dentro do emulador arrancado; escreve emulador-saida/tentativa-<n>/estado
#   tentativa.sh fechar <n>                             depois da tentativa: diz se é preciso outra e, se for, limpa e espera
#   tentativa.sh veredicto                              no fim: bloqueia (exit 1) ou não
# Estados: passou · falhou (uma verificação da app falhou com o emulador vivo: bloqueia, sem repetir) ·
#   caiu (o emulador arrancou e deixou de responder a meio, sem nenhuma verificação falhada antes: repete) ·
#   sem ficheiro (o emulador não chegou a arrancar: repete).
set -u
BASE=emulador-saida; MAX=3; ESPERA=${ESPERA:-30}
dito() { cat "$BASE/tentativa-$1/estado" 2>/dev/null || echo nao-arrancou; }
vivo() { local i; for i in 1 2 3 4 5; do [ "$(timeout 20 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r\n')" = 1 ] && return 0; [ $i = 5 ] || sleep "${VIVO:-6}"; done; return 1; }
case "$1" in
  correr)
    N=$2; shift 2; D="$BASE/tentativa-$N"; mkdir -p "$D"
    vivo || { echo "tentativa $N: o emulador não responde, nada foi testado"; exit 1; }
    echo a-testar > "$D/estado"
    timeout -k 30 "${LIMITE:-35m}" node tests/emulador/correr.js "$@" --saida "$D"; C=$?
    if [ $C = 0 ]; then E=passou
    elif [ -s "$D/falhas.txt" ] || vivo; then E=falhou
    else E=caiu; fi
    echo "$E" > "$D/estado"; echo "tentativa $N: $E (o teste saiu com $C)"; [ $E = passou ];;
  fechar)
    N=$2; E=$(dito "$N"); R=nao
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
    T=""; F=nao-arrancou; Q=0; for N in $(seq $MAX); do E=$(dito "$N"); T="$T $N:$E"
      case "$E" in passou|falhou) F=$E; break;; caiu|a-testar) Q=$((Q + 1));; esac; done
    # it started every time and died every time in the middle of the app's tests: that is not "it did not start"
    [ $Q -lt $MAX ] || F=falhou
    case "$F" in
      passou) M="Emulador: a app passou (tentativas:$T)"; L=notice; C=0;;
      falhou) M="Emulador: a app falhou nos testes, a publicação fica bloqueada (tentativas:$T)"; L=error; C=1;;
      *) F=indisponivel; M="Emulador indisponível: não arrancou ou caiu nas $MAX tentativas (tentativas:$T). O APK NÃO foi testado no emulador e a publicação não fica bloqueada"; L=warning; C=0;;
    esac
    echo "::$L title=Emulador::$M"; echo "$M" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; echo "estado=$F" >> "${GITHUB_OUTPUT:-/dev/null}"; exit $C;;
  *) echo "uso: tentativa.sh correr|fechar|veredicto"; exit 2;;
esac
