package app.mydashboard;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Four numbers on the home screen, over your world. It reads only what the app last saved on this phone. */
public class Widget extends AppWidgetProvider {
    private static final int[][] C = {{R.id.a, R.id.av, R.id.al}, {R.id.b, R.id.bv, R.id.bl}, {R.id.c, R.id.cv, R.id.cl}, {R.id.d, R.id.dv, R.id.dl}};

    static void data(Context c, String j) {
        try { new JSONObject(j); } catch (Exception e) { return; }
        c.getSharedPreferences("widget", 0).edit().putString("j", j).apply();
        all(c);
    }
    static void all(Context c) { AppWidgetManager m = AppWidgetManager.getInstance(c); for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) one(c, m, id); }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) one(c, m, id); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { one(c, m, id); }

    private static void one(Context c, AppWidgetManager m, int id) {
        JSONObject j = read(c);
        if (Build.VERSION.SDK_INT >= 31) {
            Map<SizeF, RemoteViews> v = new HashMap<>();
            v.put(new SizeF(110, 40), view(c, j, R.layout.widget_row, 2)); v.put(new SizeF(230, 40), view(c, j, R.layout.widget_row, 4)); v.put(new SizeF(110, 100), view(c, j, R.layout.widget, 4));
            m.updateAppWidget(id, new RemoteViews(v));
        } else {
            Bundle o = m.getAppWidgetOptions(id); int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110), w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250);
            m.updateAppWidget(id, h < 100 ? view(c, j, R.layout.widget_row, w < 230 ? 2 : 4) : view(c, j, R.layout.widget, 4));
        }
        long mid = j == null ? 0 : j.optLong("mid");
        if (mid > System.currentTimeMillis()) /* a new day starts: show the fresh numbers */
            ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).set(AlarmManager.RTC, mid + 2000, PendingIntent.getBroadcast(c, 1, new Intent(c, Widget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, Widget.class))), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
    static JSONObject read(Context c) { try { return new JSONObject(c.getSharedPreferences("widget", 0).getString("j", "")); } catch (Exception e) { return null; } }

    static RemoteViews view(Context c, JSONObject j, int layout, int max) {
        RemoteViews v = new RemoteViews(c.getPackageName(), layout);
        JSONArray a = j == null ? null : j.optJSONArray("items"); int n = a == null ? 0 : Math.min(max, a.length());
        boolean next = j != null && System.currentTimeMillis() >= j.optLong("mid", Long.MAX_VALUE);
        v.setViewVisibility(R.id.empty, n == 0 ? View.VISIBLE : View.GONE);
        for (int i = 0; i < 4; i++) {
            JSONObject o = i < n ? a.optJSONObject(i) : null;
            v.setViewVisibility(C[i][0], o == null ? (layout == R.layout.widget && n > 0 ? View.INVISIBLE : View.GONE) : View.VISIBLE);
            if (o != null) { v.setTextViewText(C[i][1], o.optString(next ? "z" : "v")); v.setTextViewText(C[i][2], o.optString("l")); }
        }
        if (layout == R.layout.widget) v.setViewVisibility(R.id.r2, n > 2 ? View.VISIBLE : View.GONE);
        v.setImageViewResource(R.id.art, art(j == null ? "" : j.optString("bg"), j == null || j.optBoolean("night")));
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }
    private static int art(String s, boolean n) {
        switch (s) {
            case "reef": return n ? R.drawable.w_reef_night : R.drawable.w_reef_day;
            case "lake": return n ? R.drawable.w_lake_night : R.drawable.w_lake_day;
            case "kites": return n ? R.drawable.w_kites_night : R.drawable.w_kites_day;
            default: return n ? R.drawable.w_pond_night : R.drawable.w_pond_day;
        }
    }
}
