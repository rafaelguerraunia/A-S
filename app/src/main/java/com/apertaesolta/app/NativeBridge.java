package com.apertaesolta.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/** Ponte JS <-> Android exposta ao WebView como window.Native. */
public class NativeBridge {

    static final String PREFS = "apertaesolta";
    static final String KEY_REMINDER_HOUR = "reminder_hour";
    static final String KEY_REMINDER_MINUTE = "reminder_minute";
    static final String KEY_REMINDER_ENABLED = "reminder_enabled";
    static final String KEY_WEEKLY_ENABLED = "weekly_enabled";
    static final String KEY_WEEKLY_TITLE = "weekly_title";
    static final String KEY_WEEKLY_TEXT = "weekly_text";

    private final MainActivity activity;

    public NativeBridge(MainActivity activity) {
        this.activity = activity;
    }

    private SharedPreferences prefs() {
        return activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @JavascriptInterface
    public void speak(String text) {
        if (activity.isTtsReady() && text != null && !text.isEmpty()) {
            activity.getTts().speak(text, TextToSpeech.QUEUE_FLUSH, null, "fala");
        }
    }

    @JavascriptInterface
    public void stopSpeak() {
        if (activity.isTtsReady()) {
            activity.getTts().stop();
        }
    }

    /** Recebe um padrão CSV em ms, ex.: "120" ou "60,40,60". */
    @JavascriptInterface
    public void vibrate(String patternCsv) {
        try {
            Vibrator v = (Vibrator) activity.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator() || patternCsv == null) return;
            String[] parts = patternCsv.split(",");
            if (parts.length == 1) {
                v.vibrate(VibrationEffect.createOneShot(
                        Long.parseLong(parts[0].trim()), VibrationEffect.DEFAULT_AMPLITUDE));
            } else {
                // O formato de pattern do Android começa com um atraso; inserimos 0.
                long[] pattern = new long[parts.length + 1];
                pattern[0] = 0;
                for (int i = 0; i < parts.length; i++) {
                    pattern[i + 1] = Long.parseLong(parts[i].trim());
                }
                v.vibrate(VibrationEffect.createWaveform(pattern, -1));
            }
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void keepScreenOn(boolean on) {
        activity.runOnUiThread(() -> {
            if (on) {
                activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @JavascriptInterface
    public void setDailyReminder(int hour, int minute) {
        prefs().edit()
                .putInt(KEY_REMINDER_HOUR, hour)
                .putInt(KEY_REMINDER_MINUTE, minute)
                .putBoolean(KEY_REMINDER_ENABLED, true)
                .apply();
        ReminderScheduler.schedule(activity, hour, minute);
        if (Build.VERSION.SDK_INT >= 33
                && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            activity.runOnUiThread(() -> activity.requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1));
        }
    }

    @JavascriptInterface
    public void cancelDailyReminder() {
        prefs().edit().putBoolean(KEY_REMINDER_ENABLED, false).apply();
        ReminderScheduler.cancel(activity);
    }

    /** Retorna "HH:MM" se ativado, ou "" se desativado. */
    @JavascriptInterface
    public String getReminder() {
        SharedPreferences p = prefs();
        if (!p.getBoolean(KEY_REMINDER_ENABLED, false)) return "";
        return String.format(Locale.US, "%02d:%02d",
                p.getInt(KEY_REMINDER_HOUR, 20), p.getInt(KEY_REMINDER_MINUTE, 0));
    }

    /** Modo bolso: mantém a sessão viva (voz/vibração) com a tela desligada. */
    @JavascriptInterface
    public void startBlindMode() {
        try {
            activity.startForegroundService(
                    new Intent(activity, BlindModeService.class));
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void stopBlindMode() {
        try {
            activity.stopService(new Intent(activity, BlindModeService.class));
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void setWeeklySummary(boolean enabled) {
        prefs().edit().putBoolean(KEY_WEEKLY_ENABLED, enabled).apply();
        if (enabled) {
            ReminderScheduler.scheduleWeekly(activity);
            if (Build.VERSION.SDK_INT >= 33
                    && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                activity.runOnUiThread(() -> activity.requestPermissions(
                        new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1));
            }
        } else {
            ReminderScheduler.cancelWeekly(activity);
        }
    }

    /** Retorna "1" se o resumo semanal está ativo, "" caso contrário. */
    @JavascriptInterface
    public String getWeeklySummary() {
        return prefs().getBoolean(KEY_WEEKLY_ENABLED, false) ? "1" : "";
    }

    /** O JS compõe o texto do resumo; a notificação de domingo usa o último salvo. */
    @JavascriptInterface
    public void updateWeeklyStats(String title, String text) {
        prefs().edit()
                .putString(KEY_WEEKLY_TITLE, title)
                .putString(KEY_WEEKLY_TEXT, text)
                .apply();
    }

    @JavascriptInterface
    public void shareText(String subject, String text) {
        try {
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("text/plain");
            send.putExtra(Intent.EXTRA_SUBJECT, subject);
            send.putExtra(Intent.EXTRA_TEXT, text);
            activity.startActivity(Intent.createChooser(send, subject));
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void minimizeApp() {
        activity.runOnUiThread(() -> activity.moveTaskToBack(true));
    }

    @JavascriptInterface
    public String getAppVersion() {
        try {
            return activity.getPackageManager()
                    .getPackageInfo(activity.getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "";
        }
    }
}
