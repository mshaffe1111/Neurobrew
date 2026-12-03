package app.beantelligence.mobile

import android.Manifest
import android.os.Build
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

    private lateinit var manager: XBloomBleManager
    private val pluginScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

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
}
