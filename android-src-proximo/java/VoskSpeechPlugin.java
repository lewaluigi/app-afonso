package pt.afonso.tracker;

import android.Manifest;
import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.StatFs;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.RecognitionListener;
import org.vosk.android.SpeechService;

/**
 * Offline speech recognition with Vosk (Apache 2.0), test version only. The small models are not in the APK: the person
 * downloads them, one language at a time, from the app's GitHub Release. Each download resumes where it stopped, is
 * checked for size and SHA-256 before use, and is unpacked into the app's private storage (filesDir/vosk/<lang>).
 * Nothing is sent anywhere: the sound is read on the phone. Events for listening have the same names as the plugin
 * "Speech" (ready, speech, partial, result, error, end), so the page uses one interface for both; "download" carries
 * {lang, state: progress|done|error, got, total, code}.
 */
@CapacitorPlugin(name = "VoskSpeech", permissions = { @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }) })
public class VoskSpeechPlugin extends Plugin {
    private static final float RATE = 16000f;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final ExecutorService mic = Executors.newSingleThreadExecutor();
    private final Map<String, Boolean> cancel = new HashMap<>();
    private volatile String running = null; // the language being downloaded
    private Model model;
    private String modelLang;
    private Recognizer rec;
    private SpeechService service;
    private volatile boolean listening = false, heard = false, ended = true;
    // continuous ("modo conversa"): a pause gives a "segment" event and listening goes on, until stop or abort
    private volatile boolean cont = false;
    private volatile int maxAlt = 1;
    private volatile int seg = 0;
    private volatile long segT = 0;

    private File root() { File d = new File(getContext().getFilesDir(), "vosk"); d.mkdirs(); return d; }
    private File dir(String l) { return new File(root(), l); }
    private File part(String l) { return new File(root(), l + ".zip.part"); }
    private static boolean okLang(String l) { return l != null && l.matches("[a-z]{2}"); }
    private static long size(File f) { if (f.isFile()) return f.length(); long n = 0; File[] k = f.listFiles(); if (k != null) for (File x : k) n += size(x); return n; }
    private static void wipe(File f) { File[] k = f.listFiles(); if (k != null) for (File x : k) wipe(x); f.delete(); }

    /** Which models are on the phone (ready to use, with their size on disk) and which downloads were left halfway. */
    @PluginMethod
    public void models(PluginCall call) {
        JSObject r = new JSObject(), inst = new JSObject(), parts = new JSObject();
        for (String l : new String[] { "pt", "en", "es", "fr" }) {
            File ok = new File(dir(l), ".ok");
            if (ok.isFile()) { JSObject m = new JSObject(); m.put("bytes", size(dir(l))); m.put("info", read(ok)); inst.put(l, m); }
            if (part(l).isFile()) parts.put(l, part(l).length());
        }
        r.put("installed", inst);
        r.put("partial", parts);
        r.put("running", running);
        r.put("free", new StatFs(getContext().getFilesDir().getPath()).getAvailableBytes());
        r.put("wifi", unmetered());
        r.put("supported", java.util.Arrays.asList(android.os.Build.SUPPORTED_ABIS).contains("arm64-v8a")); // the only library in the APK
        r.put("online", online());
        call.resolve(r);
    }

