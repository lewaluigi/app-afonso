package pt.afonso.tracker;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;
import java.util.regex.Pattern;

/** Hands the family invite that arrived from the browser («Abrir na app», see InviteActivity) to the page, once.
 *  The code is the key of the family: it lives only in memory, it is forgotten as soon as the page takes it, and nothing
 *  here writes it to the log, to a file or to an error message. */
@CapacitorPlugin(name = "Invite")
public class InvitePlugin extends Plugin {
    private static final Pattern CODE = Pattern.compile("AF2\\.[\\w-]{40,50}|AV2\\.[0-9a-f]{40}\\.[\\w-]{43}");
    private static String pending = null;
    private static WeakReference<InvitePlugin> live = new WeakReference<>(null);

    @Override
    public void load() {
        synchronized (InvitePlugin.class) { live = new WeakReference<>(this); }
    }

    /** Called by InviteActivity. False when it is not an invite of this app. */
    static boolean offer(String code) {
        if (code == null || code.length() > 120 || !CODE.matcher(code).matches()) return false;
        InvitePlugin p;
        synchronized (InvitePlugin.class) { pending = code; p = live.get(); }
        if (p != null) p.notifyListeners("invite", new JSObject()); // only says that there is one
        return true;
    }

    /** {code} the first time, {} afterwards. The page asks the person before joining anything. */
    @PluginMethod
    public void take(PluginCall call) {
        String c;
        synchronized (InvitePlugin.class) { c = pending; pending = null; }
        JSObject r = new JSObject();
        if (c != null) r.put("code", c);
        call.resolve(r);
    }
}
