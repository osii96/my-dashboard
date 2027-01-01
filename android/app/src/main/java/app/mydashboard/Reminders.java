package app.mydashboard;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Shows the reminders the app worked out, at their time. The list stays on this phone. */
public class Reminders extends BroadcastReceiver {
    static void channel(Context c) {
        NotificationChannel n = new NotificationChannel("r", c.getString(R.string.channel), NotificationManager.IMPORTANCE_DEFAULT);
        n.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        c.getSystemService(NotificationManager.class).createNotificationChannel(n);
    }
    static void plan(Context c, String j) {
        try { new JSONArray(j); } catch (Exception e) { return; }
        c.getSharedPreferences("rem", 0).edit().putString("j", j).apply();
        next(c);
    }
    private static synchronized void next(Context c) {
        PendingIntent p = PendingIntent.getBroadcast(c, 2, new Intent(c, Reminders.class).setAction("show"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager m = c.getSystemService(AlarmManager.class); m.cancel(p);
        SharedPreferences s = c.getSharedPreferences("rem", 0); long done = s.getLong("done", 0), best = Long.MAX_VALUE;
        try { JSONArray a = new JSONArray(s.getString("j", "[]")); for (int i = 0; i < a.length(); i++) { long t = a.getJSONObject(i).getLong("t"); if (t > done && t < best) best = t; } } catch (Exception e) { return; }
        if (best == Long.MAX_VALUE) return;
        long at = Math.max(best, System.currentTimeMillis() + 500);
        if (android.os.Build.VERSION.SDK_INT < 31 || m.canScheduleExactAlarms()) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
    }
    @Override public void onReceive(Context c, Intent i) {
        channel(c);
        SharedPreferences s = c.getSharedPreferences("rem", 0); long now = System.currentTimeMillis(), done = Math.min(now, s.getLong("done", 0));
        try {
            JSONArray a = new JSONArray(s.getString("j", "[]"));
            for (int k = 0; k < a.length(); k++) {
                JSONObject o = a.getJSONObject(k); long t = o.getLong("t");
                /* missed by more than 45 minutes, as when the phone was off: let it go */
                if (t > done && t <= now && now - t < 2700000 && !MainActivity.showing) show(c, o.optString("k"), o.optString("x"));
            }
        } catch (Exception e) { /* nothing planned */ }
        s.edit().putLong("done", now).apply();
        next(c); Widget.all(c);
    }
    private static String name(String k) {
        switch (k) { case "water": return "Water"; case "diary": return "Diary"; case "gym": return "Workout"; case "bill": return "Bills"; case "weigh": return "Weigh-in"; case "save": return "Payday"; default: return "My dashboard"; }
    }
    private static void show(Context c, String k, String x) {
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        /* on the lock screen only the app's name shows, never the amount or the words */
        Notification hid = new Notification.Builder(c, "r").setSmallIcon(R.drawable.ic_note).setContentTitle("A reminder").setColor(0xFF0F6A5B).build();
        Notification n = new Notification.Builder(c, "r").setSmallIcon(R.drawable.ic_note).setContentTitle(name(k)).setContentText(x).setStyle(new Notification.BigTextStyle().bigText(x)).setColor(0xFF0F6A5B)
            .setContentIntent(open).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(hid).setTimeoutAfter(4 * 3600000L).build();
        c.getSystemService(NotificationManager.class).notify(k.hashCode(), n);
    }
}