    /** {lang, url, sha256, size, unpacked, wifiOnly}. Resolves at once; progress and the end come as "download" events. */
    @PluginMethod
    public void download(PluginCall call) {
        String l = call.getString("lang"), url = call.getString("url"), sha = call.getString("sha256");
        long want = call.getLong("size", 0L), unpacked = call.getLong("unpacked", want * 2);
        boolean wifiOnly = Boolean.TRUE.equals(call.getBoolean("wifiOnly", true));
        if (!okLang(l) || url == null || !url.startsWith("https://github.com/") || sha == null || !sha.matches("[0-9a-f]{64}") || want <= 0) { call.reject("bad-args"); return; }
        if (running != null) { call.reject("busy"); return; }
        if (!online()) { call.reject("offline"); return; }
        if (wifiOnly && !unmetered()) { call.reject("wifi"); return; }
        long have = part(l).isFile() ? part(l).length() : 0;
        long free = new StatFs(getContext().getFilesDir().getPath()).getAvailableBytes();
        if (free < (want - have) + unpacked + 20_000_000L) { call.reject("space", String.valueOf(free)); return; }
        running = l;
        cancel.put(l, false);
        call.resolve();
        io.execute(() -> fetch(l, url, sha, want));
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        String l = call.getString("lang");
        if (l != null) cancel.put(l, true);
        call.resolve();
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String l = call.getString("lang");
        if (!okLang(l)) { call.reject("bad-args"); return; }
        cancel.put(l, true);
        mic.execute(() -> {
            if (l.equals(modelLang)) { stopAll(); if (model != null) { model.close(); model = null; modelLang = null; } }
            io.execute(() -> { wipe(dir(l)); part(l).delete(); call.resolve(); });
        });
    }

    private void fetch(String l, String url, String sha, long want) {
        File p = part(l);
        try {
            long have = p.isFile() ? p.length() : 0;
            if (have > want) { p.delete(); have = 0; }
            if (have < want) {
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(true);
                if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
                int code = c.getResponseCode();
                if (code == 200) have = 0; // the server sent the whole file: start again
                else if (code != 206) throw new Exception("http " + code);
                try (InputStream in = new BufferedInputStream(c.getInputStream()); OutputStream out = new FileOutputStream(p, have > 0)) {
                    byte[] b = new byte[65536]; int n; long got = have, last = 0;
                    while ((n = in.read(b)) > 0) {
                        if (Boolean.TRUE.equals(cancel.get(l))) throw new Exception("cancelled");
                        out.write(b, 0, n); got += n;
                        if (got > want) throw new Exception("size");
                        long now = System.currentTimeMillis();
                        if (now - last > 400) { last = now; event(l, "progress", got, want, null); }
                    }
                } finally { c.disconnect(); }
            }
            if (p.length() != want) throw new Exception(p.length() < want ? "short" : "size");
            event(l, "checking", want, want, null);
            if (!sha.equals(sha256(p))) { p.delete(); throw new Exception("sha"); }
            File tmp = new File(root(), l + ".new"); wipe(tmp); tmp.mkdirs();
            unzip(p, tmp);
            File inner = tmp; File[] k = tmp.listFiles();
            if (k != null && k.length == 1 && k[0].isDirectory()) inner = k[0]; // the zip holds one folder, vosk-model-small-xx
            if (!new File(inner, "am").isDirectory() && !new File(inner, "final.mdl").isFile()) { wipe(tmp); p.delete(); throw new Exception("model"); }
            wipe(dir(l));
            if (!inner.renameTo(dir(l))) throw new Exception("rename");
            wipe(tmp);
            JSONObject info = new JSONObject(); info.put("sha256", sha); info.put("zip", want); info.put("t", System.currentTimeMillis());
            try (OutputStream o = new FileOutputStream(new File(dir(l), ".ok"))) { o.write(info.toString().getBytes("UTF-8")); }
            p.delete();
            event(l, "done", want, want, null);
        } catch (Exception e) {
            String m = String.valueOf(e.getMessage());
            if (e instanceof java.io.IOException && !m.startsWith("http")) m = "network: " + m;
            if (new StatFs(getContext().getFilesDir().getPath()).getAvailableBytes() < 5_000_000L) m = "space";
            event(l, "error", p.isFile() ? p.length() : 0, want, m);
        } finally {
            running = null;
        }
    }

