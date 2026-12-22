package org.chama.app;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Ponte JS → widget: o app (app.js, pushWidget) manda um resumo em JSON a cada mudança. */
@CapacitorPlugin(name = "ChamaWidget")
public class ChamaWidgetPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data", "");
        getContext().getSharedPreferences(ChamaWidgetProvider.PREFS, Context.MODE_PRIVATE)
            .edit().putString("data", data).apply();
        ChamaWidgetProvider.refreshAll(getContext());
        call.resolve();
    }
}
