package pt.afonso.tracker;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

/** Opens the web app; a tap on the home-screen widget arrives here with the action to log. */
public class MainActivity extends BridgeActivity {
    static final String EXTRA_ACTION = "afonso_action";
    private boolean clearHistoryOnLoad = false;
    /** whether the Capacitor bridge is added at the start of every page (see BridgeAtStart) */
    static boolean bridgeAtStart = false;

    /** Back (button or Android 13+ gesture) goes back inside the web app, which keeps one history
     *  entry per sheet, subpage and tab; with nothing left to go back to, the app closes as usual. */
    private final OnBackPressedCallback back = new OnBackPressedCallback(true) {
        @Override
        public void handleOnBackPressed() {
            WebView wv = bridge == null ? null : bridge.getWebView();
            if (wv != null && wv.canGoBack()) {
                wv.goBack();
                return;
            }
            setEnabled(false);
            getOnBackPressedDispatcher().onBackPressed();
        }
    };

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, back);
        bridgeAtStart = BridgeAtStart.install(bridge);
        if (bridge != null) {
            // a widget tap reloads the page; drop the old page from the history so back does not reopen it
            bridge.addWebViewListener(new WebViewListener() {
                @Override
                public void onPageStarted(WebView webView) {
                    sendMargins();
                }

                @Override
                public void onPageLoaded(WebView webView) {
                    sendMargins();
                    if (!clearHistoryOnLoad) return;
                    clearHistoryOnLoad = false;
                    webView.clearHistory();
                }
            });
            watchMargins();
        }
        handle(getIntent());
    }

    @Override
    public void onResume() {
        super.onResume();
        back.setEnabled(true); // the app was only sent to the background by the last back
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handle(intent);
    }

    /** Android 15+ draws the app under the system bars, and the WebView tells the page only the margin at the top. Here the
     *  page gets all four (gesture bar, three buttons, camera cutout), now and whenever they change: rotation, keyboard,
     *  another kind of navigation. The WebView keeps handling its own insets: they are only read. */
    private void watchMargins() {
        View content = findViewById(android.R.id.content);
        if (content != null) {
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
                v.post(this::sendMargins);
                return ViewCompat.onApplyWindowInsets(v, insets);
            });
        }
        bridge.getWebView().addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> v.post(this::sendMargins));
    }

    /** window.__margens = {t, r, b, l} in CSS pixels, and the event "margens"; a page that does not know them ignores both. */
    private void sendMargins() {
        try {
            WebView wv = bridge == null ? null : bridge.getWebView();
            WindowInsetsCompat all = wv == null ? null : ViewCompat.getRootWindowInsets(wv);
            if (all == null || wv.getWidth() == 0) return;
            Insets m = all.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            View root = wv.getRootView();
            int[] at = new int[2];
            wv.getLocationInWindow(at);
            // only what is really on top of the WebView: before Android 15 it already ends where the bars start
            int top = m.top - at[1], left = m.left - at[0];
            int right = m.right - (root.getWidth() - at[0] - wv.getWidth());
            int bottom = m.bottom - (root.getHeight() - at[1] - wv.getHeight());
            if (all.isVisible(WindowInsetsCompat.Type.ime())) bottom = 0; // the keyboard covers the bar
            float d = getResources().getDisplayMetrics().density;
            wv.evaluateJavascript(String.format(Locale.US,
                "window.__margens={t:%.2f,r:%.2f,b:%.2f,l:%.2f};window.dispatchEvent(new Event('margens'))",
                Math.max(0, top) / d, Math.max(0, right) / d, Math.max(0, bottom) / d, Math.max(0, left) / d), null);
        } catch (Throwable t) {
            // without the margins the page keeps its own guess
        }
    }

    private void handle(Intent intent) {
        if (intent == null) return;
        final String action = intent.getStringExtra(EXTRA_ACTION);
        if (action == null || !action.matches("[a-z]{1,12}")) return;
        intent.removeExtra(EXTRA_ACTION);
        if (bridge == null || bridge.getWebView() == null) return;
        String base = bridge.getConfig().getServerUrl();
        if (base == null || !base.startsWith("https://")) return;
        final String url = (base.endsWith("/") ? base : base + "/") + "?a=" + action;
        bridge.getWebView().post(() -> {
            clearHistoryOnLoad = true;
            bridge.getWebView().loadUrl(url);
        });
    }
}
