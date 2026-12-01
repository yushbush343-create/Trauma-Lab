package com.abyn.bloodylab;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.util.Arrays;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView web;

    private ValueCallback<Uri[]> chooser;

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
        // File inputs (the Mods tab's import) do nothing in a WebView unless the app opens a picker.
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*") // .js has no reliable MIME type
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, 1); }
                catch (Exception e) { chooser = null; cb.onReceiveValue(null); return false; }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    private void toastUi(String m) {
        runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_LONG).show());
    }

    // Folder mods: <app external files>/mods/*.js|*.css in filename order; mods-loader.js also runs mods imported in the Mods tab.
    private void loadMods() {
        JSONArray mods = new JSONArray();
        try {
            File dir = new File(getExternalFilesDir(null), "mods");
            File[] files = dir.listFiles((d, n) -> n.endsWith(".js") || n.endsWith(".css"));
            if (files == null) dir.mkdirs(); else Arrays.sort(files);
            if (files != null) for (File f : files) {
                byte[] bytes = new byte[(int) f.length()];
                try (DataInputStream in = new DataInputStream(new FileInputStream(f))) { in.readFully(bytes); }
                mods.put(new JSONArray().put(f.getName()).put(new String(bytes, "UTF-8")));
            }
            // Native weapons/rendering are bundled game source, separate from the optional user mod loader.
            String nativeCode = readAsset("native-game.js");
            String nativeLoad = "(function(){if(window.__nativeGameContentLoaded)return;var s=document.createElement('script');s.textContent=" + JSONObject.quote(nativeCode) + ";document.head.appendChild(s);})();";
            web.evaluateJavascript(nativeLoad + "window.__folderMods=" + mods + ";window.__builtin=[];" + readAsset("mods-loader.js"), null);
        } catch (Exception e) {
            toastUi("Mods not loaded: " + e);
        }
    }

    private String readAsset(String path) throws java.io.IOException {
        try (java.io.InputStream in = getAssets().open(path); java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream()) {
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            return out.toString("UTF-8");
        }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req != 1 || chooser == null) return;
        chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
        chooser = null;
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
