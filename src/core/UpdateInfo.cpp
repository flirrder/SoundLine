#include "core/UpdateInfo.hpp"

#include <nlohmann/json.hpp>

#include <algorithm>
#include <array>
#include <cctype>
#include <cstdio>
#include <ctime>
#include <fstream>
#include <random>
#include <vector>

namespace our::core {

namespace {

std::string toLowerAscii(std::string_view s) {
    std::string out(s);
    for (char& ch : out) {
        ch = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
    }
    return out;
}

std::array<int, 3> parseSemverCore(std::string_view v) {
    while (!v.empty() && (v.front() == ' ' || v.front() == '\t' || v.front() == 'v' || v.front() == 'V')) {
        v.remove_prefix(1);
    }
    std::array<int, 3> parts{0, 0, 0};
    size_t idx = 0;
    size_t pos = 0;
    while (idx < 3 && pos < v.size()) {
        int value = 0;
        bool hasDigit = false;
        while (pos < v.size() && v[pos] >= '0' && v[pos] <= '9') {
            hasDigit = true;
            value = value * 10 + (v[pos] - '0');
            if (value > 999999) {
                value = 999999;
            }
            ++pos;
        }
        if (!hasDigit) {
            break;
        }
        parts[idx++] = value;
        if (pos < v.size() && v[pos] == '.') {
            ++pos;
        } else {
            break;
        }
    }
    return parts;
}

constexpr std::array<uint32_t, 64> kSha256K{
    0x428a2f98u, 0x71374491u, 0xb5c0fbcfu, 0xe9b5dba5u, 0x3956c25bu, 0x59f111f1u, 0x923f82a4u, 0xab1c5ed5u,
    0xd807aa98u, 0x12835b01u, 0x243185beu, 0x550c7dc3u, 0x72be5d74u, 0x80deb1feu, 0x9bdc06a7u, 0xc19bf174u,
    0xe49b69c1u, 0xefbe4786u, 0x0fc19dc6u, 0x240ca1ccu, 0x2de92c6fu, 0x4a7484aau, 0x5cb0a9dcu, 0x76f988dau,
    0x983e5152u, 0xa831c66du, 0xb00327c8u, 0xbf597fc7u, 0xc6e00bf3u, 0xd5a79147u, 0x06ca6351u, 0x14292967u,
    0x27b70a85u, 0x2e1b2138u, 0x4d2c6dfcu, 0x53380d13u, 0x650a7354u, 0x766a0abbu, 0x81c2c92eu, 0x92722c85u,
    0xa2bfe8a1u, 0xa81a664bu, 0xc24b8b70u, 0xc76c51a3u, 0xd192e819u, 0xd6990624u, 0xf40e3585u, 0x106aa070u,
    0x19a4c116u, 0x1e376c08u, 0x2748774cu, 0x34b0bcb5u, 0x391c0cb3u, 0x4ed8aa4au, 0x5b9cca4fu, 0x682e6ff3u,
    0x748f82eeu, 0x78a5636fu, 0x84c87814u, 0x8cc70208u, 0x90befffau, 0xa4506cebu, 0xbef9a3f7u, 0xc67178f2u,
};

constexpr uint32_t rotr(uint32_t x, uint32_t n) noexcept {
    return (x >> n) | (x << (32u - n));
}

class Sha256Hasher {
public:
    void update(const uint8_t* data, size_t len) noexcept {
        for (size_t i = 0; i < len; ++i) {
            block_[blockLen_++] = data[i];
            if (blockLen_ == 64) {
                compress(block_.data());
                totalBits_ += 512;
                blockLen_ = 0;
            }
        }
    }

