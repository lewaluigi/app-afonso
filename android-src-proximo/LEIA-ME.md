# Código Android só da versão de testes

O que está nesta pasta substitui, só no APK de testes (`apk-beta.yml`), os ficheiros com o mesmo nome de `android-src-testes/java/`. O APK do live (`apk.yml`) nunca lê esta pasta, por isso uma alteração aqui não gera um APK novo do live.

- `java/SpeechPlugin.java`: o plugin de voz com várias hipóteses do reconhecimento (até 5, com as confianças), para a Parte B.
- `java/VoskSpeechPlugin.java`: a voz sem internet (Vosk) com até 5 alternativas, escolhidas na página pelo modelo de frases, para a Parte B.

Para passar para o live: copiar estes ficheiros para `android-src-testes/java/` e apagar a pasta.
