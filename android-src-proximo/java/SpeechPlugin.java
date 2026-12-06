package pt.afonso.tracker;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.view.WindowManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.ModelDownloadListener;
import android.speech.RecognitionListener;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;

/**
 * Android speech recognition for the web app. The page wraps it in an object shaped like the browser's
 * SpeechRecognition. Events: "ready" (listening), "speech" (sound started), "level" (sound level, for the button),
 * "partial", "result", "error" (with the same names as the browser), "end", and "download" for the optional offline
 * voice. The page chooses the engine: "system" (Android's normal recognizer, used whenever there is internet; it
 * never asks for anything to be downloaded) or "device" (on the phone, only without internet, in a language that is
 * installed). Every failure is sent to the page: none is silent.
 *
 * Test APK copy (android-src-testes): it replaces android-src-beta/java/SpeechPlugin.java in the test APK only. It adds
 * the page's hints to the recogniser (biasing strings, Android 13+), no masking of words (Android 13+), and the
 * continuous mode ("modo conversa", option cont): when Android ends a session after a pause (results, no match, speech
 * timeout), a "restart" event { seg, ms, err } is sent and a new session starts at once, with the start sound muted,
 * until stop or abort. keepAwake({ on }) keeps the screen on while recording.
 */
@CapacitorPlugin(name = "Speech", permissions = { @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }) })
public class SpeechPlugin extends Plugin {
    private SpeechRecognizer recognizer;
    private boolean onDevice = false;
    private boolean listening = false;
    private ArrayList<String> bias = new ArrayList<>();
    private boolean cont = false, stopping = false;
    private int seg = 0, fails = 0;
    private boolean between = false;
    private long segT = 0;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final int[] muted = { AudioManager.STREAM_MUSIC, AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_SYSTEM };
    private boolean isMuted = false;
    private long lastLevel = 0;
    private String lang = "pt-PT";
    private boolean partial = true;
    // The extras sent to the recogniser, each one switchable by the page: some recognisers end at once (error 7 in
    // 1 second) with one of them. useBias: hints; useSilence: long pauses; useMask: no masking of words.
    private boolean useBias = true, useSilence = true, useMask = true;
    private int maxResults = 1;
    private long sessT = 0;
    private boolean sound = false;