    [[nodiscard]] std::string finalizeHex() noexcept {
        totalBits_ += static_cast<uint64_t>(blockLen_) * 8u;
        block_[blockLen_++] = 0x80u;
        if (blockLen_ > 56) {
            while (blockLen_ < 64) block_[blockLen_++] = 0;
            compress(block_.data());
            blockLen_ = 0;
        }
        while (blockLen_ < 56) block_[blockLen_++] = 0;
        for (int i = 7; i >= 0; --i) {
            block_[blockLen_++] = static_cast<uint8_t>((totalBits_ >> (i * 8)) & 0xFFu);
        }
        compress(block_.data());

        static constexpr char kHex[] = "0123456789abcdef";
        std::string out;
        out.reserve(64);
        for (uint32_t word : state_) {
            for (int shift = 28; shift >= 0; shift -= 4) {
                out.push_back(kHex[(word >> shift) & 0xFu]);
            }
        }
        return out;
    }

private:
    void compress(const uint8_t* chunk) noexcept {
        uint32_t w[64]{};
        for (size_t i = 0; i < 16; ++i) {
            w[i] = (static_cast<uint32_t>(chunk[i * 4]) << 24) |
                   (static_cast<uint32_t>(chunk[i * 4 + 1]) << 16) |
                   (static_cast<uint32_t>(chunk[i * 4 + 2]) << 8) |
                   static_cast<uint32_t>(chunk[i * 4 + 3]);
        }
        for (size_t i = 16; i < 64; ++i) {
            const uint32_t s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >> 3);
            const uint32_t s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16] + s0 + w[i - 7] + s1;
        }
        uint32_t a = state_[0];
        uint32_t b = state_[1];
        uint32_t c = state_[2];
        uint32_t d = state_[3];
        uint32_t e = state_[4];
        uint32_t f = state_[5];
        uint32_t g = state_[6];
        uint32_t h = state_[7];
        for (size_t i = 0; i < 64; ++i) {
            const uint32_t S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const uint32_t ch = (e & f) ^ ((~e) & g);
            const uint32_t temp1 = h + S1 + ch + kSha256K[i] + w[i];
            const uint32_t S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const uint32_t maj = (a & b) ^ (a & c) ^ (b & c);
            const uint32_t temp2 = S0 + maj;
            h = g;
            g = f;
            f = e;
            e = d + temp1;
            d = c;
            c = b;
            b = a;
            a = temp1 + temp2;
        }
        state_[0] += a;
        state_[1] += b;
        state_[2] += c;
        state_[3] += d;
        state_[4] += e;
        state_[5] += f;
        state_[6] += g;
        state_[7] += h;
    }

    std::array<uint32_t, 8> state_{
        0x6a09e667u, 0xbb67ae85u, 0x3c6ef372u, 0xa54ff53au,
        0x510e527fu, 0x9b05688cu, 0x1f83d9abu, 0x5be0cd19u,
    };
    std::array<uint8_t, 64> block_{};
    size_t blockLen_ = 0;
    uint64_t totalBits_ = 0;
};

}  // namespace

std::optional<UpdateManifest> parseUpdateManifestJson(
    std::string_view jsonText,
    std::string_view platformKey) {
    try {
        const auto root = nlohmann::json::parse(jsonText);
        if (!root.is_object()) {
            return std::nullopt;
        }
        const auto key = std::string(platformKey);
        const nlohmann::json* node = &root;
        if (root.contains(key) && root[key].is_object()) {
            node = &root[key];
        }
        UpdateManifest info;
        info.version = node->value("version", "");
        info.commit = toLowerAscii(node->value("commit", ""));
        info.builtAt = node->value("builtAt", "");
        info.sha256 = toLowerAscii(node->value("sha256", ""));
        if (node->contains("size") && (*node)["size"].is_number_unsigned()) {
            info.sizeBytes = (*node)["size"].get<uint64_t>();
        }
        info.url = node->value("url", "");
        info.notes = node->value("notes", "");
        if (info.url.empty() || (info.version.empty() && info.commit.empty())) {
            return std::nullopt;
        }
        return info;
    } catch (...) {
        return std::nullopt;
    }
}

std::optional<PulseStats> parsePulseStatsJson(std::string_view jsonText) {
    try {
        const auto j = nlohmann::json::parse(jsonText);
        if (!j.is_object()) {
            return std::nullopt;
        }
        PulseStats stats;
        stats.online = std::max(0, j.value("online", 0));
        stats.listening = std::max(0, j.value("listening", 0));
        stats.win = std::max(0, j.value("win", 0));
        stats.android = std::max(0, j.value("android", 0));
        stats.updatedAt = j.value("updatedAt", "");
        return stats;
    } catch (...) {
        return std::nullopt;
    }
}

int compareSemver(std::string_view a, std::string_view b) {
    const auto pa = parseSemverCore(a);
    const auto pb = parseSemverCore(b);
    for (size_t i = 0; i < 3; ++i) {
        if (pa[i] != pb[i]) {
            return (pa[i] < pb[i]) ? -1 : 1;
        }
    }
    return 0;
}

int64_t parseIso8601UtcEpoch(std::string_view iso) {
    int year = 0, month = 0, day = 0, hour = 0, minute = 0, second = 0;
    if (iso.size() < 19) {
        return 0;
    }
    const std::string buf(iso.substr(0, 19));
    if (std::sscanf(buf.c_str(), "%4d-%2d-%2dT%2d:%2d:%2d", &year, &month, &day, &hour, &minute, &second) != 6) {
        return 0;
    }
    if (year < 2000 || month < 1 || month > 12 || day < 1 || day > 31 ||
        hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 60) {
        return 0;
    }
    // Howard Hinnant's civil-to-days algorithm (UTC, timezone-independent).
    const int y = year - (month <= 2 ? 1 : 0);
    const int era = (y >= 0 ? y : y - 399) / 400;
    const unsigned yoe = static_cast<unsigned>(y - era * 400);
    const unsigned m = static_cast<unsigned>(month);
    const unsigned d = static_cast<unsigned>(day);
    const unsigned doy = (153u * (m + (m > 2 ? -3 : 9)) + 2u) / 5u + d - 1u;
    const unsigned doe = yoe * 365u + yoe / 4u - yoe / 100u + doy;
    const int64_t days = static_cast<int64_t>(era) * 146097LL + static_cast<int64_t>(doe) - 719468LL;
    return days * 86400LL + hour * 3600LL + minute * 60LL + second;
}

