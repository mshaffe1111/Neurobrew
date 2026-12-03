package app.beantelligence.mobile.ble

import android.annotation.SuppressLint
import android.bluetooth.*
import android.bluetooth.le.*
import android.content.Context
import android.os.Build
import android.os.ParcelUuid
import android.util.Log
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

enum class XBloomConnectionState {
    DISCONNECTED, SCANNING, CONNECTING, INITIALIZING, READY, ERROR
}

data class XBloomConnectOutcome(
    val ok: Boolean,
    val state: XBloomConnectionState,
    val deviceId: String = "",
    val deviceName: String = "",
    val negotiatedMtu: Int = 23,
    val servicesSummary: List<String> = emptyList(),
    val ffe1Props: Int = 0,
    val ffe2Props: Int = 0,
    val cccdStatus: Int = -1,
    val handshakeSent: Boolean = false,
    val handshakeAckHex: String = "",
    val rxCount: Int = 0,
    val error: String = "",
    val diagLog: List<String> = emptyList()
)

data class XBloomWriteOutcome(
    val ok: Boolean,
    val echoed: Boolean = false,
    val ackHex: String = "",
    val statusCode: Int = -1,
    val error: String = "",
    val diagLog: List<String> = emptyList()
)

@SuppressLint("MissingPermission") // Runtime BLUETOOTH_SCAN & BLUETOOTH_CONNECT enforced by XBloomNativePlugin
class XBloomBleManager(private val context: Context) {

