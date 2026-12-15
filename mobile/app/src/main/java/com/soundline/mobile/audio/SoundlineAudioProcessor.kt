package com.soundline.mobile.audio

import androidx.annotation.OptIn
import androidx.media3.common.C
import androidx.media3.common.audio.AudioProcessor
import androidx.media3.common.audio.BaseAudioProcessor
import androidx.media3.common.util.UnstableApi
import com.soundline.mobile.core.EqPreset
import java.nio.ByteBuffer
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicReference
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tanh

@OptIn(UnstableApi::class)
class SoundlineAudioProcessor : BaseAudioProcessor() {

    companion object {
        const val NUM_BANDS = 10
        const val SPECTRUM_WINDOW = 1024
        const val SPECTRUM_BINS = 24
        val BAND_FREQS_HZ = doubleArrayOf(
            31.25, 62.5, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0
        )
        val BAND_LABELS = listOf("31", "62", "125", "250", "500", "1k", "2k", "4k", "8k", "16k")

        fun presetBands(preset: EqPreset): FloatArray = when (preset) {
            EqPreset.BASS -> floatArrayOf(7.5f, 8.5f, 4.5f, 1.0f, 0.0f, 0.0f, 0.0f, 0.5f, 1.0f, 1.5f)
            EqPreset.VOICE -> floatArrayOf(-6.0f, -4.0f, -1.5f, 0.5f, 1.5f, 3.0f, 5.5f, 4.0f, 2.5f, 1.5f)
            EqPreset.CLUB -> floatArrayOf(5.5f, 7.5f, 4.0f, 0.0f, -1.0f, 0.0f, 1.5f, 3.0f, 4.0f, 4.0f)
            EqPreset.DEFAULT, EqPreset.CUSTOM -> FloatArray(NUM_BANDS)
        }

        private fun softLimit(x: Float): Float {
            val ax = abs(x)
            if (ax <= 0.85f) return x
            val sign = if (x >= 0f) 1f else -1f
            val excess = ax - 0.85f
            return sign * (0.85f + 0.14f * tanh(excess / 0.35f))
        }
    }

    private class Biquad {
        @Volatile var b0 = 1.0
        @Volatile var b1 = 0.0
        @Volatile var b2 = 0.0
        @Volatile var a1 = 0.0
        @Volatile var a2 = 0.0
        var z1L = 0.0
        var z2L = 0.0
        var z1R = 0.0
        var z2R = 0.0

        fun reset() {
            z1L = 0.0; z2L = 0.0; z1R = 0.0; z2R = 0.0
        }
    }

    private class CombFilter(length: Int) {
        private val buf = FloatArray(length)
        private var idx = 0
        private var filterStore = 0f

        fun clear() {
            buf.fill(0f)
            idx = 0
            filterStore = 0f
        }

        fun process(input: Float, feedback: Float, damp: Float): Float {
            val output = buf[idx]
            filterStore = output * (1f - damp) + filterStore * damp
            if (abs(filterStore) < 1e-15f) filterStore = 0f
            var next = input + filterStore * feedback
            if (abs(next) < 1e-15f) next = 0f
            buf[idx] = next
            idx = if (idx + 1 == buf.size) 0 else idx + 1
            return output
        }
    }

    private class AllpassFilter(length: Int) {
        private val buf = FloatArray(length)
        private var idx = 0

        fun clear() {
            buf.fill(0f)
            idx = 0
        }

        fun process(input: Float): Float {
            val bufOut = buf[idx]
            val out = bufOut - 0.5f * input
            var next = input + 0.5f * out
            if (abs(next) < 1e-15f) next = 0f
            buf[idx] = next
            idx = if (idx + 1 == buf.size) 0 else idx + 1
            return out
        }
    }

    private val filterLock = Any()
    private val eqStages = Array(NUM_BANDS) { Biquad() }
    private var currentSampleRate = 44100.0
    private var bandsDb = FloatArray(NUM_BANDS)
    @Volatile private var eqBypassed = true

