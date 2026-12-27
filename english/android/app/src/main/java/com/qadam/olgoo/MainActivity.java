package com.qadam.olgoo;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Shows the web app from the APK's own files and lends it the phone's speech recogniser and voice (web/native.js). */
public class MainActivity extends Activity {
    // A secure address that exists only inside the app: the microphone and saved progress need https.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/pattern/index.html";
    private static final Map<String, String> TYPES = new HashMap<>();
    static {
        String[] t = {"html", "text/html", "js", "text/javascript", "css", "text/css", "webp", "image/webp", "png", "image/png", "svg", "image/svg+xml",
                "mp3", "audio/ogg" /* build_assets.py turns them into Opus */, "bin", "application/octet-stream", "woff2", "font/woff2", "webmanifest", "application/manifest+json"};
        for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]);
    }

    private FrameLayout frame;
    private WebView web;
    private final List<Runnable> granted = new ArrayList<>(), refused = new ArrayList<>();
    private Ears ears;
    private TextToSpeech voice;
    private boolean voiceReady;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true); // only builds for testing
        frame = new FrameLayout(this);
        frame.setOnApplyWindowInsetsListener((v, in) -> { // Android 15 draws behind the bars: keep the page between them
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(in);
        });
        if (Build.VERSION.SDK_INT < 30) frame.setFitsSystemWindows(true);
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 27 && getResources().getBoolean(R.bool.light)) // dark buttons on the light bar
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        ears = new Ears();
        voice = new TextToSpeech(getApplicationContext(), s -> {
            voiceReady = s == TextToSpeech.SUCCESS && voice != null && voice.setLanguage(Locale.US) >= TextToSpeech.LANG_AVAILABLE;
        });
        voice.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { tell(Integer.parseInt(id), "end", null); }
            @Override public void onError(String id) { tell(Integer.parseInt(id), "error", null); }
        });
        openPage(state);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"}) // only files from this APK are ever loaded
    private void openPage(Bundle state) {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.page));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString().replace("; wv)", ")")); // the page warns about browsers inside other apps
        web.addJavascriptInterface(new Bridge(), "QadamNative");
        web.setWebViewClient(new Files());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                boolean mic = r.getResources().length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]) && HOST.equals(r.getOrigin().getHost());
                if (mic) withMic(() -> r.grant(r.getResources()), r::deny); else r.deny();
            }
        });
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    private class Files extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null ? "" : u.getPath().substring(1);
            String ext = path.substring(path.lastIndexOf('.') + 1), type = TYPES.get(ext);
            Map<String, String> head = new HashMap<>();
            head.put("Cache-Control", "no-cache"); // an update of the app must not show old lessons
            if (type != null && "GET".equals(r.getMethod())) try {
                String text = type.startsWith("text/") || "js".equals(ext) ? "utf-8" : null;
                return new WebResourceResponse(type, text, 200, "OK", head, getAssets().open("www/" + path, AssetManager.ACCESS_RANDOM));
            } catch (IOException e) { /* not in the app */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", head, new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (HOST.equals(r.getUrl().getHost())) return false;
            if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException e) { /* no browser */ }
            return true;
        }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // the phone ran out of memory: open the page again
            frame.removeView(v); v.destroy(); openPage(null);
            return true;
        }
    }

    /** What native.js can call. These methods run on another thread. */
    private class Bridge {
        @JavascriptInterface public boolean canListen() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface public boolean micAllowed() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }
        @JavascriptInterface public void listen(int id, String lang, int max) {
            runOnUiThread(() -> withMic(() -> ears.start(id, lang, max), () -> { tell(id, "error", "not-allowed"); tell(id, "end", null); }));
        }
        @JavascriptInterface public void stopListening(int id) { runOnUiThread(() -> ears.stop(id)); }
        @JavascriptInterface public void abortListening(int id) { runOnUiThread(() -> ears.abort(id)); }
        @JavascriptInterface public void speak(int id, String text, float rate) {
            runOnUiThread(() -> {
                if (!voiceReady) { tell(id, "error", null); return; }
                voice.setSpeechRate(rate);
                if (voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(id)) != TextToSpeech.SUCCESS) tell(id, "error", null);
            });
        }
        @JavascriptInterface public void hush() { runOnUiThread(() -> { if (voiceReady) voice.stop(); }); }
    }

    /** Speech to text. The service belongs to the phone (usually Google); newer phones may also have one that works offline. */
    private class Ears implements RecognitionListener {
        private SpeechRecognizer sr;
        private int id;
        private boolean offline; // the online service failed once: use the one on the phone

        void start(int newId, String lang, int max) {
            if (id != 0) abort(id);
            id = newId;
            if (sr != null) sr.destroy();
            try {
                sr = offline && Build.VERSION.SDK_INT >= 31 ? SpeechRecognizer.createOnDeviceSpeechRecognizer(MainActivity.this) : SpeechRecognizer.createSpeechRecognizer(MainActivity.this);
                sr.setRecognitionListener(this);
                sr.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                        .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, max)
                        .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                        .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName()));
            } catch (RuntimeException e) { fail("service-not-allowed"); }
        }
        void stop(int which) { if (which == id && sr != null) sr.stopListening(); }
        void abort(int which) { if (which != id || id == 0) return; if (sr != null) sr.cancel(); fail("aborted"); }
        void close() { if (sr != null) sr.destroy(); sr = null; id = 0; }
        private void fail(String code) { int i = id; id = 0; if (i == 0) return; tell(i, "error", code); tell(i, "end", null); }

        @Override public void onReadyForSpeech(Bundle b) { if (id != 0) tell(id, "audiostart", null); }
        @Override public void onBeginningOfSpeech() { if (id != 0) tell(id, "speechstart", null); }
        @Override public void onRmsChanged(float v) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onEvent(int t, Bundle b) { }
        @Override public void onPartialResults(Bundle b) { send("partial", b); }
        @Override public void onResults(Bundle b) {
            if (id == 0) return;
            if (!send("final", b)) { fail("no-speech"); return; }
            int i = id; id = 0; tell(i, "end", null);
        }
        private boolean send(String type, Bundle b) {
            ArrayList<String> all = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (id == 0 || all == null || all.isEmpty() || all.get(0).trim().isEmpty()) return false;
            tell(id, type, new JSONArray(all));
            return true;
        }
        @Override public void onError(int e) {
            switch (e) {
                case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: fail("not-allowed"); break;
                case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: fail("no-speech"); break;
                case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: case SpeechRecognizer.ERROR_SERVER:
                    if (!offline && Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(MainActivity.this)) { offline = true; fail("no-speech"); } // "try again" now works offline
                    else fail("network");
                    break;
                default: fail("error-" + e); // the code reaches the report in the self-test page
            }
        }
    }

    private void tell(int id, String type, Object data) {
        String js = "window.__native&&__native(" + id + "," + JSONObject.quote(type) + "," + (data == null ? "null" : data instanceof String ? JSONObject.quote((String) data) : data.toString()) + ")";
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private void withMic(Runnable yes, Runnable no) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { yes.run(); return; }
        granted.add(yes); refused.add(no);
        if (granted.size() == 1) requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 1);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        List<Runnable> run = new ArrayList<>(results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED ? granted : refused);
        granted.clear(); refused.clear();
        for (Runnable r : run) r.run();
    }

    @Override
    public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onPause() { web.evaluateJavascript("hush();", null); super.onPause(); }

    @Override
    protected void onDestroy() { ears.close(); voice.shutdown(); frame.removeView(web); web.destroy(); web = null; super.onDestroy(); }
}
