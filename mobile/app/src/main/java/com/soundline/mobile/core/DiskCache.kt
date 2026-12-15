package com.soundline.mobile.core

import java.io.File
import java.security.MessageDigest

class DiskCache(private val cacheDir: File, maxBytes: Long = 128L * 1024L * 1024L) {
    @Volatile
    private var maxSizeBytes: Long = maxBytes

    init {
        if (!cacheDir.exists()) {
            cacheDir.mkdirs()
        }
    }

    fun setMaxBytes(bytes: Long) {
        maxSizeBytes = bytes.coerceAtLeast(8L * 1024L * 1024L)
        pruneIfNeeded()
    }

    fun getText(key: String, maxAgeMillis: Long): String? {
        val file = keyFile(key)
        if (!file.exists()) return null
        val age = System.currentTimeMillis() - file.lastModified()
        if (age > maxAgeMillis) return null
        return try {
            file.setLastModified(System.currentTimeMillis())
            file.readText()
        } catch (_: Throwable) {
            null
        }
    }

    fun putText(key: String, value: String) {
        try {
            if (!cacheDir.exists()) cacheDir.mkdirs()
            val file = keyFile(key)
            file.writeText(value)
            pruneIfNeeded()
        } catch (_: Throwable) {
        }
    }

    fun totalBytes(): Long {
        if (!cacheDir.exists()) return 0L
        return cacheDir.listFiles()?.sumOf { if (it.isFile) it.length() else 0L } ?: 0L
    }

    fun clear() {
        if (!cacheDir.exists()) return
        cacheDir.listFiles()?.forEach { it.delete() }
    }

    private fun pruneIfNeeded() {
        val files = cacheDir.listFiles()?.filter { it.isFile }?.sortedBy { it.lastModified() } ?: return
        var total = files.sumOf { it.length() }
        if (total <= maxSizeBytes) return
        for (f in files) {
            if (total <= maxSizeBytes) break
            val len = f.length()
            if (f.delete()) {
                total -= len
            }
        }
    }

    private fun keyFile(key: String): File {
        val digest = MessageDigest.getInstance("SHA-256").digest(key.toByteArray(Charsets.UTF_8))
        val hex = digest.joinToString("") { "%02x".format(it) }.take(32)
        return File(cacheDir, "$hex.cache")
    }
}
