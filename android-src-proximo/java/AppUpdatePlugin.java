package pt.afonso.tracker;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Updates the APK from the GitHub Release: the page compares versions, this plugin downloads the new APK into the
 * app's cache and installs it.
 * - downloadAndInstall: opens Android's installer (any Android); Android asks the person to confirm.
 * - install (test APK, Android 12 and later): a PackageInstaller session that asks for no confirmation
 *   (setRequireUserAction(USER_ACTION_NOT_REQUIRED), permission UPDATE_PACKAGES_WITHOUT_USER_ACTION). The first
 *   update made by the app still asks (Android only lets the app that installed it update without asking); then
 *   Android may let the next ones install alone. Whatever Android decides is kept in "path" for the diagnosis:
 *   "silent-asked" (sent without asking), "confirm" (Android asked the person), "failed: …". The page reads it with
 *   info() once the app opens again (an update restarts the app).
 * "Install unknown apps" for this app is only needed at the moment of installing, and the page explains it first.
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {
    private volatile boolean busy = false;

    @PluginMethod
    public void info(PluginCall call) {
        try {
            PackageInfo p = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            JSObject r = new JSObject();
            r.put("versionCode", Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : (long) p.versionCode);
            r.put("versionName", p.versionName);
            r.put("packageName", getContext().getPackageName());
            r.put("canInstall", canInstall());
            r.put("sdk", Build.VERSION.SDK_INT);
            r.put("wifi", onWifi());
            SharedPreferences sp = prefs();
            r.put("path", sp.getString("path", ""));
            r.put("pathFrom", sp.getLong("pathFrom", 0));
            r.put("pathAt", sp.getLong("pathAt", 0));
            call.resolve(r);
        } catch (Exception e) {
            call.reject("info: " + e, e);
        }
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
    }

    /** Opens the "Install unknown apps" switch for this app. */
    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        try {
            Intent i = Build.VERSION.SDK_INT >= 26
                ? new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()))
                : new Intent(Settings.ACTION_SECURITY_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("openInstallSettings: " + e, e);
        }
    }

    /** Downloads the APK (https only, from GitHub) and opens the installer. Progress: event "progress" { pct }. */
    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.matches("https://(github\\.com|objects\\.githubusercontent\\.com|release-assets\\.githubusercontent\\.com)/.+")) {
            call.reject("bad-url");
            return;
        }
        if (!canInstall()) {
            call.reject("needs-permission");
            return;
        }
        if (busy) {
            call.reject("busy");
            return;
        }
        busy = true;
        new Thread(() -> {
            File dir = new File(getContext().getCacheDir(), "updates");
            File out = new File(dir, "update.apk");
            try {
                if (!dir.exists() && !dir.mkdirs()) throw new Exception("cache folder");
                HttpURLConnection c = open(url, 0);
                long total = c.getContentLengthLong(), done = 0;
                int last = -1;
                try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        o.write(buf, 0, n);
                        done += n;
                        int pct = total > 0 ? (int) (done * 100 / total) : -1;
                        if (pct != last) {
                            last = pct;
                            JSObject p = new JSObject();
                            p.put("pct", pct);
                            notifyListeners("progress", p);
                        }
                    }
                }
                if (out.length() < 100 * 1024) throw new Exception("download too small");
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", out);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e) {
                call.reject("download: " + e.getMessage(), e);
            } finally {
                busy = false;
            }
        }).start();
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences("app_update", Context.MODE_PRIVATE);
    }

    private void setPath(String path, long from) {
        prefs().edit().putString("path", path).putLong("pathFrom", from).putLong("pathAt", System.currentTimeMillis()).apply();
    }

    /** Forgets the last path once the page has written it to the diagnosis. */
    @PluginMethod
    public void clearPath(PluginCall call) {
        prefs().edit().remove("path").remove("pathFrom").remove("pathAt").apply();
        call.resolve();
    }

    private boolean onWifi() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null || Build.VERSION.SDK_INT < 23) return false;
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            return nc != null && (nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || nc.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))
                && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
        } catch (Exception e) {
            return false;
        }
    }

    private long versionCode() {
        try {
            PackageInfo p = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : (long) p.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    private static final String ACTION_DONE = "pt.afonso.tracker.UPDATE_DONE";
    private BroadcastReceiver doneReceiver;

    /**
     * Android 12 and later: downloads the APK and installs it with a PackageInstaller session that asks for no
     * confirmation. Option "wifiOnly": refuses ("not-wifi") when the network is not Wi-Fi. Resolves with
     * { path: "silent-asked" | "confirm" } once the session is committed; when Android needs the person, its own
     * confirmation screen is opened (if the app is on the screen) or kept for the next time the page asks.
     */
    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url");
        boolean wifiOnly = Boolean.TRUE.equals(call.getBoolean("wifiOnly", false));
        if (Build.VERSION.SDK_INT < 31) { call.reject("old-android"); return; }
        if (url == null || !url.matches("https://(github\\.com|objects\\.githubusercontent\\.com|release-assets\\.githubusercontent\\.com)/.+")) { call.reject("bad-url"); return; }
        if (!canInstall()) { call.reject("needs-permission"); return; }
        if (wifiOnly && !onWifi()) { call.reject("not-wifi"); return; }
        if (busy) { call.reject("busy"); return; }
        busy = true;
        final long from = versionCode();
        new Thread(() -> {
            File dir = new File(getContext().getCacheDir(), "updates");
            File out = new File(dir, "update.apk");
            try {
                if (!dir.exists() && !dir.mkdirs()) throw new Exception("cache folder");
                HttpURLConnection c = open(url, 0);
                try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                }
                if (out.length() < 100 * 1024) throw new Exception("download too small");
                PackageInstaller pi = getContext().getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                sp.setAppPackageName(getContext().getPackageName());
                sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                int id = pi.createSession(sp);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    try (InputStream in = new java.io.FileInputStream(out); OutputStream o = s.openWrite("update.apk", 0, out.length())) {
                        byte[] buf = new byte[64 * 1024];
                        int n;
                        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                        s.fsync(o);
                    }
                    listen();
                    Intent done = new Intent(ACTION_DONE).setPackage(getContext().getPackageName());
                    PendingIntent pin = PendingIntent.getBroadcast(getContext(), id, done, PendingIntent.FLAG_UPDATE_CURRENT | 33554432 /* FLAG_MUTABLE */);
                    setPath("silent-asked", from);
                    s.commit(pin.getIntentSender());
                }
                JSObject r = new JSObject();
                r.put("path", "silent-asked");
                call.resolve(r);
            } catch (Exception e) {
                setPath("failed: " + e.getMessage(), from);
                call.reject("install: " + e.getMessage(), e);
            } finally {
                busy = false;
            }
        }).start();
    }

    // The session's answer: when Android wants the person to confirm, its screen is opened (the first update made by
    // the app, or when Android does not allow an update without asking); the path says so for the diagnosis.
    private void listen() {
        if (doneReceiver != null) return;
        doneReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent i) {
                int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                long from = prefs().getLong("pathFrom", 0);
                if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    setPath("confirm", from);
                    Intent ask = (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (ask != null) {
                        ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        try { ctx.startActivity(ask); } catch (Exception e) { setPath("confirm-later", from); }
                    }
                } else if (st != PackageInstaller.STATUS_SUCCESS) {
                    setPath("failed: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), from);
                }
                JSObject r = new JSObject();
                r.put("status", st);
                r.put("path", prefs().getString("path", ""));
                notifyListeners("installStatus", r);
            }
        };
        IntentFilter f = new IntentFilter(ACTION_DONE);
        if (Build.VERSION.SDK_INT >= 33) getContext().registerReceiver(doneReceiver, f, 4 /* RECEIVER_NOT_EXPORTED */);
        else getContext().registerReceiver(doneReceiver, f);
    }

    // GitHub answers release downloads with a redirect to its file servers; follow up to 5, https only.
    private static HttpURLConnection open(String url, int hops) throws Exception {
        if (hops > 5) throw new Exception("too many redirects");
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(20000);
        c.setReadTimeout(60000);
        c.setRequestProperty("Accept", "application/octet-stream");
        int code = c.getResponseCode();
        if (code >= 300 && code < 400) {
            String next = c.getHeaderField("Location");
            c.disconnect();
            if (next == null || !next.startsWith("https://")) throw new Exception("bad redirect");
            return open(next, hops + 1);
        }
        if (code != 200) throw new Exception("HTTP " + code);
        return c;
    }
}
