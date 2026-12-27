package com.qadam.olgoo;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.vosk.LibVosk;
import org.vosk.LogLevel;
import org.vosk.Model;
import org.vosk.Recognizer;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Speech to text inside the app (Vosk): no internet, no Google. With a grammar it only decides between the sentences it is given. */
class OfflineEars {
    interface Teller { void tell(int id, String type, Object data); }

    private static final String MODEL = "model-en-small-0.15"; // the folder in assets; a new model needs a new name
    private static final int RATE = 16000, LONGEST = 45; // seconds
    private final Context app;
    private final Teller out;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile Model model;
    private volatile int id; // the session that may still speak; 0: none
    private volatile boolean asked; // stop() was called: give the result

    OfflineEars(Context c, Teller t) { app = c.getApplicationContext(); out = t; }

    /** A speaking exercise is on the screen: get the model ready. Not at launch: it takes memory and slows the first page down. */
    void warm() { worker.execute(this::load); }

    private boolean load() {
        if (model != null) return true;
        try {
            LibVosk.setLogLevel(LogLevel.WARNINGS);
            File dir = new File(app.getNoBackupFilesDir(), MODEL), ready = new File(dir, "ready");
            if (!ready.exists()) { // the library reads files, not assets: unpack once
                copy(MODEL, dir);
                if (!ready.createNewFile()) throw new IOException("ready");
            }
            model = new Model(dir.getPath());
            return true;
        } catch (IOException | RuntimeException | LinkageError e) { return false; }
    }

    private void copy(String from, File to) throws IOException {
        AssetManager a = app.getAssets();
        String[] names = a.list(from);
        if (names != null && names.length > 0) {
            if (!to.isDirectory() && !to.mkdirs()) throw new IOException("mkdir " + to);
            for (String n : names) copy(from + "/" + n, new File(to, n));
            return;
        }
        byte[] b = new byte[1 << 16];
        try (InputStream in = a.open(from); OutputStream o = new FileOutputStream(to)) { for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n); }
    }

    void start(int newId, String grammar) { abort(id); id = newId; asked = false; worker.execute(() -> run(newId, grammar)); }
    void stop(int which) { if (which == id) asked = true; }
    void abort(int which) { if (which != 0 && which == id) { id = 0; out.tell(which, "error", "aborted"); out.tell(which, "end", null); } }
    void close() { id = 0; worker.execute(() -> { if (model != null) model.close(); model = null; }); worker.shutdown(); }

    private void fail(int me, String code) { if (id != me) return; id = 0; out.tell(me, "error", code); out.tell(me, "end", null); }

    @SuppressLint("MissingPermission") // MainActivity asks before it calls start()
    private void run(int me, String grammar) {
        if (id != me) return;
        if (!load()) { fail(me, "model"); return; }
        int size = Math.max(AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), RATE); // half a second
        AudioRecord mic = null;
        try (Recognizer ear = grammar.isEmpty() ? new Recognizer(model, RATE) : new Recognizer(model, RATE, grammar)) {
            mic = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size);
            if (mic.getState() != AudioRecord.STATE_INITIALIZED) { fail(me, "audio-capture"); return; }
            mic.startRecording();
            if (mic.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) { fail(me, "audio-capture"); return; }
            out.tell(me, "audiostart", null);
            short[] b = new short[RATE / 10];
            StringBuilder said = new StringBuilder();
            String last = "";
            boolean voice = false;
            for (int k = 0; k < LONGEST * 10 && !asked && id == me; k++) {
                int n = mic.read(b, 0, b.length);
                if (n <= 0) { fail(me, "audio-capture"); return; }
                String now;
                if (ear.acceptWaveForm(b, n)) { add(said, text(ear.getResult(), "text")); now = said.toString(); }
                else { String p = text(ear.getPartialResult(), "partial"); now = p.isEmpty() ? said.toString() : said + (said.length() > 0 ? " " : "") + p; }
                if (now.isEmpty() || now.equals(last) || id != me) continue;
                if (!voice) { voice = true; out.tell(me, "speechstart", null); }
                last = now;
                out.tell(me, "partial", new JSONArray().put(now));
            }
            if (id != me) return;
            add(said, text(ear.getFinalResult(), "text"));
            if (said.length() == 0) { fail(me, "no-speech"); return; }
            id = 0;
            out.tell(me, "final", new JSONArray().put(said.toString()));
            out.tell(me, "end", null);
        } catch (IOException | RuntimeException e) {
            fail(me, "offline-" + e.getClass().getSimpleName());
        } finally {
            if (mic != null) { try { mic.stop(); } catch (IllegalStateException e) { /* never started */ } mic.release(); }
        }
    }

    private static void add(StringBuilder s, String t) { if (!t.isEmpty()) s.append(s.length() > 0 ? " " : "").append(t); }
    private static String text(String json, String key) { try { return new JSONObject(json).optString(key, "").trim(); } catch (JSONException e) { return ""; } }
}
