package app.mydashboard;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.OutputStream;

/** The dashboard in its own window. It opens one address only, and anything else goes to your browser. */
public class MainActivity extends Activity {
    static final int FILE = 1, SAVE = 2, UNLOCK = 3, CAM = 4, NOTE = 5, LOCK_ON = 6;
    static volatile boolean showing;
    private FrameLayout root;
    private WebView web;
    private LinearLayout cover;
    private ValueCallback<Uri[]> picked;
    private PermissionRequest camera;
    private byte[] toSave;
    private boolean unlocked, asking, failed;
    private long leftAt;
    private volatile boolean home;
    private int top = 0xFF07162C, bottom = 0xFF07162C;
    private SharedPreferences sp;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        sp = getSharedPreferences("app", MODE_PRIVATE);
        root = new FrameLayout(this) {
            final android.graphics.Paint p = new android.graphics.Paint();
            @Override protected void dispatchDraw(android.graphics.Canvas c) {
                p.setColor(top); c.drawRect(0, 0, getWidth(), getPaddingTop(), p);
                p.setColor(bottom); c.drawRect(0, getHeight() - getPaddingBottom(), getWidth(), getHeight(), p);
                super.dispatchDraw(c);
            }
        };
        root.setBackgroundColor(top);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets k = in.getInsets(WindowInsets.Type.ime());
                v.setPadding(s.left, s.top, s.right, Math.max(s.bottom, k.bottom));
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        makeCover();
        makeWeb();
        guard();
        Reminders.channel(this);
    }

    private void makeWeb() {
        home = false;
        web = new WebView(this);
        web.setBackgroundColor(top);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportMultipleWindows(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.addJavascriptInterface(new Phone(), "Phone");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (mine(u.toString())) return false;
                if (r.isForMainFrame() && r.hasGesture() && "https".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch (ActivityNotFoundException e) { say("No browser found"); }
                }
                return true;
            }
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap f) { home = mine(u); if (!home) v.stopLoading(); }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) { failed = true; guard(); } }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, android.webkit.WebResourceResponse e) { if (r.isForMainFrame()) { failed = true; guard(); } }
            @Override public void onPageFinished(WebView v, String u) { if (!failed) guard(); }
            /* if Android closes the drawing process to save memory, start it again instead of crashing */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { root.removeView(v); v.destroy(); makeWeb(); guard(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picked != null) picked.onReceiveValue(null);
                picked = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/json", "application/octet-stream", "application/zip"});
                return go(i, FILE) || done(null);
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                boolean cam = false;
                for (String x : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) cam = true;
                if (!cam || !home || !BuildConfig.HOME.startsWith(r.getOrigin().toString())) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else { camera = r; asking = true; requestPermissions(new String[]{Manifest.permission.CAMERA}, CAM); }
            }
        });
        failed = false;
        root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(BuildConfig.HOME);
    }

    private static boolean mine(String u) { return u != null && u.startsWith(BuildConfig.HOME); }
    private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

    /* ---- the plain screen for "locked" and "no internet yet" ---- */
    private TextView words; private Button act;
    private void makeCover() {
        cover = new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL); cover.setGravity(Gravity.CENTER); cover.setBackgroundColor(0xFF07162C); cover.setPadding(dp(40), 0, dp(40), 0); cover.setClickable(true);
        words = new TextView(this); words.setTextColor(Color.WHITE); words.setTextSize(17); words.setGravity(Gravity.CENTER); words.setLineSpacing(0, 1.25f);
        act = new Button(this); act.setAllCaps(false); act.setTextSize(16);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, dp(48)); p.topMargin = dp(24); act.setMinWidth(dp(160));
        cover.addView(words); cover.addView(act, p);
        root.addView(cover, new FrameLayout.LayoutParams(-1, -1));
    }
    private boolean lockOn() { return sp.getBoolean("lock", false); }
    private void guard() {
        boolean lock = lockOn() && !unlocked;
        if (lockOn()) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        cover.setVisibility(lock || failed ? View.VISIBLE : View.GONE);
        if (web != null) web.setVisibility(lock || failed ? View.INVISIBLE : View.VISIBLE);
        words.setText(lock ? R.string.locked : R.string.offline);
        act.setText(lock ? R.string.unlock : R.string.retry);
        act.setOnClickListener(v -> { if (lock) unlock(); else { failed = false; words.setText(R.string.wait); web.loadUrl(BuildConfig.HOME); } });
    }
    @SuppressWarnings("deprecation")
    private boolean confirm(int code) {
        KeyguardManager k = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        Intent i = k.isDeviceSecure() ? k.createConfirmDeviceCredentialIntent(getString(R.string.app_name), null) : null;
        return i != null && go(i, code);
    }
    private void unlock() { if (!confirm(UNLOCK)) { /* the phone's own lock was removed */ unlocked = true; sp.edit().putBoolean("lock", false).apply(); guard(); } }

    private boolean go(Intent i, int code) { try { asking = true; startActivityForResult(i, code); return true; } catch (ActivityNotFoundException e) { asking = false; say("This phone has no app for that"); return false; } }
    private boolean done(Uri u) { if (picked != null) { picked.onReceiveValue(u == null ? null : new Uri[]{u}); picked = null; } return true; }

    @Override protected void onActivityResult(int code, int ok, Intent d) {
        asking = false;
        Uri u = ok == RESULT_OK && d != null ? d.getData() : null;
        if (code == FILE) done(u);
        else if (code == UNLOCK) { unlocked = ok == RESULT_OK; guard(); }
        else if (code == LOCK_ON) { if (ok == RESULT_OK) { unlocked = true; sp.edit().putBoolean("lock", true).apply(); } guard(); say(lockOn() ? "The app now asks for your fingerprint or PIN" : "The lock is off"); js("$('[data-lk]')&&$('[data-lk]').setAttribute('aria-checked'," + lockOn() + ")"); }
        else if (code == SAVE) {
            byte[] b = toSave; toSave = null;
            if (u == null || b == null) return;
            new Thread(() -> {
                String m = "Saved";
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(b); } catch (Exception e) { m = "That file couldn’t be saved"; }
                String t = m; runOnUiThread(() -> say(t));
            }).start();
        }
    }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        asking = false;
        if (code == CAM && camera != null) { if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) camera.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else camera.deny(); camera = null; }
    }
    private void js(String s) { if (web != null) web.evaluateJavascript(s, null); }

    @Override protected void onStart() {
        super.onStart(); showing = true;
        if (!asking && leftAt > 0 && SystemClock.elapsedRealtime() - leftAt > 60000) unlocked = false;
        leftAt = 0; guard();
        if (lockOn() && !unlocked && !asking) unlock();
    }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onStop() { super.onStop(); showing = false; if (!asking) leftAt = SystemClock.elapsedRealtime(); }
    @Override protected void onDestroy() { if (web != null) { root.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (cover.getVisibility() == View.VISIBLE || web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("window.appBack?appBack():0", v -> { if (!"1".equals(v)) moveTaskToBack(true); });
    }

    /** The few things the page may ask the phone to do. Nothing here gives the page anything about you or the phone. */
    private class Phone {
        private boolean ok() { return home; }
        @JavascriptInterface public void widget(String j) { if (ok() && j != null && j.length() < 4000) Widget.data(MainActivity.this, j); }
        @JavascriptInterface public void reminders(String j) { if (ok() && j != null && j.length() < 200000) Reminders.plan(MainActivity.this, j); }
        @JavascriptInterface public void theme(String a, String b, boolean night) {
            if (!ok()) return;
            try { top = Color.parseColor(a); bottom = Color.parseColor(b); } catch (Exception e) { return; }
            runOnUiThread(() -> { root.setBackgroundColor(top); if (web != null) web.setBackgroundColor(bottom); bars(); root.invalidate(); });
        }
        @JavascriptInterface public void save(String name, String b64) {
            if (!ok()) return;
            byte[] b = Base64.decode(b64, Base64.DEFAULT); String n = name.replaceAll("[^\\p{L}\\p{N} ._-]", "");
            runOnUiThread(() -> { toSave = b; if (!go(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet").putExtra(Intent.EXTRA_TITLE, n), SAVE)) toSave = null; });
        }
        @JavascriptInterface public void askNotify() {
            if (ok() && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                runOnUiThread(() -> { asking = true; requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTE); });
        }
        @JavascriptInterface public boolean locked() { return lockOn(); }
        @JavascriptInterface public void lock(boolean on) {
            if (!ok()) return;
            runOnUiThread(() -> {
                if (!on) { sp.edit().putBoolean("lock", false).apply(); guard(); return; }
                if (!confirm(LOCK_ON)) { say("Set a screen lock on your phone first"); js("$('[data-lk]')&&$('[data-lk]').setAttribute('aria-checked',false)"); }
            });
        }
    }
    @SuppressWarnings("deprecation")
    private void bars() {
        boolean dark = Color.luminance(top) < .4, darkB = Color.luminance(bottom) < .4;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController(); if (c == null) return;
            int a = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS, n = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            c.setSystemBarsAppearance((dark ? 0 : a) | (darkB ? 0 : n), a | n);
            if (Build.VERSION.SDK_INT < 35) { getWindow().setStatusBarColor(0); getWindow().setNavigationBarColor(0); getWindow().setNavigationBarContrastEnforced(false); }
        } else {
            getWindow().setStatusBarColor(top); getWindow().setNavigationBarColor(bottom);
            getWindow().getDecorView().setSystemUiVisibility((dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) | (darkB ? 0 : View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR));
        }
    }
}