    private val boostPercent = AtomicInteger(100)
    private val reverbPercent = AtomicInteger(0)
    private val normalizeEnabled = AtomicBoolean(false)
    private val presetRef = AtomicReference(EqPreset.DEFAULT)
    private val reverbClearPending = AtomicBoolean(false)

    private val combsL = arrayOf(CombFilter(1557), CombFilter(1617), CombFilter(1491), CombFilter(1422))
    private val combsR = arrayOf(CombFilter(1580), CombFilter(1640), CombFilter(1514), CombFilter(1445))
    private val allpassL = arrayOf(AllpassFilter(225), AllpassFilter(556))
    private val allpassR = arrayOf(AllpassFilter(248), AllpassFilter(579))

    private var smoothedGain = 1f
    private var smoothedWet = 0f
    private var normEnvSq = 0.04f
    private var smoothedNormGain = 1f

    private val spectrumRing = FloatArray(SPECTRUM_WINDOW)
    @Volatile private var spectrumWritePos = 0L
    private var lastSpectrumReadPos = 0L
    private val smoothedSpectrum = FloatArray(SPECTRUM_BINS)

    fun setBoostPercent(percent: Int) {
        boostPercent.set(percent.coerceIn(0, 600))
    }

    fun setReverbPercent(percent: Int) {
        reverbPercent.set(percent.coerceIn(0, 100))
    }

    fun setNormalizeEnabled(enabled: Boolean) {
        normalizeEnabled.set(enabled)
    }

    fun setPreset(preset: EqPreset) {
        synchronized(filterLock) {
            presetRef.set(preset)
            if (preset != EqPreset.CUSTOM) {
                bandsDb = presetBands(preset)
            }
            rebuildFiltersLocked()
        }
    }

    fun setBandsDb(newBands: List<Float>, markCustom: Boolean = true) {
        synchronized(filterLock) {
            for (i in 0 until NUM_BANDS) {
                bandsDb[i] = (newBands.getOrNull(i) ?: 0f).coerceIn(-12f, 12f)
            }
            if (markCustom) presetRef.set(EqPreset.CUSTOM)
            rebuildFiltersLocked()
        }
    }

    fun resetState() {
        synchronized(filterLock) {
            eqStages.forEach { it.reset() }
            normEnvSq = 0.04f
            smoothedNormGain = 1f
            smoothedWet = 0f
        }
        reverbClearPending.set(true)
    }

    fun computeSpectrum(): FloatArray {
        val pos = spectrumWritePos
        val out = FloatArray(SPECTRUM_BINS)
        if (pos == lastSpectrumReadPos || pos < SPECTRUM_WINDOW) {
            for (b in 0 until SPECTRUM_BINS) {
                smoothedSpectrum[b] *= 0.68f
                if (smoothedSpectrum[b] < 0.004f) smoothedSpectrum[b] = 0f
                out[b] = smoothedSpectrum[b]
            }
            return out
        }
        lastSpectrumReadPos = pos

        val samples = FloatArray(SPECTRUM_WINDOW)
        val start = pos - SPECTRUM_WINDOW
        for (i in 0 until SPECTRUM_WINDOW) {
            val raw = spectrumRing[((start + i) and (SPECTRUM_WINDOW - 1).toLong()).toInt()]
            val hann = 0.5 - 0.5 * cos((2.0 * PI * i) / (SPECTRUM_WINDOW - 1))
            samples[i] = raw * hann.toFloat()
        }

        val minFreq = 42.0
        val maxFreq = 15500.0
        val freqRatio = maxFreq / minFreq
        val sr = currentSampleRate.coerceAtLeast(8000.0)

        for (b in 0 until SPECTRUM_BINS) {
            val freq = minFreq * freqRatio.pow(b.toDouble() / (SPECTRUM_BINS - 1))
            val omega = 2.0 * PI * freq / sr
            val coeff = 2.0 * cos(omega)
            var s1 = 0.0
            var s2 = 0.0
            for (n in 0 until SPECTRUM_WINDOW) {
                val s0 = samples[n] + coeff * s1 - s2
                s2 = s1
                s1 = s0
            }
            val power = max(0.0, s1 * s1 + s2 * s2 - coeff * s1 * s2)
            val mag = sqrt(power) / (SPECTRUM_WINDOW * 0.25)
            val db = 20.0 * log10(mag + 1e-6)
            val norm = ((db + 54.0) / 50.0).coerceIn(0.0, 1.0)
            val target = norm.pow(0.90).toFloat()
            val cur = smoothedSpectrum[b]
            val rate = if (target > cur) 0.68f else 0.36f
            smoothedSpectrum[b] = cur + rate * (target - cur)
            out[b] = smoothedSpectrum[b]
        }
        return out
    }

