package pt.afonso.tracker;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The medicine reminders of version 110, at the exact time and with the app closed. The page sends what is coming (each
 * one with its text already written); here there is one alarm, always for the next one. When it rings: the notification, with "Given"
 * (opens the app on the dose, still to be confirmed) and "In 10 minutes" (rings again, without the app). Nothing here
 * ever logs a dose.
 *
 * Kept in the storage that Android can read before the phone is unlocked for the first time: a phone that restarts by
 * itself during the night still rings.
 */
public final class Reminders {
    static final String CHANNEL = "reminders", PREFS = "reminders";
    static final String FIRE = "pt.afonso.tracker.REMINDER_FIRE", LATER = "pt.afonso.tracker.REMINDER_LATER", GIVE = "pt.afonso.tracker.REMINDER_GIVE";
    static final String EXTRA_KEY = "reminder_key", EXTRA_GIVE = "reminder_give";
    static final int NOTIF_ID = 7401, REQ_FIRE = 7402;
    static final long MIN = 60000L, LATER_MS = 10 * MIN;
    static final int MAX = 120;

    private Reminders() { }

    static SharedPreferences prefs(Context c) {
        return (Build.VERSION.SDK_INT >= 24 ? c.createDeviceProtectedStorageContext() : c).getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONArray array(SharedPreferences p, String name) {
        try { return new JSONArray(p.getString(name, "[]")); } catch (JSONException e) { return new JSONArray(); }
    }

    private static JSONObject object(SharedPreferences p, String name) {
        try { return new JSONObject(p.getString(name, "{}")); } catch (JSONException e) { return new JSONObject(); }
    }

    static boolean exact(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return Build.VERSION.SDK_INT < 31 || am != null && am.canScheduleExactAlarms();
    }

    static boolean enabled(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || !nm.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationChannel ch = nm.getNotificationChannel(CHANNEL);
        return ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    /** The hour on the wall ("2026-12-30T08:00") in the time zone the phone has now, or 0. */
    static long wall(String s) {
        if (s == null || s.isEmpty()) return 0;
        try {
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm", Locale.ROOT);
            return f.parse(s).getTime();
        } catch (ParseException e) {
            return 0;
        }
    }

    /**
     * What the page knows now, for one baby. in: {owner, owners: [babies on this phone], items: [{key, rem, at, wall?,
     * title, body, last?, lastAt?}] still to come, late: [keys past their time and not yet given], channel, give, later}.
     * A notification whose reminder is no longer late goes away (given, skipped, changed or deleted, also on the other phone).
     */
    static synchronized void set(Context c, JSONObject in) throws JSONException {
        SharedPreferences p = prefs(c);
        String owner = in.optString("owner", "");
        Set<String> owners = strings(in.optJSONArray("owners")), late = strings(in.optJSONArray("late"));
        owners.add(owner);
        JSONArray old = array(p, "items"), items = new JSONArray(), now = in.optJSONArray("items");
        JSONObject shown = object(p, "shown"), snooze = object(p, "snooze"), missed = new JSONObject();
        for (int i = 0; i < old.length(); i++) {
            JSONObject o = old.getJSONObject(i);
            String w = o.optString("owner", "");
            if (!w.equals(owner)) { if (owners.contains(w)) items.put(o); continue; }
            // its time came while the page was open and before the alarm: it still has to ring
            if (late.contains(o.optString("key")) && !shown.has(o.optString("key"))) missed.put(o.optString("key"), o);
        }
        for (int i = 0; now != null && i < now.length() && items.length() < MAX; i++) {
            JSONObject o = now.getJSONObject(i);
            if (o.optString("key").isEmpty() || o.optLong("at") <= 0) continue;
            items.put(new JSONObject().put("owner", owner).put("key", o.getString("key")).put("rem", o.optString("rem")).put("at", o.getLong("at"))
                .put("wall", o.optString("wall")).put("title", cut(o.optString("title"), 120)).put("body", cut(o.optString("body"), 160))
                .put("give", cut(o.optString("give"), 40)).put("last", cut(o.optString("last"), 120)).put("lastAt", o.optLong("lastAt")));
        }
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        for (String k : keys(shown)) {
            String w = shown.optJSONObject(k) == null ? "" : shown.getJSONObject(k).optString("owner", "");
            if (w.equals(owner) ? late.contains(k) : owners.contains(w)) continue;
            shown.remove(k); snooze.remove(k);
            if (nm != null) nm.cancel(k, NOTIF_ID);
        }
        for (String k : keys(snooze)) if (!shown.has(k)) snooze.remove(k);
        SharedPreferences.Editor e = p.edit().putString("items", items.toString()).putString("shown", shown.toString()).putString("snooze", snooze.toString());
        for (String k : new String[] { "channel", "give", "later" }) if (!in.optString(k).isEmpty()) e.putString(k, cut(in.getString(k), 60));
        e.commit();
        for (String k : keys(missed)) ring(c, p, missed.getJSONObject(k), false);
        arm(c);
    }

    /** The alarm for the next one. Without the permission for exact alarms Android chooses the moment, some minutes later. */
    static synchronized void arm(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SharedPreferences p = prefs(c);
        long next = Long.MAX_VALUE;
        JSONArray items = array(p, "items");
        for (int i = 0; i < items.length(); i++) if (items.optJSONObject(i) != null) next = Math.min(next, items.optJSONObject(i).optLong("at", Long.MAX_VALUE));
        JSONObject snooze = object(p, "snooze");
        for (String k : keys(snooze)) next = Math.min(next, snooze.optLong(k, Long.MAX_VALUE));
        PendingIntent pi = PendingIntent.getBroadcast(c, REQ_FIRE, new Intent(c, RemindersReceiver.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (next == Long.MAX_VALUE) { am.cancel(pi); return; }
        try {
            if (exact(c)) {
                if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); else am.setExact(AlarmManager.RTC_WAKEUP, next, pi);
                return;
            }
        } catch (SecurityException e) {
            // the permission was taken away at this very moment
        }
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); else am.set(AlarmManager.RTC_WAKEUP, next, pi);
    }

    /** Rings everything whose time has come. Of one reminder with several past (the phone was off), only the last. */
    static synchronized void due(Context c) {
        SharedPreferences p = prefs(c);
        long now = System.currentTimeMillis();
        JSONArray items = array(p, "items"), left = new JSONArray();
        Map<String, JSONObject> last = new HashMap<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject o = items.optJSONObject(i);
            if (o == null) continue;
            if (o.optLong("at") > now) { left.put(o); continue; }
            String r = o.optString("owner") + "|" + o.optString("rem");
            if (!last.containsKey(r) || last.get(r).optLong("at") < o.optLong("at")) last.put(r, o);
        }
        p.edit().putString("items", left.toString()).commit();
        for (JSONObject o : last.values()) ring(c, p, o, false);
        JSONObject snooze = object(p, "snooze"), shown = object(p, "shown");
        for (String k : keys(snooze)) {
            if (snooze.optLong(k) > now) continue;
            snooze.remove(k);
            p.edit().putString("snooze", snooze.toString()).commit();
            if (shown.optJSONObject(k) != null) ring(c, p, shown.optJSONObject(k), true);
        }
        arm(c);
    }

    /** "In 10 minutes": the notification goes away and comes back, also with the app closed. */
    static synchronized void later(Context c, String key) {
        SharedPreferences p = prefs(c);
        if (key == null || !object(p, "shown").has(key)) return;
        JSONObject snooze = object(p, "snooze");
        try { snooze.put(key, System.currentTimeMillis() + LATER_MS); } catch (JSONException e) { return; }
        p.edit().putString("snooze", snooze.toString()).commit();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(key, NOTIF_ID);
        arm(c);
    }

    /** The phone is in another time zone: "at 8" is 8 o'clock here. Every X hours stays as it was. */
    static synchronized void zone(Context c) {
        SharedPreferences p = prefs(c);
        JSONArray items = array(p, "items");
        for (int i = 0; i < items.length(); i++) {
            JSONObject o = items.optJSONObject(i);
            long t = o == null ? 0 : wall(o.optString("wall"));
            if (t > 0) try { o.put("at", t); } catch (JSONException e) { /* stays */ }
        }
        p.edit().putString("items", items.toString()).commit();
        due(c);
    }

    /** After a restart or an update the notifications are gone: the ones not given yet come back, without sound. */
    static synchronized void again(Context c) {
        SharedPreferences p = prefs(c);
        JSONObject shown = object(p, "shown"), snooze = object(p, "snooze");
        for (String k : keys(shown)) if (!snooze.has(k) && shown.optJSONObject(k) != null) post(c, p, shown.optJSONObject(k), true);
        due(c);
    }

    private static void ring(Context c, SharedPreferences p, JSONObject o, boolean second) {
        JSONObject shown = object(p, "shown");
        JSONArray log = array(p, "log"), keep = new JSONArray();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try {
            // an earlier one of the same reminder gives its place to this one
            for (String k : keys(shown)) {
                JSONObject x = shown.optJSONObject(k);
                if (x == null || k.equals(o.optString("key")) || !x.optString("rem").equals(o.optString("rem")) || !x.optString("owner").equals(o.optString("owner"))) continue;
                shown.remove(k);
                if (nm != null) nm.cancel(k, NOTIF_ID);
            }
            shown.put(o.getString("key"), o);
            for (int i = Math.max(0, log.length() - 19); i < log.length(); i++) keep.put(log.get(i));
            keep.put(new JSONObject().put("key", o.getString("key")).put("at", o.optLong("at")).put("rang", System.currentTimeMillis()).put("again", second).put("exact", exact(c)));
        } catch (JSONException e) {
            return;
        }
        p.edit().putString("shown", shown.toString()).putString("log", keep.toString()).commit();
        post(c, p, o, false);
    }

    @SuppressWarnings("deprecation")
    private static void post(Context c, SharedPreferences p, JSONObject o, boolean silent) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || !nm.areNotificationsEnabled()) return;
        String name = p.getString("channel", "Reminders"), key = o.optString("key");
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, name, NotificationManager.IMPORTANCE_HIGH);
            ch.enableVibration(true);
            nm.createNotificationChannel(ch); // already there: only the name changes, what the person chose stays
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_baby).setContentTitle(o.optString("title")).setContentText(text(o, " · ")).setStyle(new Notification.BigTextStyle().bigText(text(o, "\n"))).setWhen(o.optLong("at")).setShowWhen(true)
            .setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(false).setContentIntent(open(c, o, false));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH).setDefaults(silent ? 0 : Notification.DEFAULT_ALL);
        else if (silent) b.setGroup("silent").setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY);
        Icon ic = Icon.createWithResource(c, R.drawable.ic_stat_baby);
        b.addAction(new Notification.Action.Builder(ic, o.optString("give").isEmpty() ? p.getString("give", "✓") : o.optString("give"), open(c, o, true)).build());
        Intent l = new Intent(c, RemindersReceiver.class).setAction(LATER).setData(Uri.fromParts("reminder", key, null)).putExtra(EXTRA_KEY, key);
        b.addAction(new Notification.Action.Builder(ic, p.getString("later", "+10"), PendingIntent.getBroadcast(c, 0, l, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
        try { nm.notify(key, NOTIF_ID, b.build()); } catch (SecurityException e) { /* notifications were turned off in the meantime */ }
    }

    /**
     * The dose and the hour, and then the last dose this phone knows of: "Última: 10:05, há 1h 55m". The page writes the
     * sentence, with \\u0001 where the time goes; how long ago it was is worked out now, also after "In 10 minutes". It never
     * says whether another one can be given.
     */
    private static String text(JSONObject o, String between) {
        String body = o.optString("body"), last = o.optString("last");
        long ago = Math.max(0, (System.currentTimeMillis() - o.optLong("lastAt")) / MIN), h = ago / 60;
        last = last.replace("\u0001", h > 0 ? h + "h " + (ago % 60 < 10 ? "0" : "") + ago % 60 + "m" : ago + "m");
        return last.isEmpty() ? body : body.isEmpty() ? last : body + between + last;
    }

    /** Opens the app; with give, on the dose of this reminder, still to be confirmed. */
    private static PendingIntent open(Context c, JSONObject o, boolean give) {
        String key = o.optString("key");
        Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).setAction(give ? GIVE : Intent.ACTION_MAIN);
        if (give) i.setData(Uri.fromParts("reminder", key, null)).putExtra(EXTRA_GIVE, o.optString("owner") + "|" + o.optString("rem") + "|" + key);
        else i.addCategory(Intent.CATEGORY_LAUNCHER);
        return PendingIntent.getActivity(c, give ? 7403 : 900, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static String cut(String s, int n) {
        return s == null ? "" : s.length() > n ? s.substring(0, n) : s;
    }

    private static Set<String> strings(JSONArray a) {
        Set<String> s = new HashSet<>();
        for (int i = 0; a != null && i < a.length(); i++) s.add(a.optString(i));
        return s;
    }

    /** A copy, so that entries can be removed on the way. */
    private static Set<String> keys(JSONObject o) {
        Set<String> s = new HashSet<>();
        for (Iterator<String> i = o.keys(); i.hasNext(); ) s.add(i.next());
        return s;
    }
}