bool isUpdateAvailable(
    const UpdateManifest& remote,
    std::string_view localVersion,
    std::string_view localCommit,
    int64_t localBuildEpoch) {
    if (remote.url.empty()) {
        return false;
    }
    if (!remote.version.empty() && !localVersion.empty()) {
        const int cmp = compareSemver(remote.version, localVersion);
        if (cmp > 0) {
            return true;
        }
        if (cmp < 0) {
            return false;
        }
    }
    const std::string lc = toLowerAscii(localCommit);
    const std::string rc = toLowerAscii(remote.commit);
    if (!rc.empty() && !lc.empty() && lc != "dev") {
        const size_t n = std::min({rc.size(), lc.size(), static_cast<size_t>(7)});
        if (n >= 4 && rc.substr(0, n) != lc.substr(0, n)) {
            const int64_t remoteEpoch = parseIso8601UtcEpoch(remote.builtAt);
            // Never downgrade a newer local/dev build when semver matches.
            if (localBuildEpoch > 0 && remoteEpoch > 0 && remoteEpoch <= localBuildEpoch) {
                return false;
            }
            return true;
        }
    }
    return false;
}

bool isValidSha256Hex(std::string_view hex) noexcept {
    if (hex.size() != 64) {
        return false;
    }
    for (char ch : hex) {
        const bool ok = (ch >= '0' && ch <= '9') ||
                        (ch >= 'a' && ch <= 'f') ||
                        (ch >= 'A' && ch <= 'F');
        if (!ok) {
            return false;
        }
    }
    return true;
}

std::string sha256Hex(const uint8_t* data, size_t size) {
    Sha256Hasher h;
    if (data && size > 0) {
        h.update(data, size);
    }
    return h.finalizeHex();
}

std::string sha256FileHex(const std::filesystem::path& filePath) {
    std::ifstream ifs(filePath, std::ios::binary);
    if (!ifs.is_open()) {
        return {};
    }
    Sha256Hasher h;
    std::array<uint8_t, 32768> buf{};
    while (ifs) {
        ifs.read(reinterpret_cast<char*>(buf.data()), static_cast<std::streamsize>(buf.size()));
        const auto got = ifs.gcount();
        if (got > 0) {
            h.update(buf.data(), static_cast<size_t>(got));
        }
    }
    return h.finalizeHex();
}

std::string generateEphemeralSessionId() {
    std::random_device rd;
    std::array<uint8_t, 16> bytes{};
    for (size_t i = 0; i < bytes.size(); i += 4) {
        const uint32_t v = rd();
        bytes[i] = static_cast<uint8_t>((v >> 24) & 0xFFu);
        bytes[i + 1] = static_cast<uint8_t>((v >> 16) & 0xFFu);
        bytes[i + 2] = static_cast<uint8_t>((v >> 8) & 0xFFu);
        bytes[i + 3] = static_cast<uint8_t>(v & 0xFFu);
    }
    // RFC 4122 version 4 & variant 1 bits
    bytes[6] = static_cast<uint8_t>((bytes[6] & 0x0Fu) | 0x40u);
    bytes[8] = static_cast<uint8_t>((bytes[8] & 0x3Fu) | 0x80u);

    char out[37]{};
    std::snprintf(
        out,
        sizeof(out),
        "%02x%02x%02x%02x-%02x%02x-%02x%02x-%02x%02x-%02x%02x%02x%02x%02x%02x",
        bytes[0], bytes[1], bytes[2], bytes[3],
        bytes[4], bytes[5],
        bytes[6], bytes[7],
        bytes[8], bytes[9],
        bytes[10], bytes[11], bytes[12], bytes[13], bytes[14], bytes[15]);
    return std::string(out);
}

std::string deriveAnonymousDeviceId(std::string_view rawMachineId) {
    if (rawMachineId.empty()) {
        return {};
    }
    const std::string salted = "soundline-pulse-v1:" + std::string(rawMachineId);
    const std::string digest = sha256Hex(
        reinterpret_cast<const uint8_t*>(salted.data()),
        salted.size());
    return "pc-" + digest.substr(0, 32);
}

}  // namespace our::core
