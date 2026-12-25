# Código Android da Parte B

Desde a versão 95, o que está nesta pasta entra nos dois APK, o de testes (`apk-beta.yml`) e o do live (`apk.yml`), por cima dos ficheiros com o mesmo nome de `android-src-testes/java/`.

- `java/SpeechPlugin.java`: o plugin de voz com várias hipóteses do reconhecimento (até 5, com as confianças).
- `java/VoskSpeechPlugin.java`: a voz sem internet (Vosk) com até 5 alternativas, escolhidas na página pelo modelo de frases.
- `java/AppUpdatePlugin.java`: atualizações sem pedir confirmação no Android 12 ou mais recente (igual ao de `android-src/java/`, que é o que o live usa).
- `java/InviteActivity.java` e `java/InvitePlugin.java` (104): recebem o convite de «Abrir na app» e entregam-no à página, uma só vez e só em memória. O `docs/live/apk.yml` copia-os pelo nome.
