# Soundline Mobile (Android)

Нативное Android-приложение **Soundline** на **Kotlin + Jetpack Compose + Media3 (ExoPlayer)** с переносом интерфейса и функций десктопной версии, адаптированное под мобильный экран.

## Стек
- **UI**: Jetpack Compose + Material 3 (7 тем из десктопной версии: Studio Warm, Obsidian, Midnight Ink, Tape Moss, Daylight Paper, Rose Pink, Monochrome)
- **Аудиодвижок**: Media3 ExoPlayer + HLS (`fMP4 AAC` / `MP3`) + `MediaSessionService` (фоновое воспроизведение, шторка уведомлений, экран блокировки)
- **Аудиопроцессор (`SoundlineAudioProcessor`)**:
  - 10-полосный биквадратный эквалайзер (пресеты: Обычный, Голос, Басс, Клуб, Свой)
  - Усиление 0–600%
  - Реверберация (Freeverb comb/allpass) 0–100%
  - Авто-громкость (RMS нормализация) и Soft Limiter
  - Скорость 0.50x–1.50x с сохранением тональности / вариспидом (0.85x Slowed, 1.18x Nightcore)
  - Реалтайм 24-полосный анализатор спектра (алгоритм Гёрцеля)
- **Сеть (`RuBypassNetwork`)**: OkHttp с DoH (`1.1.1.1` / `8.8.8.8`), TLS ClientHello SNI-фрагментацией в режиме `Авто` / `Anti-DPI` и поддержкой HTTP-прокси
- **Функциональность SoundCloud**: Главная (Spotlight, Daily Drops, чарты), Дропы и миксы, Моя волна + профиль вкуса, Подбор микса (Mix Lab), Поиск, Лайки + копирование лайков у пользователя, Плейлисты и закрепление, История, Офлайн-кэш и локальные файлы, Статистика, Комментарии с таймкодами, Профили артистов.

## Сборка APK
1. Откройте папку `mobile/` в **Android Studio** (Ladybug / Meerkat или новее) — Gradle автоматически подтянет зависимости и соберёт проект.
2. Или через командную строку (при установленном Android SDK и Gradle):
   ```powershell
   cd mobile
   gradle assembleDebug
   ```
   Готовый APK появится в `mobile/app/build/outputs/apk/debug/app-debug.apk`.