    companion object {
        private const val TAG = "XBloomBleManager"

        val SERVICE_UUID: UUID = UUID.fromString("0000e0ff-3c17-d293-8e48-14fe2e4da212")
        val SERVICE_UUID_SIG_ALT: UUID = UUID.fromString("0000e0ff-0000-1000-8000-00805f9b34fb")
        val CCCD_UUID: UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")

        private const val SHORT_UUID_FFE1 = 0xFFE1L
        private const val SHORT_UUID_FFE2 = 0xFFE2L
        private const val MAX_CHUNK_BYTES = 100
        private const val TARGET_MTU = 185

        // Verified Command IDs
        const val CMD_MTU_HANDSHAKE = 8100   // 0x1FA4
        const val CMD_STATUS_HANDSHAKE = 8022 // 0x1F56
        const val CMD_SET_DOSE = 8102        // 0x1FA6
        const val CMD_SET_STAGE_TEMPS = 8104 // 0x1FA8
        const val CMD_POURS_GRIND_ON = 8001  // 0x1F41
        const val CMD_POURS_GRIND_OFF = 8004 // 0x1F44
        const val CMD_COMMIT_BREW = 8002     // 0x1F42
        const val CMD_START_OR_PAUSE = 40518 // 0x9E46
        const val CMD_STOP_BREW = 40519      // 0x9E47
        const val CMD_SCALE_TARE = 8500      // 0x2134
        const val CMD_WRITE_SLOT = 11510     // 0x2CF6 (Type 2)
        const val CMD_SET_MODE = 11511       // 0x2CF7 (Type 2)
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val lifecycleMutex = Mutex()
    private val gattOpMutex = Mutex() // Guarantees strictly ONE in-flight Android GATT operation

    private val bluetoothManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
    private val adapter: BluetoothAdapter? get() = bluetoothManager.adapter

    @Volatile private var activeGatt: BluetoothGatt? = null
    @Volatile private var activeDeviceId: String = ""
    @Volatile private var activeDeviceName: String = ""
    @Volatile private var negotiatedMtu: Int = 23
    @Volatile private var ffe1WriteChar: BluetoothGattCharacteristic? = null
    @Volatile private var ffe2NotifyChar: BluetoothGattCharacteristic? = null
    @Volatile private var scanCallback: ScanCallback? = null
    @Volatile private var rxPacketCount: Int = 0
    @Volatile private var lastErrorText: String = ""
    @Volatile private var lastServicesSummary: List<String> = emptyList()

    // Completions for serialized GATT callbacks
    @Volatile private var mtuDeferred: CompletableDeferred<Pair<Int, Int>>? = null
    @Volatile private var servicesDeferred: CompletableDeferred<Int>? = null
    @Volatile private var descriptorWriteDeferred: CompletableDeferred<Int>? = null
    @Volatile private var charWriteDeferred: CompletableDeferred<Int>? = null
    @Volatile private var disconnectDeferred: CompletableDeferred<Unit>? = null
    private val ackChannel = Channel<ByteArray>(Channel.BUFFERED)

    private val diagLock = Any()
    private val diagBuffer = ArrayList<String>()

    private val _state = MutableStateFlow(XBloomConnectionState.DISCONNECTED)
    val state: StateFlow<XBloomConnectionState> = _state

    private val _notifications = MutableSharedFlow<ByteArray>(extraBufferCapacity = 64)
    val notifications: SharedFlow<ByteArray> = _notifications

    private fun logDiag(msg: String) {
        val ts = SimpleDateFormat("HH:mm:ss", Locale.US).format(Date())
        val entry = "[$ts] $msg"
        Log.d(TAG, entry)
        synchronized(diagLock) {
            diagBuffer.add(entry)
            if (diagBuffer.size > 80) diagBuffer.removeAt(0)
        }
    }

    fun getDiagLog(): List<String> = synchronized(diagLock) { diagBuffer.toList() }
    fun getDeviceId(): String = activeDeviceId
    fun getDeviceName(): String = activeDeviceName
    fun getNegotiatedMtu(): Int = negotiatedMtu
    fun getRxCount(): Int = rxPacketCount
    fun isReady(): Boolean = _state.value == XBloomConnectionState.READY && activeGatt != null

    private fun clearDiag() {
        synchronized(diagLock) { diagBuffer.clear() }
    }

    // -------------------------------------------------------------------------
    // 1. Scan & Connect (Stops Scan First, Uses TRANSPORT_LE, Prevents Leaks)
    // -------------------------------------------------------------------------
    fun scanAndConnect(timeoutMs: Long = 10_000L) {
        scope.launch { scanAndConnectSuspend(timeoutMs) }
    }

    suspend fun scanAndConnectSuspend(timeoutMs: Long = 10_000L): XBloomConnectOutcome =
        withContext(Dispatchers.IO) {
            lifecycleMutex.withLock {
                clearDiag()
                lastErrorText = ""
                rxPacketCount = 0
                negotiatedMtu = 23
                lastServicesSummary = emptyList()

                closeExistingGattInternal(silent = true)

                val btAdapter = adapter
                if (btAdapter == null) {
                    lastErrorText = "Android Bluetooth adapter unavailable."
                    logDiag("ERR: $lastErrorText")
                    _state.value = XBloomConnectionState.ERROR
                    return@withLock failOutcome(lastErrorText)
                }
                if (!btAdapter.isEnabled) {
                    lastErrorText = "Android Bluetooth is turned OFF — enable Bluetooth and retry."
                    logDiag("ERR: $lastErrorText")
                    _state.value = XBloomConnectionState.ERROR
                    return@withLock failOutcome(lastErrorText)
                }

                // Log any OS-level already-connected GATT peripherals (reveals if official xBloom app is holding a link)
                try {
                    val osConn = bluetoothManager.getConnectedDevices(BluetoothProfile.GATT)
                    val osDesc = osConn.map { "${it.name ?: "?"}[${it.address}]" }
                    logDiag("Native Kotlin XBloomBleManager (API ${Build.VERSION.SDK_INT}) | OS connectedGatt=${if (osDesc.isEmpty()) "none" else osDesc.joinToString(",")}")
                } catch (e: Exception) {
                    logDiag("Native Kotlin XBloomBleManager (API ${Build.VERSION.SDK_INT})")
                }

                val scanner = btAdapter.bluetoothLeScanner ?: run {
                    lastErrorText = "BluetoothLeScanner unavailable (ensure Bluetooth is ON)."
                    logDiag("ERR: $lastErrorText")
                    _state.value = XBloomConnectionState.ERROR
                    return@withLock failOutcome(lastErrorText)
                }

                _state.value = XBloomConnectionState.SCANNING
                logDiag("1/5 Scanning LOW_LATENCY for XBLOOM / 0xE0FF (${timeoutMs}ms)...")
                val foundDevice = CompletableDeferred<Pair<BluetoothDevice, String>?>()
                val seenOthers = LinkedHashSet<String>()

                val callback = object : ScanCallback() {
                    override fun onScanResult(callbackType: Int, result: ScanResult) {
                        val name = result.device.name ?: result.scanRecord?.deviceName ?: ""
                        val hasUuid = result.scanRecord?.serviceUuids?.any {
                            it.uuid == SERVICE_UUID || it.uuid == SERVICE_UUID_SIG_ALT
                        } == true
                        if (hasUuid || name.startsWith("XBLOOM", ignoreCase = true) || name.startsWith("TBDX", ignoreCase = true)) {
                            if (!foundDevice.isCompleted) {
                                val resolvedName = name.ifBlank { "XBLOOM" }
                                logDiag("1/5 Found \"$resolvedName\" [${result.device.address}] rssi=${result.rssi} hasUuid=$hasUuid bond=${result.device.bondState}")
                                foundDevice.complete(Pair(result.device, resolvedName))
                            }
                        } else if (name.isNotBlank() && seenOthers.size < 6) {
                            seenOthers.add(name)
                        }
                    }

                    override fun onScanFailed(errorCode: Int) {
                        logDiag("1/5 ScanCallback onScanFailed errorCode=$errorCode")
                        if (!foundDevice.isCompleted) foundDevice.complete(null)
                    }
                }
                scanCallback = callback

                val settings = ScanSettings.Builder()
                    .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY)
                    .build()

                try {
                    scanner.startScan(null, settings, callback)
                } catch (e: Exception) {
                    scanCallback = null
                    lastErrorText = "startScan failed: ${e.message ?: e.javaClass.simpleName}"
                    logDiag("ERR: $lastErrorText")
                    _state.value = XBloomConnectionState.ERROR
                    return@withLock failOutcome(lastErrorText)
                }

                val matched = withTimeoutOrNull(timeoutMs) { foundDevice.await() }

                // CRITICAL: Always stop scanning and let the radio settle BEFORE connectGatt()
                try {
                    scanner.stopScan(callback)
                } catch (_: Exception) {}
                scanCallback = null
                delay(200)

                if (matched == null) {
                    val nearbyNote = if (seenOthers.isNotEmpty()) " (saw: ${seenOthers.joinToString(", ")})" else ""
                    lastErrorText = "xBloom not found in ${timeoutMs / 1000}s scan$nearbyNote — wake xBloom on Standby screen & Force-stop official xBloom app."
                    logDiag("1/5 Scan timeout: $lastErrorText")
                    _state.value = XBloomConnectionState.DISCONNECTED
                    return@withLock failOutcome(lastErrorText, XBloomConnectionState.DISCONNECTED)
                }

                activeDeviceId = matched.first.address
                activeDeviceName = matched.second
                connectToDeviceInternal(matched.first, matched.second)
            }
        }

