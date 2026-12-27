package com.qadam.olgoo;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.util.Calendar;
import java.util.Locale;

/** "Time to practise", once a day. Alarms are lost at a restart or an update, so those events set it again. */
public class Reminder extends BroadcastReceiver {
    private static final String TICK = "com.qadam.olgoo.TICK", CHANNEL = "daily", KEY = "minute";

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminder", Context.MODE_PRIVATE); }
    static String get(Context c) { int m = prefs(c).getInt(KEY, -1); return m < 0 ? "" : String.format(Locale.US, "%02d:%02d", m / 60, m % 60); }
    static void set(Context c, int hour, int minute) { prefs(c).edit().putInt(KEY, hour * 60 + minute).apply(); plan(c); }
    static void off(Context c) { prefs(c).edit().remove(KEY).apply(); c.getSystemService(AlarmManager.class).cancel(tick(c)); }

    private static PendingIntent tick(Context c) {
        return PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(TICK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void plan(Context c) {
        int m = prefs(c).getInt(KEY, -1);
        if (m < 0) return;
        Calendar at = Calendar.getInstance();
        at.set(Calendar.HOUR_OF_DAY, m / 60); at.set(Calendar.MINUTE, m % 60); at.set(Calendar.SECOND, 0); at.set(Calendar.MILLISECOND, 0);
        if (at.getTimeInMillis() <= System.currentTimeMillis()) at.add(Calendar.DAY_OF_YEAR, 1);
        AlarmManager all = c.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT < 31) all.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at.getTimeInMillis(), tick(c)); // an inexact alarm may come hours late there
        else all.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at.getTimeInMillis(), tick(c)); // exact needs a special permission; this comes within about an hour
    }

    @Override public void onReceive(Context c, Intent i) {
        if (TICK.equals(i.getAction()) && prefs(c).getInt(KEY, -1) >= 0) show(c);
        plan(c);
    }

    private static void show(Context c) {
        NotificationManager all = c.getSystemService(NotificationManager.class);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            all.createNotificationChannel(new NotificationChannel(CHANNEL, c.getString(R.string.reminder_channel), NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, CHANNEL);
        } else b = new Notification.Builder(c);
        PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        all.notify(1, b.setSmallIcon(R.drawable.ic_note).setContentTitle(c.getString(R.string.reminder_title)).setContentText(c.getString(R.string.reminder_text))
                .setContentIntent(open).setAutoCancel(true).build());
    }
}
