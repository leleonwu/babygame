package com.doudou.island;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

public class MainActivity extends Activity {
    private static final String DEFAULT_LOCAL_URL = "file:///android_asset/www/index.html";
    private WebView webView;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private long lastBackAt = 0L;
    private String entryUrl = DEFAULT_LOCAL_URL;
    private String allowedHost = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        loadEntryConfig();
        initNativeTts();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#fff9ee"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);              // 持久化保存 localStorage 关卡与积分进度
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);  // 配合服务端 Cache-Control 秒开且自动更新
        s.setTextZoom(100);                        // 避免平板系统字体缩放破坏界面比例
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);

        webView.addJavascriptInterface(new TtsBridge(), "AndroidTTS");
        webView.addJavascriptInterface(new AppBridge(), "AndroidApp");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                String scheme = uri.getScheme();
                if ("file".equals(scheme)) return false;
                if (allowedHost != null && allowedHost.equalsIgnoreCase(uri.getHost())) return false;
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    showOfflineRetry();
                }
            }
        });

        setContentView(webView);
        hideSystemBars();

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(entryUrl);
        }
    }

    private void loadEntryConfig() {
        try (InputStream is = getAssets().open("server.json")) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[1024];
            int n;
            while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
            JSONObject obj = new JSONObject(bos.toString(StandardCharsets.UTF_8.name()));
            String url = obj.optString("url", "").trim();
            if (url.startsWith("http://") || url.startsWith("https://")) {
                entryUrl = url;
                allowedHost = Uri.parse(url).getHost();
            }
        } catch (Throwable ignored) {
            // 无 server.json 时自动回退内置离线网页包
            entryUrl = DEFAULT_LOCAL_URL;
            allowedHost = null;
        }
    }

    private void showOfflineRetry() {
        String html = "<!doctype html><html lang='zh-CN'><head><meta charset='utf-8'>"
            + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            + "<style>body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;"
            + "justify-content:center;gap:18px;background:linear-gradient(#7fd3ff,#c9f0ff 55%,#fff3c4);"
            + "font-family:sans-serif;color:#3a2f5b;text-align:center;padding:24px;}"
            + ".icon{font-size:72px}h2{margin:0;font-size:26px}p{margin:0;font-size:17px;color:#5c4e7c}"
            + "button{font-size:20px;font-weight:800;padding:14px 36px;border:0;border-radius:99px;"
            + "background:#ff8a3d;color:#fff;box-shadow:0 5px 0 #d2641c;cursor:pointer}</style></head>"
            + "<body><div class='icon'>🦊</div><h2>暂时连不上学习岛啦</h2>"
            + "<p>请检查平板 Wi-Fi 是否连接，或稍等片刻再试</p>"
            + "<button onclick='window.AndroidApp.reload()'>重新连接</button></body></html>";
        webView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private class AppBridge {
        @JavascriptInterface
        public void reload() {
            if (webView != null) webView.post(() -> webView.loadUrl(entryUrl));
        }

        @JavascriptInterface
        public String getEntryUrl() {
            return entryUrl;
        }
    }

    private void initNativeTts() {
        try {
            tts = new TextToSpeech(this, status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    ttsReady = true;
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) {}
                        @Override public void onDone(String id) { notifyTtsDone(); }
                        @Override public void onError(String id) { notifyTtsDone(); }
                    });
                }
            });
        } catch (Throwable ignored) {
            ttsReady = false;
        }
    }

    private void notifyTtsDone() {
        if (webView == null) return;
        webView.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript("window.__onAndroidTtsDone && window.__onAndroidTtsDone();", null);
            }
        });
    }

    private class TtsBridge {
        @JavascriptInterface
        public boolean speak(String text, String lang, float rate) {
            if (!ttsReady || tts == null || text == null || text.isEmpty()) return false;
            try {
                Locale loc = (lang != null && lang.toLowerCase(Locale.ROOT).startsWith("en"))
                    ? Locale.US : Locale.SIMPLIFIED_CHINESE;
                int avail = tts.setLanguage(loc);
                if (avail == TextToSpeech.LANG_MISSING_DATA || avail == TextToSpeech.LANG_NOT_SUPPORTED) {
                    return false;
                }
                tts.setSpeechRate(Math.max(0.6f, Math.min(1.2f, rate)));
                tts.setPitch(1.05f);
                String uid = UUID.randomUUID().toString();
                int r = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, uid);
                return r == TextToSpeech.SUCCESS;
            } catch (Throwable ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public void stop() {
            try { if (tts != null) tts.stop(); } catch (Throwable ignored) {}
        }
    }

    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController ctrl = getWindow().getInsetsController();
            if (ctrl != null) {
                ctrl.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            View decor = getWindow().getDecorView();
            decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            );
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        try { if (tts != null) tts.stop(); } catch (Throwable ignored) {}
        if (webView != null) {
            webView.onPause();
            webView.pauseTimers();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.resumeTimers();
            webView.onResume();
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        long now = System.currentTimeMillis();
        if (now - lastBackAt < 2000L) {
            super.onBackPressed();
        } else {
            lastBackAt = now;
            Toast.makeText(this, "再按一次退出豆豆学习岛", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onDestroy() {
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
                tts = null;
            }
        } catch (Throwable ignored) {}
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
