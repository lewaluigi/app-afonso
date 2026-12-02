package pt.afonso.tracker;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** A button on the lock-screen card. Works without unlocking: the tap waits in a queue until the app opens. */
public class LockActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null || !intent.getAction().startsWith(LockCard.ACTION_TAP)) return;
        LockCard.onTap(context, intent.getStringExtra(LockCard.EXTRA_ID));
    }
}
