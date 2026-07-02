package com.apertaesolta.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import java.util.Calendar;

/** Agenda a notificação diária de lembrete via AlarmManager. */
public final class ReminderScheduler {

    private ReminderScheduler() {
    }

    private static PendingIntent pendingIntent(Context ctx) {
        Intent intent = new Intent(ctx, ReminderReceiver.class);
        return PendingIntent.getBroadcast(ctx, 0, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static void schedule(Context ctx, int hour, int minute) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }

        am.setInexactRepeating(AlarmManager.RTC_WAKEUP,
                cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pendingIntent(ctx));
    }

    public static void cancel(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            am.cancel(pendingIntent(ctx));
        }
    }

    /** Reagenda a partir das preferências salvas (usado no boot). */
    public static void rescheduleFromPrefs(Context ctx) {
        android.content.SharedPreferences p =
                ctx.getSharedPreferences(NativeBridge.PREFS, Context.MODE_PRIVATE);
        if (p.getBoolean(NativeBridge.KEY_REMINDER_ENABLED, false)) {
            schedule(ctx,
                    p.getInt(NativeBridge.KEY_REMINDER_HOUR, 20),
                    p.getInt(NativeBridge.KEY_REMINDER_MINUTE, 0));
        }
        if (p.getBoolean(NativeBridge.KEY_WEEKLY_ENABLED, false)) {
            scheduleWeekly(ctx);
        }
    }

    private static PendingIntent weeklyPendingIntent(Context ctx) {
        Intent intent = new Intent(ctx, WeeklySummaryReceiver.class);
        return PendingIntent.getBroadcast(ctx, 1, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Resumo semanal: todo domingo às 19h. */
    public static void scheduleWeekly(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.DAY_OF_WEEK, Calendar.SUNDAY);
        cal.set(Calendar.HOUR_OF_DAY, 19);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 7);
        }

        am.setInexactRepeating(AlarmManager.RTC_WAKEUP,
                cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY * 7,
                weeklyPendingIntent(ctx));
    }

    public static void cancelWeekly(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            am.cancel(weeklyPendingIntent(ctx));
        }
    }
}
