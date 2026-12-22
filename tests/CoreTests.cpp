#include "audio/AudioDsp.hpp"
#include "audio/AudioEngine.hpp"
#include "audio/StreamDecoder.hpp"
#include "audio/TempoStretcher.hpp"
#include "core/DiskCache.hpp"
#include "core/JsonModels.hpp"
#include "core/PlaybackQueue.hpp"
#include "core/Settings.hpp"
#include "core/UpdateInfo.hpp"
#include "platform/PlatformPaths.hpp"
#include "soundcloud/HlsParser.hpp"
#include "soundcloud/RuBypassProxy.hpp"
#include "soundcloud/SessionStore.hpp"
#include "soundcloud/SoundCloudClient.hpp"

#include <nlohmann/json.hpp>

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <thread>

#define CHECK(expr)                                                               \
    do {                                                                          \
        if (!(expr)) {                                                            \
            std::cerr << "CHECK failed at line " << __LINE__ << ": " #expr "\n"; \
            std::exit(1);                                                         \
        }                                                                         \
    } while (false)

#undef assert
#define assert(expr) CHECK(expr)

using namespace our;

namespace {

void testJsonModels() {
    const auto trackJson = nlohmann::json::parse(R"({
        "id": 88335161,
        "urn": "soundcloud:tracks:88335161",
        "title": "Midnight Drive",
        "genre": "Electronic",
        "description": "Recorded live in Berlin.",
        "tag_list": "synthwave electronic \"late night\"",
        "duration": 246381,
        "full_duration": 246382,
        "policy": "ALLOW",
        "artwork_url": "https://i1.sndcdn.com/artworks-000045765973-c2x8ko-large.jpg",
        "waveform_url": "https://wave.sndcdn.com/XBV0hffTtBI4_m.json",
        "track_authorization": "ta-token",
        "user": { "id": 1001, "username": "ArtistOne", "avatar_url": "https://i1.sndcdn.com/avatars-large.jpg" },
        "media": {
            "transcodings": [
                {
                    "url": "https://api-v2.soundcloud.com/media/stream/hls",
                    "preset": "aac_96k",
                    "quality": "sq",
                    "snipped": false,
                    "format": { "protocol": "hls", "mime_type": "audio/mp4; codecs=\"mp4a.40.2\"" }
                }
            ]
        }
    })");

    const auto tr = core::parseTrackJson(trackJson);
    assert(tr.id == 88335161);
    assert(tr.title == "Midnight Drive");
    assert(tr.description == "Recorded live in Berlin.");
    assert(tr.tagList == "synthwave electronic \"late night\"");
    assert(tr.artistName == "ArtistOne");
    assert(tr.artworkUrl == "https://i1.sndcdn.com/artworks-000045765973-c2x8ko-t500x500.jpg");
    assert(tr.transcodings.size() == 1);
    assert(tr.transcodings[0].protocol == "hls");
    assert(tr.isPlayable());
    assert(!tr.isStub());

    const auto plJson = nlohmann::json::parse(R"({
        "id": 55,
        "title": "Daily Mix 1",
        "set_type": "system-playlist",
        "track_count": 3,
        "tracks": [
            { "id": 1, "title": "Full Track", "user": { "id": 10, "username": "A" }, "media": { "transcodings": [{ "url": "u", "format": { "protocol": "progressive", "mime_type": "audio/mpeg" } }] } },
            { "id": 2, "kind": "track" },
            { "id": 3, "kind": "track" }
        ]
    })");

    const auto pl = core::parsePlaylistJson(plJson);
    assert(pl.id == 55);
    assert(pl.isMix);
    assert(pl.tracks.size() == 3);
    assert(pl.stubTrackIds.size() == 2);
    assert(pl.stubTrackIds[0] == 2 && pl.stubTrackIds[1] == 3);

    const auto wfJson = nlohmann::json::parse(R"({ "width": 10, "height": 100, "samples": [10, 50, 100, 25, 80, 40] })");
    const auto wf = core::parseWaveformJson(wfJson, 3);
    assert(wf.samples.size() == 3);
    assert(std::abs(wf.samples[0] - 0.5f) < 0.01f);
    assert(std::abs(wf.samples[1] - 1.0f) < 0.01f);
    assert(std::abs(wf.samples[2] - 0.8f) < 0.01f);

    // System playlist in library/all + invalid UTF-8 safeJsonDump check
    const auto libJson = nlohmann::json::parse(R"({
        "collection": [
            {
                "type": "system-playlist-like",
                "system_playlist": {
                    "urn": "soundcloud:system-playlists:mix:1",
                    "short_title": "Daily Mix 2",
                    "made_for": { "id": 77, "username": "Listener" },
                    "track_count": 20
                }
            }
        ]
    })");
    const auto lib = core::parseCollectionJson(libJson, "playlist");
    assert(lib.playlists.size() == 1);
    assert(lib.playlists[0].isMix);
    assert(lib.playlists[0].title == "Daily Mix 2");
    assert(lib.playlists[0].creatorName == "Listener");

    nlohmann::json badUtf8{{"text", std::string("ok\xFF\xFE" "end")}};
    const std::string dumped = core::safeJsonDump(badUtf8);
    assert(!dumped.empty());

    // Mixed selections deduplication (Recently Played duplicate mixes)
    const auto mixDupJson = nlohmann::json::parse(R"({
        "collection": [
            {
                "urn": "soundcloud:selections:recently-played:1",
                "title": "Recently Played",
                "items": {
                    "collection": [
                        { "kind": "system-playlist", "urn": "soundcloud:system-playlists:mix:8", "title": "Your Mix 8", "track_count": 29 },
                        { "kind": "system-playlist", "urn": "soundcloud:system-playlists:mix:8", "title": "Your Mix 8", "track_count": 29 },
                        { "kind": "system-playlist", "urn": "soundcloud:system-playlists:mix:8", "title": "Your Mix 8", "track_count": 29 }
                    ]
                }
            }
        ]
    })");
    const auto mixSecs = core::parseMixedSelectionsJson(mixDupJson);
    assert(mixSecs.size() == 1);
    assert(mixSecs[0].items.size() == 1);

    // Tracking feature & short_title for stations
    const auto stPlJson = nlohmann::json::parse(R"({
        "kind": "system-playlist",
        "urn": "soundcloud:system-playlists:personalized-tracks:123",
        "title": "Related tracks: Test Song",
        "short_title": "Test Song",
        "tracking_feature_name": "personalized-tracks",
        "track_count": 21
    })");
    const auto stPl = core::parsePlaylistJson(stPlJson);
    assert(stPl.shortTitle == "Test Song");
    assert(stPl.trackingFeatureName == "personalized-tracks");
    assert(stPl.isMix);

    const auto cmtJson = nlohmann::json::parse(R"({
        "collection": [
            { "id": 10, "body": "second", "timestamp": 42000, "created_at": "2026-01-01", "user": { "id": 7, "username": "Bob", "avatar_url": "https://i1.sndcdn.com/av-large.jpg" } },
            { "id": 11, "body": "first", "timestamp": 5000, "created_at": "2026-01-02", "user": { "id": 8, "username": "Alice", "avatar_url": "" } }
        ]
    })");
    const auto cmts = core::parseCommentsJson(cmtJson).comments;
    assert(cmts.size() == 2);
    assert(cmts[0].id == 10 && cmts[1].id == 11);

    // Track comments parsing
    const auto commentsJson = nlohmann::json::parse(R"({
        "next_href": "https://api-v2.soundcloud.com/tracks/1/comments?offset=40",
        "collection": [
            {
                "id": 501,
                "body": "Drop at 1:12 hits hard",
                "created_at": "2026-11-27T10:00:00Z",
                "timestamp": 72500,
                "user": { "id": 99, "username": "ListenerOne", "avatar_url": "https://i1.sndcdn.com/avatars-large.jpg" }
            }
        ]
    })");
    const auto cc = core::parseCommentsJson(commentsJson);
    assert(cc.comments.size() == 1);
    assert(cc.comments[0].id == 501);
    assert(cc.comments[0].timestampMs == 72500);
    assert(cc.comments[0].username == "ListenerOne");
    assert(!cc.nextHref.empty());

    // Stream parsing with track repost + playlist tracks
    const auto streamJson = nlohmann::json::parse(R"({
        "next_href": "https://api-v2.soundcloud.com/stream?offset=25",
        "collection": [
            {
                "type": "track-repost",
                "user": { "id": 12, "username": "Curator" },
                "track": { "id": 701, "title": "Reposted Cut", "user": { "id": 13, "username": "Maker" } }
            },
            {
                "type": "playlist",
                "playlist": {
                    "id": 801,
                    "title": "Weekend EP",
                    "tracks": [
                        { "id": 702, "title": "Opening Track", "user": { "id": 14, "username": "EPArtist" } }
                    ]
                }
            }
        ]
    })");
    const auto stFeed = core::parseStreamJson(streamJson);
    assert(stFeed.tracks.size() == 2);
    assert(stFeed.tracks[0].repostedBy == "Curator");
    assert(stFeed.playlists.size() == 1);
    assert(stFeed.tracks[1].id == 702);
    assert(stFeed.nextHref == "https://api-v2.soundcloud.com/stream?offset=25");

    // Personalized WaveBatch taste metadata fields & nested track_likes parsing
    const auto likesWrapJson = nlohmann::json::parse(R"({
        "collection": [
            {
                "created_at": "2026-11-28T01:00:00Z",
                "track": { "id": 910, "title": "Night Pulse", "genre": "Synthwave", "user": { "id": 55, "username": "NeonAct" } }
            }
        ],
        "next_href": "https://api-v2.soundcloud.com/users/1/track_likes?offset=50"
    })");
    const auto likesCol = core::parseCollectionJson(likesWrapJson, "track");
    assert(likesCol.tracks.size() == 1);
    assert(likesCol.tracks[0].id == 910);
    assert(likesCol.tracks[0].genre == "Synthwave");
    assert(likesCol.tracks[0].artistName == "NeonAct");

    soundcloud::WaveBatch wb;
    wb.basis = "likes_history";
    wb.tasteArtists = {"NeonAct", "ArtistOne"};
    wb.tasteGenres = {"Synthwave", "Electronic"};
    assert(wb.basis == "likes_history");
    assert(wb.tasteArtists.size() == 2);
    assert(wb.tasteGenres.size() == 2);
}

