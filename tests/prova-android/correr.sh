#!/bin/bash
# Dentro do emulador arrancado: o endereço da app passa a ser esta máquina, e corre a prova. Uso: correr.sh <api>
set -u; API=$1; a() { adb shell "$@" 2>&1 | tr -d '\r'; }
adb root; sleep 4; adb wait-for-device; a id | cut -c1-40
# Android 6: cifra o disco no primeiro arranque e reinicia os serviços no fim (docs/relatorios/e-emulador-api23.md)
if [ "$API" -lt 24 ]; then for i in $(seq 90); do P=$(a getprop vold.encrypt_progress); D=$(a getprop vold.decrypt); case "$P" in ''|*[!0-9]*) break;; esac; [ "$D" = trigger_restart_framework ] && break; sleep 2; done; sleep 15; for i in $(seq 40); do a service check package | grep -q ": found" && a service check activity | grep -q ": found" && break; sleep 2; done
  echo "WebView: $(adb install -r webview101.apk 2>&1 | tail -1) · $(a dumpsys package com.android.webview | grep -m1 versionName)"; sleep 5; fi
# o nome do site → esta máquina (10.0.2.2), no Android todo
printf '127.0.0.1 localhost\n::1 ip6-localhost\n10.0.2.2 %s\n' "$HOSTP" > hosts.txt; adb push hosts.txt /data/local/tmp/hosts >/dev/null; a "chmod 644 /data/local/tmp/hosts; chcon u:object_r:system_file:s0 /data/local/tmp/hosts; mount -o bind /data/local/tmp/hosts /system/etc/hosts; cat /system/etc/hosts"
# o certificado de ensaio, entre os do sistema (para o código Java da app) e nas opções do WebView (para a página)
N=$(openssl x509 -in "$TLSD/c.pem" -noout -subject_hash_old).0; adb push "$TLSD/c.pem" "/data/local/tmp/$N" >/dev/null
a "mkdir -p /data/local/tmp/ca; cp /system/etc/security/cacerts/* /data/local/tmp/ca/; [ -d /apex/com.android.conscrypt/cacerts ] && cp /apex/com.android.conscrypt/cacerts/* /data/local/tmp/ca/; cp /data/local/tmp/$N /data/local/tmp/ca/; chmod 755 /data/local/tmp/ca; chmod 644 /data/local/tmp/ca/*; chcon -R u:object_r:system_file:s0 /data/local/tmp/ca; mount -o bind /data/local/tmp/ca /system/etc/security/cacerts; ls /system/etc/security/cacerts | wc -l"
[ "$API" -lt 34 ] || a 'mount -o bind /data/local/tmp/ca /apex/com.android.conscrypt/cacerts; for Z in $(pidof zygote64) $(pidof zygote); do for P in $Z $(ps -o PID --ppid $Z | tail -n +2); do nsenter --mount=/proc/$P/ns/mnt -- mount --bind /data/local/tmp/ca /apex/com.android.conscrypt/cacerts; done; done; ls /apex/com.android.conscrypt/cacerts | wc -l'
echo "_ --ignore-certificate-errors-spki-list=$SPKI --host-resolver-rules=\"MAP $HOSTP 10.0.2.2\"" > wv.txt; adb push wv.txt /data/local/tmp/webview-command-line >/dev/null; a "chmod 644 /data/local/tmp/webview-command-line; ls -Z /data/local/tmp/webview-command-line; ping -c 1 -W 2 $HOSTP | head -2"
V=""; [ "$API" -ge 26 ] || V="--variante x86/app-emulador.apk --variante104 apks/afonso-emulador-x86.apk"
timeout -k 30 75m node tests/prova-android/prova.js --pkg "$PKG" --antigo apks/afonso.apk --novo novo/app-release.apk $V --site "$HOSTP" --site104 "$PWD/s/104/web" --site108 "$PWD/s/108/web" --estado "$RUNNER_TEMP/estado" --registo "$RUNNER_TEMP/pedidos" --saida saida
