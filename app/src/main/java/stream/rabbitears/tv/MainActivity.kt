package stream.rabbitears.tv

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.graphics.Color
import android.net.http.SslError
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import org.json.JSONObject
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback

class MainActivity : ComponentActivity() {
    private lateinit var root: FrameLayout
    private lateinit var web: WebView
    private lateinit var errorPanel: LinearLayout
    private lateinit var errorText: TextView
    private lateinit var retry: Button
    private lateinit var progress: ProgressBar
    private var rendererGone = false
    private var customView: View? = null
    private var customCallback: WebChromeClient.CustomViewCallback? = null
    private val sessionHandler = android.os.Handler(android.os.Looper.getMainLooper())
    private var foreground = false
    private val sessionTick = object : Runnable { override fun run() {
        if (!foreground) return
        if (::web.isInitialized && !rendererGone && NavigationPolicy.ownedPage(web.url ?: "")) web.evaluateJavascript("JSON.stringify((()=>{const v=document.getElementById('vid');return v?{paused:v.paused,position:v.currentTime,title:document.getElementById('title')?.textContent||'rabbit-ears.stream tv'}:null})())") { raw ->
            try { val encoded = org.json.JSONTokener(raw).nextValue(); if (encoded is String) { val data=JSONObject(encoded);
                mediaSession?.setPlaybackState(android.media.session.PlaybackState.Builder().setActions(sessionActions()).setState(if(data.optBoolean("paused",true)) android.media.session.PlaybackState.STATE_PAUSED else android.media.session.PlaybackState.STATE_PLAYING, (data.optDouble("position",0.0)*1000).toLong(), if(data.optBoolean("paused",true)) 0f else 1f).build())
                mediaSession?.setMetadata(android.media.MediaMetadata.Builder().putString(android.media.MediaMetadata.METADATA_KEY_TITLE,data.optString("title")).build())
            } } catch (_: Exception) { /* A page transition can invalidate a snapshot. */ }
        }
        sessionHandler.postDelayed(this, 1000)
    } }
    private var mediaSession: android.media.session.MediaSession? = null
    private val tvScript by lazy { assets.open("tv.js").bufferedReader().use { it.readText() } }
    private val tvStyle by lazy { assets.open("tv.css").bufferedReader().use { it.readText() } }
    private val donationCodes by lazy { JSONObject().apply {
        for (target in listOf("team", "archive", "privacy")) put(target, "data:image/png;base64," + android.util.Base64.encodeToString(assets.open("donation-$target.png").use { it.readBytes() }, android.util.Base64.NO_WRAP))
    } }


    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        volumeControlStream = android.media.AudioManager.STREAM_MUSIC
        root = FrameLayout(this).apply { setBackgroundColor(Color.rgb(16, 23, 37)) }
        setContentView(root)
        errorPanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            setPadding(60, 36, 60, 36); setBackgroundColor(Color.rgb(16, 23, 37)); visibility = View.GONE
        }
        errorText = TextView(this).apply { textSize = 24f; setTextColor(Color.WHITE); gravity = Gravity.CENTER }
        retry = Button(this).apply { text = getString(R.string.retry); setOnClickListener {
            if (rendererGone || !::web.isInitialized) recreate() else { errorPanel.visibility = View.GONE; web.loadUrl(NavigationPolicy.HOME + "#tv", mapOf("Cache-Control" to "no-cache")) }
        } }
        errorPanel.addView(errorText); errorPanel.addView(retry)
        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100 }
        try {
            web = WebView(this)
            web.setBackgroundColor(Color.BLACK)
            web.settings.apply {
                javaScriptEnabled = true; domStorageEnabled = true; mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false; allowContentAccess = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                javaScriptCanOpenWindowsAutomatically = false; setSupportMultipleWindows(false)
                cacheMode = WebSettings.LOAD_DEFAULT
            }
            CookieManager.getInstance().setAcceptThirdPartyCookies(web, false)
            if (Build.VERSION.SDK_INT >= 26) web.settings.safeBrowsingEnabled = true
            WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
            web.isFocusable = true; web.isFocusableInTouchMode = true
            web.setOnKeyListener { _, _, event -> handleRemoteKey(event) }
            web.setOnLongClickListener { true }
            web.webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView, percent: Int) { progress.progress = percent; progress.visibility = if (percent < 100) View.VISIBLE else View.GONE }
                override fun onShowCustomView(view: View, callback: CustomViewCallback) {
                    if (customView != null) { callback.onCustomViewHidden(); return }
                    customView = view; customCallback = callback; root.addView(view, FrameLayout.LayoutParams(-1, -1))
                }
                override fun onHideCustomView() { leaveCustomView() }
            }
            web.webViewClient = object : WebViewClient() {
                @Suppress("DEPRECATION")
                override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean {
                    if (url == "rabbitearstv://exit" && NavigationPolicy.ownedPage(view.url ?: "")) { confirmExit(); return true }
                    return !NavigationPolicy.ownedPage(url)
                }
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    if (!request.isForMainFrame) return !NavigationPolicy.secureResource(request.url.toString())
                    if (request.url.toString() == "rabbitearstv://exit" && NavigationPolicy.ownedPage(view.url ?: "")) { confirmExit(); return true }
                    return !NavigationPolicy.ownedPage(request.url.toString())
                }
                override fun onPageFinished(view: WebView, url: String) {
                    if (!NavigationPolicy.ownedPage(url)) return
                    progress.visibility = View.GONE
                    view.evaluateJavascript("Boolean(window.CSS&&CSS.supports('display','grid')&&Array.prototype.at&&String.prototype.replaceAll&&Object.hasOwn)") { supported ->
                        if (supported != "true") showError(getString(R.string.webview_error))
                        else if (NavigationPolicy.ownedPage(view.url ?: "")) {
                            view.evaluateJavascript("(()=>{let s=document.getElementById('rabbit-tv-style');if(!s){s=document.createElement('style');s.id='rabbit-tv-style';document.head.append(s);}s.textContent=${JSONObject.quote(tvStyle)};})();", null)
                            view.evaluateJavascript("window.RabbitTVBuild={version:${JSONObject.quote(BuildConfig.VERSION_NAME)},distribution:${JSONObject.quote(BuildConfig.DISTRIBUTION)},donationQR:$donationCodes};", null)
                            view.evaluateJavascript(tvScript, null)
                        }
                    }
                }
                override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) { handler.cancel(); showError(getString(R.string.secure_error)) }
                override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                    if (request.isForMainFrame) showError(getString(R.string.network_error))
                }
                override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: WebResourceResponse) {
                    if (request.isForMainFrame && response.statusCode >= 400) showError(getString(R.string.network_error))
                }
                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                    rendererGone = true; root.removeView(view); view.destroy(); showError(getString(R.string.player_error)); return true
                }
            }
            root.addView(web, FrameLayout.LayoutParams(-1, -1))
            root.addView(progress, FrameLayout.LayoutParams(-1, 4, Gravity.TOP))
            root.addView(errorPanel, FrameLayout.LayoutParams(-1, -1))
            web.loadUrl(NavigationPolicy.HOME + "#tv", mapOf("Cache-Control" to "no-cache"))
            web.requestFocus()
        } catch (_: Exception) {
            if (errorPanel.parent == null) root.addView(errorPanel, FrameLayout.LayoutParams(-1, -1))
            showError(getString(R.string.webview_error))
        }
        mediaSession = android.media.session.MediaSession(this, "rabbit-ears.stream tv").apply {
            setCallback(object : android.media.session.MediaSession.Callback() {
                override fun onMediaButtonEvent(mediaButtonIntent: android.content.Intent): Boolean {
                    @Suppress("DEPRECATION")
                    val key = mediaButtonIntent.getParcelableExtra<KeyEvent>(android.content.Intent.EXTRA_KEY_EVENT)
                    val action = key?.let { RemoteKeys.action(it.keyCode) }
                    if (key != null && action != null) { if (key.action == KeyEvent.ACTION_DOWN) remote(action); return true }
                    return super.onMediaButtonEvent(mediaButtonIntent)
                }
                override fun onPlay() { remote("play") }
                override fun onPause() { remote("pause") }
                override fun onStop() { remote("pause") }
                override fun onFastForward() { remote("forward") }
                override fun onRewind() { remote("rewind") }
                override fun onSkipToNext() { remote("channelup") }
                override fun onSkipToPrevious() { remote("channeldown") }
            })
            setPlaybackState(android.media.session.PlaybackState.Builder().setActions(
                android.media.session.PlaybackState.ACTION_PLAY or android.media.session.PlaybackState.ACTION_PAUSE or
                android.media.session.PlaybackState.ACTION_PLAY_PAUSE or android.media.session.PlaybackState.ACTION_FAST_FORWARD or
                android.media.session.PlaybackState.ACTION_REWIND or android.media.session.PlaybackState.ACTION_SKIP_TO_NEXT or android.media.session.PlaybackState.ACTION_SKIP_TO_PREVIOUS
            ).setState(android.media.session.PlaybackState.STATE_PAUSED, 0, 1f).build())
            isActive = true
        }
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) { override fun handleOnBackPressed() { handleBack() } })
    }

    private fun sessionActions(): Long = android.media.session.PlaybackState.ACTION_PLAY or android.media.session.PlaybackState.ACTION_PAUSE or android.media.session.PlaybackState.ACTION_PLAY_PAUSE or android.media.session.PlaybackState.ACTION_FAST_FORWARD or android.media.session.PlaybackState.ACTION_REWIND or android.media.session.PlaybackState.ACTION_SKIP_TO_NEXT or android.media.session.PlaybackState.ACTION_SKIP_TO_PREVIOUS
    private fun showError(message: String) { errorText.text = message; errorPanel.visibility = View.VISIBLE; errorPanel.bringToFront(); progress.visibility = View.GONE; retry.requestFocus() }
    private fun leaveCustomView() { customView?.let { root.removeView(it) }; customView = null; customCallback?.onCustomViewHidden(); customCallback = null }
    private fun handleBack() {
        if (customView != null) { leaveCustomView(); return }
        if (errorPanel.visibility == View.VISIBLE || rendererGone || !::web.isInitialized) { confirmExit(); return }
        web.evaluateJavascript("Boolean(window.RabbitTV&&window.RabbitTV.back())") { used -> if (used != "true") confirmExit() }
    }
    private fun confirmExit() { AlertDialog.Builder(this).setTitle(R.string.exit_title).setMessage(R.string.exit_message).setNegativeButton(R.string.keep_watching, null).setPositiveButton(R.string.exit_app) { _, _ -> finish() }.show() }
    private fun remote(action: String) {
        if (::web.isInitialized && !rendererGone && errorPanel.visibility != View.VISIBLE && NavigationPolicy.ownedPage(web.url ?: ""))
            web.evaluateJavascript("window.RabbitTV&&window.RabbitTV.key(${JSONObject.quote(action)})", null)
    }
    private fun handleRemoteKey(event: KeyEvent): Boolean {
        if (errorPanel.visibility != View.VISIBLE && ::web.isInitialized && !rendererGone && customView == null) {
            val action = RemoteKeys.action(event.keyCode)
            if (action != null) {
                if (event.action == KeyEvent.ACTION_DOWN) remote(action)
                return true
            }
        }
        return false
    }
    override fun onPause() { foreground=false; sessionHandler.removeCallbacks(sessionTick); mediaSession?.isActive=false; if (::web.isInitialized && !rendererGone) { web.evaluateJavascript("window.RabbitTV&&window.RabbitTV.suspend()", null); web.onPause() }; super.onPause() }
    override fun onResume() { super.onResume(); foreground=true; sessionHandler.removeCallbacks(sessionTick); sessionHandler.post(sessionTick); mediaSession?.isActive=true; if (::web.isInitialized && !rendererGone) { web.onResume(); web.evaluateJavascript("window.RabbitTV&&window.RabbitTV.resume()", null) } }
    override fun onDestroy() { foreground=false; sessionHandler.removeCallbacks(sessionTick); mediaSession?.release(); if (::web.isInitialized && !rendererGone) { root.removeView(web); web.destroy() }; super.onDestroy() }
}
