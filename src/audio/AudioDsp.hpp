#pragma once

#include <array>
#include <atomic>
#include <cstdint>
#include <mutex>
#include <string>
#include <string_view>
#include <vector>

namespace our::audio {

enum class EqPreset {
    Default,
    Voice,
    Bass,
    Club,
    Custom
};

[[nodiscard]] EqPreset eqPresetFromString(std::string_view s);
[[nodiscard]] std::string eqPresetToString(EqPreset preset);

class AudioDsp {
public:
    static constexpr double kSampleRate = 44100.0;
    static constexpr size_t kNumBands = 10;
    static constexpr size_t kSpectrumBins = 64;
    static constexpr size_t kSpectrumWindowSize = 1024;
    static constexpr std::array<double, kNumBands> kBandFreqsHz{
        31.25, 62.5, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0
    };

    AudioDsp();

    void setBoostPercent(int percent);  // 0 .. 600
    [[nodiscard]] int boostPercent() const;

    void setPreset(EqPreset preset);
    [[nodiscard]] EqPreset preset() const;

    void setBandsDb(const std::array<float, kNumBands>& bandsDb, bool markCustom = true);
    void setBandDb(size_t bandIndex, float db);
    [[nodiscard]] std::array<float, kNumBands> bandsDb() const;
    [[nodiscard]] static std::array<float, kNumBands> presetBands(EqPreset preset);

    void setReverbPercent(int percent);  // 0 .. 100
    [[nodiscard]] int reverbPercent() const;

    void setNormalizeEnabled(bool enabled);
    [[nodiscard]] bool normalizeEnabled() const;

    struct BeatSnapshot {
        float level = 0.0f;
        uint32_t seq = 0;
    };

    void resetState();
    void processStereo(float* interleavedStereo, size_t frameCount, float masterVolumeGain);
    void computeSpectrum(std::array<float, kSpectrumBins>& outBars);
    [[nodiscard]] BeatSnapshot beatSnapshot() const noexcept;
    void resetSpectrum();

private:
    struct Biquad {
        double b0 = 1.0, b1 = 0.0, b2 = 0.0;
        double a1 = 0.0, a2 = 0.0;
        double z1L = 0.0, z2L = 0.0;
        double z1R = 0.0, z2R = 0.0;

        void reset() noexcept {
            z1L = z2L = z1R = z2R = 0.0;
        }
    };

    struct CombFilter {
        std::vector<float> buf;
        size_t idx = 0;
        float filterStore = 0.0f;

        void init(size_t len) {
            buf.assign(len, 0.0f);
            idx = 0;
            filterStore = 0.0f;
        }

        void clear() noexcept {
            std::fill(buf.begin(), buf.end(), 0.0f);
            idx = 0;
            filterStore = 0.0f;
        }

        float process(float input, float feedback, float damp) noexcept;
    };

    struct AllpassFilter {
        std::vector<float> buf;
        size_t idx = 0;

        void init(size_t len) {
            buf.assign(len, 0.0f);
            idx = 0;
        }

        void clear() noexcept {
            std::fill(buf.begin(), buf.end(), 0.0f);
            idx = 0;
        }

        float process(float input) noexcept;
    };

    void rebuildFiltersLocked(bool allowResetStates);

    static Biquad makeFlat();
    static Biquad makeLowShelf(double sampleRate, double freqHz, double gainDb, double q);
    static Biquad makeHighShelf(double sampleRate, double freqHz, double gainDb, double q);
    static Biquad makePeaking(double sampleRate, double freqHz, double gainDb, double q);
    static Biquad makeHighPass(double sampleRate, double freqHz, double q);

    mutable std::mutex mutex_;
    std::array<Biquad, kNumBands> eqStages_{};
    std::array<float, kNumBands> bandsDb_{};
    bool eqBypassed_ = true;

    std::atomic<int> boostPercent_{100};
    std::atomic<EqPreset> preset_{EqPreset::Default};
    std::atomic<int> reverbPercent_{0};
    std::atomic<bool> normalizeEnabled_{false};
    std::atomic<bool> reverbClearPending_{false};

    static constexpr size_t kNumCombs = 4;
    static constexpr size_t kNumAllpass = 2;
    std::array<CombFilter, kNumCombs> combsL_{};
    std::array<CombFilter, kNumCombs> combsR_{};
    std::array<AllpassFilter, kNumAllpass> allpassL_{};
    std::array<AllpassFilter, kNumAllpass> allpassR_{};

    float smoothedGain_ = 1.0f;
    float smoothedWet_ = 0.0f;
    float normEnvSq_ = 0.04f;
    float smoothedNormGain_ = 1.0f;

    std::array<std::atomic<float>, kSpectrumWindowSize> spectrumRing_{};
    std::atomic<uint64_t> spectrumWritePos_{0};

    // Real-time low-pass kick/beat detector (runs on unsmoothed audio in processStereo)
    std::atomic<bool> beatResetPending_{false};
    float beatLp1_ = 0.0f;
    float beatLp2_ = 0.0f;
    float beatBlockEnergy_ = 0.0f;
    size_t beatBlockCount_ = 0;
    float beatAvgEnv_ = 0.0f;
    float prevBassRms_ = 0.0f;
    int beatCooldownFrames_ = 0;
    float beatPulse_ = 0.0f;
    float lastPublishedBeat_ = 0.0f;
    std::atomic<float> beatLevel_{0.0f};
    std::atomic<uint32_t> beatSeq_{0};

    std::mutex spectrumReadMutex_;
    std::array<float, kSpectrumBins> smoothedSpectrum_{};
    uint64_t lastSpectrumWritePos_ = 0;
};

}  // namespace our::audio
