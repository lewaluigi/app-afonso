#!/usr/bin/env python3
# Gera .github/workflows/aab-play.yml a partir de .github/workflows/apk.yml (mesma app, para a Play Store).
# Uso: python3 tools/gerar-aab.py [--saida ficheiro]   (na raiz do repositório)
import re, sys
src = open('.github/workflows/apk.yml', encoding='utf-8').read()
def sub(old, new, count=1):
    global src
    n = src.count(old)
    if n != count: sys.exit(f'gerar-aab: esperava {count} vez(es), encontrei {n}: {old[:70]!r}')
    src = src.replace(old, new)
# header and trigger: only by hand, never on push, never published
head, body = src.split('jobs:\n', 1)
head = '''name: Build Android AAB (Play Store, manual)
# Generated from apk.yml by tools/gerar-aab.py: do not edit by hand, edit apk.yml and run the script again.
# The same app as the live APK, as an Android App Bundle for the Play Store, with three differences:
# - no self-updates: Play does not allow an app to install its own updates (no AppUpdatePlugin, no
#   REQUEST_INSTALL_PACKAGES, no UPDATE_PACKAGES_WITHOUT_USER_ACTION); without the plugin, "Procurar atualizações" in the page finds nothing to install;
# - targetSdk and compileSdk from the input (Play asks for Android 16, API 36, for new apps and updates since 31 August 2026);
# - versionCode 1000 + run number, apart from the APK's.
# Signed with the key already in the repository secrets (DEBUG_KEYSTORE_B64). The bundle is kept as a workflow
# artifact for 14 days: nothing is sent to the Play Store or to Releases.
on:
  workflow_dispatch:
    inputs:
      target_sdk:
        description: 'targetSdk e compileSdk (a Play Store pede 36)'
        required: true
        default: '36'
permissions:
  contents: read
'''
src = 'jobs:\n' + body
# no test job here (the APK workflow runs them on every push), and a job of its own
src = re.sub(r'\A(jobs:\n)  # Records lost.*?\n  apk:\n    needs: (?:voz-essencial|\[voz-essencial, scripts-do-emulador\])\n', r'\1  aab:\n', src, flags=re.S)
if '  aab:\n' not in src: sys.exit('gerar-aab: job apk not found')
sub("key: gradle-${{ runner.os }}-apk.yml-${{ hashFiles('.github/workflows/apk.yml') }}", "key: gradle-${{ runner.os }}-aab-${{ hashFiles('.github/workflows/apk.yml') }}")
# the input goes through the environment, never straight into the script
sub("    env:\n      VOSK: ", "    env:\n      TARGET_SDK_IN: ${{ inputs.target_sdk }}\n      VOSK: ")
# no self-update plugin
sub("        registerPlugin(AppUpdatePlugin.class);\\n", "")
sub("for c in SpeechPlugin AppUpdatePlugin NanoPlugin", "for c in SpeechPlugin NanoPlugin")
sub('''          grep -n "registerPlugin" "$APP/java/pt/afonso/tracker/MainActivity.java";''', '''          rm -f "$APP/java/pt/afonso/tracker/AppUpdatePlugin.java"; ! grep -rq AppUpdatePlugin "$APP/java" || { echo "::error::AppUpdatePlugin still referenced"; exit 1; }
          grep -n "registerPlugin" "$APP/java/pt/afonso/tracker/MainActivity.java";''')
sub('''          s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\\n</manifest>', 1)\n''', '')
sub('''          s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION" />\\n</manifest>', 1)\n''', '')
# version and SDK
sub('V=$((100 + ${{ github.run_number }}))', 'V=$((1000 + ${{ github.run_number }}))')
sub('''          grep -E "versionCode|versionName|targetSdk|minSdk" shell/android/app/build.gradle shell/android/variables.gradle || true''',
    '''          T="$TARGET_SDK_IN"; [[ "$T" =~ ^3[5-9]$ ]] || { echo "::error::target_sdk inválido: $T"; exit 1; }
          sed -i -E "s/compileSdkVersion = [0-9]+/compileSdkVersion = $T/; s/targetSdkVersion = [0-9]+/targetSdkVersion = $T/" shell/android/variables.gradle
          echo "TSDK=$T" >> "$GITHUB_ENV"
          grep -E "versionCode|versionName|targetSdk|minSdk|compileSdk" shell/android/app/build.gradle shell/android/variables.gradle || true''')
