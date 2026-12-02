package pt.afonso.tracker;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Bridge between the web app and the lock-screen card. */
@CapacitorPlugin(name = "LockCard")
public class LockCardPlugin extends Plugin {
    // call.getLong only accepts values stored as Long, but small numbers from JavaScript arrive as
    // Integer (and others as Double), so read any number.
    static long number(PluginCall call, String name) {
        Object v = call.getData() == null ? null : call.getData().opt(name);
        return v instanceof Number ? ((Number) v).longValue() : 0;
    }

    @PluginMethod
    public void show(PluginCall call) {
        String card = call.getString("card");
        try {
            boolean shown = LockCard.show(getContext(), card, number(call, "seen"));
            JSObject r = new JSObject();
            r.put("shown", shown);
            r.put("enabled", LockCard.enabled(getContext()));
            call.resolve(r);
        } catch (IllegalArgumentException e) {
            call.reject("Invalid card");
        } catch (Exception e) {
            call.reject("Could not show the card", e);
        }
    }

    @PluginMethod
    public void hide(PluginCall call) {
        LockCard.hide(getContext());
        call.resolve();
    }

    @PluginMethod
    public void pending(PluginCall call) {
        JSObject r = new JSObject();
        r.put("items", LockCard.pending(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void ack(PluginCall call) {
        LockCard.ack(getContext(), number(call, "upTo"));
        call.resolve();
    }
}
