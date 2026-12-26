package pt.afonso.tracker;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/** Receives «Abrir na app» from the invite page: intent://convite with this package's own scheme and the code as an extra
 *  (Android writes the data of an intent in the log, but of the extras only that there are some).
 *  It shows nothing and ends at once. It is not MainActivity that receives it, so the intent with the code is never the one
 *  Android keeps for the app and delivers again when it comes back from the recent apps. */
public class InviteActivity extends Activity {
    static final String EXTRA_CODE = "c";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Intent in = getIntent();
        if (savedInstanceState == null && in != null) {
            String code = null;
            try { code = in.getStringExtra(EXTRA_CODE); } catch (RuntimeException e) { /* extras that cannot be read: no invite */ }
            InvitePlugin.offer(code);
        }
        setIntent(new Intent());
        // the app itself, as its icon opens it: in front if it is already open, from the start if not
        startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setClass(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        finish();
    }
}
