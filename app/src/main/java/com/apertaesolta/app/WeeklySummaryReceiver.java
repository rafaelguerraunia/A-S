package com.apertaesolta.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/** Mostra a notificação de resumo semanal (domingo à noite). */
public class WeeklySummaryReceiver extends BroadcastReceiver {

    private static final String CHANNEL_ID = "resumo";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        SharedPreferences p =
                ctx.getSharedPreferences(NativeBridge.PREFS, Context.MODE_PRIVATE);
        if (!p.getBoolean(NativeBridge.KEY_WEEKLY_ENABLED, false)) return;

        String title = p.getString(NativeBridge.KEY_WEEKLY_TITLE,
                ctx.getString(R.string.weekly_default_title));
        String text = p.getString(NativeBridge.KEY_WEEKLY_TEXT,
                ctx.getString(R.string.weekly_default_text));

        NotificationManager nm =
                (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        NotificationChannel channel = new NotificationChannel(CHANNEL_ID,
                ctx.getString(R.string.weekly_channel),
                NotificationManager.IMPORTANCE_DEFAULT);
        nm.createNotificationChannel(channel);

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent content = PendingIntent.getActivity(ctx, 1, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification notif = new Notification.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(content)
                .setAutoCancel(true)
                .build();

        try {
            nm.notify(3, notif);
        } catch (SecurityException ignored) {
        }
    }
}
