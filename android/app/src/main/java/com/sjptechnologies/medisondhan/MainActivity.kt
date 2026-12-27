package com.sjptechnologies.medisondhan

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import android.os.Handler
import android.os.Looper
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var offlinePanel: LinearLayout
    private lateinit var pageTitle: TextView
    private val navItems = mutableListOf<Pair<TextView, String>>()
    private val telemetryHandler = Handler(Looper.getMainLooper())
    private val telemetryHeartbeat = object : Runnable {
        override fun run() {
            sendAppTelemetry()
            telemetryHandler.postDelayed(this, 2 * 60 * 1000L)
        }
    }

    companion object {
        private const val HOME_URL = "https://medisondhan.github.io/"
        private const val SITE_HOST = "medisondhan.github.io"
        private const val API_HOST = "sjp-website-api.shahjalalpramanik-bpl.workers.dev"
        private const val STATE_WEBVIEW = "medisondhan.webview.state"
        private const val TEAL = 0xFF087F83.toInt()
        private const val DARK = 0xFF084D5C.toInt()
        private const val PAGE_BG = 0xFFF2F7F8.toInt()
        private const val MUTED = 0xFF71838C.toInt()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        configurePushNotifications()
        AppUpdateChecker.check(this, "medisondhan")
        window.statusBarColor = TEAL
        window.navigationBarColor = DARK
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            window.decorView.systemUiVisibility = 0
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(PAGE_BG)
        }

        // Native app bar: identity and quick actions are independent of website HTML.
        val appBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(18), dp(8), dp(12), dp(8))
            setBackgroundColor(DARK)
        }
        val brand = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_VERTICAL
        }
        pageTitle = TextView(this).apply {
            text = "মেডিসন্ধান"
            setTextColor(Color.WHITE)
            textSize = 20f
            setTypeface(typeface, Typeface.BOLD)
        }
        val subtitle = TextView(this).apply {
            text = "MediSondhan · A Product of SJP Technologies"
            setTextColor(0xFFD6F0EE.toInt())
            textSize = 10f
        }
        brand.addView(pageTitle)
        brand.addView(subtitle)
        appBar.addView(brand, LinearLayout.LayoutParams(0, dp(48), 1f))
        appBar.addView(actionButton("↻", "পুনরায় লোড") { webView.reload() })
        appBar.addView(actionButton("শেয়ার", "অ্যাপ শেয়ার করুন") { shareApp() })
        root.addView(appBar)

        val contentFrame = FrameLayout(this)
        webView = WebView(this).apply {
            setBackgroundColor(PAGE_BG)
            overScrollMode = WebView.OVER_SCROLL_NEVER
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                loadsImagesAutomatically = true
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(false)
                builtInZoomControls = false
                displayZoomControls = false
                useWideViewPort = true
                loadWithOverviewMode = false
                cacheMode = WebSettings.LOAD_DEFAULT
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    safeBrowsingEnabled = true
                }
            }
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean = routeUrl(request.url)

                @Deprecated("Deprecated in Android API")
                override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean =
                    routeUrl(Uri.parse(url))

                override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
                    offlinePanel.setVisibility(View.GONE)
                    super.onPageStarted(view, url, favicon)
                }

                override fun onPageFinished(view: WebView, url: String) {
                    offlinePanel.setVisibility(View.GONE)
                    super.onPageFinished(view, url)
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError
                ) {
                    super.onReceivedError(view, request, error)
                    if (request.isForMainFrame) showOfflineState()
                }
            }
        }
        contentFrame.addView(webView, FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT
        ))

        offlinePanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(28), dp(24), dp(28), dp(24))
            background = rounded(Color.WHITE, 18)
            visibility = View.GONE
        }
        val offlineTitle = TextView(this).apply {
            text = "ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না"
            textSize = 19f
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(DARK)
            gravity = Gravity.CENTER
        }
        val offlineMessage = TextView(this).apply {
            text = "সংযোগ পরীক্ষা করে আবার চেষ্টা করুন। আপনার MediSondhan অ্যাপের নেভিগেশন এখানেই থাকবে।"
            textSize = 14f
            setTextColor(MUTED)
            gravity = Gravity.CENTER
            setPadding(0, dp(10), 0, dp(16))
        }
        val retry = actionButton("আবার চেষ্টা করুন", "আবার চেষ্টা করুন") {
            offlinePanel.setVisibility(View.GONE)
            webView.reload()
        }.apply {
            background = rounded(TEAL, 12)
            setTextColor(Color.WHITE)
            setPadding(dp(20), dp(10), dp(20), dp(10))
        }
        offlinePanel.addView(offlineTitle)
        offlinePanel.addView(offlineMessage)
        offlinePanel.addView(retry)
        val overlayParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        ).apply { setMargins(dp(22), 0, dp(22), 0) }
        contentFrame.addView(offlinePanel, overlayParams)
        root.addView(contentFrame, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f
        ))

        // Native bottom navigation. The health records themselves continue to come
        // from the live shared MediSondhan website/API.
        val bottomNav = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(dp(4), dp(5), dp(4), dp(5))
            setBackgroundColor(Color.WHITE)
            elevation = dp(8).toFloat()
        }
        addNavItem(bottomNav, "⌂", "হোম", HOME_URL)
        addNavItem(bottomNav, "⚕", "চিকিৎসক", "https://medisondhan.github.io/doctors.html")
        addNavItem(bottomNav, "▦", "হাসপাতাল", "https://medisondhan.github.io/hospitals.html")
        addNavItem(bottomNav, "⌕", "টেস্ট", "https://medisondhan.github.io/diagnostic-tests.html")
        addNavItem(bottomNav, "▤", "ওষুধ", "https://medisondhan.github.io/medicines.html")
        root.addView(bottomNav, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, dp(64)
        ))

        setContentView(root)
        sendAppTelemetry()

        val restored = savedInstanceState?.getBundle(STATE_WEBVIEW)
        if (restored != null) {
            webView.restoreState(restored)
        } else {
            webView.loadUrl(HOME_URL)
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                when {
                    offlinePanel.getVisibility() == View.VISIBLE -> {
                        offlinePanel.setVisibility(View.GONE)
                    }
                    webView.canGoBack() -> webView.goBack()
                    webView.url != HOME_URL -> webView.loadUrl(HOME_URL)
                    else -> finish()
                }
            }
        })
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            sendAppTelemetry()
            telemetryHandler.removeCallbacks(telemetryHeartbeat)
            telemetryHandler.postDelayed(telemetryHeartbeat, 2 * 60 * 1000L)
        }
    }

    override fun onPause() {
        telemetryHandler.removeCallbacks(telemetryHeartbeat)
        super.onPause()
    }

    private fun sendAppTelemetry() {
        val prefs = getSharedPreferences("medisondhan_telemetry", MODE_PRIVATE)
        val installId = prefs.getString("install_id", null) ?: UUID.randomUUID().toString().also {
            prefs.edit().putString("install_id", it).apply()
        }
        val event = if (prefs.getBoolean("first_launch_registered", false)) "heartbeat" else "first_launch"
        Thread {
            var connection: HttpURLConnection? = null
            try {
                connection = (URL("https://$API_HOST/app-telemetry").openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 8000
                    readTimeout = 8000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                }
                val payload = "{\"installId\":\"$installId\",\"event\":\"$event\",\"appVersion\":\"1.0.0\"}"
                connection.outputStream.use { it.write(payload.toByteArray(Charsets.UTF_8)) }
                if (connection.responseCode in 200..299 && event == "first_launch") {
                    prefs.edit().putBoolean("first_launch_registered", true).apply()
                }
            } catch (_: Exception) {
                // Telemetry is best-effort and must never interrupt app navigation.
            } finally {
                connection?.disconnect()
            }
        }.start()
    }

    private fun addNavItem(        parent: LinearLayout,
        icon: String,
        label: String,
        url: String
    ) {
        val item = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            isClickable = true
            isFocusable = true
            setPadding(dp(2), dp(3), dp(2), dp(2))
            setOnClickListener {
                pageTitle.text = label
                navItems.forEach { (view, _) -> view.setTextColor(MUTED) }
                (getChildAt(1) as TextView).setTextColor(TEAL)
                if (webView.url != url) webView.loadUrl(url)
            }
        }
        val iconView = TextView(this).apply {
            text = icon
            textSize = 21f
            setTextColor(TEAL)
            gravity = Gravity.CENTER
        }
        val labelView = TextView(this).apply {
            text = label
            textSize = 10f
            setTextColor(MUTED)
            gravity = Gravity.CENTER
            maxLines = 1
        }
        item.addView(iconView)
        item.addView(labelView)
        parent.addView(item, LinearLayout.LayoutParams(0, dp(54), 1f))
        navItems.add(labelView to url)
        if (url == HOME_URL) labelView.setTextColor(TEAL)
    }

    private fun actionButton(text: String, description: String, action: () -> Unit): TextView =
        TextView(this).apply {
            this.text = text
            contentDescription = description
            gravity = Gravity.CENTER
            textSize = 13f
            setTextColor(Color.WHITE)
            setPadding(dp(9), dp(9), dp(9), dp(9))
            isClickable = true
            isFocusable = true
            setOnClickListener { action() }
        }

    private fun rounded(color: Int, radiusDp: Int) = GradientDrawable().apply {
        setColor(color)
        cornerRadius = dp(radiusDp).toFloat()
    }

    private fun configurePushNotifications() {
        val topic = "app_" + packageName.replace('.', '_')
        com.google.firebase.messaging.FirebaseMessaging.getInstance().subscribeToTopic(topic)
        if (android.os.Build.VERSION.SDK_INT >= 33 &&
            !packageName.contains(".tv.") &&
            checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 9001)
        }
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private fun showOfflineState() {
        offlinePanel.setVisibility(View.VISIBLE)
    }

    private fun shareApp() {
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, "MediSondhan · মেডিসন্ধান")
            putExtra(
                Intent.EXTRA_TEXT,
                "MediSondhan অ্যাপ — বাংলাদেশের স্বাস্থ্যসেবার তথ্য এক প্ল্যাটফর্মে। https://medisondhan.github.io/"
            )
        }
        startActivity(Intent.createChooser(send, "MediSondhan শেয়ার করুন"))
    }

    private fun routeUrl(uri: Uri): Boolean {
        val scheme = uri.scheme.orEmpty()
        val host = uri.host.orEmpty().lowercase()

        if (scheme == "https" && (host == SITE_HOST || host == API_HOST)) return false

        if (scheme == "http" && host == SITE_HOST) {
            webView.loadUrl(uri.buildUpon().scheme("https").build().toString())
            return true
        }

        if (scheme == "tel" || scheme == "mailto" || scheme == "geo") {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            } catch (_: ActivityNotFoundException) {
                Toast.makeText(this, "উপযুক্ত অ্যাপ পাওয়া যায়নি", Toast.LENGTH_SHORT).show()
            }
            return true
        }

        if (scheme == "https" || scheme == "http") {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            } catch (_: ActivityNotFoundException) {
                Toast.makeText(this, "লিংকটি খোলা যাচ্ছে না", Toast.LENGTH_SHORT).show()
            }
            return true
        }
        return true
    }

    override fun onSaveInstanceState(outState: Bundle) {
        val webState = Bundle()
        webView.saveState(webState)
        outState.putBundle(STATE_WEBVIEW, webState)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
