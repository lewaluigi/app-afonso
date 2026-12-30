package pt.afonso.tracker;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/** Between the page and the medicine reminders (Reminders). */
@CapacitorPlugin(name = "Reminders")
public class RemindersPlugin extends Plugin {
    private String given = null;

    @Override
    public void load() {
        Activity a = getActivity();
        if (a != null) read(a.getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (read(intent)) notifyListeners("give", new JSObject()); // only says that there is one
    }

    /** "Given" was tapped on the notification. The extra leaves the intent: the app reopened later does not ask again. */
    private synchronized boolean read(Intent i) {
        if (i == null || !Reminders.GIVE.equals(i.getAction())) return false;
        String g = i.getStringExtra(Reminders.EXTRA_GIVE);
        i.removeExtra(Reminders.EXTRA_GIVE);
        i.setAction(Intent.ACTION_MAIN);
        if (g == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false;
        given = g;
        return true;
    }

    /** {owner, rem} of the reminder tapped, the first time; {} afterwards. */
    @PluginMethod
    public synchronized void take(PluginCall call) {
        JSObject r = new JSObject();
        if (given != null) {
            String[] g = given.split("\\|", 3);
            if (g.length == 3) { r.put("owner", g[0]); r.put("rem", g[1]); }
        }
        given = null;
        call.resolve(r);
    }

    @PluginMethod
    public void set(PluginCall call) {
        try {
            Reminders.set(getContext(), call.getData());
            state(call);
        } catch (JSONException e) {
            call.reject("Invalid reminders");
        }
    }

    @PluginMethod
    public void state(PluginCall call) {
        JSObject r = new JSObject();
        r.put("exact", Reminders.exact(getContext()));
        r.put("enabled", Reminders.enabled(getContext()));
        r.put("log", Reminders.prefs(getContext()).getString("log", "[]"));
        r.put("items", Reminders.prefs(getContext()).getString("items", "[]"));
        call.resolve(r);
    }

    /** Android's own page «Alarms & reminders» of this app: only the person turns it on. */
    @PluginMethod
    public void askExact(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 31 && !Reminders.exact(getContext())) {
            try {
                getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.fromParts("package", getContext().getPackageName(), null)));
            } catch (ActivityNotFoundException e) {
                call.reject("No settings page");
                return;
            }
        }
        call.resolve();
    }
}
