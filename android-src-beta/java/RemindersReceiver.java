package pt.afonso.tracker;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The time of a reminder has come, "In 10 minutes" was tapped, or Android forgot the alarms (restart, update, clock, permission). */
public class RemindersReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i == null ? null : i.getAction();
        if (a == null) return;
        switch (a) {
            case Reminders.FIRE: Reminders.due(c); break;
            case Reminders.LATER: Reminders.later(c, i.getStringExtra(Reminders.EXTRA_KEY)); break;
            case Intent.ACTION_LOCKED_BOOT_COMPLETED:
            case Intent.ACTION_BOOT_COMPLETED:
            case Intent.ACTION_MY_PACKAGE_REPLACED: Reminders.again(c); break;
            case Intent.ACTION_TIMEZONE_CHANGED: Reminders.zone(c); break;
            case Intent.ACTION_TIME_CHANGED:
            case "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED": Reminders.due(c); break;
            default: break;
        }
    }
}