    private suspend fun connectToDeviceInternal(device: BluetoothDevice, resolvedName: String): XBloomConnectOutcome {
        var lastConnStatus = -1
        for (attempt in 1..2) {
            _state.value = XBloomConnectionState.CONNECTING
            logDiag("2/5 connectGatt(autoConnect=false, TRANSPORT_LE) attempt $attempt/2 -> \"$resolvedName\" [${device.address}]")
            val connectedSignal = CompletableDeferred<Pair<Boolean, Int>>()

            val gattCallback = object : BluetoothGattCallback() {
                override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
                    logDiag("CB onConnectionStateChange(status=$status, newState=$newState)")
                    if (status != BluetoothGatt.GATT_SUCCESS) {
                        // Status 133 or link drop: MUST close immediately to free client_if!
                        gatt.close()
                        if (activeGatt === gatt) activeGatt = null
                        if (!connectedSignal.isCompleted) connectedSignal.complete(Pair(false, status))
                        disconnectDeferred?.complete(Unit)
                        _state.value = XBloomConnectionState.ERROR
                        return
                    }

                    when (newState) {
                        BluetoothProfile.STATE_CONNECTED -> {
                            if (!connectedSignal.isCompleted) connectedSignal.complete(Pair(true, status))
                        }
                        BluetoothProfile.STATE_DISCONNECTED -> {
                            gatt.close() // Release Android client_if slot
                            if (activeGatt === gatt) activeGatt = null
                            if (!connectedSignal.isCompleted) connectedSignal.complete(Pair(false, status))
                            disconnectDeferred?.complete(Unit)
                            _state.value = XBloomConnectionState.DISCONNECTED
                        }
                    }
                }

                override fun onMtuChanged(gatt: BluetoothGatt, mtu: Int, status: Int) {
                    logDiag("CB onMtuChanged(mtu=$mtu, status=$status)")
                    if (status == BluetoothGatt.GATT_SUCCESS) {
                        negotiatedMtu = mtu
                    }
                    mtuDeferred?.complete(Pair(mtu, status))
                }

                override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
                    logDiag("CB onServicesDiscovered(status=$status, count=${gatt.services?.size ?: 0})")
                    servicesDeferred?.complete(status)
                }

                override fun onDescriptorWrite(
                    gatt: BluetoothGatt,
                    descriptor: BluetoothGattDescriptor,
                    status: Int
                ) {
                    logDiag("CB onDescriptorWrite(${shortUuidHex(descriptor.characteristic.uuid)}, status=$status)")
                    descriptorWriteDeferred?.complete(status)
                }

                override fun onCharacteristicWrite(
                    gatt: BluetoothGatt,
                    characteristic: BluetoothGattCharacteristic,
                    status: Int
                ) {
                    logDiag("CB onCharacteristicWrite(${shortUuidHex(characteristic.uuid)}, status=$status)")
                    charWriteDeferred?.complete(status)
                }

                @Suppress("DEPRECATION")
                override fun onCharacteristicChanged(
                    gatt: BluetoothGatt,
                    characteristic: BluetoothGattCharacteristic
                ) {
                    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
                        val raw = characteristic.value ?: return
                        handleInboundNotification(raw)
                    }
                }

