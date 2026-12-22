package org.chama.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Widget da tela inicial: foguinho na cor da fase, dias sem o vício, próxima meta e economia.
 * Calcula os dias a partir da data salva, então continua certo mesmo sem abrir o app.
 */
public class ChamaWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "chama_widget";
    private static final long DAY = 86_400_000L;

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, ChamaWidgetProvider.class));
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    static RemoteViews build(Context context) {
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_chama);
        Intent open = new Intent(context, MainActivity.class);
        v.setOnClickPendingIntent(R.id.widget_root,
            PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

        String raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "");
        try {
            JSONObject d = new JSONObject(raw);
            long now = System.currentTimeMillis();
            long days = Math.max(0, (now - d.getLong("start")) / DAY);

            // Fase do fogo: a última cujo mínimo de dias já foi alcançado.
            JSONArray stages = d.getJSONArray("stages");
            JSONArray stage = stages.getJSONArray(0);
            for (int i = 0; i < stages.length(); i++) {
                if (days >= stages.getJSONArray(i).getLong(0)) stage = stages.getJSONArray(i);
            }
            v.setInt(R.id.flame_outer, "setColorFilter", Color.parseColor(stage.getString(2)));
            v.setInt(R.id.flame_inner, "setColorFilter", Color.parseColor(stage.getString(3)));

            v.setTextViewText(R.id.days, String.valueOf(days));
            v.setTextViewText(R.id.label, (days == 1 ? "dia sem " : "dias sem ") + d.getString("inf"));
            v.setTextViewText(R.id.stage, stage.getString(1));

            JSONArray goals = d.getJSONArray("goals");
            String next = "Você passou de 1 ano! 🏆";
            for (int i = 0; i < goals.length(); i++) {
                long g = goals.getLong(i);
                if (g > days) { next = "Próxima meta: " + g + " dias · faltam " + (g - days); break; }
            }
            v.setTextViewText(R.id.next, next);

            double money = Math.max(0, (now - d.getLong("startedAt")) / (double) DAY * d.getDouble("perDay") - d.getDouble("used"));
            v.setTextViewText(R.id.money, NumberFormat.getCurrencyInstance(new Locale("pt", "BR")).format(money) + " economizados");
        } catch (Exception e) {
            // Sem dados ainda (app nunca aberto) ou JSON inválido.
            v.setTextViewText(R.id.days, "🔥");
            v.setTextViewText(R.id.label, "Abra o Chama para começar");
            v.setTextViewText(R.id.stage, "");
            v.setTextViewText(R.id.next, "");
            v.setTextViewText(R.id.money, "");
        }
        return v;
    }
}