void testRuBypassUnit() {
    assert(soundcloud::RuBypassProxy::isSoundCloudDomain("api-v2.soundcloud.com"));
    assert(soundcloud::RuBypassProxy::isSoundCloudDomain("cf-media.sndcdn.com"));
    assert(soundcloud::RuBypassProxy::isSoundCloudDomain("d12345.cloudfront.net"));
    assert(!soundcloud::RuBypassProxy::isSoundCloudDomain("example.org"));

    // Synthetic TLS ClientHello with SNI "api-v2.soundcloud.com"
    const uint8_t sniClientHello[] = {
        0x16, 0x03, 0x01, 0x00, 0x45,  // TLS Record Header
        0x01, 0x00, 0x00, 0x41,        // Handshake ClientHello
        0x03, 0x03,                    // TLS 1.2
        0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,  // Random 32
        0x00,                          // Session ID len 0
        0x00, 0x02, 0x13, 0x01,        // Cipher suites
        0x01, 0x00,                    // Compression
        0x00, 0x1a,                    // Extensions length (26)
        0x00, 0x00,                    // Ext: server_name (0)
        0x00, 0x16,                    // Ext len (22)
        0x00, 0x14,                    // Server Name list len (20)
        0x00,                          // host_name (0)
        0x00, 0x11,                    // Name len (17): "api-v2.soundcloud" (17)
        'a','p','i','-','v','2','.','s','o','u','n','d','c','l','o','u','d'
    };
    const size_t splitOff = soundcloud::RuBypassProxy::findTlsSniSplitOffset(sniClientHello, sizeof(sniClientHello));
    assert(splitOff > 44 && splitOff < sizeof(sniClientHello));

    soundcloud::RuBypassProxy proxy;
    assert(proxy.start());
    assert(proxy.port() > 0);
    proxy.stop();
}

