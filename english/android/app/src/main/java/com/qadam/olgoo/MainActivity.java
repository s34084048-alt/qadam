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
import android.webkit.ValueCallback;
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
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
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
    private OfflineEars offline;
    private boolean serviceFailed; // the phone's recogniser did not answer: use the one in the app
    private int[] wanted; // a reminder that waits for the permission
    private TextToSpeech voice;
    private boolean voiceReady;
    private ValueCallback<Uri[]> chosen; // the page waits for a file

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
        offline = new OfflineEars(this, this::tell);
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
        web.setWebViewClient(new PageFiles());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                boolean mic = r.getResources().length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]) && HOST.equals(r.getOrigin().getHost());
                if (mic) withMic(() -> r.grant(r.getResources()), r::deny); else r.deny();
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { // a backup to read
                if (chosen != null) chosen.onReceiveValue(null);
                chosen = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 4); }
                catch (RuntimeException e) { chosen = null; cb.onReceiveValue(null); } // no file app
                return true;
            }
        });
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    private class PageFiles extends WebViewClient {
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
        @JavascriptInterface public boolean phoneListens() { return !serviceFailed && SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        /** With a grammar (a JSON list of sentences) always inside the app; free speech goes to the phone's service if it has one. */
        @JavascriptInterface public boolean micAllowed() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }
        @JavascriptInterface public void listen(int id, String lang, int max, String grammar) {
            runOnUiThread(() -> withMic(() -> { if (!grammar.isEmpty() || !phoneListens()) offline.start(id, grammar); else ears.start(id, lang, max); }, () -> { tell(id, "error", "not-allowed"); tell(id, "end", null); }));
        }
        @JavascriptInterface public void stopListening(int id) { runOnUiThread(() -> { ears.stop(id); offline.stop(id); }); }
        @JavascriptInterface public void abortListening(int id) { runOnUiThread(() -> { ears.abort(id); offline.abort(id); }); }
        @JavascriptInterface public void warmEars() { offline.warm(); }
        @JavascriptInterface public String reminder() { return Reminder.get(MainActivity.this); }
        @JavascriptInterface public void remindOff() { Reminder.off(MainActivity.this); }
        @JavascriptInterface public void remind(int hour, int minute) { runOnUiThread(() -> askToRemind(hour, minute)); }
        /** The system asks where to put the file, so no storage permission is needed. The answer goes to window.__saved. */
        @JavascriptInterface public void saveFile(String name, String text) {
            runOnUiThread(() -> {
                try (OutputStream out = new FileOutputStream(backup())) {
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE, name), 3);
                } catch (IOException | RuntimeException e) { saved(false); }
            });
        }
        @JavascriptInterface public void speak(int id, String text, float rate) {
            runOnUiThread(() -> {
                if (!voiceReady) { tell(id, "error", null); return; }
                voice.setSpeechRate(rate);
                if (voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(id)) != TextToSpeech.SUCCESS) tell(id, "error", null);
            });
        }
        @JavascriptInterface public void hush() { runOnUiThread(() -> { if (voiceReady) voice.stop(); }); }
    }

    /** Speech to text for free conversation. The service belongs to the phone (usually Google). Scoring uses OfflineEars. */
    private class Ears implements RecognitionListener {
        private SpeechRecognizer sr;
        private int id;

        void start(int newId, String lang, int max) {
            if (id != 0) abort(id);
            id = newId;
            if (sr != null) sr.destroy();
            try {
                sr = SpeechRecognizer.createSpeechRecognizer(MainActivity.this);
                sr.setRecognitionListener(this);
                sr.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                        .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, max)
                        .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                        .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName()));
            } catch (RuntimeException e) { serviceFailed = true; fail("no-speech"); } // "try again" now listens inside the app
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
                default: serviceFailed = true; fail("no-speech"); // "try again" now listens inside the app
            }
        }
    }

    private void tell(int id, String type, Object data) {
        String js = "window.__native&&__native(" + id + "," + JSONObject.quote(type) + "," + (data == null ? "null" : data instanceof String ? JSONObject.quote((String) data) : data.toString()) + ")";
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private void askToRemind(int hour, int minute) {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            wanted = new int[]{hour, minute};
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 2);
            return;
        }
        boolean ok = getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
        if (ok) Reminder.set(this, hour, minute);
        web.evaluateJavascript("window.__reminder&&__reminder(" + ok + ")", null);
    }

    private File backup() { return new File(getCacheDir(), "backup.txt"); } // survives if the phone closes this screen while the picker is open
    private void saved(boolean ok) { web.evaluateJavascript("window.__saved&&__saved(" + ok + ")", null); }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == 4 && chosen != null) { chosen.onReceiveValue(u == null ? null : new Uri[]{u}); chosen = null; }
        if (code != 3) return;
        boolean ok = false;
        if (u != null) try (InputStream in = new FileInputStream(backup()); OutputStream out = getContentResolver().openOutputStream(u, "wt")) {
            byte[] part = new byte[8192];
            for (int n; (n = in.read(part)) > 0; ) out.write(part, 0, n);
            ok = true;
        } catch (IOException | RuntimeException e) { /* told below */ }
        saved(ok);
    }

    private void withMic(Runnable yes, Runnable no) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { yes.run(); return; }
        granted.add(yes); refused.add(no);
        if (granted.size() == 1) requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 1);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code == 2) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED && wanted != null) askToRemind(wanted[0], wanted[1]);
            else web.evaluateJavascript("window.__reminder&&__reminder(false)", null);
            return;
        }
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
    protected void onDestroy() { ears.close(); offline.close(); voice.shutdown(); frame.removeView(web); web.destroy(); web = null; super.onDestroy(); }
}
