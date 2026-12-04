package pt.afonso.tracker

import android.os.Build
import android.os.SystemClock
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerativeModel
import com.google.mlkit.genai.prompt.ModelPreference
import com.google.mlkit.genai.prompt.ModelReleaseStage
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import com.google.mlkit.genai.prompt.generationConfig
import com.google.mlkit.genai.prompt.modelConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeout

/**
 * Gemini Nano on the phone (ML Kit GenAI Prompt API, through Android AICore), test version only. It reads what a
 * parent typed or said and returns JSON for the page to check; it never saves anything. The text never leaves the
 * phone. status(): unavailable | downloadable | downloading | available (with the model's name when available);
 * download(): progress as "download" events {state: started|progress|done|error, total, got, code};
 * extract({text, lang, context, instructions, timeout}): {text (the model's answer), ms}.
 */
@CapacitorPlugin(name = "Nano")
class NanoPlugin : Plugin() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var model: GenerativeModel? = null
    private var dl: Job? = null

    private fun client(): GenerativeModel = model ?: Generation.getClient(generationConfig {
        modelConfig = modelConfig {
            releaseStage = ModelReleaseStage.STABLE
            preference = ModelPreference.FAST
        }
    }).also { model = it }

    private fun name(s: Int) = when (s) {
        FeatureStatus.AVAILABLE -> "available"
        FeatureStatus.DOWNLOADING -> "downloading"
        FeatureStatus.DOWNLOADABLE -> "downloadable"
        else -> "unavailable"
    }

    @PluginMethod
    fun status(call: PluginCall) {
        val r = JSObject().put("sdk", Build.VERSION.SDK_INT).put("device", Build.MANUFACTURER + " " + Build.MODEL)
        if (Build.VERSION.SDK_INT < 26) { call.resolve(r.put("status", "unavailable").put("why", "android")); return }
        scope.launch {
            try {
                val m = client()
                val s = m.checkStatus()
                r.put("status", name(s)).put("code", s)
                if (s == FeatureStatus.AVAILABLE) try { r.put("version", m.getBaseModelName()) } catch (e: Throwable) { }
                call.resolve(r)
            } catch (e: Throwable) {
                call.resolve(r.put("status", "unavailable").put("why", e.message ?: e.javaClass.simpleName))
            }
        }
    }

    @PluginMethod
    fun download(call: PluginCall) {
        if (Build.VERSION.SDK_INT < 26) { call.reject("unavailable"); return }
        if (dl?.isActive == true) { call.resolve(JSObject().put("state", "running")); return }
        call.resolve(JSObject().put("state", "started"))
        dl = scope.launch {
            var total = 0L
            try {
                client().download().collect { st ->
                    when (st) {
                        is DownloadStatus.DownloadStarted -> { total = st.bytesToDownload; ev("started", total, 0L, null) }
                        is DownloadStatus.DownloadProgress -> ev("progress", total, st.totalBytesDownloaded, null)
                        is DownloadStatus.DownloadCompleted -> ev("done", total, total, null)
                        is DownloadStatus.DownloadFailed -> ev("error", total, 0L, st.e.message ?: "failed")
                    }
                }
            } catch (e: Throwable) {
                ev("error", total, 0L, e.message ?: e.javaClass.simpleName)
            }
        }
    }

    private fun ev(state: String, total: Long, got: Long, code: String?) {
        val r = JSObject().put("state", state).put("total", total).put("got", got)
        if (code != null) r.put("code", code)
        notifyListeners("download", r)
    }

    @PluginMethod
    fun extract(call: PluginCall) {
        val text = call.getString("text")?.take(6000) // a long talk from the continuous recording
        if (text.isNullOrBlank()) { call.reject("text"); return }
        val prompt = (call.getString("instructions") ?: "") + "\n\nLanguage: " + (call.getString("lang") ?: "pt") +
            "\nContext: " + (call.getString("context") ?: "{}") + "\nText: " + text + "\nJSON:"
        val limit = (call.getInt("timeout") ?: 2500).coerceIn(500, 10000).toLong()
        scope.launch {
            val t0 = SystemClock.elapsedRealtime()
            try {
                val req = generateContentRequest(TextPart(prompt)) {
                    temperature = 0.1f
                    topK = 1
                    maxOutputTokens = (call.getInt("maxTokens") ?: 320).coerceIn(64, 1024)
                    candidateCount = 1
                }
                val res = withTimeout(limit) { client().generateContent(req) }
                val out = res.candidates.firstOrNull()?.text ?: ""
                call.resolve(JSObject().put("text", out).put("ms", SystemClock.elapsedRealtime() - t0))
            } catch (e: TimeoutCancellationException) {
                call.reject("timeout")
            } catch (e: Throwable) {
                call.reject(e.message ?: e.javaClass.simpleName)
            }
        }
    }

    override fun handleOnDestroy() {
        scope.cancel()
        try { model?.close() } catch (e: Throwable) { }
        model = null
    }
}
