package com.pranayama.guia;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Reagenda o lembrete diário após o aparelho reiniciar. */
public class BootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            ReminderScheduler.rescheduleFromPrefs(ctx);
        }
    }
}
