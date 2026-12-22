#!/bin/sh
# O APK final não deixa o Android mandar os registos para a cópia automática da Google (versão 103).
# Uso: sh tools/ver-copia-android.sh <aapt2> <apk>
# Android 6 a 11: allowBackup=false. Android 12 ou superior: dataExtractionRules com tudo excluído em cloud-backup.
A=$1; K=$2; M=$("$A" dump xmltree "$K" --file AndroidManifest.xml) || { echo "::error::manifesto ilegível"; exit 1; }
echo "$M" | grep -E "allowBackup|fullBackupContent|dataExtractionRules"
echo "$M" | grep -qE "allowBackup\([^)]*\)=false" || { echo "::error::allowBackup não está desligado no APK"; exit 1; }
echo "$M" | grep -q "dataExtractionRules" || { echo "::error::falta dataExtractionRules no APK (Android 12 ou superior)"; exit 1; }
# o ficheiro das regras, seja qual for o nome que a compilação lhe deu
R=$("$A" dump resources "$K" | grep -A1 "xml/data_extraction_rules" | grep -oE "res/[^ ]+\.xml" | head -1)
[ -n "$R" ] || { echo "::error::as regras não estão no APK"; exit 1; }
X=$("$A" dump xmltree "$K" --file "$R"); echo "$X" | grep -q "E: cloud-backup" || { echo "::error::regras sem cloud-backup"; exit 1; }
for d in root file database sharedpref external; do echo "$X" | grep -q "domain=\"$d\"" || { echo "::error::$d não está excluído da cópia"; exit 1; }; done
echo "$X" | grep -q "E: include" && { echo "::error::as regras incluem alguma coisa"; exit 1; }
echo "cópia automática do Android para a Google: desligada"
