package app.beantelligence.mobile

import android.Manifest
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import app.beantelligence.mobile.ble.XBloomBleManager
import app.beantelligence.mobile.ble.XBloomConnectionState
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.util.Locale
import java.util.UUID

@CapacitorPlugin(
    name = "XBloomNative",
    permissions = [
        Permission(
            alias = "bluetooth",
            strings = [
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT
            ]
        ),
        Permission(
            alias = "bluetoothLegacy",
            strings = [
                Manifest.permission.ACCESS_FINE_LOCATION
            ]
        )
    ]
)
class XBloomNativePlugin : Plugin() {

    companion object {
        @Volatile private var cachedTopDp: Double = 0.0
        @Volatile private var cachedBottomDp: Double = 0.0
        @Volatile private var cachedLeftDp: Double = 0.0
        @Volatile private var cachedRightDp: Double = 0.0

        @JvmStatic
        fun updateSafeAreaInsets(topDp: Double, bottomDp: Double, leftDp: Double, rightDp: Double) {
            cachedTopDp = if (topDp.isFinite() && topDp > 0.0) topDp else 0.0
            cachedBottomDp = if (bottomDp.isFinite() && bottomDp > 0.0) bottomDp else 0.0
            cachedLeftDp = if (leftDp.isFinite() && leftDp > 0.0) leftDp else 0.0
            cachedRightDp = if (rightDp.isFinite() && rightDp > 0.0) rightDp else 0.0
        }
    }

    private lateinit var manager: XBloomBleManager
    private val pluginScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val mainHandler = Handler(Looper.getMainLooper())
    private val ttsLock = Any()
    private var tts: TextToSpeech? = null
    @Volatile private var ttsInitializing = false
    @Volatile private var ttsReady = false
    @Volatile private var ttsUnavailable = false
    private var pendingTtsText: String? = null
    private var pendingTtsQueueMode: Int = TextToSpeech.QUEUE_FLUSH
    private var pendingTtsRate: Float = 1.0f
    private var pendingTtsPitch: Float = 1.0f

    override fun load() {
        super.load()
        manager = XBloomBleManager(context.applicationContext)

        pluginScope.launch {
            manager.notifications.collect { bytes ->
                val payload = JSObject()
                payload.put("hex", manager.bytesToHex(bytes))
                payload.put("length", bytes.size)
                notifyListeners("xbloomNotify", payload)
            }
        }

        pluginScope.launch {
            manager.state.collect { st ->
                val payload = JSObject()
                payload.put("state", st.name)
                payload.put("ready", st == XBloomConnectionState.READY)
                payload.put("deviceId", manager.getDeviceId())
                payload.put("deviceName", manager.getDeviceName())
                payload.put("mtu", manager.getNegotiatedMtu())
                payload.put("diagLog", JSArray(manager.getDiagLog()))
                notifyListeners("xbloomState", payload)
            }
        }
    }

