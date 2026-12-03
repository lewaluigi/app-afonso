package pt.afonso.tracker;

import android.net.Uri;
import android.util.Log;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.Bridge;
import java.lang.reflect.Method;
import java.util.Collections;

/**
 * Makes Capacitor's JavaScript bridge (window.Capacitor and the native plugins) present on every page of the app.
 *
 * Capacitor adds the bridge by editing the HTML it fetches from the network. The web app also has a service worker
 * that answers from its own cache (to open fast and work offline), and HTML from that cache never passes through
 * Capacitor: the page then opens without window.Capacitor, so native features (speech, lock-screen card, native
 * reminders) silently disappear. Here the same bridge script is added at the start of every document of the app's
 * origin, whatever answered the request. When Capacitor also adds it to the HTML, the second run reuses the first.
 */
final class BridgeAtStart {
    private static final String TAG = "BridgeAtStart";

    static boolean install(Bridge bridge) {
        try {
            if (bridge == null || bridge.getWebView() == null) return false;
            if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
                Log.w(TAG, "WebView without document-start scripts: the bridge only comes with HTML from the network");
                return false;
            }
            String server = bridge.getConfig().getServerUrl();
            String url = server != null ? server : bridge.getAppUrl();
            Uri u = Uri.parse(url);
            if (u.getScheme() == null || u.getHost() == null) return false;
            String origin = u.getScheme() + "://" + u.getHost() + (u.getPort() > 0 ? ":" + u.getPort() : "");
            // The bridge script Capacitor itself injects (private builder: read once, on this exact Capacitor version)
            Method m = Bridge.class.getDeclaredMethod("getJSInjector");
            m.setAccessible(true);
            Object injector = m.invoke(bridge);
            if (injector == null) return false;
            String js = (String) injector.getClass().getMethod("getScriptString").invoke(injector);
            WebViewCompat.addDocumentStartJavaScript(bridge.getWebView(), "window.__capDocStart=1;\n" + js, Collections.singleton(origin));
            Log.i(TAG, "bridge added at document start for " + origin);
            return true;
        } catch (Throwable t) {
            Log.e(TAG, "could not add the bridge at document start", t);
            return false;
        }
    }

    private BridgeAtStart() { }
}
