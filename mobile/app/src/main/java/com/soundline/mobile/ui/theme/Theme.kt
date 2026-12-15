package com.soundline.mobile.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

@Immutable
data class SoundlinePalette(
    val id: String,
    val isDark: Boolean,
    val bgShell: Color,
    val bgDeep: Color,
    val bgPage: Color,
    val bgSurface: Color,
    val bgRaised: Color,
    val bgFloating: Color,
    val bgPopover: Color,
    val hoverBg: Color,
    val hoverStrong: Color,
    val trackRail: Color,
    val hairline: Color,
    val hairlineStrong: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val accent: Color,
    val accentHover: Color,
    val accentSoft: Color,
    val accentBorder: Color,
    val accentInk: Color,
    val primaryBtnBg: Color,
    val primaryBtnInk: Color,
    val positive: Color,
    val negative: Color
)

data class ThemeMeta(
    val id: String,
    val nameRu: String,
    val nameEn: String,
    val subRu: String,
    val subEn: String,
    val swatch: List<Color>,
    val palette: SoundlinePalette
)

val SoundlineThemes: List<ThemeMeta> = listOf(
    ThemeMeta(
        id = "studio-warm",
        nameRu = "Тёплая студия",
        nameEn = "Studio Warm",
        subRu = "Тёмная · Rounded",
        subEn = "Dark · Rounded",
        swatch = listOf(Color(0xFF100F0E), Color(0xFF1C1A17), Color(0xFFFF5500), Color(0xFFF2ECE2)),
        palette = SoundlinePalette(
            id = "studio-warm",
            isDark = true,
            bgShell = Color(0xFF090808),
            bgDeep = Color(0xFF100F0E),
            bgPage = Color(0xFF151412),
            bgSurface = Color(0xFF1C1A17),
            bgRaised = Color(0xFF24211D),
            bgFloating = Color(0xFF2D2924),
            bgPopover = Color(0xFF181614),
            hoverBg = Color(0x0DF2ECE2),
            hoverStrong = Color(0x1CF2ECE2),
            trackRail = Color(0x24F2ECE2),
            hairline = Color(0x14F2ECE2),
            hairlineStrong = Color(0x29F2ECE2),
            textPrimary = Color(0xFFF2ECE2),
            textSecondary = Color(0xFFABA194),
            textMuted = Color(0xFF787066),
            accent = Color(0xFFFF5500),
            accentHover = Color(0xFFFF691F),
            accentSoft = Color(0x1CFF5500),
            accentBorder = Color(0x5CFF5500),
            accentInk = Color(0xFF11100F),
            primaryBtnBg = Color(0xFFF2ECE2),
            primaryBtnInk = Color(0xFF11100F),
            positive = Color(0xFF4CC38A),
            negative = Color(0xFFE5484D)
        )
    ),
    ThemeMeta(
        id = "obsidian",
        nameRu = "Графит",
        nameEn = "Obsidian",
        subRu = "Тёмная · Sharp",
        subEn = "Dark · Sharp",
        swatch = listOf(Color(0xFF0E0E11), Color(0xFF1A1A1E), Color(0xFFFF6B35), Color(0xFFEDEDEF)),
        palette = SoundlinePalette(
            id = "obsidian",
            isDark = true,
            bgShell = Color(0xFF08080A),
            bgDeep = Color(0xFF0E0E11),
            bgPage = Color(0xFF131316),
            bgSurface = Color(0xFF1A1A1E),
            bgRaised = Color(0xFF222227),
            bgFloating = Color(0xFF2B2B31),
            bgPopover = Color(0xFF16161A),
            hoverBg = Color(0x0EEDEDEF),
            hoverStrong = Color(0x1FEDEDEF),
            trackRail = Color(0x24EDEDEF),
            hairline = Color(0x14EDEDEF),
            hairlineStrong = Color(0x29EDEDEF),
            textPrimary = Color(0xFFEDEDEF),
            textSecondary = Color(0xFFA1A1A8),
            textMuted = Color(0xFF76767E),
            accent = Color(0xFFFF6B35),
            accentHover = Color(0xFFFF7E50),
            accentSoft = Color(0x1FFF6B35),
            accentBorder = Color(0x61FF6B35),
            accentInk = Color(0xFF0F0F11),
            primaryBtnBg = Color(0xFFEDEDEF),
            primaryBtnInk = Color(0xFF0F0F11),
            positive = Color(0xFF4CC38A),
            negative = Color(0xFFE5484D)
        )
    ),
    ThemeMeta(
        id = "midnight-ink",
        nameRu = "Ночные чернила",
        nameEn = "Midnight Ink",
        subRu = "Тёмная · Duotone",
        subEn = "Dark · Duotone",
        swatch = listOf(Color(0xFF080B12), Color(0xFF121723), Color(0xFF38BDF8), Color(0xFFE8EDF5)),
        palette = SoundlinePalette(
            id = "midnight-ink",
            isDark = true,
            bgShell = Color(0xFF05070C),
            bgDeep = Color(0xFF080B12),
            bgPage = Color(0xFF0C1019),
            bgSurface = Color(0xFF121723),
            bgRaised = Color(0xFF1A2131),
            bgFloating = Color(0xFF222B3F),
            bgPopover = Color(0xFF101520),
            hoverBg = Color(0x0EE8EDF5),
            hoverStrong = Color(0x1FE8EDF5),
            trackRail = Color(0x24E8EDF5),
            hairline = Color(0x14E8EDF5),
            hairlineStrong = Color(0x29E8EDF5),
            textPrimary = Color(0xFFE8EDF5),
            textSecondary = Color(0xFF9AA4B8),
            textMuted = Color(0xFF6E788D),
            accent = Color(0xFF38BDF8),
            accentHover = Color(0xFF5AC8FA),
            accentSoft = Color(0x1F38BDF8),
            accentBorder = Color(0x5C38BDF8),
            accentInk = Color(0xFF071019),
            primaryBtnBg = Color(0xFFE8EDF5),
            primaryBtnInk = Color(0xFF071019),
            positive = Color(0xFF4CC38A),
            negative = Color(0xFFF06065)
        )
    ),
    ThemeMeta(
        id = "forest-tape",
        nameRu = "Плёночный мох",
        nameEn = "Tape Moss",
        subRu = "Тёмная · Minimal",
        subEn = "Dark · Minimal",
        swatch = listOf(Color(0xFF0B100D), Color(0xFF161E1A), Color(0xFF4ADE80), Color(0xFFE8EFE9)),
        palette = SoundlinePalette(
            id = "forest-tape",
            isDark = true,
            bgShell = Color(0xFF060907),
            bgDeep = Color(0xFF0B100D),
            bgPage = Color(0xFF101613),
            bgSurface = Color(0xFF161E1A),
            bgRaised = Color(0xFF1E2823),
            bgFloating = Color(0xFF27342D),
            bgPopover = Color(0xFF131A16),
            hoverBg = Color(0x0EE8EFE9),
            hoverStrong = Color(0x1FE8EFE9),
            trackRail = Color(0x24E8EFE9),
            hairline = Color(0x14E8EFE9),
            hairlineStrong = Color(0x29E8EFE9),
            textPrimary = Color(0xFFE8EFE9),
            textSecondary = Color(0xFF9AA99E),
            textMuted = Color(0xFF6F7E73),
            accent = Color(0xFF4ADE80),
            accentHover = Color(0xFF6EE79A),
            accentSoft = Color(0x1F4ADE80),
            accentBorder = Color(0x5C4ADE80),
            accentInk = Color(0xFF08120C),
            primaryBtnBg = Color(0xFFE8EFE9),
            primaryBtnInk = Color(0xFF08120C),
            positive = Color(0xFF4ADE80),
            negative = Color(0xFFF06065)
        )
    ),
    ThemeMeta(
        id = "daylight",
        nameRu = "Дневная бумага",
        nameEn = "Daylight Paper",
        subRu = "Светлая · Solid",
        subEn = "Light · Solid",
        swatch = listOf(Color(0xFFEFECE6), Color(0xFFFFFFFF), Color(0xFFD9480F), Color(0xFF1A1815)),
        palette = SoundlinePalette(
            id = "daylight",
            isDark = false,
            bgShell = Color(0xFFE6E2DA),
            bgDeep = Color(0xFFEFECE6),
            bgPage = Color(0xFFF8F6F2),
            bgSurface = Color(0xFFFFFFFF),
            bgRaised = Color(0xFFF0EDE7),
            bgFloating = Color(0xFFE7E3DC),
            bgPopover = Color(0xFFFFFFFF),
            hoverBg = Color(0x0C1A1815),
            hoverStrong = Color(0x171A1815),
            trackRail = Color(0x261A1815),
            hairline = Color(0x171A1815),
            hairlineStrong = Color(0x2E1A1815),
            textPrimary = Color(0xFF1A1815),
            textSecondary = Color(0xFF585249),
            textMuted = Color(0xFF766F65),
            accent = Color(0xFFD9480F),
            accentHover = Color(0xFFC23E0A),
            accentSoft = Color(0x1AD9480F),
            accentBorder = Color(0x57D9480F),
            accentInk = Color(0xFFFFFFFF),
            primaryBtnBg = Color(0xFF1A1815),
            primaryBtnInk = Color(0xFFFFFFFF),
            positive = Color(0xFF15803D),
            negative = Color(0xFFDC2626)
        )
    ),
    ThemeMeta(
        id = "rose-pink",
        nameRu = "Розовая",
        nameEn = "Rose Pink",
        subRu = "Тёмная · Duotone",
        subEn = "Dark · Duotone",
        swatch = listOf(Color(0xFF140C10), Color(0xFF22151C), Color(0xFFF472B6), Color(0xFFFAEDF3)),
        palette = SoundlinePalette(
            id = "rose-pink",
            isDark = true,
            bgShell = Color(0xFF0D080B),
            bgDeep = Color(0xFF140C10),
            bgPage = Color(0xFF191015),
            bgSurface = Color(0xFF22151C),
            bgRaised = Color(0xFF2B1A23),
            bgFloating = Color(0xFF35212B),
            bgPopover = Color(0xFF1B1016),
            hoverBg = Color(0x0FFAEDF3),
            hoverStrong = Color(0x1FFAEDF3),
            trackRail = Color(0x24FAEDF3),
            hairline = Color(0x17FAEDF3),
            hairlineStrong = Color(0x2EFAEDF3),
            textPrimary = Color(0xFFFAEDF3),
            textSecondary = Color(0xFFC9A6B7),
            textMuted = Color(0xFF937081),
            accent = Color(0xFFF472B6),
            accentHover = Color(0xFFF98EC6),
            accentSoft = Color(0x24F472B6),
            accentBorder = Color(0x6BF472B6),
            accentInk = Color(0xFF1A0B13),
            primaryBtnBg = Color(0xFFFAEDF3),
            primaryBtnInk = Color(0xFF1A0B13),
            positive = Color(0xFF6EE7B7),
            negative = Color(0xFFFB7185)
        )
    ),
    ThemeMeta(
        id = "monochrome",
        nameRu = "Чёрно-белая",
        nameEn = "Monochrome",
        subRu = "Тёмная · Sharp",
        subEn = "Dark · Sharp",
        swatch = listOf(Color(0xFF090909), Color(0xFF171717), Color(0xFFFFFFFF), Color(0xFF888888)),
        palette = SoundlinePalette(
            id = "monochrome",
            isDark = true,
            bgShell = Color(0xFF000000),
            bgDeep = Color(0xFF090909),
            bgPage = Color(0xFF0F0F0F),
            bgSurface = Color(0xFF171717),
            bgRaised = Color(0xFF202020),
            bgFloating = Color(0xFF2A2A2A),
            bgPopover = Color(0xFF141414),
            hoverBg = Color(0x0FFFFFFF),
            hoverStrong = Color(0x21FFFFFF),
            trackRail = Color(0x29FFFFFF),
            hairline = Color(0x1AFFFFFF),
            hairlineStrong = Color(0x38FFFFFF),
            textPrimary = Color(0xFFFFFFFF),
            textSecondary = Color(0xFFA8A8A8),
            textMuted = Color(0xFF767676),
            accent = Color(0xFFFFFFFF),
            accentHover = Color(0xFFE5E5E5),
            accentSoft = Color(0x1FFFFFFF),
            accentBorder = Color(0x61FFFFFF),
            accentInk = Color(0xFF090909),
            primaryBtnBg = Color(0xFFFFFFFF),
            primaryBtnInk = Color(0xFF090909),
            positive = Color(0xFFE5E5E5),
            negative = Color(0xFFA3A3A3)
        )
    )
)