    private boolean deviceAvailable() {
        return Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext());
    }

    /** What the phone offers: recognition at all, on the phone, and the microphone permission. */
    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        try {
            r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
            r.put("onDevice", deviceAvailable());
            r.put("permission", getPermissionState("microphone").toString());
            r.put("rationale", getActivity() != null && getActivity().shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO));
            r.put("sdk", Build.VERSION.SDK_INT);
            r.put("bridgeAtStart", MainActivity.bridgeAtStart);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("available: " + e, e);
        }
    }

    /** Languages: installed for offline use, supported on the phone, and online (Android 13+). */
    @PluginMethod
    public void languages(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || !deviceAvailable()) {
            JSObject r = new JSObject();
            r.put("known", false);
            call.resolve(r);
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                SpeechRecognizer sr = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                sr.checkRecognitionSupport(i, Executors.newSingleThreadExecutor(), new RecognitionSupportCallback() {
                    @Override
                    public void onSupportResult(RecognitionSupport s) {
                        JSObject r = new JSObject();
                        r.put("known", true);
                        r.put("installed", new JSArray(s.getInstalledOnDeviceLanguages()));
                        r.put("supported", new JSArray(s.getSupportedOnDeviceLanguages()));
                        r.put("pending", new JSArray(s.getPendingOnDeviceLanguages()));
                        r.put("online", new JSArray(s.getOnlineLanguages()));
                        call.resolve(r);
                        destroyLater(sr);
                    }

                    @Override
                    public void onError(int code) {
                        JSObject r = new JSObject();
                        r.put("known", false);
                        r.put("error", name(code));
                        call.resolve(r);
                        destroyLater(sr);
                    }
                });
            } catch (Exception e) {
                call.reject("languages: " + e, e);
            }
        });
    }

    /**
     * Optional: asks Android to download the offline voice for a language (Android 13+). From Android 14 the real
     * state comes back as "download" events { state: progress | scheduled | success | error, pct, code }; on Android 13
     * the page follows it through languages(). The page gives up after 2 minutes; nothing here ever blocks the microphone.
     */
    @PluginMethod
    public void downloadOffline(PluginCall call) {
        String l = cleanLang(call.getString("lang"));
        if (Build.VERSION.SDK_INT < 33 || !deviceAvailable()) {
            call.reject("unsupported");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                SpeechRecognizer sr = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, l);
                JSObject r = new JSObject();
                if (Build.VERSION.SDK_INT >= 34) {
                    sr.triggerModelDownload(i, Executors.newSingleThreadExecutor(), new ModelDownloadListener() {
                        @Override public void onProgress(int pct) { download("progress", pct, 0); }
                        @Override public void onSuccess() { download("success", 100, 0); destroyLater(sr); }
                        @Override public void onScheduled() { download("scheduled", -1, 0); destroyLater(sr); }
                        @Override public void onError(int code) { download("error", -1, code); destroyLater(sr); }
                    });
                    r.put("events", true);
                } else {
                    sr.triggerModelDownload(i);
                    destroyLater(sr);
                    r.put("events", false);
                }
                call.resolve(r);
            } catch (Exception e) {
                call.reject("downloadOffline: " + e, e);
            }
        });
    }

    private void download(String state, int pct, int code) {
        JSObject r = new JSObject();
        r.put("state", state);
        r.put("pct", pct);
        r.put("code", code);
        notifyListeners("download", r);
    }

    /** Opens this app's page in Android's settings (to allow the microphone after "don't ask again"). */
    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("openSettings: " + e, e);
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        lang = cleanLang(call.getString("lang"));
        Boolean p = call.getBoolean("partial");
        partial = p == null || p;
        Boolean c = call.getBoolean("cont");
        cont = c != null && c;
        stopping = false; seg = 0; segT = System.currentTimeMillis();
        bias = new ArrayList<>();
        JSObject ex = call.getObject("extras");
        useBias = ex == null || ex.optBoolean("bias", true);
        useSilence = ex == null || ex.optBoolean("silence", true);
        useMask = ex == null || ex.optBoolean("mask", true);
        Integer mr = call.getInt("max");
        maxResults = mr == null ? 1 : Math.max(1, Math.min(5, mr));
        try { JSArray b = call.getArray("bias"); if (b != null) for (int k = 0; k < b.length() && k < 100; k++) { String x = b.optString(k, ""); if (!x.isEmpty() && x.length() <= 40) bias.add(x); } } catch (Exception e) { bias = new ArrayList<>(); }
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "micPermission");
            return;
        }
        begin(call);
    }

    @PermissionCallback
    private void micPermission(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) begin(call);
        else {
            boolean forever = getActivity() != null && !getActivity().shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO);
            error(forever ? "not-allowed-forever" : "not-allowed", "permission refused");
            end();
            call.reject(forever ? "not-allowed-forever" : "not-allowed");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                stopping = true;
                main.removeCallbacksAndMessages(null);
                if (between) end(); // between two sessions: nothing left to hear
                else if (recognizer != null && listening) recognizer.stopListening();
                else end(); // nothing to stop: still tell the page, so the button never stays "listening"
            } catch (Exception e) {
                error("aborted", "stop: " + e);
                end();
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void abort(PluginCall call) {
        getActivity().runOnUiThread(() -> { stopping = true; main.removeCallbacksAndMessages(null); release(); end(); });
        call.resolve();
    }

    /** Keeps the screen on while a long recording is going (off again at the end). */
    @PluginMethod
    public void keepAwake(PluginCall call) {
        Boolean on = call.getBoolean("on");
        if (getActivity() == null) { call.resolve(); return; }
        getActivity().runOnUiThread(() -> {
            try {
                if (on != null && on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } catch (Exception e) { }
            call.resolve();
        });
    }

    // The short sound Android plays when a session starts: silent between sessions of one long recording.
    private void mute(boolean on) {
        if (on == isMuted) return;
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            for (int st : muted) { try { am.adjustStreamVolume(st, on ? AudioManager.ADJUST_MUTE : AudioManager.ADJUST_UNMUTE, 0); } catch (Exception e) { } }
            isMuted = on;
        } catch (Exception e) { }
    }

    // One session ended after a pause, in continuous mode: tell the page and listen again at once.
    private boolean again(String err) {
        if (!cont || stopping) return false;
        long now = System.currentTimeMillis();
        // a service that fails again and again at once: stop and say why, instead of looping
        fails = !err.isEmpty() && !"no-speech".equals(err) && now - segT < 600 ? fails + 1 : 0;
        if (fails > 5) return false;
        JSObject r = new JSObject();
        r.put("seg", seg); r.put("ms", now - segT); r.put("err", err);
        notifyListeners("restart", r);
        long took = now - segT;
        seg++; segT = now; between = true;
        boolean fresh = "client".equals(err) || "busy".equals(err);
        main.postDelayed(() -> {
            if (stopping || !cont) return;
            try { if (fresh) listen(onDevice); else { if (recognizer != null) recognizer.cancel(); start2(); } } catch (Exception e) { error("not-available", "restart: " + e); end(); }
        }, "busy".equals(err) ? 400 : took < 300 ? 250 : 0); // a recogniser that gives up at once: no busy loop
        return true;
    }

    private void start2() {
        between = false;
        Intent i = intent();
        if (recognizer == null) { listen(onDevice); return; }
        listening = true;
        sessT = System.currentTimeMillis(); sound = false;
        recognizer.startListening(i);
    }

    private void begin(PluginCall call) {
        boolean device = "device".equals(call.getString("engine"));
        if (device ? !deviceAvailable() : !SpeechRecognizer.isRecognitionAvailable(getContext())) {
            error("not-available", device ? "no on-device recognition on this phone" : "no recognition service on this phone");
            end();
            call.reject("not-available");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                listen(device);
                JSObject r = new JSObject();
                r.put("onDevice", onDevice);
                call.resolve(r);
            } catch (Exception e) {
                error("not-available", "start: " + e);
                end();
                call.reject("not-available", e);
            }
        });
    }

    // Runs on the main thread, as SpeechRecognizer requires.
    private void listen(boolean device) {
        release();
        onDevice = device;
        listening = true;
        between = false;
        recognizer = device ? SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext()) : SpeechRecognizer.createSpeechRecognizer(getContext());
        recognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) {
                JSObject r = new JSObject();
                r.put("onDevice", onDevice);
                r.put("extras", used());
                notifyListeners("ready", r);
            }
            @Override public void onBeginningOfSpeech() { sound = true; notifyListeners("speech", new JSObject()); }
            @Override public void onRmsChanged(float db) {
                long now = System.currentTimeMillis();
                if (db > 4) sound = true;
                if (now - lastLevel < 120) return;
                lastLevel = now;
                JSObject r = new JSObject();
                r.put("level", Math.max(0, Math.min(1, (db + 2) / 12)));
                notifyListeners("level", r);
            }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int eventType, Bundle params) { }

            @Override
            public void onPartialResults(Bundle b) {
                String t = first(b);
                if (t != null && !t.isEmpty()) {
                    JSObject r = new JSObject();
                    r.put("text", t);
                    r.put("alts", alts(b));
                    notifyListeners("partial", r);
                }
            }

            @Override
            public void onResults(Bundle b) {
                String t = first(b);
                JSObject r = new JSObject();
                r.put("text", t == null ? "" : t);
                r.put("seg", seg);
                r.put("alts", alts(b));
                notifyListeners("result", r);
                if (again(t == null || t.isEmpty() ? "no-speech" : "")) return;
                if (t == null || t.isEmpty()) error("no-speech", "empty result");
                end();
            }

            @Override
            public void onError(int code) {
                // continuous: a pause (no match, speech timeout) or a busy or restarting service starts a new session
                String n = name(code);
                // the first session ends with an error in under 2 seconds, no sound heard and extras in use: the page tries again at once
                // without them (it knows which ones and keeps what worked); never a silent loop with the same extras
                long ms = System.currentTimeMillis() - sessT;
                String u = used();
                if (!stopping && !sound && seg == 0 && ms < 2000 && !u.isEmpty() && code != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                    JSObject r = new JSObject();
                    r.put("error", n); r.put("detail", "android error " + code + " · " + ms + " ms · extras " + u);
                    r.put("early", true); r.put("code", code); r.put("ms", ms); r.put("extras", u);
                    notifyListeners("error", r);
                    end();
                    return;
                }
                if ((code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || code == SpeechRecognizer.ERROR_CLIENT || "busy".equals(n)) && again(code == SpeechRecognizer.ERROR_CLIENT ? "client" : n)) return;
                // no fallback here: the page knows whether there is internet and which voices exist, and decides
                error(n, "android error " + code + (onDevice ? " (on device)" : ""));
                end();
            }
        });
        if (cont) mute(true);
        sessT = System.currentTimeMillis(); sound = false;
        recognizer.startListening(intent());
    }

    private Intent intent() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, partial || cont);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, maxResults);
        if (useBias && !bias.isEmpty() && Build.VERSION.SDK_INT >= 33) i.putStringArrayListExtra("android.speech.extra.BIASING_STRINGS", bias);
        // words like "mamada" are not hidden with asterisks (Android 13+)
        if (useMask && Build.VERSION.SDK_INT >= 33) i.putExtra("android.speech.extra.MASK_OFFENSIVE_WORDS", false);
        if (cont && useSilence) {
            // long pauses before a session ends (some recognisers ignore these: the restart covers them)
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 10000L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 8000L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 30000L);
        }
        return i;
    }

    // The extras this session really carries (for the diagnosis and the early-error fallback).
    private String used() {
        ArrayList<String> u = new ArrayList<>();
        if (useBias && !bias.isEmpty() && Build.VERSION.SDK_INT >= 33) u.add("bias");
        if (useMask && Build.VERSION.SDK_INT >= 33) u.add("mask");
        if (useSilence && cont) u.add("silence");
        if (maxResults > 1) u.add("max");
        return android.text.TextUtils.join(",", u);
    }

    private static String cleanLang(String l) {
        return l != null && l.matches("[a-zA-Z]{2}(-[a-zA-Z]{2})?") ? l : "pt-PT";
    }

    // Every hypothesis of the recogniser (up to EXTRA_MAX_RESULTS), with its confidence when Android gives one
    // (-1 when it does not): the page scores them and keeps the best, and shows the others where they differ.
    private static JSArray alts(Bundle b) {
        JSArray a = new JSArray();
        if (b == null) return a;
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        float[] c = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
        if (l == null) return a;
        for (int k = 0; k < l.size() && k < 5; k++) {
            JSObject o = new JSObject();
            o.put("text", l.get(k));
            o.put("conf", c != null && k < c.length ? (double) c[k] : -1.0);
            a.put(o);
        }
        return a;
    }

    private static String first(Bundle b) {
        if (b == null) return null;
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() ? null : l.get(0);
    }

    // The same error names as the browser's SpeechRecognition, plus a few Android ones.
    private static String name(int code) {
        switch (code) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "not-allowed";
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "no-speech";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: return "network";
            case SpeechRecognizer.ERROR_AUDIO: return "audio-capture";
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: return "busy";
            case 10: return "busy"; // ERROR_TOO_MANY_REQUESTS
            case 11: return "not-available"; // ERROR_SERVER_DISCONNECTED
            case 12: case 13: return "language-not-supported";
            case SpeechRecognizer.ERROR_SERVER: return "network";
            default: return "aborted";
        }
    }

    private void error(String e, String detail) {
        JSObject r = new JSObject();
        r.put("error", e);
        r.put("detail", detail);
        notifyListeners("error", r);
    }

    private void end() {
        listening = false;
        cont = false;
        main.removeCallbacksAndMessages(null);
        if (getActivity() != null) getActivity().runOnUiThread(() -> mute(false)); else mute(false);
        notifyListeners("end", new JSObject());
        if (getActivity() != null) getActivity().runOnUiThread(this::release);
    }

    private void destroyLater(SpeechRecognizer sr) {
        if (getActivity() != null) getActivity().runOnUiThread(() -> { try { sr.destroy(); } catch (Exception e) { } });
    }

    private void release() {
        if (recognizer != null) {
            try { recognizer.destroy(); } catch (Exception e) { }
            recognizer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        mute(false);
        release();
    }
}
