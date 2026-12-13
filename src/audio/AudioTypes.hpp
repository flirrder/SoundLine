#pragma once

#include <cstdint>
#include <string>

namespace our::audio {

enum class PlaybackState {
    Idle,
    Buffering,
    Playing,
    Paused,
    Ended,
    Error
};

struct AudioDeviceInfo {
    std::string id;
    std::string name;
    bool isDefault = false;
};

struct PlaybackProgress {
    PlaybackState state = PlaybackState::Idle;
    double positionSec = 0.0;
    double durationSec = 0.0;
    double bufferedSec = 0.0;
    std::string errorMessage;
};

}  // namespace our::audio
