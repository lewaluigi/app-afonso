package pt.afonso.tracker;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Pure logic of the lock-screen card, without Android classes, so it can be tested on a computer.
 *
 * The web app sends a small state machine as JSON:
 * <pre>
 * { "channel": "...", "start": "idle",
 *   "timers": { "last": 1700000000000, "feed": 0, "sleep": 0 },
 *   "cards": { "idle": { "title": "...", "text": "...", "sub": "...", "chrono": "last",
 *                        "actions": [ { "id": "wet", "label": "Xixi", "done": "Xixi registado",
 *                                       "log": true, "go": "idle", "set": ["sleep"] } ] } } }
 * </pre>
 * "chrono" names the timer the counter starts from; "dismiss": true removes the notification while
 * that card is current. A tap writes the button to the queue (unless
 * "log" is false), sets the timers in "set" to the time of the tap and moves to the card "go".
 * So the phone can follow any number of taps while the app stays closed.
 */
public final class LockCardModel {
    public static final int MAX_ACTIONS = 3;
    public static final int MAX_CARDS = 64;
    public static final int MAX_QUEUE = 60;
    public static final long DOUBLE_TAP_MS = 1500;

    private LockCardModel() { }

    public static boolean validId(String id) {
        return id != null && id.matches("[a-z]{1,12}");
    }

    static String text(JSONObject o, String key, int max) {
        if (o == null) return "";
        Object v = o.opt(key);
        if (!(v instanceof String)) return "";
        String s = ((String) v).replaceAll("[\\p{Cntrl}&&[^\\n]]", "").trim();
        return s.length() > max ? s.substring(0, max) : s;
    }

    /** Checks a state machine sent by the web app and puts it on its first card. Null when it cannot be shown. */
    public static JSONObject parse(String json) {
        if (json == null || json.length() > 100000) return null;
        try {
            JSONObject o = new JSONObject(json);
            JSONObject cards = o.optJSONObject("cards");
            if (cards == null || cards.length() == 0 || cards.length() > MAX_CARDS) return null;
            for (Iterator<String> it = cards.keys(); it.hasNext(); ) {
                JSONObject c = cards.optJSONObject(it.next());
                if (c == null || text(c, "title", 80).isEmpty()) return null;
            }
            String start = o.optString("start", "");
            if (!cards.has(start)) return null;
            JSONObject timers = o.optJSONObject("timers");
            if (timers == null) o.put("timers", new JSONObject());
            else for (Iterator<String> it = timers.keys(); it.hasNext(); ) if (!(timers.opt(it.next()) instanceof Number)) return null;
            o.put("cur", start);
            o.put("note", "");
            return o;
        } catch (JSONException e) {
            return null;
        }
    }

    /** Restores a state saved by this class (already checked by parse). */
    public static JSONObject restore(String json) {
        if (json == null) return null;
        try {
            JSONObject o = new JSONObject(json);
            JSONObject cards = o.optJSONObject("cards");
            return cards != null && cards.optJSONObject(o.optString("cur", "")) != null ? o : null;
        } catch (JSONException e) {
            return null;
        }
    }

    public static JSONObject card(JSONObject state) {
        JSONObject cards = state == null ? null : state.optJSONObject("cards");
        return cards == null ? null : cards.optJSONObject(state.optString("cur", ""));
    }

    public static String title(JSONObject state) {
        return text(card(state), "title", 80);
    }

    /** The line under the title: what was just logged, or the card's own text. */
    public static String body(JSONObject state) {
        String note = text(state, "note", 120);
        return note.isEmpty() ? text(card(state), "text", 120) : note;
    }

    public static String sub(JSONObject state) {
        return text(card(state), "sub", 160);
    }

    /** True when the current card asks for no notification (for example, nothing is counting any more). */
    public static boolean dismissed(JSONObject state) {
        JSONObject c = card(state);
        return c != null && c.optBoolean("dismiss", false);
    }

