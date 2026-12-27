#include "audio/AudioDsp.hpp"

#include <algorithm>
#include <cmath>

namespace our::audio {

namespace {
constexpr double kPi = 3.14159265358979323846;

float softLimit(float x) noexcept {
    // Transparent linear zone up to 0.85, smooth asymptotic saturation above
    const float ax = std::abs(x);
    if (ax <= 0.85f) {
        return x;
    }
    const float sign = x >= 0.0f ? 1.0f : -1.0f;
    const float excess = ax - 0.85f;
    return sign * (0.85f + 0.14f * std::tanh(excess / 0.35f));
}
}  // namespace

EqPreset eqPresetFromString(std::string_view s) {
    if (s == "voice") return EqPreset::Voice;
    if (s == "bass") return EqPreset::Bass;
    if (s == "club") return EqPreset::Club;
    if (s == "custom") return EqPreset::Custom;
    return EqPreset::Default;
}

std::string eqPresetToString(EqPreset preset) {
    switch (preset) {
        case EqPreset::Voice: return "voice";
        case EqPreset::Bass: return "bass";
        case EqPreset::Club: return "club";
        case EqPreset::Custom: return "custom";
        default: return "default";
    }
}

float AudioDsp::CombFilter::process(float input, float feedback, float damp) noexcept {
    const float output = buf[idx];
    filterStore = output * (1.0f - damp) + filterStore * damp;
    if (std::abs(filterStore) < 1e-15f) filterStore = 0.0f;
    float next = input + filterStore * feedback;
    if (std::abs(next) < 1e-15f) next = 0.0f;
    buf[idx] = next;
    idx = (idx + 1 == buf.size()) ? 0 : (idx + 1);
    return output;
}

float AudioDsp::AllpassFilter::process(float input) noexcept {
    const float bufOut = buf[idx];
    const float out = bufOut - 0.5f * input;
    float next = input + 0.5f * out;
    if (std::abs(next) < 1e-15f) next = 0.0f;
    buf[idx] = next;
    idx = (idx + 1 == buf.size()) ? 0 : (idx + 1);
    return out;
}

std::array<float, AudioDsp::kNumBands> AudioDsp::presetBands(EqPreset preset) {
    switch (preset) {
        case EqPreset::Bass:
            return {7.5f, 8.5f, 4.5f, 1.0f, 0.0f, 0.0f, 0.0f, 0.5f, 1.0f, 1.5f};
        case EqPreset::Voice:
            return {-6.0f, -4.0f, -1.5f, 0.5f, 1.5f, 3.0f, 5.5f, 4.0f, 2.5f, 1.5f};
        case EqPreset::Club:
            return {5.5f, 7.5f, 4.0f, 0.0f, -1.0f, 0.0f, 1.5f, 3.0f, 4.0f, 4.0f};
        case EqPreset::Default:
        case EqPreset::Custom:
        default:
            return {};
    }
}

AudioDsp::AudioDsp() {
    static constexpr std::array<size_t, kNumCombs> kCombLengthsL{1557, 1617, 1491, 1422};
    static constexpr std::array<size_t, kNumAllpass> kAllpassLengthsL{225, 556};
    constexpr size_t kStereoSpread = 23;
    for (size_t i = 0; i < kNumCombs; ++i) {
        combsL_[i].init(kCombLengthsL[i]);
        combsR_[i].init(kCombLengthsL[i] + kStereoSpread);
    }
    for (size_t i = 0; i < kNumAllpass; ++i) {
        allpassL_[i].init(kAllpassLengthsL[i]);
        allpassR_[i].init(kAllpassLengthsL[i] + kStereoSpread);
    }
    for (auto& s : spectrumRing_) {
        s.store(0.0f, std::memory_order_relaxed);
    }
    std::scoped_lock lock(mutex_);
    bandsDb_ = presetBands(EqPreset::Default);
    rebuildFiltersLocked(true);
}

void AudioDsp::setBoostPercent(int percent) {
    boostPercent_.store(std::clamp(percent, 0, 600));
}

int AudioDsp::boostPercent() const {
    return boostPercent_.load();
}

void AudioDsp::setPreset(EqPreset preset) {
    std::scoped_lock lock(mutex_);
    preset_.store(preset);
    if (preset != EqPreset::Custom) {
        bandsDb_ = presetBands(preset);
    }
    rebuildFiltersLocked(false);
}

EqPreset AudioDsp::preset() const {
    return preset_.load();
}

void AudioDsp::setBandsDb(const std::array<float, kNumBands>& bandsDb, bool markCustom) {
    std::scoped_lock lock(mutex_);
    for (size_t i = 0; i < kNumBands; ++i) {
        const float v = std::isfinite(bandsDb[i]) ? std::clamp(bandsDb[i], -12.0f, 12.0f) : 0.0f;
        bandsDb_[i] = v;
    }
    if (markCustom) {
        preset_.store(EqPreset::Custom);
    }
    rebuildFiltersLocked(false);
}

void AudioDsp::setBandDb(size_t bandIndex, float db) {
    if (bandIndex >= kNumBands) {
        return;
    }
    std::scoped_lock lock(mutex_);
    bandsDb_[bandIndex] = std::isfinite(db) ? std::clamp(db, -12.0f, 12.0f) : 0.0f;
    preset_.store(EqPreset::Custom);
    rebuildFiltersLocked(false);
}

std::array<float, AudioDsp::kNumBands> AudioDsp::bandsDb() const {
    std::scoped_lock lock(mutex_);
    return bandsDb_;
}

void AudioDsp::setReverbPercent(int percent) {
    reverbPercent_.store(std::clamp(percent, 0, 100));
}

int AudioDsp::reverbPercent() const {
    return reverbPercent_.load();
}

void AudioDsp::setNormalizeEnabled(bool enabled) {
    normalizeEnabled_.store(enabled);
}

bool AudioDsp::normalizeEnabled() const {
    return normalizeEnabled_.load();
}

void AudioDsp::resetState() {
    {
        std::scoped_lock lock(mutex_);
        for (auto& s : eqStages_) {
            s.reset();
        }
        normEnvSq_ = 0.04f;
        smoothedNormGain_ = 1.0f;
        smoothedWet_ = 0.0f;
    }
    reverbClearPending_.store(true, std::memory_order_release);
    beatResetPending_.store(true, std::memory_order_release);
    beatLevel_.store(0.0f, std::memory_order_release);
}

void AudioDsp::resetSpectrum() {
    for (auto& s : spectrumRing_) {
        s.store(0.0f, std::memory_order_relaxed);
    }
    spectrumWritePos_.store(0, std::memory_order_release);
    beatResetPending_.store(true, std::memory_order_release);
    beatLevel_.store(0.0f, std::memory_order_release);
    std::scoped_lock lock(spectrumReadMutex_);
    smoothedSpectrum_.fill(0.0f);
    lastSpectrumWritePos_ = 0;
}

AudioDsp::BeatSnapshot AudioDsp::beatSnapshot() const noexcept {
    return BeatSnapshot{
        beatLevel_.load(std::memory_order_acquire),
        beatSeq_.load(std::memory_order_acquire),
    };
}

void AudioDsp::rebuildFiltersLocked(bool allowResetStates) {
    bool anyActive = false;
    for (size_t i = 0; i < kNumBands; ++i) {
        const float db = bandsDb_[i];
        Biquad coeff;
        if (std::abs(db) >= 0.05f) {
            anyActive = true;
            coeff = makePeaking(kSampleRate, kBandFreqsHz[i], static_cast<double>(db), 1.414);
        } else {
            coeff = makeFlat();
        }
        eqStages_[i].b0 = coeff.b0;
        eqStages_[i].b1 = coeff.b1;
        eqStages_[i].b2 = coeff.b2;
        eqStages_[i].a1 = coeff.a1;
        eqStages_[i].a2 = coeff.a2;
        if (allowResetStates) {
            eqStages_[i].reset();
        }
    }
    if (!anyActive && !eqBypassed_) {
        for (auto& s : eqStages_) {
            s.reset();
        }
    }
    eqBypassed_ = !anyActive;
}

AudioDsp::Biquad AudioDsp::makeFlat() {
    return Biquad{};
}

AudioDsp::Biquad AudioDsp::makeLowShelf(double sampleRate, double freqHz, double gainDb, double q) {
    const double A = std::pow(10.0, gainDb / 40.0);
    const double w0 = 2.0 * kPi * freqHz / sampleRate;
    const double cosW0 = std::cos(w0);
    const double sinW0 = std::sin(w0);
    const double alpha = sinW0 / (2.0 * q);
    const double twoSqrtAAlpha = 2.0 * std::sqrt(A) * alpha;

    const double a0 = (A + 1.0) + (A - 1.0) * cosW0 + twoSqrtAAlpha;
    Biquad bq;
    bq.b0 = (A * ((A + 1.0) - (A - 1.0) * cosW0 + twoSqrtAAlpha)) / a0;
    bq.b1 = (2.0 * A * ((A - 1.0) - (A + 1.0) * cosW0)) / a0;
    bq.b2 = (A * ((A + 1.0) - (A - 1.0) * cosW0 - twoSqrtAAlpha)) / a0;
    bq.a1 = (-2.0 * ((A - 1.0) + (A + 1.0) * cosW0)) / a0;
    bq.a2 = ((A + 1.0) + (A - 1.0) * cosW0 - twoSqrtAAlpha) / a0;
    return bq;
}

AudioDsp::Biquad AudioDsp::makeHighShelf(double sampleRate, double freqHz, double gainDb, double q) {
    const double A = std::pow(10.0, gainDb / 40.0);
    const double w0 = 2.0 * kPi * freqHz / sampleRate;
    const double cosW0 = std::cos(w0);
    const double sinW0 = std::sin(w0);
    const double alpha = sinW0 / (2.0 * q);
    const double twoSqrtAAlpha = 2.0 * std::sqrt(A) * alpha;

    const double a0 = (A + 1.0) - (A - 1.0) * cosW0 + twoSqrtAAlpha;
    Biquad bq;
    bq.b0 = (A * ((A + 1.0) + (A - 1.0) * cosW0 + twoSqrtAAlpha)) / a0;
    bq.b1 = (-2.0 * A * ((A - 1.0) + (A + 1.0) * cosW0)) / a0;
    bq.b2 = (A * ((A + 1.0) + (A - 1.0) * cosW0 - twoSqrtAAlpha)) / a0;
    bq.a1 = (2.0 * ((A - 1.0) - (A + 1.0) * cosW0)) / a0;
    bq.a2 = ((A + 1.0) - (A - 1.0) * cosW0 - twoSqrtAAlpha) / a0;
    return bq;
}

AudioDsp::Biquad AudioDsp::makePeaking(double sampleRate, double freqHz, double gainDb, double q) {
    const double A = std::pow(10.0, gainDb / 40.0);
    const double w0 = 2.0 * kPi * freqHz / sampleRate;
    const double cosW0 = std::cos(w0);
    const double sinW0 = std::sin(w0);
    const double alpha = sinW0 / (2.0 * q);

    const double a0 = 1.0 + alpha / A;
    Biquad bq;
    bq.b0 = (1.0 + alpha * A) / a0;
    bq.b1 = (-2.0 * cosW0) / a0;
    bq.b2 = (1.0 - alpha * A) / a0;
    bq.a1 = (-2.0 * cosW0) / a0;
    bq.a2 = (1.0 - alpha / A) / a0;
    return bq;
}

AudioDsp::Biquad AudioDsp::makeHighPass(double sampleRate, double freqHz, double q) {
    const double w0 = 2.0 * kPi * freqHz / sampleRate;
    const double cosW0 = std::cos(w0);
    const double sinW0 = std::sin(w0);
    const double alpha = sinW0 / (2.0 * q);

    const double a0 = 1.0 + alpha;
    Biquad bq;
    bq.b0 = ((1.0 + cosW0) * 0.5) / a0;
    bq.b1 = (-(1.0 + cosW0)) / a0;
    bq.b2 = ((1.0 + cosW0) * 0.5) / a0;
    bq.a1 = (-2.0 * cosW0) / a0;
    bq.a2 = (1.0 - alpha) / a0;
    return bq;
}

void AudioDsp::processStereo(float* interleavedStereo, size_t frameCount, float masterVolumeGain) {
    if (frameCount == 0 || !interleavedStereo) {
        return;
    }

    if (reverbClearPending_.exchange(false, std::memory_order_acquire)) {
        for (auto& c : combsL_) c.clear();
        for (auto& c : combsR_) c.clear();
        for (auto& a : allpassL_) a.clear();
        for (auto& a : allpassR_) a.clear();
    }

    if (beatResetPending_.exchange(false, std::memory_order_acquire)) {
        beatLp1_ = 0.0f;
        beatLp2_ = 0.0f;
        beatBlockEnergy_ = 0.0f;
        beatBlockCount_ = 0;
        beatAvgEnv_ = 0.0f;
        prevBassRms_ = 0.0f;
        beatCooldownFrames_ = 0;
        beatPulse_ = 0.0f;
        lastPublishedBeat_ = 0.0f;
    }

    const float boostScale = static_cast<float>(boostPercent_.load(std::memory_order_relaxed)) / 100.0f;
    const float targetGain = masterVolumeGain * boostScale;
    const float revRatio = static_cast<float>(reverbPercent_.load(std::memory_order_relaxed)) / 100.0f;
    const float targetWet = revRatio * 0.42f;
    const float combFeedback = 0.74f + 0.10f * revRatio;
    constexpr float combDamp = 0.36f;
    const bool normActive = normalizeEnabled_.load(std::memory_order_relaxed);
    const bool mutedOutput = masterVolumeGain <= 0.0001f;
    const float visScale = mutedOutput ? 0.0f : std::clamp(boostScale, 0.40f, 2.0f);

    std::unique_lock lock(mutex_, std::try_to_lock);
    const bool useStages = lock.owns_lock() && !eqBypassed_;

    const float gainStep = (targetGain - smoothedGain_) / static_cast<float>(frameCount);
    const float wetStep = (targetWet - smoothedWet_) / static_cast<float>(frameCount);
    float gain = smoothedGain_;
    float wet = smoothedWet_;
    uint64_t writePos = spectrumWritePos_.load(std::memory_order_relaxed);

    for (size_t i = 0; i < frameCount; ++i) {
        double l = static_cast<double>(interleavedStereo[i * 2]);
        double r = static_cast<double>(interleavedStereo[i * 2 + 1]);

        if (useStages) {
            for (auto& st : eqStages_) {
                const double outL = st.b0 * l + st.z1L;
                st.z1L = st.b1 * l - st.a1 * outL + st.z2L;
                st.z2L = st.b2 * l - st.a2 * outL;
                l = outL;

                const double outR = st.b0 * r + st.z1R;
                st.z1R = st.b1 * r - st.a1 * outR + st.z2R;
                st.z2R = st.b2 * r - st.a2 * outR;
                r = outR;
            }
        }

        float fl = static_cast<float>(l);
        float fr = static_cast<float>(r);

        wet += wetStep;
        if (wet > 0.0005f || targetWet > 0.0005f) {
            const float monoIn = (fl + fr) * 0.5f * 0.16f;
            float wetL = 0.0f;
            float wetR = 0.0f;
            for (size_t c = 0; c < kNumCombs; ++c) {
                wetL += combsL_[c].process(monoIn, combFeedback, combDamp);
                wetR += combsR_[c].process(monoIn, combFeedback, combDamp);
            }
            for (size_t a = 0; a < kNumAllpass; ++a) {
                wetL = allpassL_[a].process(wetL);
                wetR = allpassR_[a].process(wetR);
            }
            const float dryKeep = 1.0f - 0.22f * wet;
            fl = fl * dryKeep + wetL * wet;
            fr = fr * dryKeep + wetR * wet;
        }

        const float power = 0.5f * (fl * fl + fr * fr);
        const float envAlpha = (power > normEnvSq_) ? 0.00022f : 0.000018f;
        normEnvSq_ += envAlpha * (power - normEnvSq_);
        const float rms = std::sqrt(std::max(0.0f, normEnvSq_));
        float desiredNorm = 1.0f;
        if (normActive && rms > 0.006f) {
            desiredNorm = std::clamp(0.20f / rms, 0.45f, 2.15f);
        }
        smoothedNormGain_ += (desiredNorm - smoothedNormGain_) * 0.00025f;
        fl *= smoothedNormGain_;
        fr *= smoothedNormGain_;

        const float monoVis = mutedOutput ? 0.0f : softLimit(0.5f * (fl + fr) * visScale);
        spectrumRing_[writePos & (kSpectrumWindowSize - 1)].store(monoVis, std::memory_order_relaxed);
        ++writePos;

        // 2-pole ~130 Hz low-pass for dedicated kick/beat onset detection
        constexpr float kBeatLpAlpha = 0.01835f;
        constexpr size_t kBeatHopSamples = 441;  // ~10 ms at 44.1 kHz
        constexpr float kBeatInvHopSamples = 1.0f / static_cast<float>(kBeatHopSamples);
        beatLp1_ += kBeatLpAlpha * (monoVis - beatLp1_);
        beatLp2_ += kBeatLpAlpha * (beatLp1_ - beatLp2_);
        beatBlockEnergy_ += beatLp2_ * beatLp2_;
        if (++beatBlockCount_ >= kBeatHopSamples) {
            const float bassRms = std::sqrt(beatBlockEnergy_ * kBeatInvHopSamples);
            beatBlockEnergy_ = 0.0f;
            beatBlockCount_ = 0;

            beatAvgEnv_ += (bassRms - beatAvgEnv_) * 0.045f;
            if (beatCooldownFrames_ > 0) {
                --beatCooldownFrames_;
            }

            const float ratio = (beatAvgEnv_ > 0.012f) ? (bassRms / beatAvgEnv_) : 0.0f;
            const float delta = bassRms - prevBassRms_;
            prevBassRms_ = bassRms;

            beatPulse_ *= 0.90f;
            if (beatPulse_ < 0.004f) {
                beatPulse_ = 0.0f;
            }

            const bool onset = (beatCooldownFrames_ == 0) && (bassRms > 0.032f) &&
                               (ratio > 1.26f || (delta > 0.022f && bassRms > beatAvgEnv_ * 1.14f));
            if (onset) {
                const float strength = std::clamp(
                    (ratio - 1.12f) * 1.35f + std::max(0.0f, delta) * 4.5f,
                    0.55f,
                    1.0f);
                beatPulse_ = std::max(beatPulse_, strength);
                beatCooldownFrames_ = 20;  // ~200 ms refractory period
                beatSeq_.fetch_add(1, std::memory_order_release);
            }

            const float subFloor = std::clamp(bassRms * 1.8f, 0.0f, 1.0f) * 0.30f;
            const float nextLevel = std::max(beatPulse_, subFloor);
            if (std::abs(nextLevel - lastPublishedBeat_) > 0.001f) {
                lastPublishedBeat_ = nextLevel;
                beatLevel_.store(nextLevel, std::memory_order_release);
            }
        }

        gain += gainStep;
        interleavedStereo[i * 2] = softLimit(fl * gain);
        interleavedStereo[i * 2 + 1] = softLimit(fr * gain);
    }

    spectrumWritePos_.store(writePos, std::memory_order_release);
    smoothedGain_ = targetGain;
    smoothedWet_ = targetWet;
}

void AudioDsp::computeSpectrum(std::array<float, kSpectrumBins>& outBars) {
    struct SpectrumTables {
        std::array<float, kSpectrumWindowSize> hann{};
        std::array<double, kSpectrumBins> coeff{};

        SpectrumTables() {
            constexpr double kMinFreq = 42.0;
            constexpr double kMaxFreq = 15500.0;
            const double freqRatio = kMaxFreq / kMinFreq;
            for (size_t i = 0; i < kSpectrumWindowSize; ++i) {
                hann[i] = static_cast<float>(
                    0.5 - 0.5 * std::cos((2.0 * kPi * static_cast<double>(i)) /
                                         static_cast<double>(kSpectrumWindowSize - 1)));
            }
            for (size_t b = 0; b < kSpectrumBins; ++b) {
                const double freq =
                    kMinFreq * std::pow(freqRatio, static_cast<double>(b) / static_cast<double>(kSpectrumBins - 1));
                const double omega = 2.0 * kPi * freq / kSampleRate;
                coeff[b] = 2.0 * std::cos(omega);
            }
        }
    };
    static const SpectrumTables kTables;

    std::scoped_lock lock(spectrumReadMutex_);
    const uint64_t pos = spectrumWritePos_.load(std::memory_order_acquire);
    if (pos == lastSpectrumWritePos_) {
        for (size_t b = 0; b < kSpectrumBins; ++b) {
            smoothedSpectrum_[b] *= 0.68f;
            if (smoothedSpectrum_[b] < 0.004f) {
                smoothedSpectrum_[b] = 0.0f;
            }
            outBars[b] = smoothedSpectrum_[b];
        }
        return;
    }
    lastSpectrumWritePos_ = pos;

    std::array<float, kSpectrumWindowSize> samples{};
    const uint64_t start = pos - kSpectrumWindowSize;
    for (size_t i = 0; i < kSpectrumWindowSize; ++i) {
        const float raw = spectrumRing_[(start + i) & (kSpectrumWindowSize - 1)].load(std::memory_order_relaxed);
        samples[i] = raw * kTables.hann[i];
    }

    for (size_t b = 0; b < kSpectrumBins; ++b) {
        const double coeff = kTables.coeff[b];
        double s1 = 0.0;
        double s2 = 0.0;
        for (size_t n = 0; n < kSpectrumWindowSize; ++n) {
            const double s0 = static_cast<double>(samples[n]) + coeff * s1 - s2;
            s2 = s1;
            s1 = s0;
        }
        const double power = std::max(0.0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
        const double mag = std::sqrt(power) / (static_cast<double>(kSpectrumWindowSize) * 0.25);
        const double db = 20.0 * std::log10(mag + 1e-6);
        const double norm = std::clamp((db + 54.0) / 50.0, 0.0, 1.0);
        const float target = static_cast<float>(std::pow(norm, 0.90));
        const float cur = smoothedSpectrum_[b];
        const float rate = target > cur ? 0.68f : 0.36f;
        smoothedSpectrum_[b] = cur + rate * (target - cur);
        outBars[b] = smoothedSpectrum_[b];
    }
}

}  // namespace our::audio