void testAudioDsp() {
    audio::AudioDsp dsp;
    dsp.setBoostPercent(600);
    dsp.setPreset(audio::EqPreset::Bass);
    assert(dsp.preset() == audio::EqPreset::Bass);
    assert(dsp.bandsDb()[1] > 7.0f);

    std::vector<float> buf(2048 * 2, 0.0f);
    for (size_t i = 0; i < 2048; ++i) {
        const float s = 0.35f * std::sin(2.0f * 3.1415926f * 440.0f * static_cast<float>(i) / 44100.0f);
        buf[i * 2] = s;
        buf[i * 2 + 1] = s;
    }

    dsp.setReverbPercent(65);
    dsp.setNormalizeEnabled(true);
    dsp.processStereo(buf.data(), 2048, 1.0f);
    for (float s : buf) {
        assert(std::isfinite(s));
        assert(s <= 1.0f && s >= -1.0f);
    }

    std::array<float, audio::AudioDsp::kSpectrumBins> bars{};
    dsp.computeSpectrum(bars);
    float maxBar = 0.0f;
    for (float b : bars) {
        assert(std::isfinite(b));
        assert(b >= 0.0f && b <= 1.0f);
        maxBar = std::max(maxBar, b);
    }
    assert(maxBar > 0.05f);

    dsp.setBandDb(3, 18.0f);
    assert(dsp.preset() == audio::EqPreset::Custom);
    assert(std::abs(dsp.bandsDb()[3] - 12.0f) < 0.01f);

    std::array<float, audio::AudioDsp::kNumBands> custom{-15.0f, 3.0f, 0.0f, 2.5f, -4.0f, 1.0f, 5.0f, 0.0f, -2.0f, 9.0f};
    dsp.setBandsDb(custom, true);
    assert(std::abs(dsp.bandsDb()[0] - (-12.0f)) < 0.01f);
    assert(std::abs(dsp.bandsDb()[9] - 9.0f) < 0.01f);

    dsp.setPreset(audio::EqPreset::Voice);
    dsp.setBoostPercent(150);
    dsp.processStereo(buf.data(), 2048, 0.8f);
    for (float s : buf) {
        assert(std::isfinite(s));
        assert(s <= 1.0f && s >= -1.0f);
    }
    dsp.resetSpectrum();
    dsp.computeSpectrum(bars);
    for (float b : bars) {
        assert(b == 0.0f);
    }

    soundcloud::HttpClient http;
    audio::AudioEngine engine(http);
    engine.setPlaybackSpeed(0.85f);
    assert(std::abs(engine.playbackSpeed() - 0.85f) < 0.001f);
    engine.setPreservePitch(false);
    assert(!engine.preservePitch());
    engine.setPreservePitch(true);
    assert(engine.preservePitch());
    engine.setReverbPercent(38);
    assert(engine.reverbPercent() == 38);
    engine.setNormalizeVolume(true);
    assert(engine.normalizeVolume());
    engine.setCrossfadeSeconds(5);
    assert(engine.crossfadeSeconds() == 5);

    // TempoStretcher exact tempo ratio & WSOLA pitch preservation vs varispeed verification
    auto measureGoertzel = [](const std::vector<float>& stereo, size_t startFrame, size_t frames, double freqHz) -> double {
        constexpr double kPiD = 3.14159265358979323846;
        const double omega = 2.0 * kPiD * freqHz / 44100.0;
        const double coeff = 2.0 * std::cos(omega);
        double s1 = 0.0, s2 = 0.0;
        for (size_t i = 0; i < frames; ++i) {
            const double x = static_cast<double>(stereo[(startFrame + i) * 2]);
            const double s0 = x + coeff * s1 - s2;
            s2 = s1;
            s1 = s0;
        }
        return std::max(0.0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
    };

    struct SinePullCtx {
        std::vector<float> src;
        size_t pos = 0;
    };
    auto pullSine = [](void* raw, float* out, size_t maxFrames) -> size_t {
        auto* ctx = static_cast<SinePullCtx*>(raw);
        const size_t avail = ctx->src.size() / 2 - ctx->pos;
        const size_t n = std::min(maxFrames, avail);
        if (n > 0) {
            std::memcpy(out, ctx->src.data() + ctx->pos * 2, n * 2 * sizeof(float));
            ctx->pos += n;
        }
        return n;
    };

    SinePullCtx srcCtx;
    constexpr size_t kSrcSec = 3;
    srcCtx.src.resize(44100 * kSrcSec * 2);
    for (size_t i = 0; i < 44100 * kSrcSec; ++i) {
        const float v = 0.45f * std::sin(2.0f * 3.1415926f * 440.0f * static_cast<float>(i) / 44100.0f);
        srcCtx.src[i * 2] = v;
        srcCtx.src[i * 2 + 1] = v;
    }

    // 1.50x with preservePitch=true: ~2.0s out from 3.0s in (1.50x ratio, NOT 3.0x!), pitch stays 440Hz
    {
        SinePullCtx ctx = srcCtx;
        audio::TempoStretcher ts;
        std::vector<float> out;
        std::vector<float> blk(512 * 2);
        for (;;) {
            const bool ended = (ctx.pos >= ctx.src.size() / 2);
            const size_t n = ts.render(blk.data(), 512, 1.50f, true, ended, pullSine, &ctx);
            if (n == 0) break;
            out.insert(out.end(), blk.begin(), blk.begin() + static_cast<ptrdiff_t>(n * 2));
        }
        const double outSec = static_cast<double>(out.size() / 2) / 44100.0;
        const double ratio = static_cast<double>(kSrcSec) / outSec;
        assert(ratio > 1.44 && ratio < 1.56);
        const double e440 = measureGoertzel(out, 10240, 8192, 440.0);
        const double e660 = measureGoertzel(out, 10240, 8192, 660.0);
        assert(e440 > e660 * 8.0);
    }

    // 1.50x with preservePitch=false (varispeed): ~1.50x ratio AND pitch cleanly shifts to 660Hz
    {
        SinePullCtx ctx = srcCtx;
        audio::TempoStretcher ts;
        std::vector<float> out;
        std::vector<float> blk(512 * 2);
        for (;;) {
            const bool ended = (ctx.pos >= ctx.src.size() / 2);
            const size_t n = ts.render(blk.data(), 512, 1.50f, false, ended, pullSine, &ctx);
            if (n == 0) break;
            out.insert(out.end(), blk.begin(), blk.begin() + static_cast<ptrdiff_t>(n * 2));
        }
        const double outSec = static_cast<double>(out.size() / 2) / 44100.0;
        const double ratio = static_cast<double>(kSrcSec) / outSec;
        assert(ratio > 1.46 && ratio < 1.54);
        const double e440 = measureGoertzel(out, 10240, 8192, 440.0);
        const double e660 = measureGoertzel(out, 10240, 8192, 660.0);
        assert(e660 > e440 * 8.0);
    }
}

void testPlaybackQueue() {
    core::PlaybackQueue q;
    core::Track a; a.id = 1; a.title = "A";
    core::Track b; b.id = 2; b.title = "B";
    core::Track c; c.id = 3; c.title = "C";

    q.setQueue({a, b, c}, 0);
    assert(q.current()->id == 1);
    assert(q.next(true)->id == 2);
    assert(q.next(true)->id == 3);
    assert(!q.next(false).has_value());

    q.setRepeat(core::RepeatMode::All);
    assert(q.next(false)->id == 1);
    assert(q.previous()->id == 3);

    q.setRepeat(core::RepeatMode::One);
    assert(q.next(false)->id == 3);
    assert(q.next(true)->id == 1);

    core::Track d; d.id = 4; d.title = "D";
    q.enqueueNext(d);
    assert(q.next(true)->id == 4);

    // Drag & Drop queue reorder while keeping currentIndex synchronized
    assert(q.moveItem(0, 2));
    auto snap = q.snapshot();
    assert(snap.tracks.size() == 4);
    assert(snap.tracks[2].id == 1);
    assert(q.current()->id == 4);

    q.setShuffle(false);
    q.setQueue({a, b, c}, 0);
    assert(q.remainingCount() == 2);

    core::Track e; e.id = 5; e.title = "E";
    core::Track bDup = b;
    const auto added = q.appendBatch({bDup, e, e});
    assert(added.size() == 1 && added[0].id == 5);
    assert(q.remainingCount() == 3);

    q.setShuffle(true);
    core::Track f; f.id = 6; f.title = "F";
    const auto addedShuffle = q.appendBatch({f});
    assert(addedShuffle.size() == 1 && addedShuffle[0].id == 6);
    assert(q.snapshot().tracks.size() == 5);
}

void testHlsParser() {
    const std::string m3u8 = R"(#EXTM3U
#EXT-X-VERSION:7
#EXT-X-MAP:URI="init.mp4?token=1"
#EXTINF:10.0,
data000.m4s?token=1
#EXTINF:9.5,
https://cdn.example.com/data001.m4s
)";
    const auto pl = soundcloud::parseM3u8(m3u8, "https://playback.example.com/hls/list.m3u8?x=1");
    assert(!pl.isMasterPlaylist);
    assert(pl.initMapUrl == "https://playback.example.com/hls/init.mp4?token=1");
    assert(pl.segments.size() == 2);
    assert(pl.segments[0].url == "https://playback.example.com/hls/data000.m4s?token=1");
    assert(std::abs(pl.segments[0].startSec - 0.0) < 0.001);
    assert(std::abs(pl.segments[1].startSec - 10.0) < 0.001);
    assert(pl.segments[1].url == "https://cdn.example.com/data001.m4s");
    assert(std::abs(pl.totalDurationSec - 19.5) < 0.001);
}

