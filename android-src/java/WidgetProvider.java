package pt.afonso.tracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** Home-screen widget: four one-tap buttons, each opens the app, which logs the event and shows Undo; and a microphone, that opens the app already listening. */
public class WidgetProvider extends AppWidgetProvider {
    private static final String[] ACTIONS = { "wet", "dirty", "repbottle", "sleep", "mic" };
    private static final int[] BUTTONS = { R.id.w_wet, R.id.w_dirty, R.id.w_bottle, R.id.w_sleep, R.id.w_mic };

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget);
            for (int k = 0; k < ACTIONS.length; k++) {
                Intent intent = new Intent(context, MainActivity.class);
                intent.setAction("pt.afonso.tracker.WIDGET_" + ACTIONS[k]);
                intent.putExtra(MainActivity.EXTRA_ACTION, ACTIONS[k]);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                PendingIntent pending = PendingIntent.getActivity(context, k, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                views.setOnClickPendingIntent(BUTTONS[k], pending);
            }
            manager.updateAppWidget(id, views);
        }
    }
}