    private void unzip(File zip, File to) throws Exception {
        String base = to.getCanonicalPath() + File.separator;
        try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(new FileInputStream(zip)))) {
            ZipEntry e; byte[] b = new byte[65536];
            while ((e = z.getNextEntry()) != null) {
                File f = new File(to, e.getName());
                if (!f.getCanonicalPath().startsWith(base)) throw new Exception("zip path"); // nothing outside the folder
                if (e.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs();
                try (OutputStream o = new FileOutputStream(f)) { int n; while ((n = z.read(b)) > 0) o.write(b, 0, n); }
            }
        }
    }

    private static String sha256(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) d.update(b, 0, n); }
        StringBuilder s = new StringBuilder(); for (byte x : d.digest()) s.append(String.format("%02x", x)); return s.toString();
    }

    private static String read(File f) {
        try (InputStream in = new FileInputStream(f)) { byte[] b = new byte[(int) Math.min(f.length(), 4096)]; int n = in.read(b); return n > 0 ? new String(b, 0, n, "UTF-8") : ""; } catch (Exception e) { return ""; }
    }

    private void event(String l, String state, long got, long total, String code) {
        JSObject r = new JSObject();
        r.put("lang", l); r.put("state", state); r.put("got", got); r.put("total", total);
        if (code != null) r.put("code", code);
        notifyListeners("download", r);
    }

    private ConnectivityManager cm() { return (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE); }
    private boolean online() {
        try { Network n = cm().getActiveNetwork(); NetworkCapabilities c = n == null ? null : cm().getNetworkCapabilities(n); return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET); } catch (Exception e) { return true; }
    }
    private boolean unmetered() {
        try { Network n = cm().getActiveNetwork(); NetworkCapabilities c = n == null ? null : cm().getNetworkCapabilities(n); return c != null && (c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) || c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)); } catch (Exception e) { return false; }
    }

    // ---------- listening ----------
    @PluginMethod
    public void start(PluginCall call) {
        if (!okLang(call.getString("lang"))) { call.reject("bad-args"); return; }
        if (getPermissionState("microphone") != PermissionState.GRANTED) { requestPermissionForAlias("microphone", call, "micPermission"); return; }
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

    private void begin(PluginCall call) {
        String l = call.getString("lang");
        if (!new File(dir(l), ".ok").isFile()) { call.reject("no-model"); return; }
        // optional word list from the page (Mais › Ajuda › Voz sem internet › Só palavras de registos): Vosk then hears
        // only these words, and "[unk]" for anything else
        String grammar = null;
        try {
            JSArray w = call.getArray("words");
            if (w != null && w.length() > 0) {
                org.json.JSONArray g = new org.json.JSONArray();
                for (int i = 0; i < w.length() && i < 2000; i++) { String x = w.optString(i, ""); if (x.matches("[\\p{L}'-]{1,30}")) g.put(x.toLowerCase()); }
                g.put("[unk]");
                if (g.length() > 1) grammar = g.toString();
            }
        } catch (Exception e) { grammar = null; }
        final String gram = grammar;
        // the sentences parents say (web-beta/vozgram.js): with them Vosk listens a second time to the same sound. Only words of the first
        // reading open a record; the page chooses between the two (hipoteses.js) and shows what was understood before it is saved
        String sentences = null;
        try {
            JSArray w = gram != null ? null : call.getArray("phrases");
            if (w != null && w.length() > 0) {
                org.json.JSONArray g = new org.json.JSONArray();
                for (int i = 0; i < w.length() && i < 5000; i++) { String x = w.optString(i, ""); if (x.matches("[\\p{L} '-]{1,80}")) g.put(x.toLowerCase()); }
                g.put("[unk]");
                if (g.length() > 1) sentences = g.toString();
            }
        } catch (Exception e) { sentences = null; }
        final String sent = sentences;
        // several readings (test version, web-beta/hipoteses.js): Vosk gives up to 5 alternatives, the page chooses
        Integer mx = call.getInt("max");
        maxAlt = mx == null ? 1 : Math.max(1, Math.min(5, mx));
        Boolean cb = call.getBoolean("cont");
        cont = cb != null && cb;
        seg = 0; segT = System.currentTimeMillis();
        ended = false; heard = false;
        mic.execute(() -> {
            try {
                stopAll();
                if (model == null || !l.equals(modelLang)) { if (model != null) model.close(); model = null; model = new Model(dir(l).getAbsolutePath()); modelLang = l; }
                rec = gram != null ? new Recognizer(model, RATE, gram) : sent != null ? new Twice(model, RATE, sent, Math.max(2, maxAlt)) : new Recognizer(model, RATE);
                if (maxAlt > 1) rec.setMaxAlternatives(maxAlt);
                service = new SpeechService(rec, RATE);
                listening = true;
                service.startListening(new RecognitionListener() {
                    @Override public void onPartialResult(String h) {
                        String t = text(h, "partial");
                        if (t.isEmpty()) return;
                        if (!heard) { heard = true; notifyListeners("speech", new JSObject()); }
                        JSObject r = new JSObject(); r.put("text", t); notifyListeners("partial", r);
                    }
                    // a pause after speech: the sentence is complete
                    @Override public void onResult(String h) {
                        String t = text(h, "text");
                        if (t.isEmpty()) return;
                        if (!cont) { finish(t, alts(h)); return; }
                        // one sentence of a longer talk: sent, and the microphone stays open
                        JSObject r = new JSObject(); r.put("text", t); r.put("seg", seg); JSArray a = alts(h); if (a != null) r.put("alts", a); notifyListeners("result", r);
                        segment("");
                    }
                    @Override public void onFinalResult(String h) { finish(text(h, "text"), alts(h)); }
                    @Override public void onError(Exception e) { error("audio-capture", "vosk: " + e); end(); }
                    @Override public void onTimeout() { if (!cont) finish(""); }
                });
                JSObject r = new JSObject(); r.put("onDevice", true); r.put("engine", "vosk"); r.put("model", model != null);
                notifyListeners("ready", r);
                call.resolve(r);
            } catch (Throwable e) { // UnsatisfiedLinkError on a phone without the library
                error("not-available", "vosk start: " + e);
                end();
                call.reject("not-available");
            }
        });
    }

    // Two recognisers on the same sound: the free one, whose sentences and pauses are the ones that count, and one that knows the sentences of the
    // records. What the second one heard goes in the same answer, under "second". On a phone too slow for both, the second one stops: the sound comes first.
    private static class Twice extends Recognizer {
        private Recognizer two;
        private final java.util.ArrayList<org.json.JSONArray> parts = new java.util.ArrayList<>();
        private final float rate;
        private long spent = 0, sound = 0;
        Twice(Model m, float rate, String sentences, int max) throws java.io.IOException { super(m, rate); this.rate = rate; two = new Recognizer(m, rate, sentences); two.setMaxAlternatives(max); }
        @Override public boolean acceptWaveForm(short[] d, int n) {
            if (two != null) {
                long t = System.nanoTime();
                try { if (two.acceptWaveForm(d, n)) keep(two.getResult()); } catch (Throwable e) { drop(); }
                spent += System.nanoTime() - t; sound += (long) (n / rate * 1e9);
                if (sound > 1500000000L && spent > sound * 0.4) drop();
            }
            return super.acceptWaveForm(d, n);
        }
        @Override public String getResult() { return join(super.getResult()); }
        @Override public String getFinalResult() { return join(super.getFinalResult()); }
        @Override public void close() { drop(); super.close(); }
        private void drop() { Recognizer r = two; two = null; parts.clear(); if (r != null) { try { r.close(); } catch (Throwable e) { } } }
        private void keep(String json) { try { org.json.JSONArray al = new JSONObject(json).optJSONArray("alternatives"), a = new org.json.JSONArray(); for (int i = 0; al != null && i < al.length(); i++) { String t = clean(al.getJSONObject(i).optString("text", "")); if (!t.isEmpty()) a.put(t); } if (a.length() > 0) parts.add(a); } catch (Exception e) { } }
        // the best of each part, and then one part at a time with its other readings
        private String join(String json) {
            if (two == null) return json;
            try {
                keep(two.getFinalResult()); org.json.JSONArray out = new org.json.JSONArray(); java.util.LinkedHashSet<String> seen = new java.util.LinkedHashSet<>();
                if (!parts.isEmpty()) { seen.add(line(-1, 0)); for (int i = 0; i < parts.size(); i++) for (int k = 1; k < parts.get(i).length(); k++) seen.add(line(i, k)); }
                parts.clear(); for (String s : seen) { if (out.length() < 5) out.put(s); }
                if (out.length() == 0) return json;
                JSONObject o = new JSONObject(json); if (o.optJSONArray("alternatives") == null) o.put("alternatives", new org.json.JSONArray().put(new JSONObject().put("text", o.optString("text", "")))); o.put("second", out); return o.toString();
            } catch (Throwable e) { parts.clear(); return json; }
        }
        private String line(int at, int k) { StringBuilder b = new StringBuilder(); for (int i = 0; i < parts.size(); i++) { if (b.length() > 0) b.append(' '); b.append(parts.get(i).optString(i == at ? k : 0, "")); } return b.toString(); }
    }

    private void segment(String err) {
        long now = System.currentTimeMillis();
        JSObject r = new JSObject(); r.put("seg", seg); r.put("ms", now - segT); r.put("err", err);
        notifyListeners("restart", r);
        seg++; segT = now;
    }

    private void finish(String t) { finish(t, null); }
    private void finish(String t, JSArray alts) {
        if (ended) return;
        JSObject r = new JSObject(); r.put("text", t == null ? "" : t); if (alts != null) r.put("alts", alts);
        notifyListeners("result", r);
        if (t == null || t.isEmpty()) error("no-speech", "vosk: empty result");
        end();
    }

    private static String clean(String t) { return t == null ? "" : t.replace("[unk]", " ").replaceAll("\\s+", " ").trim(); }
    // with alternatives, Vosk answers {"alternatives": [{"text", "confidence"}, ...]}: the first one is the text
    private static String text(String json, String key) {
        try {
            JSONObject o = new JSONObject(json);
            org.json.JSONArray al = o.optJSONArray("alternatives");
            if (al != null && al.length() > 0) return clean(al.getJSONObject(0).optString("text", ""));
            return clean(o.optString(key, ""));
        } catch (Exception e) { return ""; }
    }
    // the alternatives for the page, in Vosk's order; Vosk's confidence is not a 0 to 1 value, so it is not sent (-1)
    private static JSArray alts(String json) {
        try {
            org.json.JSONArray al = new JSONObject(json).optJSONArray("alternatives");
            org.json.JSONArray two = new JSONObject(json).optJSONArray("second");
            if (al == null || al.length() < 2 && two == null) return null;
            JSArray a = new JSArray();
            for (int i = 0; i < al.length() && i < 5; i++) { String t = clean(al.getJSONObject(i).optString("text", "")); if (t.isEmpty()) continue; JSObject x = new JSObject(); x.put("text", t); x.put("conf", -1); a.put(x); }
            for (int i = 0; two != null && i < two.length() && i < 5; i++) { String t = clean(two.optString(i, "")); if (t.isEmpty()) continue; JSObject x = new JSObject(); x.put("text", t); x.put("conf", -1); x.put("f", 1); a.put(x); }
            return a.length() > 1 ? a : null;
        } catch (Exception e) { return null; }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        mic.execute(() -> {
            if (service != null && listening) { try { service.stop(); } catch (Exception e) { end(); } } // onFinalResult follows
            else end();
            // never stuck: if no final result comes, end anyway
            try { Thread.sleep(1500); } catch (InterruptedException e) { }
            if (!ended) finish("");
        });
        call.resolve();
    }

    @PluginMethod
    public void abort(PluginCall call) {
        mic.execute(() -> { stopAll(); end(); });
        call.resolve();
    }

    private void stopAll() {
        listening = false;
        if (service != null) { try { service.cancel(); service.shutdown(); } catch (Exception e) { } service = null; }
        if (rec != null) { try { rec.close(); } catch (Exception e) { } rec = null; }
    }

    private void error(String e, String detail) {
        JSObject r = new JSObject(); r.put("error", e); r.put("detail", detail);
        notifyListeners("error", r);
    }

    private void end() {
        if (ended) return;
        ended = true;
        notifyListeners("end", new JSObject());
        mic.execute(this::stopAll);
    }

    @Override
    protected void handleOnDestroy() {
        mic.execute(() -> { stopAll(); if (model != null) { model.close(); model = null; } });
    }
}