val LocalSoundlinePalette = staticCompositionLocalOf { SoundlineThemes.first().palette }

fun resolveThemePalette(themeId: String): SoundlinePalette =
    SoundlineThemes.firstOrNull { it.id == themeId }?.palette ?: SoundlineThemes.first().palette

@Composable
fun SoundlineTheme(
    themeId: String,
    fontFamilyId: String = "system",
    content: @Composable () -> Unit
) {
    val p = resolveThemePalette(themeId)
    val fontFamily = when (fontFamilyId) {
        "serif" -> FontFamily.Serif
        "mono" -> FontFamily.Monospace
        else -> FontFamily.SansSerif
    }

    val colorScheme = if (p.isDark) {
        darkColorScheme(
            primary = p.accent,
            onPrimary = p.accentInk,
            secondary = p.primaryBtnBg,
            onSecondary = p.primaryBtnInk,
            background = p.bgPage,
            onBackground = p.textPrimary,
            surface = p.bgSurface,
            onSurface = p.textPrimary,
            surfaceVariant = p.bgRaised,
            onSurfaceVariant = p.textSecondary,
            outline = p.hairlineStrong,
            error = p.negative
        )
    } else {
        lightColorScheme(
            primary = p.accent,
            onPrimary = p.accentInk,
            secondary = p.primaryBtnBg,
            onSecondary = p.primaryBtnInk,
            background = p.bgPage,
            onBackground = p.textPrimary,
            surface = p.bgSurface,
            onSurface = p.textPrimary,
            surfaceVariant = p.bgRaised,
            onSurfaceVariant = p.textSecondary,
            outline = p.hairlineStrong,
            error = p.negative
        )
    }

    val typography = Typography(
        headlineMedium = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.Bold, fontSize = 24.sp, lineHeight = 30.sp),
        titleLarge = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.SemiBold, fontSize = 19.sp, lineHeight = 25.sp),
        titleMedium = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, lineHeight = 21.sp),
        bodyLarge = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
        bodyMedium = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.Normal, fontSize = 13.sp, lineHeight = 18.sp),
        labelSmall = TextStyle(fontFamily = fontFamily, fontWeight = FontWeight.Medium, fontSize = 11.sp, lineHeight = 14.sp)
    )

    CompositionLocalProvider(LocalSoundlinePalette provides p) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = typography,
            content = content
        )
    }
}