                override fun onCharacteristicChanged(
                    gatt: BluetoothGatt,
                    characteristic: BluetoothGattCharacteristic,
                    value: ByteArray
                ) {
                    handleInboundNotification(value)
                }
            }

            // CRITICAL: Pass autoConnect = false and BluetoothDevice.TRANSPORT_LE
            val gatt = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                device.connectGatt(context, false, gattCallback, BluetoothDevice.TRANSPORT_LE)
            } else {
                device.connectGatt(context, false, gattCallback)
            }
            activeGatt = gatt

            val connRes = withTimeoutOrNull(10_000L) { connectedSignal.await() }
            if (connRes != null && connRes.first) {
                return initializeSession(gatt)
            }
            lastConnStatus = connRes?.second ?: -1
            closeExistingGattInternal(silent = true)
            if (attempt < 2) {
                logDiag("2/5 Attempt $attempt failed (status=$lastConnStatus) — settling 500ms before retry")
                delay(500)
            }
        }

        lastErrorText = "GATT connect failed (status=$lastConnStatus) — check xBloom power & close official xBloom app."
        logDiag("ERR: $lastErrorText")
        _state.value = XBloomConnectionState.ERROR
        return failOutcome(lastErrorText)
    }

    private fun handleInboundNotification(raw: ByteArray) {
        val copy = raw.copyOf()
        rxPacketCount++
        if (rxPacketCount <= 8) {
            logDiag("RX FFE2 (#$rxPacketCount, ${copy.size}B): ${bytesToHex(copy)}")
        }
        _notifications.tryEmit(copy)
        ackChannel.trySend(copy)
    }

    // -------------------------------------------------------------------------
    // 2. Session Initialization: MTU(185) -> Services -> FFE2 Notify -> 8100 Handshake
    // -------------------------------------------------------------------------
    private suspend fun initializeSession(gatt: BluetoothGatt): XBloomConnectOutcome {
        _state.value = XBloomConnectionState.INITIALIZING

        // Step A: Negotiate MTU (185)
        val mtuResult = gattOpMutex.withLock {
            mtuDeferred = CompletableDeferred()
            logDiag("3a/5 Step A: requestMtu($TARGET_MTU)")
            val reqStarted = gatt.requestMtu(TARGET_MTU)
            if (!reqStarted) {
                logDiag("3a/5 requestMtu($TARGET_MTU) returned false (keeping mtu=$negotiatedMtu)")
                null
            } else {
                val res = withTimeoutOrNull(3_000L) { mtuDeferred?.await() }
                if (res == null) logDiag("3a/5 onMtuChanged timed out after 3000ms (continuing with mtu=$negotiatedMtu)")
                res
            }
        }
        if (mtuResult != null && mtuResult.second == BluetoothGatt.GATT_SUCCESS) {
            negotiatedMtu = mtuResult.first
        }

        // Step B: Discover Services
        val discStatus = gattOpMutex.withLock {
            servicesDeferred = CompletableDeferred()
            logDiag("3b/5 Step B: discoverServices()")
            if (!gatt.discoverServices()) -2
            else withTimeoutOrNull(5_000L) { servicesDeferred?.await() } ?: -1
        }
        if (discStatus != BluetoothGatt.GATT_SUCCESS) {
            lastErrorText = "discoverServices failed (status=$discStatus)"
            logDiag("ERR: $lastErrorText")
            closeExistingGattInternal(silent = true)
            _state.value = XBloomConnectionState.ERROR
            return failOutcome(lastErrorText)
        }

        val summaries = gatt.services.map { svc ->
            val chDesc = svc.characteristics.joinToString(",") { ch ->
                "${shortUuidHex(ch.uuid)}(${formatPropsCompact(ch.properties)})"
            }
            "${shortUuidHex(svc.uuid)}[$chDesc]"
        }
        lastServicesSummary = summaries
        logDiag("3b/5 Services: ${summaries.joinToString(" ; ")}")

        val service = gatt.getService(SERVICE_UUID)
            ?: gatt.getService(SERVICE_UUID_SIG_ALT)
            ?: gatt.services.firstOrNull { svc ->
                svc.characteristics.any { it.shortUuid() == SHORT_UUID_FFE1 } &&
                    svc.characteristics.any { it.shortUuid() == SHORT_UUID_FFE2 }
            }
        if (service == null) {
            lastErrorText = "xBloom service 0xE0FF not found on device."
            logDiag("ERR: $lastErrorText")
            closeExistingGattInternal(silent = true)
            _state.value = XBloomConnectionState.ERROR
            return failOutcome(lastErrorText)
        }

        // Match FFE1 & FFE2 by 16-bit short ID so any 128-bit base UUID works
        ffe1WriteChar = service.characteristics.firstOrNull { it.shortUuid() == SHORT_UUID_FFE1 }
        ffe2NotifyChar = service.characteristics.firstOrNull { it.shortUuid() == SHORT_UUID_FFE2 }

        val writeChar = ffe1WriteChar
        val notifyChar = ffe2NotifyChar
        if (writeChar == null || notifyChar == null) {
            lastErrorText = "xBloom FFE1/FFE2 characteristics missing in service ${service.uuid}."
            logDiag("ERR: $lastErrorText")
            closeExistingGattInternal(silent = true)
            _state.value = XBloomConnectionState.ERROR
            return failOutcome(lastErrorText)
        }

        // Step C: Subscribe to FFE2 Notifications and await onDescriptorWrite
        var cccdStatus = -1
        val cccdOk = gattOpMutex.withLock {
            val localOk = gatt.setCharacteristicNotification(notifyChar, true)
            val cccd = notifyChar.getDescriptor(CCCD_UUID)
            if (!localOk || cccd == null) {
                logDiag("4/5 Step C: setCharacteristicNotification=$localOk cccd=${cccd != null}")
                return@withLock false
            }
            descriptorWriteDeferred = CompletableDeferred()
            val cccdVal = if ((notifyChar.properties and BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0) {
                BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
            } else {
                BluetoothGattDescriptor.ENABLE_INDICATION_VALUE
            }
            val started = writeDescriptorCompat(gatt, cccd, cccdVal)
            logDiag("4/5 Step C: FFE2 writeDescriptor(CCCD) startCode=$started")
            if (started != BluetoothStatusCodes.SUCCESS) {
                cccdStatus = started
                false
            } else {
                val st = withTimeoutOrNull(4_000L) { descriptorWriteDeferred?.await() }
                cccdStatus = st ?: -99
                if (st == null) logDiag("4/5 Step C: onDescriptorWrite timed out after 4000ms")
                st == BluetoothGatt.GATT_SUCCESS
            }
        }
        if (!cccdOk) {
            lastErrorText = "FFE2 CCCD notification subscribe failed (status=$cccdStatus) — check if official xBloom app or OS pairing is holding the link."
            logDiag("ERR: $lastErrorText")
            closeExistingGattInternal(silent = true)
            _state.value = XBloomConnectionState.ERROR
            return failOutcome(lastErrorText)
        }

        // Step D: Mandatory 8100 (0x1FA4) MTU/Session Handshake + Settle
        logDiag("5/5 Step D: Sending 8100 (0x1FA4) handshake [185, 1]...")
        val handshakeFrame = buildType1Ints(CMD_MTU_HANDSHAKE, 185, 1)
        while (ackChannel.tryReceive().isSuccess) { /* Drain stale notifications */ }
        val hsSent = writeFrameRaw(handshakeFrame)
        if (!hsSent) {
            lastErrorText = lastErrorText.ifBlank { "FFE1 8100 handshake write failed — Android ATT write blocked or link dropped." }
            logDiag("ERR: $lastErrorText")
            closeExistingGattInternal(silent = true)
            _state.value = XBloomConnectionState.ERROR
            return failOutcome(lastErrorText)
        }
        val hsAck = withTimeoutOrNull(800L) {
            while (true) {
                val pkt = ackChannel.receive()
                if (pkt.size >= 4 && pkt[0] == 0x58.toByte() && pkt[1] == 0x02.toByte() && pkt[3] == (CMD_MTU_HANDSHAKE and 0xFF).toByte()) {
                    return@withTimeoutOrNull pkt
                }
            }
            @Suppress("UNREACHABLE_CODE") null
        }
        delay(300) // Allow machine to exit post-connect transitional state

        _state.value = XBloomConnectionState.READY
        val ackHex = hsAck?.let { bytesToHex(it) } ?: ""
        logDiag("5/5 READY: mtu=$negotiatedMtu, cccd=OK, 8100=${if (ackHex.isNotEmpty()) "ECHOED($ackHex)" else "SENT"}, rxCount=$rxPacketCount")

        return XBloomConnectOutcome(
            ok = true,
            state = XBloomConnectionState.READY,
            deviceId = activeDeviceId,
            deviceName = activeDeviceName,
            negotiatedMtu = negotiatedMtu,
            servicesSummary = lastServicesSummary,
            ffe1Props = writeChar.properties,
            ffe2Props = notifyChar.properties,
            cccdStatus = cccdStatus,
            handshakeSent = true,
            handshakeAckHex = ackHex,
            rxCount = rxPacketCount,
            diagLog = getDiagLog()
        )
    }

    // -------------------------------------------------------------------------
    // 3. Clean Two-Phase Disconnect & client_if Release
    // -------------------------------------------------------------------------
    fun disconnect() {
        scope.launch {
            lifecycleMutex.withLock {
                closeExistingGattInternal(silent = false)
            }
        }
    }

    suspend fun disconnectSuspend() = withContext(Dispatchers.IO) {
        lifecycleMutex.withLock {
            closeExistingGattInternal(silent = false)
        }
    }

    private suspend fun closeExistingGattInternal(silent: Boolean) {
        scanCallback?.let { cb ->
            try { adapter?.bluetoothLeScanner?.stopScan(cb) } catch (_: Exception) {}
            scanCallback = null
        }
        val gatt = activeGatt
        if (gatt != null) {
            if (!silent) logDiag("Two-phase disconnect -> waiting STATE_DISCONNECTED -> gatt.close()")
            disconnectDeferred = CompletableDeferred()
            try { gatt.disconnect() } catch (_: Exception) {}
            // Wait cleanly for STATE_DISCONNECTED -> gatt.close(), or force-close on timeout
            withTimeoutOrNull(2_000L) { disconnectDeferred?.await() }
            try { activeGatt?.close() } catch (_: Exception) {}
            try { gatt.close() } catch (_: Exception) {}
        }
        activeGatt = null
        ffe1WriteChar = null
        ffe2NotifyChar = null
        if (!silent) {
            _state.value = XBloomConnectionState.DISCONNECTED
        }
    }

    // -------------------------------------------------------------------------
    // 4. Serialized FFE1 Frame Writer (WRITE_TYPE_NO_RESPONSE + <=100B Chunking)
    // -------------------------------------------------------------------------
    suspend fun sendCommandAndWaitAck(
        frame: ByteArray,
        expectedLowCmdByte: Byte? = frame.getOrNull(3),
        ackTimeoutMs: Long = 2_000L
    ): ByteArray? {
        while (ackChannel.tryReceive().isSuccess) { /* Drain stale notifications */ }
        if (!writeFrameRaw(frame)) return null

        return withTimeoutOrNull(ackTimeoutMs) {
            while (true) {
                val pkt = ackChannel.receive()
                // Inbound notifications start with 0x58 0x02; ACKs have 0x07 at byte 2 and low cmd byte at byte 3
                if (pkt.size >= 4 && pkt[0] == 0x58.toByte() && pkt[1] == 0x02.toByte()) {
                    if (expectedLowCmdByte == null || pkt[3] == expectedLowCmdByte) {
                        return@withTimeoutOrNull pkt
                    }
                }
            }
            @Suppress("UNREACHABLE_CODE") null
        }
    }

    suspend fun writeFrameWithDiagnostics(
        frame: ByteArray,
        waitAck: Boolean,
        expectedLowCmdByte: Byte? = frame.getOrNull(3),
        ackTimeoutMs: Long = 2_000L
    ): XBloomWriteOutcome = withContext(Dispatchers.IO) {
        if (!isReady()) {
            return@withContext XBloomWriteOutcome(
                ok = false,
                error = "xBloom is not connected (state=${_state.value}).",
                diagLog = getDiagLog()
            )
        }
        if (waitAck) {
            while (ackChannel.tryReceive().isSuccess) { /* Drain stale notifications */ }
        }
        val wrote = writeFrameRaw(frame)
        if (!wrote) {
            return@withContext XBloomWriteOutcome(
                ok = false,
                error = lastErrorText.ifBlank { "FFE1 write failed." },
                diagLog = getDiagLog()
            )
        }
        if (!waitAck) {
            return@withContext XBloomWriteOutcome(ok = true, echoed = false, statusCode = 0, diagLog = getDiagLog())
        }
        val ack = withTimeoutOrNull(ackTimeoutMs) {
            while (true) {
                val pkt = ackChannel.receive()
                if (pkt.size >= 4 && pkt[0] == 0x58.toByte() && pkt[1] == 0x02.toByte()) {
                    if (expectedLowCmdByte == null || pkt[3] == expectedLowCmdByte) {
                        return@withTimeoutOrNull pkt
                    }
                }
            }
            @Suppress("UNREACHABLE_CODE") null
        }
        XBloomWriteOutcome(
            ok = true,
            echoed = ack != null,
            ackHex = ack?.let { bytesToHex(it) } ?: "",
            statusCode = 0,
            diagLog = getDiagLog()
        )
    }

    suspend fun writeFrameRaw(frame: ByteArray): Boolean {
        val gatt = activeGatt ?: return false
        val writeChar = ffe1WriteChar ?: return false

        // Studio firmware V12.0D.500 REQUIRES WRITE_TYPE_NO_RESPONSE (ATT 0x52) on FFE1
        val supportsNoResp = (writeChar.properties and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0
        val writeType = if (supportsNoResp) {
            BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
        } else {
            BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT
        }

        // Chunk outbound writes to <= 100 bytes (and never larger than negotiated ATT payload mtu - 3)
        val effectiveChunk = minOf(MAX_CHUNK_BYTES, maxOf(20, negotiatedMtu - 3))
        var offset = 0
        while (offset < frame.size) {
            val end = minOf(offset + effectiveChunk, frame.size)
            val chunk = frame.copyOfRange(offset, end)

            val ok = gattOpMutex.withLock {
                charWriteDeferred = CompletableDeferred()
                val res = writeCharacteristicCompat(gatt, writeChar, chunk, writeType)
                if (res != BluetoothStatusCodes.SUCCESS) {
                    lastErrorText = "writeCharacteristic returned statusCode=$res (writeType=$writeType, chunk=${chunk.size}B)"
                    logDiag("ERR: $lastErrorText")
                    false
                } else {
                    val cbStatus = withTimeoutOrNull(3_000L) { charWriteDeferred?.await() }
                    if (cbStatus != BluetoothGatt.GATT_SUCCESS) {
                        lastErrorText = "onCharacteristicWrite failed (status=${cbStatus ?: "timeout"}, chunk=${chunk.size}B)"
                        logDiag("ERR: $lastErrorText")
                        false
                    } else {
                        true
                    }
                }
            }
            if (!ok) return false
            offset = end
            if (offset < frame.size) delay(20)
        }
        return true
    }

    // -------------------------------------------------------------------------
    // 5. Recipe Staging & Packet Builders
    // -------------------------------------------------------------------------
    suspend fun stageRecipe(
        doseGrams: Int,
        stageTemp1C: Float = 110.0f,
        stageTemp2C: Float = 90.0f,
        poursPayloadWithoutHeader: ByteArray,
        useGrinder: Boolean = true
    ): Boolean {
        require(doseGrams in 1..18) { "Dose must be 1..18g" }

        // 1. Dose (8102 / 0x1FA6): 3 int args, dose sits at arg[2] (payload offset 9)
        sendCommandAndWaitAck(buildType1Ints(CMD_SET_DOSE, 0, 0, doseGrams)) ?: return false
        delay(50)

        // 2. Stage Pre-heat Temps (8104 / 0x1FA8): 2 float32 LE args
        sendCommandAndWaitAck(buildType1Floats(CMD_SET_STAGE_TEMPS, stageTemp1C, stageTemp2C)) ?: return false
        delay(50)

        // 3. Pours + Grind (8001 / 0x1F41 or 8004 / 0x1F44) -> Arms machine to state 0x1F
        val poursCmd = if (useGrinder) CMD_POURS_GRIND_ON else CMD_POURS_GRIND_OFF
        val poursFrame = buildFrame(type = 0x01, cmdId = poursCmd, payload = poursPayloadWithoutHeader)
        sendCommandAndWaitAck(poursFrame) ?: return false

        return true
    }

    fun buildType1Ints(cmdId: Int, vararg args: Int): ByteArray {
        val payload = ByteBuffer.allocate(1 + args.size * 4).order(ByteOrder.LITTLE_ENDIAN)
        payload.put(0x01)
        args.forEach { payload.putInt(it) }
        return buildFrame(type = 0x01, cmdId = cmdId, payload = payload.array())
    }

    fun buildType1Floats(cmdId: Int, vararg args: Float): ByteArray {
        val payload = ByteBuffer.allocate(1 + args.size * 4).order(ByteOrder.LITTLE_ENDIAN)
        payload.put(0x01)
        args.forEach { payload.putInt(java.lang.Float.floatToRawIntBits(it)) }
        return buildFrame(type = 0x01, cmdId = cmdId, payload = payload.array())
    }

    fun buildFrame(type: Int, cmdId: Int, payload: ByteArray): ByteArray {
        val totalLen = 9 + payload.size + 2
        val buf = ByteBuffer.allocate(totalLen).order(ByteOrder.LITTLE_ENDIAN)
        buf.put(0x58.toByte())                     // Byte 0: 'X'
        buf.put(0x01.toByte())                     // Byte 1: Host -> Machine
        buf.put(type.toByte())                     // Byte 2: 0x01 (Type 1) or 0x02 (Type 2)
        buf.putShort((cmdId and 0xFFFF).toShort()) // Bytes 3..4: Command ID (u16 LE)
        buf.putInt(totalLen)                       // Bytes 5..8: Total frame length (u32 LE)
        buf.put(payload)                           // Bytes 9..N-3: Payload

        val crc = crc16Kermit(buf.array(), 0, totalLen - 2)
        buf.putShort(crc.toShort())                // Bytes N-2..N-1: CRC-16/KERMIT (u16 LE)
        return buf.array()
    }

    // CRC-16/KERMIT (poly 0x1021, init 0x0000, refIn=true, refOut=true, xorOut=0x0000)
    // Check value for "123456789" == 0x2189
    fun crc16Kermit(data: ByteArray, offset: Int = 0, length: Int = data.size): Int {
        var crc = 0x0000
        for (i in offset until (offset + length)) {
            crc = crc xor (data[i].toInt() and 0xFF)
            repeat(8) {
                crc = if ((crc and 0x0001) != 0) {
                    (crc ushr 1) xor 0x8408 // 0x8408 is 0x1021 bit-reflected
                } else {
                    crc ushr 1
                }
            }
        }
        return crc and 0xFFFF
    }

    private fun writeDescriptorCompat(
        gatt: BluetoothGatt,
        descriptor: BluetoothGattDescriptor,
        value: ByteArray
    ): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            gatt.writeDescriptor(descriptor, value)
        } else {
            @Suppress("DEPRECATION")
            descriptor.value = value
            @Suppress("DEPRECATION")
            if (gatt.writeDescriptor(descriptor)) BluetoothStatusCodes.SUCCESS else -1
        }
    }

    private fun writeCharacteristicCompat(
        gatt: BluetoothGatt,
        characteristic: BluetoothGattCharacteristic,
        value: ByteArray,
        writeType: Int
    ): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            gatt.writeCharacteristic(characteristic, value, writeType)
        } else {
            @Suppress("DEPRECATION")
            characteristic.value = value
            characteristic.writeType = writeType
            @Suppress("DEPRECATION")
            if (gatt.writeCharacteristic(characteristic)) BluetoothStatusCodes.SUCCESS else -1
        }
    }

    private fun failOutcome(err: String, st: XBloomConnectionState = XBloomConnectionState.ERROR): XBloomConnectOutcome {
        return XBloomConnectOutcome(
            ok = false,
            state = st,
            deviceId = activeDeviceId,
            deviceName = activeDeviceName,
            negotiatedMtu = negotiatedMtu,
            servicesSummary = lastServicesSummary,
            rxCount = rxPacketCount,
            error = err,
            diagLog = getDiagLog()
        )
    }

    private fun BluetoothGattCharacteristic.shortUuid(): Long =
        (uuid.mostSignificantBits ushr 32) and 0xFFFFL

    private fun shortUuidHex(u: UUID): String {
        val short16 = ((u.mostSignificantBits ushr 32) and 0xFFFFL).toString(16).uppercase(Locale.US).padStart(4, '0')
        return if (u == SERVICE_UUID) "xB:0x$short16" else "0x$short16"
    }

    private fun formatPropsCompact(props: Int): String {
        val parts = ArrayList<String>(4)
        if ((props and BluetoothGattCharacteristic.PROPERTY_READ) != 0) parts.add("r")
        if ((props and BluetoothGattCharacteristic.PROPERTY_WRITE) != 0) parts.add("w")
        if ((props and BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0) parts.add("wnr")
        if ((props and BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0) parts.add("n")
        if ((props and BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0) parts.add("i")
        return parts.joinToString(",")
    }

    fun bytesToHex(bytes: ByteArray): String {
        val sb = StringBuilder(bytes.size * 2)
        for (b in bytes) {
            sb.append(String.format(Locale.US, "%02x", b.toInt() and 0xFF))
        }
        return sb.toString()
    }

    fun hexToBytes(hex: String): ByteArray {
        val clean = hex.replace(Regex("[^0-9a-fA-F]"), "")
        val len = clean.length / 2
        val out = ByteArray(len)
        for (i in 0 until len) {
            out[i] = clean.substring(i * 2, i * 2 + 2).toInt(16).toByte()
        }
        return out
    }
}