sub('retry ./gradlew assembleRelease --no-daemon', 'retry ./gradlew bundleRelease --no-daemon')
# checks: replace the APK checks and the Releases upload with bundle checks and an artifact
i = src.index('      - name: Check signature and release flags')
src = src[:i] + r'''      - name: Check the bundle
        run: |
          AAB=shell/android/app/build/outputs/bundle/release/app-release.aab
          ls -la "$AAB"
          for n in 1 2 3 4 5; do curl -fsSL -o "$RUNNER_TEMP/bundletool.jar" https://github.com/google/bundletool/releases/download/1.18.1/bundletool-all-1.18.1.jar && break; [ $n -lt 5 ] || exit 1; sleep $((n * 30)); done
          BT="java -jar $RUNNER_TEMP/bundletool.jar"
          $BT dump manifest --bundle "$AAB" > "$RUNNER_TEMP/manifest.xml"; grep -E "versionCode|versionName|SdkVersion|uses-permission|debuggable" "$RUNNER_TEMP/manifest.xml" | tee -a "$GITHUB_STEP_SUMMARY"
          M="$RUNNER_TEMP/manifest.xml"
          grep -q "targetSdkVersion=\"$TSDK\"" "$M" || { echo "::error::targetSdk is not $TSDK"; exit 1; }
          for p in REQUEST_INSTALL_PACKAGES UPDATE_PACKAGES_WITHOUT_USER_ACTION; do ! grep -q "$p" "$M" || { echo "::error::$p must not be in the Play bundle"; exit 1; }; done
          for p in RECORD_AUDIO ACCESS_NETWORK_STATE WidgetProvider LockActionReceiver android.speech.RecognitionService enableOnBackInvokedCallback; do grep -q "$p" "$M" || { echo "::error::$p missing from the bundle"; exit 1; }; done
          ! grep -q 'debuggable="true"' "$M" || { echo "::error::bundle is debuggable"; exit 1; }
          # the same floor as the APK: Android 6 phones keep installing it
          minsdk=$(grep -oP 'minSdkVersion="\K[0-9]+' "$M" | head -1); [ -n "$minsdk" ] && [ "$minsdk" -lt 26 ] || { echo "::error::minSdk raised to $minsdk"; exit 1; }
          # the classes the page relies on, and no self-updater
          unzip -o -q "$AAB" 'base/dex/*' -d "$RUNNER_TEMP/dex"
          for c in SpeechPlugin LockCardPlugin BridgeAtStart NanoPlugin VoskSpeechPlugin BackupFolderPlugin; do cat "$RUNNER_TEMP"/dex/base/dex/*.dex | grep -a -q "Lpt/afonso/tracker/$c;" || { echo "::error::$c missing from the bundle"; exit 1; }; done
          # the libraries behind the plugins, as the APK checks them: ML Kit (Gemini Nano), Vosk and its native library
          for c in Lcom/google/mlkit/genai/prompt/ 'Lorg/vosk/android/SpeechService;'; do cat "$RUNNER_TEMP"/dex/base/dex/*.dex | grep -a -q "$c" || { echo "::error::$c missing from the bundle"; exit 1; }; done
          unzip -l "$AAB" | grep -q "base/lib/arm64-v8a/libvosk.so" || { echo "::error::libvosk.so (arm64) missing from the bundle"; exit 1; }
          ! cat "$RUNNER_TEMP"/dex/base/dex/*.dex | grep -a -q "Lpt/afonso/tracker/AppUpdatePlugin;" || { echo "::error::AppUpdatePlugin must not be in the Play bundle"; exit 1; }
          # signature: the key from the secrets; the Play Store refuses a bundle signed with a debug certificate
          jarsigner -verify -verbose:summary -certs "$AAB" > "$RUNNER_TEMP/sig.txt" 2>&1 || { tail -20 "$RUNNER_TEMP/sig.txt"; echo "::error::bundle not signed"; exit 1; }
          want=$(keytool -list -v -keystore "$KEYSTORE" -storepass android -alias androiddebugkey | grep -m1 "SHA256:" | awk '{print $2}')
          got=$(keytool -printcert -jarfile "$AAB" | grep -m1 "SHA256:" | awk '{print $2}')
          echo "expected $want"; echo "bundle   $got"
          [ -n "$want" ] && [ "$want" = "$got" ] || { echo "::error::bundle is not signed with the key from the secrets"; exit 1; }
          owner=$(keytool -printcert -jarfile "$AAB" | grep -m1 "Owner:")
          echo "Certificado: $owner" | tee -a "$GITHUB_STEP_SUMMARY"
          if echo "$owner" | grep -q "CN=Android Debug"; then echo "::warning::A chave dos secrets é um certificado de depuração (CN=Android Debug). A Play Store recusa bundles assinados assim: é preciso uma chave de envio própria (ver docs/PLAY_STORE.md)."; echo "**Aviso:** certificado de depuração; a Play Store recusa-o. Ver docs/PLAY_STORE.md." >> "$GITHUB_STEP_SUMMARY"; fi
          echo "AAB: $(stat -c %s "$AAB") bytes · versão $APP_VER · versionCode $VCODE · targetSdk $TSDK" | tee -a "$GITHUB_STEP_SUMMARY"
          cp "$AAB" "bebe-$APP_VER-$VCODE.aab"
      - name: Keep the bundle (artifact, 14 days)
        uses: actions/upload-artifact@v7
        with:
          name: bebe-aab-${{ env.APP_VER }}-${{ env.VCODE }}
          path: bebe-*.aab
          retention-days: 14
'''
# version 104: the camera («Ler QR») and the invite («Abrir na app»), once apk.yml has them
if 'InvitePlugin' in src[:i]:
    sub('for p in RECORD_AUDIO ACCESS_NETWORK_STATE WidgetProvider', 'for p in RECORD_AUDIO android.permission.CAMERA InviteActivity ACCESS_NETWORK_STATE WidgetProvider')
    sub('for c in SpeechPlugin LockCardPlugin BridgeAtStart NanoPlugin VoskSpeechPlugin BackupFolderPlugin; do cat', 'for c in SpeechPlugin LockCardPlugin BridgeAtStart NanoPlugin VoskSpeechPlugin BackupFolderPlugin InvitePlugin InviteActivity; do cat')
# the GitHub token is not used any more
OUT = sys.argv[sys.argv.index('--saida') + 1] if '--saida' in sys.argv else '.github/workflows/aab-play.yml'  # (--saida: elsewhere, to compare)
open(OUT, 'w', encoding='utf-8').write(head + src)
print('aab-play.yml gerado')