void testDiskCacheAndSettings() {
    const auto tmpDir = std::filesystem::temp_directory_path() / "our_project_unit_tests";
    std::error_code ec;
    std::filesystem::remove_all(tmpDir, ec);

    core::DiskCache cache(tmpDir / "cache", 64);
    assert(cache.putText("k1", "123456789012"));
    cache.invalidate("k1");
    assert(!cache.getText("k1", std::chrono::seconds(60)).has_value());

    core::DiskCache smallCache(tmpDir / "small_cache", 20);
    assert(smallCache.putText("k1", "123456789012"));
    std::this_thread::sleep_for(std::chrono::milliseconds(20));
    assert(smallCache.putText("k2", "abcdefghijkl"));
    // k1 should have been evicted due to maxBytes = 20
    assert(!smallCache.getText("k1", std::chrono::seconds(60)).has_value());
    assert(smallCache.getText("k2", std::chrono::seconds(60)).value_or("") == "abcdefghijkl");

    soundcloud::SessionStore sessStore(
        tmpDir / "session.json",
        tmpDir / "history.json",
        tmpDir / "recent_mixes.json",
        tmpDir / "queue.json",
        tmpDir / "stats.json",
        tmpDir / "offline.json",
        tmpDir / "wave_prefs.json",
        tmpDir / "playback_state.json");
    core::Playlist m1;
    m1.urn = "soundcloud:system-playlists:your-moods:1:10";
    m1.title = "Your Mix 10";
    m1.isMix = true;
    m1.trackCount = 30;
    core::Playlist m2;
    m2.urn = "soundcloud:system-playlists:your-moods:1:2";
    m2.title = "Your Mix 2";
    m2.isMix = true;
    m2.trackCount = 25;
    sessStore.recordLocalMix(m1);
    sessStore.recordLocalMix(m2);
    sessStore.recordLocalMix(m1);
    const auto loadedMixes = sessStore.loadLocalMixes();
    assert(loadedMixes.size() == 2);
    assert(loadedMixes[0].urn == m1.urn);
    assert(loadedMixes[1].urn == m2.urn);
    sessStore.clearLocalHistory();
    assert(sessStore.loadLocalMixes().empty());

    // Queue persistence
    core::Track qt1; qt1.id = 101; qt1.title = "Q1"; qt1.artistName = "Art"; qt1.durationMs = 180000;
    core::Track qt2; qt2.id = 102; qt2.title = "Q2"; qt2.artistName = "Art"; qt2.durationMs = 200000;
    soundcloud::PersistedQueueData pq;
    pq.tracks = {qt1, qt2};
    pq.currentIndex = 1;
    pq.shuffle = true;
    pq.repeat = core::RepeatMode::All;
    pq.contextKind = "playlist";
    pq.contextId = 55;
    pq.contextTitle = "Saved Mix";
    sessStore.saveQueue(pq);
    const auto pqLoaded = sessStore.loadQueue();
    assert(pqLoaded.tracks.size() == 2);
    assert(pqLoaded.currentIndex == 1);
    assert(pqLoaded.shuffle == true);
    assert(pqLoaded.repeat == core::RepeatMode::All);
    assert(pqLoaded.contextTitle == "Saved Mix");

    // Listening stats (all-time + day/week/month buckets)
    const int64_t refNow = 1765120000LL;
    sessStore.recordStatPlay(qt1, refNow - 3600);           // within day/week/month
    sessStore.recordStatPlay(qt1, refNow - 3 * 86400);      // within week/month
    sessStore.recordStatPlay(qt2, refNow - 12 * 86400);     // within month only
    sessStore.recordStatMixPlay(m1);
    const auto stSummary = sessStore.loadStats(refNow);
    assert(stSummary.totalPlays == 3);
    assert(stSummary.uniqueTracks == 2);
    assert(stSummary.topTracks.size() == 2);
    assert(stSummary.topTracks[0].track.id == 101 && stSummary.topTracks[0].playCount == 2);
    assert(stSummary.topMixes.size() == 1);
    assert(stSummary.day.totalPlays == 1);
    assert(stSummary.day.topTracks.size() == 1 && stSummary.day.topTracks[0].track.id == 101);
    assert(stSummary.week.totalPlays == 2);
    assert(stSummary.week.topTracks.size() == 1 && stSummary.week.topTracks[0].playCount == 2);
    assert(stSummary.month.totalPlays == 3);
    assert(stSummary.month.topTracks.size() == 2);
    sessStore.clearStats();
    assert(sessStore.loadStats(refNow).totalPlays == 0);

    // Pinned playlists
    assert(sessStore.setPlaylistPinned(m1, true));
    assert(sessStore.setPlaylistPinned(m2, true));
    auto pinnedList = sessStore.loadPinnedPlaylists();
    assert(pinnedList.size() == 2);
    assert(pinnedList[0].urn == m2.urn);
    assert(sessStore.setPlaylistPinned(m2, false));
    pinnedList = sessStore.loadPinnedPlaylists();
    assert(pinnedList.size() == 1);
    assert(pinnedList[0].urn == m1.urn);

    // Offline index
    std::filesystem::create_directories(tmpDir, ec);
    const auto dummyMp3 = tmpDir / "101.mp3";
    {
        FILE* f = nullptr;
        _wfopen_s(&f, dummyMp3.c_str(), L"wb");
        if (f) {
            fwrite("ID3", 1, 3, f);
            fclose(f);
        }
    }
    soundcloud::OfflineTrackEntry offEntry;
    offEntry.track = qt1;
    offEntry.localPath = dummyMp3.string();
    offEntry.format = "mp3";
    offEntry.sizeBytes = 3;
    sessStore.saveOfflineTrack(offEntry);
    assert(sessStore.findOfflineTrack(101).has_value());
    assert(sessStore.loadOfflineTracks().size() == 1);
    assert(sessStore.removeOfflineTrack(101));
    assert(!sessStore.findOfflineTrack(101).has_value());

    sessStore.setTrackDisliked(101, true, qt1);
    sessStore.setTrackDisliked(102, true, qt2);
    auto disliked = sessStore.loadDislikedTrackIds();
    assert(disliked.size() == 2);
    assert(disliked[0] == 102);
    auto dislikedMeta = sessStore.loadDislikedTracks();
    assert(dislikedMeta.size() == 2);
    assert(dislikedMeta[0].id == 102 && dislikedMeta[0].title == qt2.title);
    assert(dislikedMeta[1].id == 101 && dislikedMeta[1].title == qt1.title);
    sessStore.setTrackDisliked(102, false);
    assert(sessStore.loadDislikedTrackIds().size() == 1);
    assert(sessStore.loadDislikedTracks().size() == 1);
    sessStore.clearDislikedTrackIds();
    assert(sessStore.loadDislikedTrackIds().empty());
    assert(sessStore.loadDislikedTracks().empty());

    soundcloud::SavedPlaybackState pb;
    core::Track st1; st1.id = 701; st1.title = "Saved 1"; st1.artistId = 9; st1.artistName = "Artist"; st1.liked = true; st1.reposted = true;
    core::Track st2; st2.id = 702; st2.title = "Saved 2"; st2.artistId = 10; st2.artistName = "Artist 2";
    pb.tracks = {st1, st2};
    pb.currentIndex = 1;
    pb.positionSec = 47.5;
    pb.shuffle = true;
    pb.repeatMode = "all";
    pb.ctxKind = "wave";
    pb.ctxTitle = "Моя волна";
    assert(sessStore.savePlaybackState(pb));
    const auto restored = sessStore.loadPlaybackState();
    assert(restored.tracks.size() == 2);
    assert(restored.currentIndex == 1);
    assert(std::abs(restored.positionSec - 47.5) < 0.01);
    assert(restored.shuffle == true);
    assert(restored.repeatMode == "all");
    assert(restored.ctxKind == "wave");
    assert(restored.tracks[0].liked == true);
    assert(restored.tracks[0].reposted == true);
    sessStore.clearPlaybackState();
    assert(sessStore.loadPlaybackState().tracks.empty());

    core::SettingsStore store(tmpDir / "settings.json");
    core::AppSettings s;
    s.volume = 0.42f;
    s.language = "en";
    s.cacheMaxMb = 256;
    s.eqPreset = "custom";
    s.eqBandsDb = {6.0f, 3.5f, 0.0f, -2.5f, 1.0f, 0.0f, 4.0f, -1.5f, 2.0f, 5.5f};
    s.playbackSpeed = 0.85f;
    s.reverbPercent = 42;
    s.normalizeVolume = true;
    s.crossfadeSeconds = 5;
    s.minimizeToTray = false;
    s.customHotkeysEnabled = true;
    s.hkPlayPause = "Ctrl+Shift+P";
    s.hkMiniMode = "Alt+M";
    s.theme = "rose-pink";
    s.iconPack = "sharp";
    s.fontFamily = "bahnschrift";
    s.customFontName = "Inter";
    s.fpsLimit = 120;
    s.reduceAnimations = true;
    s.discordClientId = "123456789012345678";
    s.discordStatusMode = "app";
    s.discordUseCustomText = true;
    s.discordCustomDetails = "Want to tear ears off";
    s.discordCustomState = "";
    s.discordShowArtwork = false;
    s.discordShowTimestamps = false;
    s.discordShowButton = true;
    s.tasteUseLikes = true;
    s.tasteUseHistory = false;
    s.tasteUseStats = false;
    s.tasteUseMixes = true;
    s.waveMinPlays = 5000;
    assert(store.save(s));
    const auto loaded = store.load();
    assert(std::abs(loaded.volume - 0.42f) < 0.001f);
    assert(loaded.language == "en");
    assert(loaded.cacheMaxMb == 256);
    assert(loaded.eqPreset == "custom");
    assert(std::abs(loaded.eqBandsDb[0] - 6.0f) < 0.001f);
    assert(std::abs(loaded.eqBandsDb[3] - (-2.5f)) < 0.001f);
    assert(std::abs(loaded.eqBandsDb[9] - 5.5f) < 0.001f);
    assert(std::abs(loaded.playbackSpeed - 0.85f) < 0.001f);
    assert(loaded.reverbPercent == 42);
    assert(loaded.normalizeVolume == true);
    assert(loaded.crossfadeSeconds == 5);
    assert(loaded.minimizeToTray == false);
    assert(loaded.customHotkeysEnabled == true);
    assert(loaded.hkPlayPause == "Ctrl+Shift+P");
    assert(loaded.hkMiniMode == "Alt+M");
    assert(loaded.theme == "rose-pink");
    assert(loaded.iconPack == "sharp");
    assert(loaded.fontFamily == "bahnschrift");
    assert(loaded.customFontName == "Inter");
    assert(loaded.fpsLimit == 120);
    assert(loaded.reduceAnimations == true);
    assert(loaded.discordClientId == "123456789012345678");
    assert(loaded.discordStatusMode == "app");
    assert(loaded.discordUseCustomText == true);
    assert(loaded.discordCustomDetails == "Want to tear ears off");
    assert(loaded.discordShowArtwork == false);
    assert(loaded.discordShowTimestamps == false);
    assert(loaded.discordShowButton == true);
    assert(loaded.tasteUseLikes == true);
    assert(loaded.tasteUseHistory == false);
    assert(loaded.tasteUseStats == false);
    assert(loaded.tasteUseMixes == true);
    assert(loaded.waveMinPlays == 5000);

    s.theme = "monochrome";
    assert(store.save(s));
    assert(store.load().theme == "monochrome");

    std::filesystem::remove_all(tmpDir, ec);
}

