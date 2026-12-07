package pt.afonso.tracker;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Automatic backup copies in a folder the person chooses (Storage Access Framework): no Google account and no
 * permission to read the phone's storage. The page encrypts each copy before it gets here; this plugin only keeps
 * the folder and writes, lists, reads and deletes files whose names start with the app's prefix.
 * - pick: Android's folder chooser; the permission is kept (takePersistableUriPermission).
 * - status: whether the chosen folder can still be written (the person can revoke it, or delete the folder).
 * - write / list / read / remove: files in that folder, by name, never outside it.
 */
@CapacitorPlugin(name = "BackupFolder")
public class BackupFolderPlugin extends Plugin {
    private static final String PREFS = "backupFolder", KEY = "tree", PREFIX = "bebe-copia-";

    private SharedPreferences prefs() { return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    private Uri tree() { String s = prefs().getString(KEY, null); return s == null ? null : Uri.parse(s); }

    private boolean canWrite(Uri t) {
        if (t == null) return false;
        for (UriPermission p : getContext().getContentResolver().getPersistedUriPermissions())
            if (p.getUri().equals(t) && p.isWritePermission()) return true;
        return false;
    }

    private static boolean ownName(String n) { return n != null && n.startsWith(PREFIX) && n.endsWith(".json") && !n.contains("/") && n.length() < 120; }

    private String folderName(Uri t) {
        try (Cursor c = getContext().getContentResolver().query(DocumentsContract.buildDocumentUriUsingTree(t, DocumentsContract.getTreeDocumentId(t)), new String[] { DocumentsContract.Document.COLUMN_DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception e) { }
        return "";
    }

    @PluginMethod
    public void pick(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
        startActivityForResult(call, i, "picked");
    }

    @ActivityCallback
    private void picked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) { call.reject("cancelled"); return; }
        Uri t = data.getData();
        try {
            getContext().getContentResolver().takePersistableUriPermission(t, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (Exception e) { call.reject("no-access"); return; }
        Uri old = tree();
        if (old != null && !old.equals(t)) try { getContext().getContentResolver().releasePersistableUriPermission(old, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception e) { }
        prefs().edit().putString(KEY, t.toString()).apply();
        JSObject r = new JSObject(); r.put("ok", true); r.put("name", folderName(t)); call.resolve(r);
    }

    @PluginMethod
    public void status(PluginCall call) {
        Uri t = tree(); JSObject r = new JSObject();
        r.put("chosen", t != null);
        boolean ok = canWrite(t) && findChildren(t) != null;
        r.put("ok", ok);
        if (t != null) r.put("name", folderName(t));
        call.resolve(r);
    }

    @PluginMethod
    public void forget(PluginCall call) {
        Uri t = tree();
        if (t != null) try { getContext().getContentResolver().releasePersistableUriPermission(t, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception e) { }
        prefs().edit().remove(KEY).apply();
        call.resolve();
    }

    /** name -> document id of the app's own files in the folder; null when the folder cannot be read */
    private java.util.LinkedHashMap<String, String[]> findChildren(Uri t) {
        if (t == null) return null;
        java.util.LinkedHashMap<String, String[]> out = new java.util.LinkedHashMap<>();
        Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(t, DocumentsContract.getTreeDocumentId(t));
        try (Cursor c = getContext().getContentResolver().query(kids, new String[] { DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_SIZE, DocumentsContract.Document.COLUMN_LAST_MODIFIED }, null, null, null)) {
            if (c == null) return null;
            while (c.moveToNext()) { String n = c.getString(1); if (ownName(n)) out.put(n, new String[] { c.getString(0), String.valueOf(c.getLong(2)), String.valueOf(c.getLong(3)) }); }
        } catch (Exception e) { return null; }
        return out;
    }

    private Uri ready(PluginCall call) {
        Uri t = tree();
        if (t == null) { call.reject("no-folder"); return null; }
        if (!canWrite(t)) { call.reject("no-access"); return null; }
        return t;
    }

    @PluginMethod
    public void write(PluginCall call) {
        String name = call.getString("name"), data = call.getString("data");
        if (!ownName(name) || data == null) { call.reject("bad-name"); return; }
        Uri t = ready(call); if (t == null) return;
        ContentResolver cr = getContext().getContentResolver();
        java.util.LinkedHashMap<String, String[]> kids = findChildren(t);
        if (kids == null) { call.reject("no-access"); return; }
        try {
            Uri doc;
            if (kids.containsKey(name)) doc = DocumentsContract.buildDocumentUriUsingTree(t, kids.get(name)[0]);
            else doc = DocumentsContract.createDocument(cr, DocumentsContract.buildDocumentUriUsingTree(t, DocumentsContract.getTreeDocumentId(t)), "application/json", name);
            if (doc == null) { call.reject("no-access"); return; }
            try (OutputStream os = cr.openOutputStream(doc, "wt")) {
                if (os == null) { call.reject("no-access"); return; }
                os.write(data.getBytes(StandardCharsets.UTF_8));
            }
            JSObject r = new JSObject(); r.put("ok", true); call.resolve(r);
        } catch (SecurityException e) { call.reject("no-access"); }
        catch (Exception e) { call.reject("write-failed: " + e.getClass().getSimpleName()); }
    }

    @PluginMethod
    public void list(PluginCall call) {
        Uri t = ready(call); if (t == null) return;
        java.util.LinkedHashMap<String, String[]> kids = findChildren(t);
        if (kids == null) { call.reject("no-access"); return; }
        JSArray a = new JSArray();
        for (java.util.Map.Entry<String, String[]> e : kids.entrySet()) { JSObject o = new JSObject(); o.put("name", e.getKey()); o.put("size", Long.parseLong(e.getValue()[1])); o.put("modified", Long.parseLong(e.getValue()[2])); a.put(o); }
        JSObject r = new JSObject(); r.put("files", a); call.resolve(r);
    }

    @PluginMethod
    public void read(PluginCall call) {
        String name = call.getString("name");
        if (!ownName(name)) { call.reject("bad-name"); return; }
        Uri t = ready(call); if (t == null) return;
        java.util.LinkedHashMap<String, String[]> kids = findChildren(t);
        if (kids == null) { call.reject("no-access"); return; }
        if (!kids.containsKey(name)) { call.reject("not-found"); return; }
        try (InputStream is = getContext().getContentResolver().openInputStream(DocumentsContract.buildDocumentUriUsingTree(t, kids.get(name)[0]))) {
            if (is == null) { call.reject("no-access"); return; }
            ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[16384]; int n; long total = 0;
            while ((n = is.read(buf)) > 0) { total += n; if (total > 64L * 1024 * 1024) { call.reject("too-big"); return; } b.write(buf, 0, n); }
            JSObject r = new JSObject(); r.put("data", new String(b.toByteArray(), StandardCharsets.UTF_8)); call.resolve(r);
        } catch (SecurityException e) { call.reject("no-access"); }
        catch (Exception e) { call.reject("read-failed: " + e.getClass().getSimpleName()); }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String name = call.getString("name");
        if (!ownName(name)) { call.reject("bad-name"); return; }
        Uri t = ready(call); if (t == null) return;
        java.util.LinkedHashMap<String, String[]> kids = findChildren(t);
        if (kids == null) { call.reject("no-access"); return; }
        if (!kids.containsKey(name)) { call.resolve(); return; }
        try { DocumentsContract.deleteDocument(getContext().getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(t, kids.get(name)[0])); call.resolve(); }
        catch (Exception e) { call.reject("delete-failed: " + e.getClass().getSimpleName()); }
    }
}
