package pt.afonso.tracker;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The notification of a timer in progress (feed, sleep, tummy time), or the lock-screen card with the
 * time since the last feed, with up to three buttons that log without unlocking the phone. Taps wait in a queue that the
 * web app reads and logs when it opens; the card follows the taps meanwhile.
 */
public final class LockCard {
    static final String CHANNEL = "lockcard";
    static final int NOTIF_ID = 7301;
    static final String PREFS = "lockcard";
    static final String ACTION_TAP = "pt.afonso.tracker.LOCKCARD_TAP";
    static final String EXTRA_ID = "lockcard_id";

    private LockCard() { }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static boolean enabled(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    /** Shows a card sent by the app. Refused (false) while taps newer than "seen" are still waiting. */
    static synchronized boolean show(Context c, String json, long seen) {
        JSONObject state = LockCardModel.parse(json);
        if (state == null) throw new IllegalArgumentException("card");
        SharedPreferences p = prefs(c);
        if (LockCardModel.maxN(LockCardModel.parseQueue(p.getString("q", ""))) > seen) return false;
        // "owner" is the baby profile the card belongs to: the app only logs taps on its own card
        p.edit().putString("card", state.toString()).putString("owner", LockCardModel.text(state, "owner", 40)).putBoolean("on", true).commit();
        post(c, state);
        return true;
    }

    static synchronized void hide(Context c) {
        prefs(c).edit().putBoolean("on", false).remove("card").commit();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(NOTIF_ID);
    }

    /** The taps waiting, as {"epoch", "owner", "items": [{n, a, ts}]}. The epoch changes if the data was cleared. */
    static synchronized String pending(Context c) {
        SharedPreferences p = prefs(c);
        String epoch = p.getString("epoch", null);
        if (epoch == null) {
            epoch = java.util.UUID.randomUUID().toString();
            p.edit().putString("epoch", epoch).commit();
        }
        try {
            return new JSONObject().put("epoch", epoch).put("owner", p.getString("owner", "")).put("items", LockCardModel.parseQueue(p.getString("q", ""))).toString();
        } catch (org.json.JSONException e) {
            return "{}";
        }
    }

    static synchronized void ack(Context c, long upTo) {
        SharedPreferences p = prefs(c);
        p.edit().putString("q", LockCardModel.ack(LockCardModel.parseQueue(p.getString("q", "")), upTo).toString()).commit();
    }

    /** A button on the card was tapped. */
    static synchronized void onTap(Context c, String id) {
        if (!LockCardModel.validId(id)) return;
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("on", false)) return;
        JSONObject state = LockCardModel.restore(p.getString("card", null));
        if (state == null) return;
        try {
            long now = System.currentTimeMillis();
            JSONObject act = LockCardModel.findAction(state, id);
            if (act == null) return; // a button from an older card: ignore rather than log the wrong thing
            SharedPreferences.Editor e = p.edit();
            if (LockCardModel.logs(act)) {
                JSONArray q = LockCardModel.parseQueue(p.getString("q", ""));
                long n = Math.max(p.getLong("n", 0), LockCardModel.maxN(q)) + 1;
                JSONArray q2 = LockCardModel.enqueue(q, id, now, n);
                if (q2 == null) return; // the same button twice in a row by accident
                e.putString("q", q2.toString()).putLong("n", n);
            }
            JSONObject next = LockCardModel.afterTap(state, id, now, new SimpleDateFormat("HH:mm", Locale.ROOT).format(new Date(now)));
            if (next != null) {
                e.putString("card", next.toString());
                state = next;
            }
            e.commit();
            post(c, state);
        } catch (Exception ex) {
            // keep the card as it was
        }
    }

    private static void channel(Context c, JSONObject state) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        String name = LockCardModel.text(state, "channel", 40);
        NotificationChannel ch = nm.getNotificationChannel(CHANNEL);
        if (ch == null) {
            // Default importance so it shows on the lock screen, but with no sound or vibration.
            ch = new NotificationChannel(CHANNEL, name.isEmpty() ? "Lock screen" : name, NotificationManager.IMPORTANCE_DEFAULT);
            ch.setSound(null, null);
            ch.enableVibration(false);
            ch.enableLights(false);
            ch.setShowBadge(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        } else if (!name.isEmpty() && !name.contentEquals(ch.getName())) {
            ch.setName(name);
            nm.createNotificationChannel(ch);
        }
    }

    private static PendingIntent openApp(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN);
        i.addCategory(Intent.CATEGORY_LAUNCHER);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 900, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // The revision goes into the action so each version of the card has its own buttons: a late tap
    // on an older version carries the button the person saw, never the one now in the same place.
    private static PendingIntent tap(Context c, long rev, int slot, String id) {
        Intent i = new Intent(c, LockActionReceiver.class);
        i.setAction(ACTION_TAP + "_" + rev + "_" + slot);
        i.putExtra(EXTRA_ID, id);
        return PendingIntent.getBroadcast(c, 910 + slot, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @SuppressWarnings("deprecation")
    private static void post(Context c, JSONObject state) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (LockCardModel.dismissed(state)) {
            nm.cancel(NOTIF_ID);
            return;
        }
        if (!nm.areNotificationsEnabled()) return;
        channel(c, state);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_baby)
            .setContentTitle(LockCardModel.title(state))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setLocalOnly(true)
            .setShowWhen(false)
            .setCategory(Notification.CATEGORY_STATUS)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_DEFAULT).setSound(null).setVibrate(null);
        String text = LockCardModel.body(state), sub = LockCardModel.sub(state);
        if (!text.isEmpty()) b.setContentText(text);
        if (!sub.isEmpty()) b.setStyle(new Notification.BigTextStyle().bigText(text.isEmpty() ? sub : text + "\n" + sub));
        long base = LockCardModel.chrono(state);
        if (base > 0) b.setWhen(base).setShowWhen(true).setUsesChronometer(true);
        JSONObject[] acts = LockCardModel.actions(state);
        long rev = prefs(c).getLong("rev", 0) + 1;
        prefs(c).edit().putLong("rev", rev).commit();
        for (int k = 0; k < acts.length; k++) {
            String id = acts[k].optString("id");
            b.addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_stat_baby), LockCardModel.text(acts[k], "label", 24), tap(c, rev, k, id)).build());
        }
        try {
            nm.notify(NOTIF_ID, b.build());
        } catch (SecurityException e) {
            // notifications were turned off in the meantime
        }
    }
}