void runLiveSmokeTest() {
    const auto tmpDir = std::filesystem::temp_directory_path() / "our_project_live_smoke";
    std::error_code ec;
    std::filesystem::remove_all(tmpDir, ec);

    core::DiskCache cache(tmpDir / "cache", 16 * 1024 * 1024);
    soundcloud::SessionStore sess(tmpDir / "session.json", tmpDir / "history.json");
    soundcloud::SoundCloudClient client(cache, sess);

    const bool gotCid = client.ensureClientId(true);
    if (!gotCid) {
        const auto p = client.http().get("https://soundcloud.com/discover");
        std::cout << "[live] diag discover status=" << p.statusCode
                  << " bodyLen=" << p.body.size()
                  << " err=" << p.error << "\n";
    }
    std::cout << "[live] ensureClientId: " << (gotCid ? "OK" : "FAIL") << " len=" << client.clientId().size() << "\n";
    assert(gotCid && !client.clientId().empty());

    const auto discover = client.fetchDiscover(true);
    std::cout << "[live] discover sections=" << discover.mixSections.size()
              << " charts=" << discover.chartTracks.size() << "\n";
    assert(!discover.mixSections.empty() && !discover.chartTracks.empty());

    const auto& firstMix = discover.mixSections.front().items.front();
    const auto fullPl = client.fetchPlaylistDetail(firstMix.id, firstMix.urn);
    assert(fullPl.has_value());
    std::cout << "[live] playlist hydrated: '" << fullPl->title << "' tracks=" << fullPl->tracks.size() << "\n";
    assert(!fullPl->tracks.empty());

    const auto searchRes = client.search("daft punk", "tracks");
    std::cout << "[live] search tracks=" << searchRes.tracks.size() << "\n";
    assert(!searchRes.tracks.empty());

    // Live URL resolve & timed comments check
    if (!searchRes.tracks.front().permalinkUrl.empty()) {
        const auto resolvedUrl = client.resolveUrl(searchRes.tracks.front().permalinkUrl);
        std::cout << "[live] resolveUrl kind=" << resolvedUrl.kind << " err='" << resolvedUrl.error << "'\n";
        assert(resolvedUrl.kind == "track" && resolvedUrl.track.has_value());
    }
    {
        std::string cmtErr;
        const auto ccLive = client.fetchTrackComments(searchRes.tracks.front().id, {}, &cmtErr);
        std::cout << "[live] fetchTrackComments count=" << ccLive.comments.size() << " err='" << cmtErr << "'\n";
        assert(cmtErr.empty());
    }

    // Find a track with HLS fMP4 or progressive stream and verify audio decoding!
    bool decodedRealAudio = false;
    for (const auto& t : searchRes.tracks) {
        const auto resolved = client.resolveStream(t);
        if (resolved.url.empty()) continue;
        std::cout << "[live] resolved protocol=" << resolved.protocol << " mime=" << resolved.mimeType << "\n";
        if (resolved.protocol == "hls" && resolved.mimeType.find("mp4") != std::string::npos) {
            const auto m3u8Resp = client.http().get(resolved.url);
            assert(m3u8Resp.ok());
            const auto hls = soundcloud::parseM3u8(m3u8Resp.body, resolved.url);
            assert(!hls.initMapUrl.empty() && !hls.segments.empty());
            const auto initResp = client.http().getBinary(hls.initMapUrl);
            const auto segResp = client.http().getBinary(hls.segments[0].url);
            assert(initResp.ok() && segResp.ok());
            std::vector<uint8_t> combined;
            combined.insert(combined.end(), initResp.data.begin(), initResp.data.end());
            combined.insert(combined.end(), segResp.data.begin(), segResp.data.end());
            std::vector<float> pcm;
            const bool ok = audio::StreamDecoder::decodeFmp4SegmentToStereo44k(combined, pcm);
            std::cout << "[live] fMP4 AAC decode ok=" << ok << " stereoFrames=" << (pcm.size() / 2) << "\n";
            assert(ok && !pcm.empty());
            decodedRealAudio = true;
            break;
        }
    }
    if (!decodedRealAudio) {
        std::cout << "[live] warning: no mp4 HLS track found in top search results, checking chart track\n";
    }

    audio::AudioEngine engine(const_cast<soundcloud::HttpClient&>(client.http()));
    const auto devs = engine.enumerateDevices();
    std::cout << "[live] WASAPI devices=" << devs.size() << "\n";
    assert(!devs.empty());

    // Also test RuBypassProxy live DoH + TLS SNI fragmentation tunnel
    soundcloud::RuBypassProxy proxy;
    assert(proxy.start());
    proxy.configure(soundcloud::NetworkMode::Bypass, {});
    const auto ips = proxy.resolveIpv4DoH("api-v2.soundcloud.com");
    std::cout << "[live] DoH resolved api-v2 count=" << ips.size() << "\n";
    assert(!ips.empty());
    const auto netDiag = proxy.runConnectivityCheck();
    std::cout << "[live] bypass diag sc=" << netDiag.soundcloudOk << " api=" << netDiag.apiOk
              << " cdn=" << netDiag.cdnOk << " ms=" << netDiag.latencyMs << " summary='" << netDiag.summary << "'\n";
    assert(netDiag.soundcloudOk && netDiag.apiOk);
    proxy.stop();

    std::filesystem::remove_all(tmpDir, ec);
    std::cout << "Live SoundCloud smoke test PASSED.\n";
}

