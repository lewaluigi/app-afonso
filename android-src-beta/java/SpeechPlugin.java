package pt.afonso.tracker;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;

/**
 * Android speech recognition for the web app (test version only). The page wraps it in an object shaped like the
 * browser's SpeechRecognition: start, stop, and the events "partial", "result", "error" and "end".
 * On-device recognition is used when the phone has it; otherwise the system recognizer, asked to prefer offline.
 */
@CapacitorPlugin(name = "Speech", permissions = { @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }) })
public class SpeechPlugin extends Plugin {
    private SpeechRecognizer recognizer;
    private boolean onDevice = false;
    private boolean triedSystem = false;
    private String lang = "pt-PT";
    private boolean partial = true;

    @PluginMethod
    public void available(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
        r.put("onDevice", Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext()));
        r.put("permission", getPermissionState("microphone").toString());
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        String l = call.getString("lang");
        if (l != null && l.matches("[a-zA-Z]{2}(-[a-zA-Z]{2})?")) lang = l;
        Boolean p = call.getBoolean("partial");
        partial = p == null || p;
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
            error("not-allowed");
            end();
            call.reject("not-allowed");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (recognizer != null) recognizer.stopListening();
        });
        call.resolve();
    }

    @PluginMethod
    public void abort(PluginCall call) {
        getActivity().runOnUiThread(this::release);
        call.resolve();
    }

    private void begin(PluginCall call) {
        triedSystem = false;
        getActivity().runOnUiThread(() -> {
            try {
                listen(Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext()));
                JSObject r = new JSObject();
                r.put("onDevice", onDevice);
                call.resolve(r);
            } catch (Exception e) {
                error("not-available");
                end();
                call.reject("not-available", e);
            }
        });
    }

    // Runs on the main thread, as SpeechRecognizer requires.
    private void listen(boolean device) {
        release();
        onDevice = device;
        recognizer = device ? SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext()) : SpeechRecognizer.createSpeechRecognizer(getContext());
        recognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int eventType, Bundle params) { }

            @Override
            public void onPartialResults(Bundle b) {
                String t = first(b);
                if (t != null && !t.isEmpty()) {
                    JSObject r = new JSObject();
                    r.put("text", t);
                    notifyListeners("partial", r);
                }
            }

            @Override
            public void onResults(Bundle b) {
                String t = first(b);
                JSObject r = new JSObject();
                r.put("text", t == null ? "" : t);
                notifyListeners("result", r);
                end();
            }

            @Override
            public void onError(int code) {
                // the on-device recognizer may not know this language: try the system one once, asked to prefer offline
                boolean lang = code == 12 || code == 13; // ERROR_LANGUAGE_NOT_SUPPORTED, ERROR_LANGUAGE_UNAVAILABLE
                if (onDevice && !triedSystem && (lang || code == SpeechRecognizer.ERROR_CLIENT)) {
                    triedSystem = true;
                    listen(false);
                    return;
                }
                error(name(code));
                end();
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, partial);
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        recognizer.startListening(i);
    }

    private static String first(Bundle b) {
        if (b == null) return null;
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return l == null || l.isEmpty() ? null : l.get(0);
    }

    // The same error names as the browser's SpeechRecognition.
    private static String name(int code) {
        switch (code) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "not-allowed";
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "no-speech";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: return "network";
            case SpeechRecognizer.ERROR_AUDIO: return "audio-capture";
            case 12: case 13: return "language-not-supported";
            default: return "aborted";
        }
    }

    private void error(String e) {
        JSObject r = new JSObject();
        r.put("error", e);
        notifyListeners("error", r);
    }

    private void end() {
        notifyListeners("end", new JSObject());
        if (getActivity() != null) getActivity().runOnUiThread(this::release);
    }

    private void release() {
        if (recognizer != null) {
            try { recognizer.destroy(); } catch (Exception e) { }
            recognizer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        release();
    }
}