    private fun hasBlePermissions(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            getPermissionState("bluetooth") == PermissionState.GRANTED
        } else {
            getPermissionState("bluetoothLegacy") == PermissionState.GRANTED
        }
    }

    @PluginMethod
    fun connect(call: PluginCall) {
        if (!hasBlePermissions()) {
            val alias = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) "bluetooth" else "bluetoothLegacy"
            requestPermissionForAlias(alias, call, "bluetoothPermsCallback")
            return
        }
        runConnect(call)
    }

    @PermissionCallback
    private fun bluetoothPermsCallback(call: PluginCall) {
        if (!hasBlePermissions()) {
            val ret = JSObject()
            ret.put("ok", false)
            ret.put("state", XBloomConnectionState.ERROR.name)
            ret.put("error", "Android Nearby Devices (Bluetooth) permission denied — allow it in Android Settings -> Apps -> BeanTelligence -> Permissions.")
            ret.put("diagLog", JSArray(listOf("Permission denied: BLUETOOTH_SCAN / BLUETOOTH_CONNECT")))
            call.resolve(ret)
            return
        }
        runConnect(call)
    }

    private fun runConnect(call: PluginCall) {
        val timeoutMs = (call.getInt("timeoutMs", 10000) ?: 10000).toLong().coerceIn(3000L, 30000L)
        pluginScope.launch {
            val outcome = manager.scanAndConnectSuspend(timeoutMs)
            val ret = JSObject()
            ret.put("ok", outcome.ok)
            ret.put("state", outcome.state.name)
            ret.put("deviceId", outcome.deviceId)
            ret.put("name", outcome.deviceName)
            ret.put("mtu", outcome.negotiatedMtu)
            ret.put("services", JSArray(outcome.servicesSummary))
            ret.put("ffe1Props", outcome.ffe1Props)
            ret.put("ffe2Props", outcome.ffe2Props)
            ret.put("cccdStatus", outcome.cccdStatus)
            ret.put("handshakeSent", outcome.handshakeSent)
            ret.put("handshakeAckHex", outcome.handshakeAckHex)
            ret.put("rxCount", outcome.rxCount)
            ret.put("error", outcome.error)
            ret.put("diagLog", JSArray(outcome.diagLog))
            call.resolve(ret)
        }
    }

    @PluginMethod
    fun writeFrame(call: PluginCall) {
        val hex = call.getString("hex")
        if (hex.isNullOrBlank()) {
            call.reject("hex required")
            return
        }
        val waitAck = call.getBoolean("waitAck", false) ?: false
        val timeoutMs = (call.getInt("timeoutMs", 2000) ?: 2000).toLong().coerceIn(200L, 12000L)
        val frame = manager.hexToBytes(hex)
        val expLow = call.getInt("expectedLowCmdByte")?.toByte() ?: frame.getOrNull(3)

        pluginScope.launch {
            val outcome = manager.writeFrameWithDiagnostics(
                frame = frame,
                waitAck = waitAck,
                expectedLowCmdByte = expLow,
                ackTimeoutMs = timeoutMs
            )
            val ret = JSObject()
            ret.put("ok", outcome.ok)
            ret.put("echoed", outcome.echoed)
            ret.put("ackHex", outcome.ackHex)
            ret.put("statusCode", outcome.statusCode)
            ret.put("error", outcome.error)
            ret.put("diagLog", JSArray(outcome.diagLog))
            call.resolve(ret)
        }
    }

    @PluginMethod
    fun disconnect(call: PluginCall) {
        pluginScope.launch {
            manager.disconnectSuspend()
            val ret = JSObject()
            ret.put("ok", true)
            ret.put("state", manager.state.value.name)
            call.resolve(ret)
        }
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val ret = JSObject()
        ret.put("state", manager.state.value.name)
        ret.put("ready", manager.isReady())
        ret.put("deviceId", manager.getDeviceId())
        ret.put("name", manager.getDeviceName())
        ret.put("mtu", manager.getNegotiatedMtu())
        ret.put("rxCount", manager.getRxCount())
        ret.put("diagLog", JSArray(manager.getDiagLog()))
        call.resolve(ret)
    }

    @PluginMethod
    fun getSafeAreaInsets(call: PluginCall) {
        val ret = JSObject()
        ret.put("top", cachedTopDp)
        ret.put("bottom", cachedBottomDp)
        ret.put("left", cachedLeftDp)
        ret.put("right", cachedRightDp)
        ret.put("apiLevel", Build.VERSION.SDK_INT)
        call.resolve(ret)
    }

    private fun ensureTtsInitialized() {
        synchronized(ttsLock) {
            if (ttsReady || ttsInitializing || ttsUnavailable) return
            ttsInitializing = true
        }
        val appCtx = context?.applicationContext
        if (appCtx == null) {
            synchronized(ttsLock) {
                ttsInitializing = false
                ttsUnavailable = true
            }
            return
        }
        mainHandler.post {
            try {
                val createdRef = arrayOfNulls<TextToSpeech>(1)
                createdRef[0] = TextToSpeech(appCtx) { status ->
                    mainHandler.post {
                        val engine = createdRef[0]
                        synchronized(ttsLock) {
                            ttsInitializing = false
                            if (status == TextToSpeech.SUCCESS && engine != null) {
                                val langRes = try {
                                    val res = engine.setLanguage(Locale.getDefault())
                                    if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                                        engine.setLanguage(Locale.US)
                                    } else {
                                        res
                                    }
                                } catch (_: Exception) {
                                    TextToSpeech.LANG_NOT_SUPPORTED
                                }
                                if (langRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                                    ttsReady = false
                                    ttsUnavailable = true
                                    pendingTtsText = null
                                    try { engine.shutdown() } catch (_: Exception) {}
                                    return@synchronized
                                }
                                tts = engine
                                ttsReady = true
                                ttsUnavailable = false
                                val queued = pendingTtsText
                                val qMode = pendingTtsQueueMode
                                val qRate = pendingTtsRate
                                val qPitch = pendingTtsPitch
                                pendingTtsText = null
                                if (!queued.isNullOrBlank()) {
                                    try {
                                        engine.setSpeechRate(qRate)
                                        engine.setPitch(qPitch)
                                        engine.speak(queued, qMode, null, "bt-cue-${UUID.randomUUID()}")
                                    } catch (_: Exception) {}
                                }
                            } else {
                                ttsReady = false
                                ttsUnavailable = true
                                pendingTtsText = null
                                try { engine?.shutdown() } catch (_: Exception) {}
                            }
                        }
                    }
                }
            } catch (_: Exception) {
                synchronized(ttsLock) {
                    ttsInitializing = false
                    ttsReady = false
                    ttsUnavailable = true
                    pendingTtsText = null
                }
            }
        }
    }

    @PluginMethod
    fun speakCue(call: PluginCall) {
        val text = call.getString("text")?.trim().orEmpty()
        if (text.isEmpty()) {
            val ret = JSObject()
            ret.put("ok", false)
            ret.put("reason", "empty-text")
            call.resolve(ret)
            return
        }
        val queueModeStr = (call.getString("queueMode", "flush") ?: "flush").lowercase(Locale.ROOT)
        val qMode = if (queueModeStr == "add") TextToSpeech.QUEUE_ADD else TextToSpeech.QUEUE_FLUSH
        val rate = (call.getDouble("rate", 1.0) ?: 1.0).toFloat().coerceIn(0.5f, 2.0f)
        val pitch = (call.getDouble("pitch", 1.0) ?: 1.0).toFloat().coerceIn(0.5f, 2.0f)

        if (ttsUnavailable) {
            val ret = JSObject()
            ret.put("ok", false)
            ret.put("unavailable", true)
            ret.put("reason", "tts-engine-unavailable")
            call.resolve(ret)
            return
        }

        var spokenNow = false
        var shouldInit = false
        synchronized(ttsLock) {
            val engine = tts
            if (ttsReady && engine != null) {
                try {
                    engine.setSpeechRate(rate)
                    engine.setPitch(pitch)
                    val rc = engine.speak(text, qMode, null, "bt-cue-${UUID.randomUUID()}")
                    spokenNow = (rc == TextToSpeech.SUCCESS)
                } catch (_: Exception) {
                    spokenNow = false
                }
            } else {
                pendingTtsText = text
                pendingTtsQueueMode = qMode
                pendingTtsRate = rate
                pendingTtsPitch = pitch
                shouldInit = !ttsInitializing && !ttsUnavailable
            }
        }
        if (shouldInit) {
            ensureTtsInitialized()
        }

        val ret = JSObject()
        ret.put("ok", spokenNow || !ttsUnavailable)
        ret.put("queued", !spokenNow && !ttsUnavailable)
        ret.put("mode", queueModeStr)
        ret.put("engine", "android-tts")
        call.resolve(ret)
    }

    @PluginMethod
    fun stopSpeech(call: PluginCall) {
        synchronized(ttsLock) {
            pendingTtsText = null
            try {
                tts?.stop()
            } catch (_: Exception) {}
        }
        val ret = JSObject()
        ret.put("ok", true)
        call.resolve(ret)
    }

    override fun handleOnDestroy() {
        synchronized(ttsLock) {
            pendingTtsText = null
            try {
                tts?.stop()
                tts?.shutdown()
            } catch (_: Exception) {}
            tts = null
            ttsReady = false
            ttsInitializing = false
        }
        super.handleOnDestroy()
    }
}