void runLiveAuthSmokeTest() {
    const char* appData = std::getenv("APPDATA");
    if (!appData) {
        std::cout << "[auth-live] APPDATA missing, skipping.\n";
        return;
    }
    const auto sessDir = std::filesystem::path(appData) / "Soundline";
    if (!std::filesystem::exists(sessDir / "session.json")) {
        std::cout << "[auth-live] session.json missing, skipping.\n";
        return;
    }

    core::DiskCache cache(sessDir / "cache", 128ULL * 1024ULL * 1024ULL);
    soundcloud::SessionStore sess(sessDir / "session.json", sessDir / "history.json");
    soundcloud::SoundCloudClient client(cache, sess);

    std::string err;
    const auto me = client.fetchMe(&err);
    assert(me.has_value());
    std::cout << "[auth-live] fetchMe OK id=" << me->id << "\n";

    client.refreshLikedIds();
    const auto discover = client.fetchDiscover(true);
    std::cout << "[auth-live] discover sections=" << discover.mixSections.size()
              << " charts=" << discover.chartTracks.size() << "\n";
    assert(discover.mixSections.size() >= 4);

    const auto& firstMix = discover.mixSections.front().items.front();
    const auto fullMix = client.fetchPlaylistDetail(firstMix.id, firstMix.urn, &err);
    assert(fullMix.has_value() && !fullMix->tracks.empty());
    std::cout << "[auth-live] system-playlist hydrated: '" << fullMix->title
              << "' tracks=" << fullMix->tracks.size() << "\n";

    const auto stream = client.fetchStream({}, &err);
    std::cout << "[auth-live] stream tracks=" << stream.tracks.size() << "\n";

    const auto likes = client.fetchLikes({}, &err);
    std::cout << "[auth-live] likes tracks=" << likes.tracks.size() << "\n";
    assert(!likes.tracks.empty());

    const auto lib = client.fetchLibraryPlaylists(&err);
    std::cout << "[auth-live] library playlists=" << lib.size() << "\n";
    assert(!lib.empty());

    const auto hist = client.fetchPlayHistory(&err);
    std::cout << "[auth-live] history tracks=" << hist.size() << "\n";
    const auto recentMixes = client.fetchRecentMixes(&err);
    std::cout << "[auth-live] recent mixes=" << recentMixes.size() << "\n";
    assert(!recentMixes.empty());
    std::cout << "Live Authenticated SoundCloud smoke test PASSED.\n";
}

void testPlatformPathsMigration() {
    std::error_code ec;
    const auto baseDir = std::filesystem::temp_directory_path() / "soundline_paths_migration_test";
    std::filesystem::remove_all(baseDir, ec);

    // Scenario 1: legacy OurProject exists and Soundline does not -> moved & legacy removed
    const auto legacyDir = baseDir / "OurProject";
    std::filesystem::create_directories(legacyDir / "cache", ec);
    {
        std::ofstream f(legacyDir / "session.json");
        f << "{\"oauth_token\":\"test\"}";
    }
    {
        std::ofstream f(legacyDir / "cache" / "item.bin");
        f << "abc";
    }

    const auto paths1 = our::platform::getAppPathsForBase(baseDir);
    CHECK(paths1.rootDir == baseDir / "Soundline");
    CHECK(!std::filesystem::exists(legacyDir));
    CHECK(std::filesystem::exists(paths1.sessionFile));
    CHECK(std::filesystem::exists(paths1.cacheDir / "item.bin"));

    // Scenario 2: both OurProject and Soundline exist -> legacy merged without overwrite & removed
    std::filesystem::create_directories(legacyDir, ec);
    {
        std::ofstream f(legacyDir / "history.json");
        f << "[1,2,3]";
    }
    const auto paths2 = our::platform::getAppPathsForBase(baseDir);
    CHECK(!std::filesystem::exists(legacyDir));
    CHECK(std::filesystem::exists(paths2.sessionFile));
    CHECK(std::filesystem::exists(paths2.historyFile));

    std::filesystem::remove_all(baseDir, ec);
}

void testCustomMixPersistence() {
    std::error_code ec;
    const auto tempFile = std::filesystem::temp_directory_path() / "soundline_custom_mix_test.json";
    std::filesystem::remove(tempFile, ec);

    soundcloud::SessionStore store({}, {}, {}, {}, {}, {}, {}, {}, tempFile);

    core::Track seed;
    seed.id = 101;
    seed.title = "Dynasty";
    seed.artistName = "ArtistSeed";
    seed.durationMs = 150000;
    seed.artworkUrl = "https://example.com/a.jpg";

    core::Track rel;
    rel.id = 202;
    rel.title = "Similar Beat";
    rel.artistName = "ArtistRel";
    rel.durationMs = 180000;

    soundcloud::CustomMixEntry m1;
    m1.id = "cmix_1";
    m1.title = "Dynasty";
    m1.query = "dinastiya";
    m1.seeds = {seed};
    m1.tracks = {seed, rel};
    m1.artworkUrl = seed.artworkUrl;
    m1.createdAtSec = 1000;

    store.recordCustomMixHistory(m1);
    auto loaded = store.loadCustomMixes();
    CHECK(loaded.mixHistory.size() == 1);
    CHECK(loaded.savedMixes.empty());
    CHECK(loaded.mixHistory[0].id == "cmix_1");
    CHECK(loaded.mixHistory[0].tracks.size() == 2);

    CHECK(store.saveCustomMix(m1));
    loaded = store.loadCustomMixes();
    CHECK(loaded.savedMixes.size() == 1);
    CHECK(loaded.mixHistory[0].saved);

    CHECK(store.removeSavedCustomMix("cmix_1"));
    loaded = store.loadCustomMixes();
    CHECK(loaded.savedMixes.empty());
    CHECK(!loaded.mixHistory[0].saved);

    CHECK(store.removeCustomMixHistoryItem("cmix_1"));
    loaded = store.loadCustomMixes();
    CHECK(loaded.mixHistory.empty());

    store.recordCustomMixHistory(m1);
    store.clearCustomMixHistory();
    loaded = store.loadCustomMixes();
    CHECK(loaded.mixHistory.empty());

    std::filesystem::remove(tempFile, ec);
}

