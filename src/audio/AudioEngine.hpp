#pragma once

#include "audio/AudioDsp.hpp"
#include "audio/AudioTypes.hpp"
#include "audio/StreamDecoder.hpp"
#include "audio/TempoStretcher.hpp"

#include <array>
#include <atomic>
#include <functional>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

struct ma_context;
struct ma_device;

namespace our::audio {

class AudioEngine {
public:
    using StreamRefreshCallback = StreamDecoder::RefreshStreamCallback;
    using EndedCallback = std::function<void()>;
    using CrossfadeNeededCallback = std::function<void()>;

    explicit AudioEngine(soundcloud::HttpClient& http);
    ~AudioEngine();

    AudioEngine(const AudioEngine&) = delete;
    AudioEngine& operator=(const AudioEngine&) = delete;

    void setOnTrackEnded(EndedCallback cb);
    void setOnCrossfadeNeeded(CrossfadeNeededCallback cb);

    [[nodiscard]] std::vector<AudioDeviceInfo> enumerateDevices() const;
    bool setOutputDevice(const std::string& deviceId);
    [[nodiscard]] std::string currentDeviceId() const;

    void play(
        const soundcloud::ResolvedStream& stream,
        double durationSec,
        StreamRefreshCallback refreshCb = {});
    void crossfadeTo(
        const soundcloud::ResolvedStream& stream,
        double durationSec,
        StreamRefreshCallback refreshCb = {});
    void pause();
    void resume();
    void stop();
    void seek(double seconds);

    void setVolume(float volume);  // 0.0 .. 1.0
    [[nodiscard]] float volume() const;
    void setMuted(bool muted);
    [[nodiscard]] bool muted() const;

    void setBoostPercent(int percent);  // 0 .. 600
    [[nodiscard]] int boostPercent() const;
    void setEqPreset(EqPreset preset);
    [[nodiscard]] EqPreset eqPreset() const;
    void setEqBandsDb(const std::array<float, AudioDsp::kNumBands>& bandsDb, bool markCustom = true);
    [[nodiscard]] std::array<float, AudioDsp::kNumBands> eqBandsDb() const;

    void setPlaybackSpeed(float speed);  // 0.50 .. 1.50
    [[nodiscard]] float playbackSpeed() const;
    void setPreservePitch(bool preserve);
    [[nodiscard]] bool preservePitch() const;
    void setReverbPercent(int percent);  // 0 .. 100
    [[nodiscard]] int reverbPercent() const;
    void setNormalizeVolume(bool enabled);
    [[nodiscard]] bool normalizeVolume() const;
    void setCrossfadeSeconds(int seconds);  // 0 .. 8
    [[nodiscard]] int crossfadeSeconds() const;

    [[nodiscard]] std::array<float, AudioDsp::kSpectrumBins> spectrumBands();
    [[nodiscard]] AudioDsp::BeatSnapshot beatSnapshot() const noexcept;
    [[nodiscard]] PlaybackProgress progress();

private:
    struct Deck {
        explicit Deck(soundcloud::HttpClient& http)
            : decoder(http) {}

        StreamDecoder decoder;
        TempoStretcher stretcher;
        std::atomic<bool> endNotified{false};
        std::atomic<bool> crossfadeNotified{false};
        std::atomic<bool> flushResampler{false};

        void resetResampler() noexcept {
            stretcher.reset();
            flushResampler.store(false, std::memory_order_release);
        }
    };

    static void dataCallback(ma_device* pDevice, void* pOutput, const void* pInput, uint32_t frameCount);
    static void notificationCallback(const void* pNotification);
    static size_t readDeckResampled(Deck& deck, float* out, size_t frameCount, float speed, bool preservePitch);

    bool openDeviceLocked(const std::string& deviceId);
    void closeDeviceLocked();
    void handleDeviceStopped();
    void ensureDeviceRunningLocked();

    soundcloud::HttpClient& http_;
    std::array<Deck, 2> decks_;
    mutable std::mutex mixMutex_;
    int activeDeck_ = -1;
    int fadingDeck_ = -1;
    size_t fadeSamplesTotal_ = 0;
    size_t fadeSamplesDone_ = 0;
    std::atomic<int> pendingStopDeck_{-1};

    AudioDsp dsp_;

    std::unique_ptr<ma_context> context_;
    std::unique_ptr<ma_device> device_;
    mutable std::mutex deviceMutex_;

    std::string selectedDeviceId_;
    std::atomic<bool> deviceReady_{false};
    std::atomic<bool> userPaused_{false};
    std::atomic<bool> deviceRestartNeeded_{false};
    std::atomic<float> volume_{0.85f};
    std::atomic<bool> muted_{false};
    std::atomic<float> playbackSpeed_{1.0f};
    std::atomic<bool> preservePitch_{true};
    std::atomic<int> crossfadeSeconds_{0};

    std::mutex cbMutex_;
    EndedCallback onEnded_;
    CrossfadeNeededCallback onCrossfadeNeeded_;
};

}  // namespace our::audio
