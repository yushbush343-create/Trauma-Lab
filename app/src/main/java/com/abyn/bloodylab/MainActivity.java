package com.abyn.bloodylab;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.util.Arrays;
import org.json.JSONArray;

public class MainActivity extends Activity {
    private WebView web;

    // Runs every mod once the game has booted (window.__lab exists); a bad mod can't stop the others.
    private static final String RUNNER =
        "(function(mods){var n=0;(function go(){"
        + "if(!window.__lab&&n++<300)return setTimeout(go,100);"
        + "mods.forEach(function(m){try{"
        + "if(/\\.css$/.test(m[0])){var s=document.createElement('style');s.textContent=m[1];document.head.appendChild(s)}"
        + "else new Function('lab',m[1])(window.__lab)"
        + "}catch(e){AndroidMods.toast('Mod '+m[0]+': '+e)}})})()})(MODS);";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // game saves use localStorage
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void toast(String m) { toastUi(m); }
        }, "AndroidMods");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) { loadMods(); }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void toastUi(String m) {
        runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show());
    }

    // Mods live in <app external files>/mods/*.js|*.css, loaded in filename order.
    private void loadMods() {
        File dir = new File(getExternalFilesDir(null), "mods");
        File[] files = dir.listFiles((d, n) -> n.endsWith(".js") || n.endsWith(".css"));
        if (files == null) { dir.mkdirs(); return; }
        Arrays.sort(files);
        JSONArray mods = new JSONArray();
        try {
            for (File f : files) {
                byte[] bytes = new byte[(int) f.length()];
                try (DataInputStream in = new DataInputStream(new FileInputStream(f))) { in.readFully(bytes); }
                mods.put(new JSONArray().put(f.getName()).put(new String(bytes, "UTF-8")));
            }
        } catch (Exception e) {
            toastUi("Mods not loaded: " + e);
            return;
        }
        web.evaluateJavascript(RUNNER.replace("MODS", mods.toString()), null);
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