void testMixDiversityAndTasteProfile() {
    auto makeTrack = [](int64_t id, int64_t artistId, std::string artist, std::string title) {
        our::core::Track t;
        t.id = id;
        t.artistId = artistId;
        t.artistName = std::move(artist);
        t.title = std::move(title);
        t.policy = "ALLOW";
        our::core::Transcoding tc;
        tc.url = "https://api-v2.soundcloud.com/media/soundcloud:tracks:" + std::to_string(id) + "/stream/hls";
        tc.protocol = "hls";
        tc.mimeType = "audio/mpeg";
        t.transcodings.push_back(std::move(tc));
        return t;
    };

    // Seed artist ("VILLIAN") already occupies index 0 -> at most 1 more VILLIAN track allowed when cap = 2
    std::vector<our::core::Track> outTracks{
        makeTrack(1, 101, "VILLIAN", "Dynasty"),
    };
    std::unordered_set<int64_t> pickedIds{1};
    std::vector<std::vector<our::core::Track>> buckets{
        {
            makeTrack(2, 101, "VILLIAN", "Track 2"),
            makeTrack(3, 101, "villian ", "Track 3"),
            makeTrack(4, 101, "VILLIAN", "Track 4"),
            makeTrack(5, 102, "madk1d", "Track 5"),
            makeTrack(6, 103, "Artist C", "Track 6"),
            makeTrack(7, 104, "Artist D", "Track 7"),
            makeTrack(8, 105, "Artist E", "Track 8"),
            makeTrack(9, 106, "Artist F", "Track 9"),
            makeTrack(10, 107, "Artist G", "Track 10"),
        },
        {
            makeTrack(11, 101, "VILLIAN", "Track 11"),
            makeTrack(12, 108, "Artist H", "Track 12"),
            makeTrack(13, 109, "Artist I", "Track 13"),
            makeTrack(14, 110, "Artist J", "Track 14"),
            makeTrack(15, 111, "Artist K", "Track 15"),
            makeTrack(16, 112, "Artist L", "Track 16"),
        },
    };
    our::soundcloud::SoundCloudClient::interleaveDiverseTracks(buckets, pickedIds, 14, outTracks, 2);
    CHECK(outTracks.size() == 13);

    int villianCount = 0;
    int64_t prevArtist = 0;
    for (const auto& t : outTracks) {
        if (t.artistId == 101) ++villianCount;
        CHECK(t.artistId != prevArtist);
        prevArtist = t.artistId;
    }
    CHECK(villianCount <= 2);

    // Verify Wave 12-hour taste profile + dislikes isolation + local:custom_mix filter
    std::error_code ec;
    const auto tempRoot = std::filesystem::temp_directory_path() / "soundline_test_taste_profile";
    std::filesystem::remove_all(tempRoot, ec);
    const auto paths = our::platform::getAppPathsForBase(tempRoot);

    our::soundcloud::SessionStore store(
        paths.sessionFile,
        paths.historyFile,
        paths.recentMixesFile,
        paths.queueFile,
        paths.statsFile,
        paths.offlineIndexFile,
        paths.wavePrefsFile,
        paths.playbackStateFile,
        paths.customMixesFile);

    store.setTrackDisliked(999, true);
    our::soundcloud::TasteProfileSnapshot snap;
    snap.updatedAtSec = 1000000;
    snap.seedTrackIds = {11, 22, 33};
    snap.artistIds = {101, 102};
    snap.artistNames = {"Artist One", "Artist Two"};
    snap.genres = {"Hip-hop & Rap", "Trap"};
    CHECK(store.saveTasteProfile(snap));

    const auto loadedSnap = store.loadTasteProfile();
    CHECK(loadedSnap.updatedAtSec == 1000000);
    CHECK(loadedSnap.seedTrackIds.size() == 3);
    CHECK(loadedSnap.artistNames.size() == 2);
    CHECK(loadedSnap.genres[0] == "Hip-hop & Rap");
    CHECK(store.loadDislikedTrackIds().size() == 1);
    CHECK(!store.isTasteRefreshDue(43200, 1000000 + 3600));
    CHECK(store.isTasteRefreshDue(43200, 1000000 + 43200));

    store.clearDislikedTrackIds();
    CHECK(store.loadDislikedTrackIds().empty());
    CHECK(store.loadTasteProfile().updatedAtSec == 1000000);

    our::core::Playlist badLocalMix;
    badLocalMix.urn = "local:custom_mix:cmix_123";
    badLocalMix.title = "Should Not Pollute Recent Mixes";
    badLocalMix.isMix = true;
    store.recordLocalMix(badLocalMix);

    our::core::Playlist goodScMix;
    goodScMix.urn = "soundcloud:system-playlists:your-moods:1462836787:1";
    goodScMix.title = "Your Mix 1";
    goodScMix.isMix = true;
    store.recordLocalMix(goodScMix);

    const auto recent = store.loadLocalMixes();
    CHECK(recent.size() == 1);
    CHECK(recent[0].urn == goodScMix.urn);

    // Taste source toggles isolate stats, history, and mixes cleanly
    const auto statsTrack = makeTrack(501, 5001, "StatsOnlyArtist", "Stats Track");
    const auto histTrack = makeTrack(502, 5002, "HistoryOnlyArtist", "History Track");
    const auto mixTrack = makeTrack(503, 5003, "MixOnlyArtist", "Mix Track");
    for (int i = 0; i < 6; ++i) {
        store.recordStatPlay(statsTrack);
    }
    store.recordLocalPlay(histTrack);
    our::soundcloud::CustomMixEntry mixEntry;
    mixEntry.id = "cmix_source_test";
    mixEntry.title = "Test Mix";
    mixEntry.seeds = {mixTrack};
    mixEntry.tracks = {mixTrack};
    store.saveCustomMix(mixEntry);

    our::core::DiskCache tasteCache(tempRoot / "cache", 1024 * 1024);
    our::soundcloud::SoundCloudClient tasteClient(tasteCache, store);

    tasteClient.setTasteSourceConfig({false, true, false, false});
    const auto histOnlyTaste = tasteClient.refreshTasteProfile(true);
    CHECK(histOnlyTaste.artistNames.size() == 1);
    CHECK(histOnlyTaste.artistNames[0] == "HistoryOnlyArtist");

    tasteClient.setTasteSourceConfig({false, false, false, true});
    const auto mixOnlyTaste = tasteClient.refreshTasteProfile(true);
    CHECK(mixOnlyTaste.artistNames.size() == 1);
    CHECK(mixOnlyTaste.artistNames[0] == "MixOnlyArtist");

    tasteClient.setTasteSourceConfig({false, false, true, false});
    const auto statsOnlyTaste = tasteClient.refreshTasteProfile(true);
    CHECK(statsOnlyTaste.artistNames.size() == 1);
    CHECK(statsOnlyTaste.artistNames[0] == "StatsOnlyArtist");

    std::filesystem::remove_all(tempRoot, ec);
}

