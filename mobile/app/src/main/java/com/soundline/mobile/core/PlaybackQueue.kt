package com.soundline.mobile.core

import kotlin.random.Random

class PlaybackQueue {
    private var tracks: MutableList<Track> = mutableListOf()
    private var order: MutableList<Int> = mutableListOf()
    private var currentOrderPos: Int = -1
    var shuffle: Boolean = false
        private set
    var repeatMode: RepeatMode = RepeatMode.OFF

    fun setQueue(newTracks: List<Track>, startIndex: Int = 0) {
        tracks = newTracks.toMutableList()
        rebuildOrder(startIndex.coerceIn(0, (tracks.size - 1).coerceAtLeast(0)))
        if (tracks.isEmpty()) currentOrderPos = -1
    }

    fun appendTracks(moreTracks: List<Track>) {
        if (moreTracks.isEmpty()) return
        val existingIds = tracks.map { it.id }.toHashSet()
        val startIdx = tracks.size
        var added = 0
        for (t in moreTracks) {
            if (t.id <= 0L || existingIds.add(t.id)) {
                tracks.add(t)
                order.add(startIdx + added)
                added++
            }
        }
        if (currentOrderPos < 0 && tracks.isNotEmpty()) {
            currentOrderPos = 0
        }
    }

    fun enqueueNext(track: Track) {
        if (tracks.isEmpty()) {
            setQueue(listOf(track), 0)
            return
        }
        val insertIdx = tracks.size
        tracks.add(track)
        val insertPos = (currentOrderPos + 1).coerceIn(0, order.size)
        order.add(insertPos, insertIdx)
    }

    fun removeAt(orderPosition: Int): Boolean {
        if (orderPosition !in order.indices) return false
        val removedCurrent = orderPosition == currentOrderPos
        order.removeAt(orderPosition)
        if (order.isEmpty()) {
            tracks.clear()
            currentOrderPos = -1
            return removedCurrent
        }
        if (orderPosition < currentOrderPos) {
            currentOrderPos--
        } else if (currentOrderPos >= order.size) {
            currentOrderPos = order.lastIndex
        }
        return removedCurrent
    }

    fun clear() {
        tracks.clear()
        order.clear()
        currentOrderPos = -1
    }

    fun setShuffleEnabled(enabled: Boolean) {
        if (shuffle == enabled) return
        val curTrackIdx = currentTrackIndex()
        shuffle = enabled
        if (tracks.isEmpty()) return
        rebuildOrder(curTrackIdx.coerceAtLeast(0))
    }

    fun cycleRepeatMode(): RepeatMode {
        repeatMode = when (repeatMode) {
            RepeatMode.OFF -> RepeatMode.ALL
            RepeatMode.ALL -> RepeatMode.ONE
            RepeatMode.ONE -> RepeatMode.OFF
        }
        return repeatMode
    }

    fun jumpToOrderIndex(pos: Int): Track? {
        if (pos !in order.indices) return null
        currentOrderPos = pos
        return currentTrack()
    }

    fun next(autoAdvance: Boolean): Track? {
        if (order.isEmpty()) return null
        if (autoAdvance && repeatMode == RepeatMode.ONE) {
            return currentTrack()
        }
        return if (currentOrderPos + 1 < order.size) {
            currentOrderPos++
            currentTrack()
        } else if (repeatMode == RepeatMode.ALL) {
            currentOrderPos = 0
            currentTrack()
        } else {
            null
        }
    }

    fun previous(): Track? {
        if (order.isEmpty()) return null
        return if (currentOrderPos > 0) {
            currentOrderPos--
            currentTrack()
        } else if (repeatMode == RepeatMode.ALL) {
            currentOrderPos = order.lastIndex
            currentTrack()
        } else {
            currentTrack()
        }
    }

    fun currentTrack(): Track? {
        val idx = currentTrackIndex()
        return if (idx in tracks.indices) tracks[idx] else null
    }

    fun currentTrackIndex(): Int {
        return if (currentOrderPos in order.indices) order[currentOrderPos] else -1
    }

    fun currentOrderIndex(): Int = currentOrderPos

    fun orderedTracks(): List<Track> = order.mapNotNull { idx -> tracks.getOrNull(idx) }

    fun size(): Int = order.size

    fun updateTrackMetadata(updated: Track) {
        for (i in tracks.indices) {
            if (tracks[i].id == updated.id && updated.id > 0) {
                tracks[i] = updated
            }
        }
    }

    fun markLiked(trackId: Long, liked: Boolean) {
        for (i in tracks.indices) {
            if (tracks[i].id == trackId) {
                tracks[i] = tracks[i].copy(liked = liked)
            }
        }
    }

    private fun rebuildOrder(anchorTrackIdx: Int) {
        order = tracks.indices.toMutableList()
        if (tracks.isEmpty()) {
            currentOrderPos = -1
            return
        }
        val anchor = anchorTrackIdx.coerceIn(0, tracks.lastIndex)
        if (shuffle && order.size > 1) {
            val rest = order.filter { it != anchor }.shuffled(Random(System.nanoTime()))
            order = (listOf(anchor) + rest).toMutableList()
            currentOrderPos = 0
        } else {
            currentOrderPos = anchor
        }
    }
}
