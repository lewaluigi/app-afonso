package pt.afonso.tracker;

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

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
                public void onPageLoaded(WebView webView) {
                    if (!clearHistoryOnLoad) return;
                    clearHistoryOnLoad = false;
                    webView.clearHistory();
                }
            });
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
