package pt.afonso.tracker;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

/** Opens the web app; a tap on the home-screen widget arrives here with the action to log. Also hosts the lock-screen card plugin. */
public class MainActivity extends BridgeActivity {
    static final String EXTRA_ACTION = "afonso_action";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LockCardPlugin.class);
        super.onCreate(savedInstanceState);
        handle(getIntent());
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
        bridge.getWebView().post(() -> bridge.getWebView().loadUrl(url));
    }
}