    /** Start of the counter in ms, or 0 for no counter. */
    public static long chrono(JSONObject state) {
        String name = text(card(state), "chrono", 20);
        JSONObject timers = state == null ? null : state.optJSONObject("timers");
        if (name.isEmpty() || timers == null) return 0;
        long v = timers.optLong(name, 0);
        return v > 0 ? v : 0;
    }

    /** The buttons that can be shown: at most three, each with a valid id and a label. */
    public static JSONObject[] actions(JSONObject state) {
        JSONArray a = card(state) == null ? null : card(state).optJSONArray("actions");
        List<JSONObject> out = new ArrayList<>();
        if (a != null) for (int i = 0; i < a.length() && out.size() < MAX_ACTIONS; i++) {
            JSONObject x = a.optJSONObject(i);
            if (x != null && validId(x.optString("id", null)) && !text(x, "label", 24).isEmpty()) out.add(x);
        }
        return out.toArray(new JSONObject[0]);
    }

    public static JSONObject findAction(JSONObject state, String id) {
        for (JSONObject x : actions(state)) if (x.optString("id").equals(id)) return x;
        return null;
    }

    /** True when a tap on this button must be written to the queue for the app to log. */
    public static boolean logs(JSONObject action) {
        return action != null && action.optBoolean("log", true);
    }

    /**
     * The state after a tap on the button "id". timeLabel is the time of the tap, already formatted.
     * Returns null when the button is not on the current card: nothing changes then.
     */
    public static JSONObject afterTap(JSONObject state, String id, long now, String timeLabel) throws JSONException {
        JSONObject act = findAction(state, id);
        if (act == null) return null;
        JSONObject next = new JSONObject(state.toString());
        JSONArray set = act.optJSONArray("set");
        JSONObject timers = next.getJSONObject("timers");
        if (set != null) for (int i = 0; i < set.length(); i++) {
            String t = set.optString(i, "");
            if (t.matches("[a-z]{1,20}")) timers.put(t, now);
        }
        String go = act.optString("go", "");
        if (next.getJSONObject("cards").optJSONObject(go) != null) next.put("cur", go);
        String done = text(act, "done", 80);
        next.put("note", done.isEmpty() ? "" : done + " · " + timeLabel);
        return next;
    }

    /** Adds a tap to the queue. Returns the new queue, or null when it repeats the last tap by accident. */
    public static JSONArray enqueue(JSONArray queue, String id, long now, long n) throws JSONException {
        JSONArray q = queue == null ? new JSONArray() : queue;
        if (q.length() > 0) {
            JSONObject last = q.optJSONObject(q.length() - 1);
            if (last != null && id.equals(last.optString("a")) && Math.abs(now - last.optLong("ts")) < DOUBLE_TAP_MS) return null;
        }
        JSONObject item = new JSONObject();
        item.put("n", n);
        item.put("a", id);
        item.put("ts", now);
        JSONArray out = new JSONArray();
        for (int i = Math.max(0, q.length() + 1 - MAX_QUEUE); i < q.length(); i++) out.put(q.get(i));
        out.put(item);
        return out;
    }

    /** Removes the taps the app has already logged (n up to and including upTo). */
    public static JSONArray ack(JSONArray queue, long upTo) {
        JSONArray out = new JSONArray();
        if (queue != null) for (int i = 0; i < queue.length(); i++) {
            JSONObject x = queue.optJSONObject(i);
            if (x != null && x.optLong("n") > upTo) out.put(x);
        }
        return out;
    }

    public static long maxN(JSONArray queue) {
        long m = 0;
        if (queue != null) for (int i = 0; i < queue.length(); i++) {
            JSONObject x = queue.optJSONObject(i);
            if (x != null) m = Math.max(m, x.optLong("n"));
        }
        return m;
    }

    public static JSONArray parseQueue(String json) {
        if (json == null || json.isEmpty()) return new JSONArray();
        try {
            return new JSONArray(json);
        } catch (JSONException e) {
            return new JSONArray();
        }
    }
}