    override fun onConfigure(inputAudioFormat: AudioProcessor.AudioFormat): AudioProcessor.AudioFormat {
        if (inputAudioFormat.encoding != C.ENCODING_PCM_16BIT && inputAudioFormat.encoding != C.ENCODING_PCM_FLOAT) {
            throw AudioProcessor.UnhandledAudioFormatException(inputAudioFormat)
        }
        if (inputAudioFormat.channelCount != 1 && inputAudioFormat.channelCount != 2) {
            throw AudioProcessor.UnhandledAudioFormatException(inputAudioFormat)
        }
        synchronized(filterLock) {
            currentSampleRate = inputAudioFormat.sampleRate.toDouble().coerceAtLeast(8000.0)
            rebuildFiltersLocked()
        }
        return inputAudioFormat
    }

    override fun onFlush() {
        resetState()
    }

    override fun onReset() {
        resetState()
        spectrumRing.fill(0f)
        spectrumWritePos = 0L
        lastSpectrumReadPos = 0L
        smoothedSpectrum.fill(0f)
    }

    override fun queueInput(inputBuffer: ByteBuffer) {
        val remaining = inputBuffer.remaining()
        if (remaining == 0) return

        val channels = inputAudioFormat.channelCount
        val isFloat = inputAudioFormat.encoding == C.ENCODING_PCM_FLOAT
        val bytesPerSample = if (isFloat) 4 else 2
        val frameCount = remaining / (bytesPerSample * channels)
        if (frameCount <= 0) return

        val origOrder = inputBuffer.order()
        if (origOrder != java.nio.ByteOrder.LITTLE_ENDIAN) {
            inputBuffer.order(java.nio.ByteOrder.LITTLE_ENDIAN)
        }

        val outBuf = replaceOutputBuffer(frameCount * bytesPerSample * channels)

        if (reverbClearPending.getAndSet(false)) {
            combsL.forEach { it.clear() }
            combsR.forEach { it.clear() }
            allpassL.forEach { it.clear() }
            allpassR.forEach { it.clear() }
        }

        val boostScale = boostPercent.get() / 100f
        val revRatio = reverbPercent.get() / 100f
        val targetWet = revRatio * 0.42f
        val combFeedback = 0.74f + 0.10f * revRatio
        val combDamp = 0.36f
        val normActive = normalizeEnabled.get()
        val visScale = boostScale.coerceIn(0.40f, 2.0f)

        val gainStep = (boostScale - smoothedGain) / frameCount.toFloat()
        val wetStep = (targetWet - smoothedWet) / frameCount.toFloat()
        var gain = smoothedGain
        var wet = smoothedWet
        var writePos = spectrumWritePos
        val useEq = !eqBypassed

        for (i in 0 until frameCount) {
            var l = if (isFloat) inputBuffer.getFloat().toDouble() else (inputBuffer.getShort() / 32768.0)
            var r = if (channels == 2) {
                if (isFloat) inputBuffer.getFloat().toDouble() else (inputBuffer.getShort() / 32768.0)
            } else {
                l
            }

            if (useEq) {
                for (st in eqStages) {
                    val outL = st.b0 * l + st.z1L
                    st.z1L = st.b1 * l - st.a1 * outL + st.z2L
                    st.z2L = st.b2 * l - st.a2 * outL
                    l = outL

                    val outR = st.b0 * r + st.z1R
                    st.z1R = st.b1 * r - st.a1 * outR + st.z2R
                    st.z2R = st.b2 * r - st.a2 * outR
                    r = outR
                }
            }

            var fl = l.toFloat()
            var fr = r.toFloat()

            wet += wetStep
            if (wet > 0.0005f || targetWet > 0.0005f) {
                val monoIn = (fl + fr) * 0.5f * 0.16f
                var wetL = 0f
                var wetR = 0f
                for (c in 0 until 4) {
                    wetL += combsL[c].process(monoIn, combFeedback, combDamp)
                    wetR += combsR[c].process(monoIn, combFeedback, combDamp)
                }
                for (a in 0 until 2) {
                    wetL = allpassL[a].process(wetL)
                    wetR = allpassR[a].process(wetR)
                }
                val dryKeep = 1f - 0.22f * wet
                fl = fl * dryKeep + wetL * wet
                fr = fr * dryKeep + wetR * wet
            }

            val power = 0.5f * (fl * fl + fr * fr)
            val envAlpha = if (power > normEnvSq) 0.00022f else 0.000018f
            normEnvSq += envAlpha * (power - normEnvSq)
            val rms = sqrt(max(0f, normEnvSq))
            var desiredNorm = 1f
            if (normActive && rms > 0.006f) {
                desiredNorm = (0.20f / rms).coerceIn(0.45f, 2.15f)
            }
            smoothedNormGain += (desiredNorm - smoothedNormGain) * 0.00025f
            fl *= smoothedNormGain
            fr *= smoothedNormGain

            val monoVis = softLimit(0.5f * (fl + fr) * visScale)
            spectrumRing[(writePos and (SPECTRUM_WINDOW - 1).toLong()).toInt()] = monoVis
            writePos++

            gain += gainStep
            val outL = softLimit(fl * gain)
            val outR = softLimit(fr * gain)

            if (isFloat) {
                outBuf.putFloat(outL)
                if (channels == 2) outBuf.putFloat(outR)
            } else {
                outBuf.putShort((outL * 32767f).toInt().coerceIn(-32768, 32767).toShort())
                if (channels == 2) {
                    outBuf.putShort((outR * 32767f).toInt().coerceIn(-32768, 32767).toShort())
                }
            }
        }

        spectrumWritePos = writePos
        smoothedGain = boostScale
        smoothedWet = targetWet
        if (origOrder != java.nio.ByteOrder.LITTLE_ENDIAN) {
            inputBuffer.order(origOrder)
        }
        outBuf.flip()
    }

    private fun rebuildFiltersLocked() {
        var anyActive = false
        for (i in 0 until NUM_BANDS) {
            val db = bandsDb[i].toDouble()
            val st = eqStages[i]
            if (abs(db) >= 0.05) {
                anyActive = true
                val a = 10.0.pow(db / 40.0)
                val w0 = 2.0 * PI * BAND_FREQS_HZ[i].coerceAtMost(currentSampleRate * 0.45) / currentSampleRate
                val cosW0 = cos(w0)
                val sinW0 = sin(w0)
                val alpha = sinW0 / (2.0 * 1.414)
                val a0 = 1.0 + alpha / a
                st.b0 = (1.0 + alpha * a) / a0
                st.b1 = (-2.0 * cosW0) / a0
                st.b2 = (1.0 - alpha * a) / a0
                st.a1 = (-2.0 * cosW0) / a0
                st.a2 = (1.0 - alpha / a) / a0
            } else {
                st.b0 = 1.0; st.b1 = 0.0; st.b2 = 0.0; st.a1 = 0.0; st.a2 = 0.0
            }
        }
        if (!anyActive && !eqBypassed) {
            eqStages.forEach { it.reset() }
        }
        eqBypassed = !anyActive
    }
}