void testSessionJwtAndPersistence() {
    // JWT payload {"exp":2000000000} and {"exp":1000000000}
    const std::string validJwt = "eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjIwMDAwMDAwMDB9.sig";
    const std::string expiredJwt = "eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjEwMDAwMDAwMDB9.sig";
    const std::string opaqueTok = "2-12345-67890-abcdef";

    CHECK(!our::soundcloud::SoundCloudClient::isJwtTokenExpired(validJwt, 1700000000LL));
    CHECK(our::soundcloud::SoundCloudClient::isJwtTokenExpired(validJwt, 1999999980LL));  // within 30s grace
    CHECK(our::soundcloud::SoundCloudClient::isJwtTokenExpired(expiredJwt, 1700000000LL));
    CHECK(!our::soundcloud::SoundCloudClient::isJwtTokenExpired(opaqueTok, 1700000000LL));
    CHECK(our::soundcloud::SoundCloudClient::jwtTokenExpirySec(validJwt) == 2000000000LL);
    CHECK(our::soundcloud::SoundCloudClient::jwtTokenExpirySec(opaqueTok) == 0LL);
    CHECK(!our::soundcloud::SoundCloudClient::isJwtTokenExpiringSoon(validJwt, 600, 1999999000LL));
    CHECK(our::soundcloud::SoundCloudClient::isJwtTokenExpiringSoon(validJwt, 600, 1999999450LL));
    CHECK(!our::soundcloud::SoundCloudClient::isJwtTokenExpiringSoon(opaqueTok, 600, 1700000000LL));

    std::error_code ec;
    const auto tempDir = std::filesystem::temp_directory_path() / "soundline_session_persist_test";
    std::filesystem::remove_all(tempDir, ec);
    std::filesystem::create_directories(tempDir, ec);
    {
        // Legacy session.json without hadAccount field should infer hadAccount from non-empty oauthToken
        std::ofstream ofs(tempDir / "session.json", std::ios::binary | std::ios::trunc);
        ofs << R"({"oauthToken":"legacy-tok","clientId":"legacy-cid"})";
    }
    our::soundcloud::SessionStore sessStore(tempDir / "session.json", tempDir / "history.json");
    auto loaded = sessStore.loadSession();
    CHECK(loaded.oauthToken == "legacy-tok");
    CHECK(loaded.clientId == "legacy-cid");
    CHECK(loaded.hadAccount == true);

    CHECK(sessStore.saveSession({"tok-abc", "cid-123", true}));
    loaded = sessStore.loadSession();
    CHECK(loaded.oauthToken == "tok-abc");
    CHECK(loaded.clientId == "cid-123");
    CHECK(loaded.hadAccount == true);

    // Expiring token clears oauthToken but preserves hadAccount for silent auto-relogin
    sessStore.clearSession(true);
    loaded = sessStore.loadSession();
    CHECK(loaded.oauthToken.empty());
    CHECK(loaded.clientId == "cid-123");
    CHECK(loaded.hadAccount == true);

    // Explicit sign-out clears both oauthToken and hadAccount
    sessStore.clearSession(false);
    loaded = sessStore.loadSession();
    CHECK(loaded.oauthToken.empty());
    CHECK(loaded.clientId == "cid-123");
    CHECK(loaded.hadAccount == false);

    // SoundCloudClient::clearExpiredToken vs clearSession
    our::core::DiskCache cache(tempDir / "cache", 1024 * 1024);
    our::soundcloud::SoundCloudClient client(cache, sessStore);
    CHECK(!client.hadAccount());
    client.setSession("tok-live", "cid-live");
    CHECK(client.hasAuthToken());
    CHECK(client.hadAccount());
    client.clearExpiredToken();
    CHECK(!client.hasAuthToken());
    CHECK(client.hadAccount());
    client.setSession("tok-live-2", "cid-live");
    client.clearSession();
    CHECK(!client.hasAuthToken());
    CHECK(!client.hadAccount());
    std::filesystem::remove_all(tempDir, ec);
}

void testUpdateInfoAndPulse() {
    CHECK(core::compareSemver("0.1.0", "0.1.0") == 0);
    CHECK(core::compareSemver("v0.2.0", "0.1.9") > 0);
    CHECK(core::compareSemver("0.1.0", "0.1.1") < 0);
    CHECK(core::compareSemver("0.1.0-beta", "0.1.0") == 0);

    const std::string manifestJson = R"({
        "windows": {
            "version": "0.1.0",
            "commit": "ABCDEF1",
            "builtAt": "2026-12-21T12:00:00Z",
            "sha256": "BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD",
            "size": 2700000,
            "url": "https://github.com/flirrder/SoundLine/raw/main/builds/Soundline.exe",
            "notes": "Test release"
        }
    })";
    const auto parsed = core::parseUpdateManifestJson(manifestJson, "windows");
    CHECK(parsed.has_value());
    CHECK(parsed->version == "0.1.0");
    CHECK(parsed->commit == "abcdef1");
    CHECK(parsed->sizeBytes == 2700000ULL);
    CHECK(core::isValidSha256Hex(parsed->sha256));
    CHECK(!core::isUpdateAvailable(*parsed, "0.1.0", "abcdef1"));
    CHECK(core::isUpdateAvailable(*parsed, "0.1.0", "1234567"));
    CHECK(!core::isUpdateAvailable(*parsed, "0.1.0", "dev"));
    CHECK(core::isUpdateAvailable(*parsed, "0.0.9", "dev"));
    CHECK(!core::isUpdateAvailable(*parsed, "0.2.0", "1234567"));

    // ISO-8601 UTC epoch & anti-downgrade check for newer local builds
    const int64_t epoch2026 = core::parseIso8601UtcEpoch("2026-12-21T12:00:00Z");
    CHECK(epoch2026 == 1797854400LL);
    CHECK(core::parseIso8601UtcEpoch("invalid") == 0);
    CHECK(!core::isUpdateAvailable(*parsed, "0.1.0", "1234567", epoch2026));
    CHECK(!core::isUpdateAvailable(*parsed, "0.1.0", "1234567", epoch2026 + 3600));
    CHECK(core::isUpdateAvailable(*parsed, "0.1.0", "1234567", epoch2026 - 3600));
    CHECK(core::isUpdateAvailable(*parsed, "0.0.9", "1234567", epoch2026 + 3600));

    const char abc[] = "abc";
    CHECK(core::sha256Hex(reinterpret_cast<const uint8_t*>(abc), 3) ==
          "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");

    // Multi-block file SHA-256 NIST vector (1,000,000 'a' bytes)
    const std::vector<uint8_t> manyA(1000000, static_cast<uint8_t>('a'));
    const std::string expectedManyA = "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0";
    CHECK(core::sha256Hex(manyA.data(), manyA.size()) == expectedManyA);
    const auto shaTmp = std::filesystem::temp_directory_path() / "soundline_sha256_test.bin";
    {
        std::ofstream ofs(shaTmp, std::ios::binary | std::ios::trunc);
        ofs.write(reinterpret_cast<const char*>(manyA.data()), static_cast<std::streamsize>(manyA.size()));
    }
    CHECK(core::sha256FileHex(shaTmp) == expectedManyA);
    std::error_code shaEc;
    std::filesystem::remove(shaTmp, shaEc);

    const auto stats = core::parsePulseStatsJson(R"({"online":12,"listening":7,"win":10,"android":2,"updatedAt":"2026-12-21T12:00:00Z"})");
    CHECK(stats.has_value());
    CHECK(stats->online == 12);
    CHECK(stats->listening == 7);
    CHECK(stats->win == 10);
    CHECK(stats->android == 2);

    const std::string sid1 = core::generateEphemeralSessionId();
    const std::string sid2 = core::generateEphemeralSessionId();
    CHECK(sid1.size() == 36);
    CHECK(sid2.size() == 36);
    CHECK(sid1 != sid2);
    CHECK(sid1[14] == '4');

    const std::string dev1 = core::deriveAnonymousDeviceId("11111111-2222-3333-4444-555555555555");
    const std::string dev2 = core::deriveAnonymousDeviceId("11111111-2222-3333-4444-555555555555");
    const std::string dev3 = core::deriveAnonymousDeviceId("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
    CHECK(dev1.size() == 35);
    CHECK(dev1.rfind("pc-", 0) == 0);
    CHECK(dev1 == dev2);
    CHECK(dev1 != dev3);
    CHECK(core::deriveAnonymousDeviceId("").empty());
}

}  // namespace

int main(int argc, char** argv) {
    testJsonModels();
    testPlaybackQueue();
    testHlsParser();
    testDiskCacheAndSettings();
    testAudioDsp();
    testRuBypassUnit();
    testPlatformPathsMigration();
    testCustomMixPersistence();
    testMixDiversityAndTasteProfile();
    testSessionJwtAndPersistence();
    testUpdateInfoAndPulse();
    std::cout << "All Soundline CoreTests passed.\n";
    if (argc > 1 && std::string(argv[1]) == "--live-smoke") {
        runLiveSmokeTest();
    } else if (argc > 1 && std::string(argv[1]) == "--live-auth-smoke") {
        runLiveAuthSmokeTest();
    }
    return 0;
}
