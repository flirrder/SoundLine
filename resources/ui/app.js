(() => {
  "use strict";

  const I18N = {
    ru: {
      navCollection: "Коллекция",
      discover: "Главная",
      mixesNav: "Дропы и миксы",
      mixLabNav: "Подбор микса",
      stream: "Волна",
      search: "Поиск",
      nowPlayingNav: "Сейчас играет",
      likes: "Лайки",
      library: "Плейлисты",
      history: "История",
      settings: "Настройки",
      queue: "Очередь",
      clear: "Очистить",
      clearHistory: "Очистить историю",
      searchPlaceholder: "Поиск",
      refresh: "Обновить",
      signIn: "Войти",
      signingIn: "Вход...",
      signInFull: "Войти в SoundCloud",
      signInToken: "По токену",
      tokenSignInTitle: "Вход по OAuth-токену",
      tokenSignInDesc: "Вставьте значение cookie oauth_token из браузера для мгновенной авторизации без открытия веб-страницы входа.",
      tokenPlaceholder: "oauth_token",
      cancel: "Отмена",
      connect: "Подключить",
      signOut: "Выйти",
      guestLabel: "Гостевой режим",
      guestHint: "Подключите аккаунт для персональных миксов и лайков",
      nothingPlaying: "Выберите трек для прослушивания",
      previewTag: "Превью",
      playAll: "Слушать",
      playMix: "Слушать микс",
      playingNowTag: "Играет сейчас",
      openTracklist: "Треклист",
      madeForYouFallback: "Для вас",
      recentMixesTitle: "Недавние миксы",
      recentMixesEmpty: "Запустите любой микс, и он сразу появится здесь",
      recentTracksTitle: "Недавние треки",
      recentTracksEmpty: "Здесь появятся недавно прослушанные треки",
      allHistoryBtn: "Вся история",
      shufflePlay: "Перемешать",
      openInBrowser: "Открыть в SoundCloud",
      chartsTitle: "Чарт SoundCloud",
      chartsSub: "Актуальные треки",
      relatedTitle: "Похожие треки и микс",
      tracks: "Треки",
      playlists: "Плейлисты",
      albums: "Альбомы",
      artists: "Исполнители",
      loadMore: "Загрузить ещё",
      authNeededTitle: "Требуется вход в аккаунт",
      authNeededStream: "Войдите в свой аккаунт SoundCloud, чтобы видеть свежие треки и репосты подписок.",
      authNeededLikes: "Войдите в свой аккаунт SoundCloud, чтобы открыть библиотеку лайков.",
      authNeededLibrary: "Войдите в свой аккаунт SoundCloud, чтобы открыть плейлисты и альбомы.",
      emptyHistory: "История прослушивания пока пуста",
      emptySearch: "Введите запрос в строку поиска сверху",
      emptyNowPlaying: "Выберите любой трек в обзоре или поиске, чтобы открыть экран воспроизведения",
      noResults: "Ничего не найдено",
      settingsPlayback: "Воспроизведение и эквалайзер",
      settingsNetwork: "Сеть и авто-обход РФ",
      settingsApp: "Интеграции и система",
      settingsUpdates: "Обновления и онлайн",
      autoCheckUpdates: "Проверять обновления при запуске",
      autoCheckUpdatesHint: "Сверяет сборку с GitHub и предлагает обновить .exe в один клик",
      autoInstallUpdates: "Автообновление при запуске",
      autoInstallUpdatesHint: "Автоматически скачивает, проверяет SHA-256 и перезапускает плеер, если вышла новая версия",
      refreshOnlineBtn: "Обновить",
      refreshingOnlineBtn: "…",
      shareOnlinePresence: "Показывать меня в общем онлайне",
      shareOnlinePresenceHint: "Отправляет только анонимный SHA-256 хэш ПК и статус «играет/нет», без аккаунта и треков",
      checkUpdatesBtn: "Проверить обновления",
      checkingUpdatesBtn: "Проверка…",
      whatsNewBtn: "Что нового?",
      whatsNewTitle: "Что нового",
      whatsNewLoading: "Загружаем список изменений с GitHub…",
      whatsNewEmpty: "Не удалось загрузить историю изменений.",
      whatsNewGithubBtn: "Открыть на GitHub",
      whatsNewPendingTag: "Новое обновление",
      closeBtn: "Закрыть",
      installUpdateBtn: "Обновить и перезапустить",
      installingUpdateBtn: "Загрузка",
      updateAvailableTitle: "Доступно обновление",
      updateUpToDate: "Актуальная сборка",
      onlineStatusLabel: "Сейчас онлайн",
      onlineListeningSuffix: "слушают",
      onlineTotalSuffix: "в сети",
      settingsShortcuts: "Клавиатура и мышь",
      stabAppearance: "Оформление",
      stabAudio: "Звук",
      stabSystem: "Система",
      stabNetwork: "Сеть",
      stabUpdates: "Обновления",
      stabShortcuts: "Клавиши",
      audioDevice: "Устройство вывода",
      language: "Язык интерфейса",
      globalHotkeys: "Глобальные медиаклавиши",
      discordRpc: "Активность Discord",
      discordRpcHint: "Показывает текущий трек, паузу или активный раздел меню",
      overlayTitle: "Мини-плеер для стрима (OBS)",
      overlayHint: "Локальный HTML-виджет для OBS Browser Source с синхронизацией темы, времени и обложки",
      overlayPortLabel: "Порт",
      overlayNormalLabel: "Обычный",
      overlayCompactLabel: "Компактный",
      overlayCopyBtn: "Копировать",
      overlayOpenBtn: "Открыть",
      overlayRunning: "Работает",
      overlayStopped: "Выключен",
      overlayParamsHint: "Параметры URL: ?bg=transparent · ?bg=solid · ?hidePaused=0 · ?align=right · ?viz=0 · ?theme=obsidian",
      networkModeLabel: "Режим подключения",
      networkModeHint: "В режиме «Авто» при блокировке в РФ включается DoH + SNI-фрагментация без VPN",
      netAutoOpt: "Авто (РФ-обход без VPN)",
      netBypassOpt: "Всегда Anti-DPI (DoH + SNI Split)",
      netDirectOpt: "Только прямое подключение",
      netCustomOpt: "Свой HTTP-прокси",
      customProxyLabel: "Адрес HTTP-прокси",
      customProxyHint: "Например: 127.0.0.1:2080",
      checkNetworkBtn: "Проверить связь",
      browserCheckBtn: "Окно SoundCloud",
      browserCheckAction: "Проверить",
      clearCache: "Очистить кэш",
      account: "Аккаунт",
      playPause: "Воспроизведение / пауза",
      next: "Следующий",
      previous: "Предыдущий",
      shuffle: "Перемешать",
      repeat: "Повтор",
      like: "Нравится",
      liked: "В лайках",
      station: "Радио по треку",
      playNext: "Следующим в очередь",
      mute: "Без звука",
      scPlayPause: "Пауза / воспроизведение",
      scSeek: "Перемотка −5 / +5 сек",
      scMute: "Выключить звук",
      scLike: "Лайк текущему треку",
      scSearch: "Перейти к поиску",
      scMouseNav: "Назад / вперёд по страницам",
      repostBy: "Репост:",
      mixLabel: "Микс",
      personalMixLabel: "Персональный микс",
      stationMixLabel: "Радио по треку",
      artistStationLabel: "Станция артиста",
      pickerLabel: "Подборка слушателя",
      albumLabel: "Альбом",
      playlistLabel: "Плейлист",
      artistLabel: "Исполнитель",
      trackLabel: "Трек",
      playsWord: "прослушиваний",
      dspTitle: "Аудиопроцессор",
      eqDefault: "Обычный",
      eqVoice: "Голос",
      eqBass: "Басс",
      eqClub: "Клуб",
      eqCustom: "Свой",
      eqReset: "Сбросить",
      dspBoostLabel: "Усиление",
      dspReverbLabel: "Реверберация",
      dspSpeedLabel: "Скорость",
      dspPitchLock: "Тональность",
      dspCrossfadeLabel: "Crossfade",
      dspNormLabel: "Авто-громкость",
      spectrumTitle: "Аудиоспектр",
      crossfadeOff: "Выкл",
      crossfadeSec: "с",
      normalizeSetting: "Авто-громкость (нормализация)",
      normalizeHint: "Выравнивает резкие перепады громкости между треками",
      crossfadeSetting: "Плавный переход (Crossfade)",
      fromContextPrefix: "Из:",
      continuePlayback: "Продолжить",
      pausePlayback: "Пауза",
      copyLink: "Копировать ссылку",
      trackDescTitle: "Описание",
      noDescription: "Описание отсутствует",
      readMore: "Читать полностью",
      showLess: "Свернуть",
      commentsTitle: "Комментарии",
      noComments: "Комментариев пока нет",
      commentsError: "Не удалось загрузить комментарии",
      waveTab: "Моя волна",
      followingTab: "Подписки",
      waveKicker: "Персональный поток",
      wavePlayingTag: "В эфире · бесконечный поток",
      waveTitle: "Моя волна",
      waveUpNextTitle: "Далее в волне",
      waveDislikeHint: "«Не моё» скрывает трек из подборки",
      tasteSourcesGroupLabel: "Источники вкуса",
      tasteSyncDoneToast: "Профиль вкуса обновлён",
      startWaveBtn: "Запустить волну",
      waveBasisLikes: "Подобрано на основе ваших лайков, истории и миксов",
      waveBasisHistory: "Подобрано на основе недавно прослушанных треков",
      waveBasisFollowing: "На основе ваших подписок и рекомендаций SoundCloud",
      waveBasisMixes: "На основе персональных миксов и похожих треков",
      waveBasisCharts: "Стартовая подборка чартов — лайкните или включите трек для точной настройки",
      waveErrorTitle: "Не удалось загрузить волну",
      waveEmpty: "Не удалось подобрать треки прямо сейчас. Нажмите «Обновить»",
      emptyStream: "В ленте подписок пока пусто. Подпишитесь на артистов в SoundCloud или включите «Мою волну»",
      streamErrorTitle: "Не удалось загрузить ленту",
      streamPlaylistsTitle: "Плейлисты и альбомы",
      tasteBasedOn: "Профиль вкуса",
      streamSummaryFmt: "В ленте: {tracks} треков · {playlists} плейлистов",
      retry: "Повторить",
      refreshing: "Обновление...",
      offlineNav: "Офлайн",
      statsNav: "Статистика",
      miniPlayer: "Мини-плеер (Ctrl+Alt+M)",
      miniExpand: "Полное окно",
      addToPlaylist: "В плейлист",
      addToPlaylistTitle: "Добавить в плейлист",
      newPlaylistHeading: "Новый плейлист",
      newPlaylistPlaceholder: "Название плейлиста",
      newPlaylistBtn: "Новый плейлист",
      createBtn: "Создать",
      publicPlaylistLabel: "Публичный плейлист",
      noOwnPlaylists: "У вас пока нет своих плейлистов — создайте первый ниже",
      followBtn: "Подписаться",
      followingBtn: "Вы подписаны",
      follow: "Подписаться",
      followingArtist: "Вы подписаны",
      repostBtn: "Репост",
      repostedBtn: "Репостнуто",
      repost: "Репост",
      reposted: "Репостнуто",
      offlineSaveBtn: "Офлайн",
      offlineSavedBtn: "В офлайне",
      removeOfflineBtn: "Удалить из офлайна",
      exportBtn: "Экспорт",
      removeFromPlBtn: "Удалить из плейлиста",
      moreActions: "Действия",
      commentsTab: "Комментарии",
      relatedTab: "Похожие треки",
      commentPlaceholder: "Комментарий к моменту",
      commentPostBtn: "Отправить",
      commentSignInHint: "Войдите в аккаунт SoundCloud, чтобы оставлять комментарии с таймкодами",
      emptyComments: "Пока нет комментариев — станьте первым",
      emptyOffline: "Офлайн-библиотека пуста",
      emptyOfflineHint: "Сохраняйте любые треки кнопкой скачивания, чтобы слушать их локально без интернета",
      filterPlaceholder: "Фильтр по названию или артисту",
      noFilteredTracks: "По этому фильтру ничего не найдено",
      openLikesBtn: "Открыть лайки",
      openDiscoverBtn: "Перейти в обзор",
      openWaveBtn: "Включить «Мою волну»",
      offlineDiskWord: "на диске",
      emptyStats: "Статистика пока пуста — послушайте несколько треков или миксов",
      statsClearBtn: "Сбросить",
      statsTotalPlays: "Всего прослушиваний",
      statsTotalTime: "Время в плеере",
      statsUniqueLabel: "Треков / артистов",
      statsUniqueTracksLabel: "Уникальных треков",
      statsUniqueArtistsLabel: "Артистов",
      statsAvgPlaysFmt: "в среднем {n} на трек",
      statsPeriodDay: "День",
      statsPeriodWeek: "Неделя",
      statsPeriodMonth: "Месяц",
      statsPeriodAll: "Всё время",
      statsSpotlightTrack: "Топ-1 трек",
      statsSpotlightArtist: "Топ-1 артист",
      statsPeriodEmpty: "За выбранный период пока нет прослушиваний",
      statsTopTracks: "Топ треков",
      statsTopArtists: "Топ артистов",
      statsTopMixes: "Топ миксов и плейлистов",
      minimizeToTraySetting: "Сворачивать в трей при закрытии",
      minimizeToTrayHint: "Иконка Soundline остаётся в области уведомлений Windows",
      customHotkeysSection: "Глобальные горячие клавиши (поверх любых окон и игр)",
      customHotkeysToggle: "Включить свои комбинации",
      hkPlayPauseLabel: "Пуск / Пауза",
      hkNextLabel: "Следующий трек",
      hkPrevLabel: "Предыдущий трек",
      hkLikeLabel: "Лайк текущему треку",
      hkMiniModeLabel: "Мини-плеер",
      hkRecordPrompt: "Нажмите клавиши",
      dislikeTrack: "Не моё",
      dislikedSetting: "Скрытые в «Моей волне» треки",
      dislikedCountHint: "Скрыто треков:",
      resetDisliked: "Сбросить",
      createPlaylist: "Создать плейлист",
      createPlaylistBtn: "Создать",
      playlistNamePlaceholder: "Название нового плейлиста",
      playlistPublicOpt: "Публичный плейлист",
      removeFromPlaylist: "Убрать из плейлиста",
      deletePlaylist: "Удалить плейлист",
      confirmDeletePlaylist: "Точно удалить?",
      emptyPlaylists: "У вас пока нет плейлистов",
      noOwnPlaylistsHint: "Своих плейлистов пока нет — создайте новый ниже",
      loadingPlaylists: "Загружаем плейлисты",
      commentAtTime: "Привязать к",
      sendComment: "Отправить",
      deleteComment: "Удалить",
      signInToComment: "Войдите в аккаунт SoundCloud, чтобы оставлять комментарии",
      ownPlaylistLabel: "Мой плейлист",
      privateLabel: "Приватный",
      genreExploreLabel: "Быстрый поиск по жанрам",
      allMixesBtn: "Все миксы",
      mixesTitle: "Дропы и миксы",
      mixesSub: "Daily Drops, персональные волны и недавние подборки",
      dailyDropsSection: "Daily Drops и волны дня",
      yourMixesSection: "Персональные миксы",
      chartMixesSection: "Жанры и тренды",
      mixesSignInHint: "Войдите в SoundCloud, чтобы подтянуть персональные Daily Drops",
      mixLabTitle: "Подбор микса по треку",
      mixLabSub: "Введите название трека или выберите референсы — соберём похожие треки без лишних повторов",
      mixLabPlaceholder: "Название трека или артист",
      mixLabBuildBtn: "Собрать микс",
      mixLabPickBtn: "Найти треки",
      mixLabUseNowBtn: "Взять текущий",
      mixLabSeedsLabel: "Выбранные треки",
      mixLabCandidatesTitle: "Выберите треки-референсы",
      mixLabAddSeed: "+ В основу",
      mixLabInSeeds: "В основе",
      mixLabInstantBuild: "Собрать сразу",
      mixLabSavedTab: "Сохранённые",
      mixLabHistoryTab: "История сборок",
      mixLabSaveBtn: "Сохранить сборник",
      mixLabSavedActiveBtn: "Сохранён",
      mixLabRegenBtn: "Пересобрать",
      mixLabSeedPrefix: "На основе:",
      mixLabEmptyTitle: "Соберите микс под трек",
      mixLabEmptyDesc: "Введите название трека или выберите несколько референсов — мы соберём похожую по стилю подборку",
      mixLabSavedEmpty: "Сохранённых сборников пока нет",
      mixLabHistoryEmpty: "История сборок пока пуста",
      mixLabDeleteSaved: "Убрать из сохранённых",
      mixLabSeedAction: "Собрать микс похожих",
      mixLabGenerating: "Ищем похожие треки и собираем микс...",
      mixLabQuickSeedsLabel: "Быстрый выбор из недавних",
      mixLabBuildNewBtn: "Новый подбор",
      tasteSyncFmt: "Обновлён {time} · каждые 12 ч",
      tasteSyncBtn: "Обновить вкус",
      tasteSourcesBtn: "Настроить вкус",
      tasteSourcesHint: "Что учитывать при расчёте профиля вкуса и «Моей волны»:",
      tasteSourceLikes: "Лайки",
      tasteSourceHistory: "История",
      tasteSourceStats: "Статистика",
      tasteSourceMixes: "Мои миксы",
      tastePresetOnlyLikes: "Только лайки",
      tasteApplyBtn: "Применить и обновить",
      tasteBasisCustomFmt: "Подобрано на основе: {sources}",
      tasteSettingLabel: "Источники профиля вкуса",
      tasteSettingHint: "Какие данные учитываются в «Моей волне»",
      tasteMinOneToast: "Нужен хотя бы один источник вкуса",
      waveMinPlaysLabel: "Порог прослушиваний в волне:",
      waveMinPlaysAny: "Любые",
      waveMinPlays1k: "от 1K",
      waveMinPlays5k: "от 5K",
      waveMinPlays25k: "от 25K",
      waveMinPlaysFmt: "от {n} прослушиваний",
      historyPlayedTab: "Прослушанные",
      historyDislikedTab: "Не моё",
      historyDislikedEmpty: "Список «Не моё» пуст — все треки доступны в рекомендациях",
      historyDislikedHint: "Нажмите на значок «Не моё» на треке, чтобы вернуть его обратно в рекомендации",
      restoreAllDisliked: "Восстановить все",
      openDislikedListBtn: "Открыть список",
      likesHeroKicker: "КОЛЛЕКЦИЯ · ЛЮБИМОЕ",
      likesTopGenreLabel: "Топ-жанр:",
      likesTopArtistLabel: "Частый артист:",
      likesRadioBtn: "Радио по трекам",
      likesSortLabel: "Сортировка:",
      likesSortRecent: "Недавно добавленные",
      likesSortPlays: "По популярности",
      likesSortLikes: "По лайкам",
      likesSortTitle: "По названию",
      likesSortDuration: "По длительности",
      likesAllGenres: "Все",
      likesColTitle: "Название",
      likesColGenre: "Жанр",
      likesColPopularity: "Прослушивания",
      likesColTime: "Время",
      likesListMode: "Список",
      likesGridMode: "Сетка",
      signInShort: "Войти",
      tokenShort: "Токен",
      about: "О программе",
      aboutTagline: "Быстрый нативный плеер для SoundCloud на C++20 без рекламы, Electron и лишнего визуального шума.",
      aboutGithubBtn: "Открыть на GitHub",
      aboutSiteBtn: "Сайт проекта",
      aboutCopyInfoBtn: "Скопировать о сборке",
      aboutInfoCopied: "Информация о сборке скопирована",
      aboutAuthorsTitle: "Проект и ссылки",
      aboutAuthorsLabel: "Автор",
      aboutVersionLabel: "Версия",
      aboutBuildLabel: "Сборка",
      aboutRepoLabel: "GitHub",
      aboutSiteLabel: "Сайт",
      aboutStorageLabel: "Данные и кэш",
      aboutLicenseLabel: "Лицензия",
      aboutLicenseVal: "GPLv3 License · Open Source",
      aboutStatPlatformLabel: "Платформа",
      aboutStatPlatformVal: "Windows 10/11 x64",
      aboutStatEngineLabel: "Движок",
      aboutStatEngineVal: "C++20 · Native",
      aboutStatLicenseLabel: "Лицензия",
      aboutStatLicenseVal: "GPLv3 License",
      aboutStatMobileLabel: "Мобильная версия",
      aboutStatMobileVal: "Android 8+ (Beta)",
      aboutCardAudioTitle: "Звук и DSP",
      aboutCardAudioDesc: "HLS (fMP4 AAC), прогрессивный MP3 и локальные файлы через WASAPI. Усиление 0–600%, 10-полосный EQ, реверберация, нормализация, WSOLA-скорость и кроссфейд.",
      aboutCardCloudTitle: "SoundCloud и рекомендации",
      aboutCardCloudDesc: "«Моя волна» с фильтрами вкуса, «Подбор микса», дизлайки и восстановление скрытых треков, копирование лайков и комментарии по таймкодам.",
      aboutCardNetTitle: "Авто-вход и стабильная сеть",
      aboutCardNetDesc: "Тихое авто-продление сессии без повторного входа, экран загрузки с проверкой соединения и встроенный DoH + Anti-DPI SNI-прокси без VPN.",
      aboutCardDeskTitle: "Система и кастомизация",
      aboutCardDeskDesc: "7 тем, 5 наборов иконок, свои шрифты, мини-плеер, трей, глобальные хоткеи, Windows SMTC, Discord Rich Presence и офлайн-экспорт.",
      aboutStackTitle: "Технологии",
      aboutDisclaimer: "Soundline — неофициальный клиент SoundCloud. Треки и метаданные загружаются напрямую с серверов SoundCloud. Токены сессии, настройки, история и кэш хранятся локально в %APPDATA%\\Soundline.",
      settingsAppearance: "Оформление и шрифт",
      themeLabel: "Тема интерфейса",
      themeHint: "Палитра поверхностей, акцент и стиль иконок",
      iconPackLabel: "Стиль иконок",
      iconPackHint: "Подстраивается под тему по умолчанию или выбирается отдельно",
      iconPackAuto: "Под тему (Авто)",
      iconPackRounded: "Rounded · Студийный",
      iconPackSharp: "Sharp · Геометричный",
      iconPackDuotone: "Duotone · Двухтоновый",
      iconPackMinimal: "Minimal · Тонкий контур",
      iconPackSolid: "Solid · Контрастный",
      fontLabel: "Шрифт приложения",
      fontHint: "Применяется ко всем разделам, заголовкам и элементам",
      fontCustomLabel: "Свой системный шрифт",
      fontCustomPlaceholder: "Название установленного шрифта",
      fontSample: "Чистый звук · 03:42 · Soundline",
      fpsLimitLabel: "Лимит FPS интерфейса",
      fpsLimitHint: "Ограничивает частоту отрисовки спектра и графики для снижения нагрузки на CPU",
      reduceAnimLabel: "Уменьшить анимации",
      reduceAnimHint: "Отключает бегущую строку, переливание волны и анимацию полосок",
      openLocalFile: "Открыть файл с ПК",
      openWithRegLabel: "Меню «Открыть с помощью» Windows",
      openWithRegHint: "Запускайте MP3, FLAC, WAV и M4A через ПКМ → Открыть с помощью Soundline",
      openWithRegBtn: "Обновить регистрацию",
      discordClientIdLabel: "Discord Application ID",
      discordClientIdHint: "Название карточки в Discord берётся из приложения по его ID (вставьте ID своего приложения Soundline из Discord Developer Portal)",
      profileLikesTab: "Лайки",
      profileRepostsTab: "Репосты",
      profileFollowingsWord: "подписок",
      profileFollowersWord: "подписчиков",
      profileRefreshBtn: "Обновить профиль",
      localFilesTitle: "Локальные файлы",
      pinnedNavLabel: "Закреплённые",
      pinnedSectionTitle: "Закреплённые плейлисты",
      allPlaylistsSection: "Все плейлисты",
      pinPlaylistBtn: "Закрепить",
      unpinPlaylistBtn: "Открепить",
      profileTopTab: "Топ прослушиваний",
      periodDay: "За день",
      periodWeek: "За неделю",
      periodMonth: "За месяц",
      profileTopEmpty: "За этот период прослушиваний пока нет",
      discordStatusModeLabel: "Текст в статусе (шапка)",
      discordStatusModeHint: "Что показывать в короткой строке статуса Discord",
      discordStatusAppOpt: "Слушает Soundline (по умолчанию)",
      discordStatusTrackOpt: "Название трека / текст",
      discordStatusArtistOpt: "Исполнитель / подстрока",
      discordCustomToggleLabel: "Свой текст вместо трека",
      discordCustomToggleHint: "Отображать произвольный текст под «Слушает Soundline»",
      discordCustomDetailsLabel: "Текст под заголовком (строка 1)",
      discordCustomDetailsHint: "Можно любой текст или шаблоны {track}, {artist}, {context}",
      discordCustomStateLabel: "Дополнительная строка (строка 2)",
      discordCustomStateHint: "Оставьте пустым, чтобы показывать только одну строку",
      discordShowArtworkLabel: "Показывать обложку трека",
      discordShowTimestampsLabel: "Показывать таймер воспроизведения",
      discordShowButtonLabel: "Показывать кнопку ссылки",
      discordPreviewLabel: "Предпросмотр карточки Discord",
      discordListeningPrefix: "Слушает",
      copyLikesBtn: "Скопировать у пользователя",
      copyLikesPanelTitle: "Копирование лайков пользователя",
      copyLikesPanelHint: "Вставьте ссылку на профиль SoundCloud или ник — загрузим треки и добавим новые в ваши лайки",
      copyLikesPlaceholder: "https://soundcloud.com/username или ник",
      copyLikesFetchBtn: "Загрузить лайки",
      copyLikesLoading: "Загружаем лайки пользователя...",
      copyLikesPasteBtn: "Вставить себе ({n})",
      copyLikesPasteDone: "Всё уже добавлено",
      copyLikesCancelBtn: "Остановить",
      copyLikesClearBtn: "Очистить",
      copyLikesStatsFmt: "Найдено: {total} · Новых: {fresh}",
      copyLikesProgressFmt: "Добавляем в ваши лайки: {done} из {total} (успешно: {added})",
      copyLikesEmptyUser: "У этого пользователя нет открытых лайков",
      copyLikesFromProfileBtn: "Скопировать лайки себе",
      splashConnecting: "Подключаемся к SoundCloud...",
      splashLoadingHome: "Загружаем главную...",
      splashLoadingCovers: "Подгружаем обложки...",
      splashRetrying: "Повторяем подключение...",
      splashSlowTitle: "Что-то долго грузится",
      splashSlowText: "Проверьте интернет-соединение, VPN или режим обхода РФ в настройках.",
      splashTimeoutTitle: "Превышено время ожидания",
      splashTimeoutText: "SoundCloud не отвечает. Проверьте соединение или попробуйте снова.",
      splashErrorTitle: "Не удалось загрузить SoundCloud",
      splashErrorFallback: "Проверьте интернет-соединение или настройки сети.",
      splashSkipBtn: "Открыть плеер",
      splashWinMinTitle: "Свернуть",
      splashWinMaxTitle: "Развернуть",
      splashWinCloseTitle: "Закрыть",
    },
    en: {
      navCollection: "Library",
      discover: "Home",
      mixesNav: "Drops & Mixes",
      mixLabNav: "Mix Lab",
      stream: "Wave",
      search: "Search",
      nowPlayingNav: "Now playing",
      likes: "Likes",
      library: "Playlists",
      history: "History",
      settings: "Settings",
      queue: "Queue",
      clear: "Clear",
      clearHistory: "Clear history",
      searchPlaceholder: "Search",
      refresh: "Refresh",
      signIn: "Sign in",
      signingIn: "Signing in...",
      signInFull: "Sign in to SoundCloud",
      signInToken: "Use token",
      tokenSignInTitle: "Sign in with OAuth token",
      tokenSignInDesc: "Paste your SoundCloud oauth_token cookie value for instant authentication without loading the web login page.",
      tokenPlaceholder: "oauth_token",
      cancel: "Cancel",
      connect: "Connect",
      signOut: "Sign out",
      guestLabel: "Guest mode",
      guestHint: "Connect account for personal mixes and likes",
      nothingPlaying: "Select a track to listen",
      previewTag: "Preview",
      playAll: "Play all",
      playMix: "Play mix",
      playingNowTag: "Playing now",
      openTracklist: "Tracklist",
      madeForYouFallback: "Made for you",
      recentMixesTitle: "Recent mixes",
      recentMixesEmpty: "Play any mix and it will appear here right away",
      recentTracksTitle: "Recent tracks",
      recentTracksEmpty: "Recently played tracks will appear here",
      allHistoryBtn: "Full history",
      shufflePlay: "Shuffle",
      openInBrowser: "Open on SoundCloud",
      chartsTitle: "SoundCloud chart",
      chartsSub: "Trending tracks",
      relatedTitle: "Related tracks & mix",
      tracks: "Tracks",
      playlists: "Playlists",
      albums: "Albums",
      artists: "Artists",
      loadMore: "Load more",
      authNeededTitle: "Sign in required",
      authNeededStream: "Sign in to your SoundCloud account to view tracks and reposts from people you follow.",
      authNeededLikes: "Sign in to your SoundCloud account to view your liked tracks.",
      authNeededLibrary: "Sign in to your SoundCloud account to access your playlists and albums.",
      emptyHistory: "Listening history is empty",
      emptySearch: "Enter a query in the search bar above",
      emptyNowPlaying: "Select any track in Discover or Search to open the player view",
      noResults: "Nothing found",
      settingsPlayback: "Audio and equalizer",
      settingsNetwork: "Network & RU Auto-Bypass",
      settingsApp: "Integrations and system",
      settingsUpdates: "Updates & online",
      autoCheckUpdates: "Check for updates on startup",
      autoCheckUpdatesHint: "Checks GitHub manifest and offers one-click .exe self-update",
      autoInstallUpdates: "Auto-update on startup",
      autoInstallUpdatesHint: "Automatically downloads, verifies SHA-256, and restarts when a new build is available",
      refreshOnlineBtn: "Refresh",
      refreshingOnlineBtn: "…",
      shareOnlinePresence: "Include me in live online count",
      shareOnlinePresenceHint: "Sends only an anonymous SHA-256 device hash and playing/idle status — no account or track info",
      checkUpdatesBtn: "Check for updates",
      checkingUpdatesBtn: "Checking…",
      whatsNewBtn: "What's new?",
      whatsNewTitle: "What's new",
      whatsNewLoading: "Loading changelog from GitHub…",
      whatsNewEmpty: "Unable to load changelog.",
      whatsNewGithubBtn: "Open on GitHub",
      whatsNewPendingTag: "New update",
      closeBtn: "Close",
      installUpdateBtn: "Update & restart",
      installingUpdateBtn: "Downloading",
      updateAvailableTitle: "Update available",
      updateUpToDate: "Up to date",
      onlineStatusLabel: "Live online",
      onlineListeningSuffix: "listening",
      onlineTotalSuffix: "online",
      settingsShortcuts: "Keyboard and mouse",
      stabAppearance: "Appearance",
      stabAudio: "Audio",
      stabSystem: "System",
      stabNetwork: "Network",
      stabUpdates: "Updates",
      stabShortcuts: "Shortcuts",
      audioDevice: "Output device",
      language: "Interface language",
      globalHotkeys: "Global media keys",
      discordRpc: "Discord Rich Presence",
      discordRpcHint: "Shows active track, paused state, or browsing menu",
      overlayTitle: "Stream overlay (OBS)",
      overlayHint: "Local HTML widget for OBS Browser Source with live theme, progress, and cover sync",
      overlayPortLabel: "Port",
      overlayNormalLabel: "Normal",
      overlayCompactLabel: "Compact",
      overlayCopyBtn: "Copy",
      overlayOpenBtn: "Open",
      overlayRunning: "Running",
      overlayStopped: "Stopped",
      overlayParamsHint: "URL options: ?bg=transparent · ?bg=solid · ?hidePaused=0 · ?align=right · ?viz=0 · ?theme=obsidian",
      networkModeLabel: "Connection mode",
      networkModeHint: "Auto mode engages DoH + SNI fragmentation when ISP DPI blocks SoundCloud",
      netAutoOpt: "Auto (RU Bypass without VPN)",
      netBypassOpt: "Always Anti-DPI (DoH + SNI Split)",
      netDirectOpt: "Direct only",
      netCustomOpt: "Custom HTTP proxy",
      customProxyLabel: "HTTP proxy address",
      customProxyHint: "Example: 127.0.0.1:2080",
      checkNetworkBtn: "Test connection",
      browserCheckBtn: "Open SoundCloud",
      browserCheckAction: "Verify",
      clearCache: "Clear cache",
      account: "Account",
      playPause: "Play / pause",
      next: "Next",
      previous: "Previous",
      shuffle: "Shuffle",
      repeat: "Repeat",
      like: "Like",
      liked: "Liked",
      station: "Track station",
      playNext: "Play next",
      mute: "Mute",
      scPlayPause: "Play / pause",
      scSeek: "Seek −5 / +5 sec",
      scMute: "Mute audio",
      scLike: "Like current track",
      scSearch: "Focus search",
      scMouseNav: "Back / forward navigation",
      repostBy: "Repost:",
      mixLabel: "Mix",
      personalMixLabel: "Personal mix",
      stationMixLabel: "Track radio",
      artistStationLabel: "Artist station",
      pickerLabel: "Listener picks",
      albumLabel: "Album",
      playlistLabel: "Playlist",
      artistLabel: "Artist",
      trackLabel: "Track",
      playsWord: "plays",
      dspTitle: "Sound Studio",
      eqDefault: "Flat",
      eqVoice: "Voice",
      eqBass: "Bass",
      eqClub: "Club",
      eqCustom: "Custom",
      eqReset: "Reset",
      dspBoostLabel: "Gain boost",
      dspReverbLabel: "Reverb",
      dspSpeedLabel: "Speed",
      dspPitchLock: "Keep pitch",
      dspCrossfadeLabel: "Crossfade",
      dspNormLabel: "Auto-level",
      spectrumTitle: "Studio spectrum",
      crossfadeOff: "Off",
      crossfadeSec: "s",
      normalizeSetting: "Auto-level loudness",
      normalizeHint: "Evens out loudness differences between tracks",
      crossfadeSetting: "Track crossfade",
      fromContextPrefix: "From:",
      continuePlayback: "Resume",
      pausePlayback: "Pause",
      copyLink: "Copy link",
      trackDescTitle: "Description",
      noDescription: "No description provided",
      readMore: "Read more",
      showLess: "Show less",
      commentsTitle: "Comments",
      noComments: "No comments yet",
      commentsError: "Failed to load comments",
      waveTab: "My Wave",
      followingTab: "Following",
      waveKicker: "Personalized stream",
      wavePlayingTag: "Live · infinite stream",
      waveTitle: "My Wave",
      waveUpNextTitle: "Up next",
      waveDislikeHint: "Dislike hides a track from the wave",
      tasteSourcesGroupLabel: "Taste sources",
      tasteSyncDoneToast: "Taste profile updated",
      startWaveBtn: "Start Wave",
      waveBasisLikes: "Tuned to your likes, history, and mixes",
      waveBasisHistory: "Tuned to your recently played tracks",
      waveBasisFollowing: "Tuned to your followed artists and similar tracks",
      waveBasisMixes: "Tuned to your personalized mixes and related tracks",
      waveBasisCharts: "Starter chart mix — like or play a track to personalize",
      waveErrorTitle: "Failed to load My Wave",
      waveEmpty: "Could not load tracks right now. Click Refresh",
      emptyStream: "Your following stream is empty. Follow artists on SoundCloud or switch to My Wave",
      streamErrorTitle: "Failed to load stream",
      streamPlaylistsTitle: "Playlists & albums",
      tasteBasedOn: "Taste profile",
      streamSummaryFmt: "In your feed: {tracks} tracks · {playlists} playlists",
      retry: "Retry",
      refreshing: "Refreshing...",
      offlineNav: "Offline",
      statsNav: "Stats",
      miniPlayer: "Mini-player (Ctrl+Alt+M)",
      miniExpand: "Expand window",
      addToPlaylist: "Add to playlist",
      addToPlaylistTitle: "Add to playlist",
      newPlaylistHeading: "Create new playlist",
      newPlaylistPlaceholder: "Playlist title",
      newPlaylistBtn: "New playlist",
      createBtn: "Create",
      publicPlaylistLabel: "Public playlist",
      noOwnPlaylists: "No personal playlists yet — create your first one below",
      followBtn: "Follow",
      followingBtn: "Following",
      follow: "Follow",
      followingArtist: "Following",
      repostBtn: "Repost",
      repostedBtn: "Reposted",
      repost: "Repost",
      reposted: "Reposted",
      offlineSaveBtn: "Offline",
      offlineSavedBtn: "Saved offline",
      removeOfflineBtn: "Remove offline copy",
      exportBtn: "Export",
      removeFromPlBtn: "Remove from playlist",
      moreActions: "More actions",
      commentsTab: "Comments",
      relatedTab: "Related tracks",
      commentPlaceholder: "Comment at current timestamp...",
      commentPostBtn: "Post",
      commentSignInHint: "Sign in to your SoundCloud account to post timed comments",
      emptyComments: "No comments yet — be the first",
      emptyOffline: "Offline library is empty",
      emptyOfflineHint: "Save tracks with the offline button to play them locally without an internet connection",
      filterPlaceholder: "Filter by title or artist",
      noFilteredTracks: "No tracks match your filter",
      openLikesBtn: "Open Likes",
      openDiscoverBtn: "Browse Discover",
      openWaveBtn: "Play My Wave",
      offlineDiskWord: "on disk",
      emptyStats: "No listening stats yet — play a few tracks or mixes",
      statsClearBtn: "Reset",
      statsTotalPlays: "Total plays",
      statsTotalTime: "Time listened",
      statsUniqueLabel: "Tracks / artists",
      statsUniqueTracksLabel: "Unique tracks",
      statsUniqueArtistsLabel: "Artists",
      statsAvgPlaysFmt: "avg {n} per track",
      statsPeriodDay: "Day",
      statsPeriodWeek: "Week",
      statsPeriodMonth: "Month",
      statsPeriodAll: "All time",
      statsSpotlightTrack: "#1 Track",
      statsSpotlightArtist: "#1 Artist",
      statsPeriodEmpty: "No plays recorded for this period yet",
      statsTopTracks: "Top tracks",
      statsTopArtists: "Top artists",
      statsTopMixes: "Top mixes & playlists",
      minimizeToTraySetting: "Minimize to system tray on close",
      minimizeToTrayHint: "Keeps Soundline running in the Windows notification tray",
      customHotkeysSection: "Global hotkeys (work over games & fullscreen apps)",
      customHotkeysToggle: "Enable custom shortcuts",
      hkPlayPauseLabel: "Play / Pause",
      hkNextLabel: "Next track",
      hkPrevLabel: "Previous track",
      hkLikeLabel: "Like current track",
      hkMiniModeLabel: "Mini-player",
      hkRecordPrompt: "Press keys...",
      dislikeTrack: "Not for me",
      dislikedSetting: "Hidden in My Wave",
      dislikedCountHint: "Hidden tracks:",
      resetDisliked: "Reset",
      createPlaylist: "Create playlist",
      createPlaylistBtn: "Create",
      playlistNamePlaceholder: "New playlist title",
      playlistPublicOpt: "Public playlist",
      removeFromPlaylist: "Remove from playlist",
      deletePlaylist: "Delete playlist",
      confirmDeletePlaylist: "Delete forever?",
      emptyPlaylists: "No playlists yet",
      noOwnPlaylistsHint: "No personal playlists yet — create one below",
      loadingPlaylists: "Loading playlists",
      commentAtTime: "Timestamp at",
      sendComment: "Post",
      deleteComment: "Delete",
      signInToComment: "Sign in to SoundCloud to post comments",
      ownPlaylistLabel: "Your playlist",
      privateLabel: "Private",
      genreExploreLabel: "Quick genres",
      allMixesBtn: "All mixes",
      mixesTitle: "Daily Drops & Mixes",
      mixesSub: "Daily Drops, personal mixes, and recent sessions",
      dailyDropsSection: "Daily Drops & Made for you",
      yourMixesSection: "Personal mixes",
      chartMixesSection: "Genres & trending",
      mixesSignInHint: "Sign in to SoundCloud to refresh your Daily Drops",
      mixLabTitle: "Track-seeded mix studio",
      mixLabSub: "Enter a track name or select seed tracks to build a diverse similar-style collection",
      mixLabPlaceholder: "Track title or artist",
      mixLabBuildBtn: "Build mix",
      mixLabPickBtn: "Find tracks",
      mixLabUseNowBtn: "Use playing",
      mixLabSeedsLabel: "Selected seeds",
      mixLabCandidatesTitle: "Pick reference tracks",
      mixLabAddSeed: "+ Seed",
      mixLabInSeeds: "Selected",
      mixLabInstantBuild: "Build now",
      mixLabSavedTab: "Saved",
      mixLabHistoryTab: "History",
      mixLabSaveBtn: "Save collection",
      mixLabSavedActiveBtn: "Saved",
      mixLabRegenBtn: "Rebuild",
      mixLabSeedPrefix: "Based on:",
      mixLabEmptyTitle: "Build a track-seeded mix",
      mixLabEmptyDesc: "Enter a track title or pick reference tracks to assemble a cohesive similar-style collection",
      mixLabSavedEmpty: "No saved collections yet",
      mixLabHistoryEmpty: "Mix build history is empty",
      mixLabDeleteSaved: "Remove saved",
      mixLabSeedAction: "Build style mix",
      mixLabGenerating: "Finding similar tracks and building mix...",
      mixLabQuickSeedsLabel: "Quick add from recent",
      mixLabBuildNewBtn: "New mix",
      tasteSyncFmt: "Updated {time} · every 12h",
      tasteSyncBtn: "Refresh taste",
      tasteSourcesBtn: "Taste sources",
      tasteSourcesHint: "Select what feeds your Taste Profile and My Wave:",
      tasteSourceLikes: "Likes",
      tasteSourceHistory: "History",
      tasteSourceStats: "Stats",
      tasteSourceMixes: "My mixes",
      tastePresetOnlyLikes: "Likes only",
      tasteApplyBtn: "Apply & rebuild",
      tasteBasisCustomFmt: "Tuned from: {sources}",
      tasteSettingLabel: "Taste profile sources",
      tasteSettingHint: "Signals used to build My Wave",
      tasteMinOneToast: "Keep at least one taste source enabled",
      waveMinPlaysLabel: "Minimum track plays in Wave:",
      waveMinPlaysAny: "Any",
      waveMinPlays1k: "1K+",
      waveMinPlays5k: "5K+",
      waveMinPlays25k: "25K+",
      waveMinPlaysFmt: "{n}+ plays",
      historyPlayedTab: "Recently played",
      historyDislikedTab: "Disliked",
      historyDislikedEmpty: "No hidden tracks — all tracks can appear in recommendations",
      historyDislikedHint: "Click the dislike button on a track to bring it back to recommendations",
      restoreAllDisliked: "Restore all",
      openDislikedListBtn: "View list",
      likesHeroKicker: "COLLECTION · FAVORITES",
      likesTopGenreLabel: "Top genre:",
      likesTopArtistLabel: "Top artist:",
      likesRadioBtn: "Track radio",
      likesSortLabel: "Sort:",
      likesSortRecent: "Recently added",
      likesSortPlays: "Most played",
      likesSortLikes: "Most liked",
      likesSortTitle: "Title (A–Z)",
      likesSortDuration: "Duration",
      likesAllGenres: "All",
      likesColTitle: "Title",
      likesColGenre: "Genre",
      likesColPopularity: "Plays / Likes",
      likesColTime: "Time",
      likesListMode: "List",
      likesGridMode: "Grid",
      signInShort: "Sign in",
      tokenShort: "Token",
      about: "About",
      aboutTagline: "Fast native C++20 desktop player for SoundCloud with zero ads, minimal clutter, and no Electron overhead.",
      aboutGithubBtn: "Open on GitHub",
      aboutSiteBtn: "Website",
      aboutCopyInfoBtn: "Copy build info",
      aboutInfoCopied: "Build info copied to clipboard",
      aboutAuthorsTitle: "Project & Links",
      aboutAuthorsLabel: "Author",
      aboutVersionLabel: "Version",
      aboutBuildLabel: "Build",
      aboutRepoLabel: "GitHub",
      aboutSiteLabel: "Website",
      aboutStorageLabel: "Local storage",
      aboutLicenseLabel: "License",
      aboutLicenseVal: "GPLv3 License · Open Source",
      aboutStatPlatformLabel: "Platform",
      aboutStatPlatformVal: "Windows 10/11 x64",
      aboutStatEngineLabel: "Engine",
      aboutStatEngineVal: "C++20 · Native",
      aboutStatLicenseLabel: "License",
      aboutStatLicenseVal: "GPLv3 License",
      aboutStatMobileLabel: "Mobile",
      aboutStatMobileVal: "Android 8+ (Beta)",
      aboutCardAudioTitle: "Audio & DSP",
      aboutCardAudioDesc: "HLS (fMP4 AAC), progressive MP3, and local files over WASAPI. 0–600% boost, 10-band EQ, reverb, loudness normalization, WSOLA speed, and crossfade.",
      aboutCardCloudTitle: "SoundCloud & Discovery",
      aboutCardCloudDesc: "My Wave with taste filters, Mix Lab, dislikes with restore support, copying public likes from other profiles, and timestamped comments.",
      aboutCardNetTitle: "Auto-login & Network",
      aboutCardNetDesc: "Seamless silent session renewal without re-clicking Sign In, connection-aware loading screen, and built-in DoH + Anti-DPI SNI proxy without VPNs.",
      aboutCardDeskTitle: "Desktop & Customization",
      aboutCardDeskDesc: "7 themes, 5 icon packs, custom fonts, mini-player, tray mode, global hotkeys, Windows SMTC, Discord Rich Presence, and offline export.",
      aboutStackTitle: "Tech Stack",
      aboutDisclaimer: "Soundline is an unofficial SoundCloud client. Audio streams and metadata are fetched directly from SoundCloud. Session tokens, settings, history, and cache stay strictly local in %APPDATA%\\Soundline.",
      settingsAppearance: "Appearance & Font",
      themeLabel: "Color theme",
      themeHint: "Surface palette, accent color, and matched icon style",
      iconPackLabel: "Icon style",
      iconPackHint: "Follows the active theme by default, or pick a specific set",
      iconPackAuto: "Match theme (Auto)",
      iconPackRounded: "Rounded · Studio",
      iconPackSharp: "Sharp · Geometric",
      iconPackDuotone: "Duotone · Technical",
      iconPackMinimal: "Minimal · Thin line",
      iconPackSolid: "Solid · High contrast",
      fontLabel: "Application font",
      fontHint: "Applied across all headings, track lists, and controls",
      fontCustomLabel: "Custom system font",
      fontCustomPlaceholder: "Installed font family name",
      fontSample: "Clean audio · 03:42 · Soundline",
      fpsLimitLabel: "UI FPS limit",
      fpsLimitHint: "Caps spectrum and canvas refresh rate to lower CPU usage",
      reduceAnimLabel: "Reduce animations",
      reduceAnimHint: "Disables marquee titles, ambient wave drift, and playing bar animations",
      openLocalFile: "Open local file",
      openWithRegLabel: "Windows Open With menu",
      openWithRegHint: "Launch MP3, FLAC, WAV, and M4A via right-click → Open with Soundline",
      openWithRegBtn: "Register Open With",
      discordClientIdLabel: "Discord Application ID",
      discordClientIdHint: "Discord derives the card header name from the Application ID (paste your Soundline app ID from Discord Developer Portal)",
      profileLikesTab: "Likes",
      profileRepostsTab: "Reposts",
      profileFollowingsWord: "following",
      profileFollowersWord: "followers",
      profileRefreshBtn: "Refresh profile",
      localFilesTitle: "Local files",
      pinnedNavLabel: "Pinned",
      pinnedSectionTitle: "Pinned playlists",
      allPlaylistsSection: "All playlists",
      pinPlaylistBtn: "Pin",
      unpinPlaylistBtn: "Unpin",
      profileTopTab: "Top plays",
      periodDay: "Day",
      periodWeek: "Week",
      periodMonth: "Month",
      profileTopEmpty: "No plays recorded for this period yet",
      discordStatusModeLabel: "Discord status header",
      discordStatusModeHint: "Choose what appears in the compact Discord member status",
      discordStatusAppOpt: "Listening to Soundline (default)",
      discordStatusTrackOpt: "Track title / custom line",
      discordStatusArtistOpt: "Artist / subtitle",
      discordCustomToggleLabel: "Custom activity text",
      discordCustomToggleHint: "Display custom text below Listening to Soundline instead of the track",
      discordCustomDetailsLabel: "Primary text (line 1)",
      discordCustomDetailsHint: "Any text, or placeholders {track}, {artist}, {context}",
      discordCustomStateLabel: "Secondary text (line 2)",
      discordCustomStateHint: "Leave empty to show only one line under the header",
      discordShowArtworkLabel: "Show track artwork",
      discordShowTimestampsLabel: "Show elapsed timer",
      discordShowButtonLabel: "Show link button",
      discordPreviewLabel: "Discord card preview",
      discordListeningPrefix: "Listening to",
      copyLikesBtn: "Copy from user",
      copyLikesPanelTitle: "Copy user's likes",
      copyLikesPanelHint: "Paste a SoundCloud profile link or username to load their liked tracks and add new ones to yours",
      copyLikesPlaceholder: "https://soundcloud.com/username or username",
      copyLikesFetchBtn: "Load likes",
      copyLikesLoading: "Loading user's likes...",
      copyLikesPasteBtn: "Add to my likes ({n})",
      copyLikesPasteDone: "Already in your likes",
      copyLikesCancelBtn: "Stop",
      copyLikesClearBtn: "Clear",
      copyLikesStatsFmt: "Found: {total} · New: {fresh}",
      copyLikesProgressFmt: "Adding to your likes: {done} of {total} (added: {added})",
      copyLikesEmptyUser: "This user has no public likes",
      copyLikesFromProfileBtn: "Copy likes to mine",
      splashConnecting: "Connecting to SoundCloud...",
      splashLoadingHome: "Loading home...",
      splashLoadingCovers: "Loading artwork...",
      splashRetrying: "Reconnecting...",
      splashSlowTitle: "Taking longer than expected",
      splashSlowText: "Check your internet connection, VPN, or proxy settings.",
      splashTimeoutTitle: "Connection timed out",
      splashTimeoutText: "SoundCloud isn't responding. Check your connection or try again.",
      splashErrorTitle: "Couldn't load SoundCloud",
      splashErrorFallback: "Check your internet connection or network settings.",
      splashSkipBtn: "Continue",
      splashWinMinTitle: "Minimize",
      splashWinMaxTitle: "Maximize",
      splashWinCloseTitle: "Close",
    },
  };

  const state = {
    lang: "ru",
    user: null,
    authModalOpen: false,
    windowMaximized: false,
    miniMode: false,
    settings: {
      volume: 0.85,
      muted: false,
      boostPercent: 100,
      eqPreset: "default",
      eqBands: new Array(10).fill(0),
      playbackSpeed: 1.0,
      preservePitch: true,
      reverbPercent: 0,
      normalizeVolume: false,
      crossfadeSeconds: 0,
      audioDeviceId: "",
      language: "ru",
      theme: "studio-warm",
      iconPack: "auto",
      fontFamily: "segoe",
      customFontName: "",
      fpsLimit: 60,
      reduceAnimations: false,
      cacheMaxMb: 128,
      globalMediaKeys: true,
      minimizeToTray: true,
      customHotkeysEnabled: true,
      hkPlayPause: "Ctrl+Alt+P",
      hkNext: "Ctrl+Alt+Right",
      hkPrev: "Ctrl+Alt+Left",
      hkLike: "Ctrl+Alt+L",
      hkMiniMode: "Ctrl+Alt+M",
      discordRpc: true,
      discordClientId: "1579528016122351646",
      discordStatusMode: "app",
      discordUseCustomText: false,
      discordCustomDetails: "",
      discordCustomState: "",
      discordShowArtwork: true,
      discordShowTimestamps: true,
      discordShowButton: false,
      autoCheckUpdates: true,
      autoInstallUpdates: true,
      shareOnlinePresence: true,
      streamOverlayEnabled: false,
      streamOverlayPort: 47890,
      streamOverlayRunning: false,
      networkMode: "auto",
      customProxy: "",
      tasteUseLikes: true,
      tasteUseHistory: true,
      tasteUseStats: true,
      tasteUseMixes: true,
      waveMinPlays: 0,
    },
    network: {
      mode: "auto",
      bypassActive: false,
      customProxyActive: false,
      checked: false,
      soundcloudOk: true,
      apiOk: true,
      cdnOk: true,
      latencyMs: 0,
      summary: "",
    },
    appVersion: "1.2.0",
    appCommit: "dev",
    update: {
      checking: false,
      available: false,
      installing: false,
      progress: 0,
      error: "",
      version: "",
      commit: "",
      notes: "",
      url: "",
      sizeBytes: 0,
    },
    pulse: {
      loaded: false,
      refreshing: false,
      online: 0,
      listening: 0,
      win: 0,
      android: 0,
    },
    audioDevices: [],
    cacheBytes: 0,
    settingsTab: (() => {
      try {
        const saved = localStorage.getItem("sl-settings-tab");
        if (["appearance", "audio", "system", "network", "updates", "shortcuts"].includes(saved)) {
          return saved;
        }
      } catch (_) {}
      return "appearance";
    })(),
    view: "discover",
    routeStack: [{ view: "discover" }],
    routeIndex: 0,
    discover: { sections: [], charts: [], loading: true, error: "" },
    recentMixes: { mixes: [], loading: false },
    streamTab: "wave",
    wave: { tracks: [], basis: "charts", tasteArtists: [], tasteGenres: [], loadedAt: 0, loading: false, error: "" },
    tasteProfile: { updatedAtSec: 0, nextRefreshSec: 0, intervalHours: 12, artists: [], genres: [] },
    tasteConfigOpen: false,
    tasteDraft: null,
    stream: { tracks: [], playlists: [], nextHref: "", loadedAt: 0, loading: false, error: "" },
    tasteDirty: false,
    tasteSyncPending: false,
    likes: { tracks: [], nextHref: "", loading: false, error: "" },
    likesSort: "recent",
    likesGenre: "",
    likesViewMode: "list",
    copyLikes: {
      open: false,
      targetInput: "",
      loading: false,
      error: "",
      user: null,
      tracks: [],
      pasting: false,
      pasteDone: 0,
      pasteTotal: 0,
      pasteAdded: 0,
      pasteFailed: 0,
    },
    library: { playlists: [], loading: false, error: "" },
    history: { tracks: [], loading: false, error: "" },
    historyTab: "played",
    dislikedList: { tracks: [], loading: false },
    offline: { tracks: [], totalBytes: 0, loading: false },
    stats: { totalPlays: 0, totalDurationMs: 0, uniqueTracks: 0, uniqueArtists: 0, topTracks: [], topArtists: [], topMixes: [], periods: null, loading: false },
    statsPeriod: "all",
    pinnedPlaylists: [],
    profileTopPeriod: "day",
    search: { query: "", category: "tracks", tracks: [], playlists: [], users: [], nextHref: "", loading: false, error: "" },
    mixLab: {
      query: "",
      seeds: [],
      candidates: [],
      candidatesLoading: false,
      activeMix: null,
      loading: false,
      railTab: "saved",
      savedMixes: [],
      mixHistory: [],
    },
    filters: { likes: "", history: "", offline: "", playlist: "" },
    playlistDetail: { data: null, loading: false, error: "" },
    artistDetail: { user: null, tracks: [], likes: [], reposts: [], playlists: [], loading: false, error: "" },
    artistTab: "tracks",
    related: { trackId: 0, tracks: [], loading: false },
    comments: { trackId: 0, items: [], nextHref: "", loading: false, error: "" },
    nowTab: "related",
    playlistModalTrack: null,
    recordingHotkeyKey: "",
    descExpanded: false,
    queue: { tracks: [], currentIndex: -1, shuffle: false, repeat: "off" },
    playbackContext: null,
    nowPlaying: null,
    isSnipped: false,
    codecLabel: "",
    progress: { state: "idle", positionSec: 0, durationSec: 0, bufferedSec: 0, errorMessage: "" },
    waveform: [],
    waveformTrackId: 0,
    queueOpen: false,
    hoverRatio: null,
    draggingWaveform: false,
    miniHoverRatio: null,
    draggingMiniWaveform: false,
    pendingLikes: new Set(),
    likeRequests: new Map(),
    avatarPaletteCache: new Map(),
    followedArtists: new Set(),
    repostedTracks: new Set(),
    dislikedTracks: new Set(),
    dislikedCount: 0,
    playlistModalTrack: null,
    spectrumBars: new Array(64).fill(0),
    spectrumTarget: new Array(64).fill(0),
    spectrumPeaks: new Array(64).fill(0),
    spectrumCount: 24,
    spectrumRafId: 0,
    beatLevel: 0,
    lastBeatSeq: 0,
    windowHidden: false,
  };

  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.ru[key] || key;

  function isArtistFollowed(artistId) {
    return artistId > 0 && state.followedArtists.has(artistId);
  }

  function isTrackReposted(tr) {
    return Boolean(tr && (tr.reposted || state.repostedTracks.has(tr.id)));
  }

  function send(action, payload = {}) {
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage({ action, payload });
    }
  }

  function syncLikePendingInDom(trackId, pending) {
    document.querySelectorAll(`.track-row [data-act="like"][data-track-id="${trackId}"]`).forEach((btn) => {
      btn.classList.toggle("is-pending", Boolean(pending));
    });
    const nowLike = document.getElementById("btnNowLike");
    if (nowLike && state.nowPlaying && state.nowPlaying.id === trackId) {
      nowLike.classList.toggle("is-pending", Boolean(pending));
    }
    const pLike = document.getElementById("btnPlayerLike");
    if (pLike && state.nowPlaying && state.nowPlaying.id === trackId) {
      pLike.classList.toggle("is-pending", Boolean(pending));
    }
  }

  function findTrackById(trackId) {
    if (!trackId) return null;
    if (state.nowPlaying && state.nowPlaying.id === trackId) return state.nowPlaying;
    const lists = [
      state.likes.tracks,
      state.wave ? state.wave.tracks : null,
      state.stream.tracks,
      state.history.tracks,
      state.dislikedList ? state.dislikedList.tracks : null,
      state.discover.charts,
      state.offline.tracks,
      state.search.tracks,
      state.related.tracks,
      state.queue.tracks,
      state.playlistDetail.data ? state.playlistDetail.data.tracks : null,
      state.artistDetail.tracks,
      state.artistDetail.likes,
      state.artistDetail.reposts,
      state.copyLikes ? state.copyLikes.tracks : null,
    ];
    for (const list of lists) {
      if (!Array.isArray(list)) continue;
      const found = list.find((tr) => tr && tr.id === trackId);
      if (found) return found;
    }
    return null;
  }

  function applyLocalLikeVisual(trackId, liked, trackObj = null) {
    if (!trackId) return;
    const flag = Boolean(liked);
    updateAllTrackArrays(trackId, (tr) => {
      tr.liked = flag;
    });

    if (flag) {
      const candidate = (trackObj && trackObj.id === trackId) ? trackObj : findTrackById(trackId);
      if (candidate && !state.likes.tracks.some((x) => x.id === trackId)) {
        state.likes.tracks = [{ ...candidate, liked: true }, ...state.likes.tracks];
      } else {
        state.likes.tracks.forEach((tr) => {
          if (tr.id === trackId) tr.liked = true;
        });
      }
    } else {
      state.likes.tracks = state.likes.tracks.filter((tItem) => tItem.id !== trackId);
    }

    state.tasteDirty = true;
    updateSidebarCounts();
    renderPlayerBar();
    updateMiniDeck();
    syncLikeStateInDom(trackId, flag);
    if (state.view === "likes") renderMain();
  }

  function clearLikePending(trackId) {
    state.pendingLikes.delete(trackId);
    syncLikePendingInDom(trackId, false);
  }

  function requestToggleLike(trackId, like) {
    if (!trackId) return;
    const nextLiked = Boolean(like);
    if (!state.user) {
      send("toggleLike", { trackId, like: nextLiked, seq: 0 });
      return;
    }

    const existing = state.likeRequests.get(trackId);
    const trObj = findTrackById(trackId);
    const seq = (existing ? existing.seq : 0) + 1;
    const rollbackLiked = existing ? existing.rollbackLiked : Boolean(trObj && trObj.liked);
    state.likeRequests.set(trackId, { seq, rollbackLiked });

    applyLocalLikeVisual(trackId, nextLiked, trObj);
    send("toggleLike", { trackId, like: nextLiked, seq });
  }

  const pendingPaletteUrls = new Set();

  function clearPageAmbient() {
    const mainEl = document.getElementById("mainView");
    if (!mainEl) return;
    mainEl.classList.remove("has-ambient-tint");
    mainEl.style.removeProperty("--page-ambient");
    mainEl.style.removeProperty("--page-ambient-2");
    delete mainEl.dataset.ambientUrl;
  }

  function applyPageAmbientPalette(mainEl, c1, c2) {
    if (!mainEl) return;
    if (c1) mainEl.style.setProperty("--page-ambient", c1);
    else mainEl.style.removeProperty("--page-ambient");
    if (c2) mainEl.style.setProperty("--page-ambient-2", c2);
    else mainEl.style.removeProperty("--page-ambient-2");
    mainEl.classList.add("has-ambient-tint");
  }

  let lastWavePalette = { c1: "", c2: "" };

  function getWaveAmbientArtworkUrl() {
    if (state.playbackContext && state.playbackContext.kind === "wave" && state.nowPlaying && state.nowPlaying.artworkUrl) {
      return String(state.nowPlaying.artworkUrl).trim();
    }
    const list = state.wave && Array.isArray(state.wave.tracks) ? state.wave.tracks : [];
    for (let i = 0; i < list.length; i++) {
      const url = list[i] && list[i].artworkUrl ? String(list[i].artworkUrl).trim() : "";
      if (url) return url;
    }
    return "";
  }

  function applyWaveStagePalette(c1, c2) {
    const stage = document.getElementById("waveStage");
    if (c1 || c2) {
      lastWavePalette = { c1: c1 || "", c2: c2 || c1 || "" };
    }
    if (!stage) return;
    if (lastWavePalette.c1) stage.style.setProperty("--wave-c1", lastWavePalette.c1);
    else stage.style.removeProperty("--wave-c1");
    if (lastWavePalette.c2) stage.style.setProperty("--wave-c2", lastWavePalette.c2);
    else stage.style.removeProperty("--wave-c2");
  }

  function applyWaveAmbientFromCurrent() {
    const stage = document.getElementById("waveStage");
    if (!stage) return;
    // Apply last known palette immediately so re-renders never flash back to default
    if (lastWavePalette.c1 || lastWavePalette.c2) {
      applyWaveStagePalette(lastWavePalette.c1, lastWavePalette.c2);
    }
    const url = getWaveAmbientArtworkUrl();
    if (!url) return;
    stage.dataset.ambientUrl = url;
    const cached = state.avatarPaletteCache.get(url);
    if (cached) {
      applyWaveStagePalette(cached.c1, cached.c2);
      return;
    }
    if (!pendingPaletteUrls.has(url)) {
      pendingPaletteUrls.add(url);
      send("loadImagePalette", { url });
    }
  }

  function applyPageAmbientFromImage(imgUrl) {
    const mainEl = document.getElementById("mainView");
    if (!mainEl) return;
    if (!imgUrl) {
      clearPageAmbient();
      return;
    }
    mainEl.dataset.ambientUrl = imgUrl;
    const cached = state.avatarPaletteCache.get(imgUrl);
    if (cached) {
      applyPageAmbientPalette(mainEl, cached.c1, cached.c2);
      return;
    }
    if (!pendingPaletteUrls.has(imgUrl)) {
      pendingPaletteUrls.add(imgUrl);
      send("loadImagePalette", { url: imgUrl });
    }
  }

  function formatTrackCount(n) {
    const num = Number(n) || 0;
    if (state.lang !== "ru") {
      return `${num} ${num === 1 ? "track" : "tracks"}`;
    }
    const mod100 = num % 100;
    const mod10 = num % 10;
    let word = "треков";
    if (mod100 < 11 || mod100 > 14) {
      if (mod10 === 1) word = "трек";
      else if (mod10 >= 2 && mod10 <= 4) word = "трека";
    }
    return `${num} ${word}`;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    const total = Math.floor(sec);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function formatNumber(n) {
    if (!n) return "0";
    return new Intl.NumberFormat(state.lang === "ru" ? "ru-RU" : "en-US").format(n);
  }

  function formatCompactNumber(n) {
    const val = Math.max(0, Number(n) || 0);
    if (val < 1000) return String(Math.round(val));
    if (val < 1000000) {
      const k = val / 1000;
      return `${(k >= 100 ? k.toFixed(0) : k.toFixed(1)).replace(/\.0$/, "")}K`;
    }
    const m = val / 1000000;
    return `${(m >= 100 ? m.toFixed(0) : m.toFixed(1)).replace(/\.0$/, "")}M`;
  }

  const STAT_PLAY_SVG = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
  const STAT_HEART_SVG = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  const dislikeHeartSvg = (size = 15) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/><line x1="3" y1="3" x2="21" y2="21"/></svg>`;

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
    return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatDurationVerbose(ms) {
    const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    if (state.lang === "ru") {
      return hrs > 0 ? `${hrs} ч ${mins} мин` : `${mins} мин`;
    }
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }

  function updateAllTrackArrays(trackId, fn) {
    [
      state.discover.charts,
      state.wave ? state.wave.tracks : null,
      state.stream.tracks,
      state.likes.tracks,
      state.history.tracks,
      state.offline.tracks,
      state.search.tracks,
      state.related.tracks,
      state.queue.tracks,
      state.playlistDetail.data ? state.playlistDetail.data.tracks : null,
      state.artistDetail.tracks,
      state.artistDetail.likes,
      state.artistDetail.reposts,
      state.copyLikes ? state.copyLikes.tracks : null,
    ].forEach((list) => {
      if (!list) return;
      list.forEach((tr) => {
        if (!trackId || tr.id === trackId) fn(tr);
      });
    });
    if (state.nowPlaying && (!trackId || state.nowPlaying.id === trackId)) {
      fn(state.nowPlaying);
    }
  }

  function syncRepostStateInDom(trackId, reposted) {
    document.querySelectorAll(`.track-row [data-act="repost"][data-track-id="${trackId}"]`).forEach((btn) => {
      btn.dataset.reposted = reposted ? "1" : "0";
      btn.classList.toggle("active", Boolean(reposted));
    });
    const nowRep = document.getElementById("btnNowRepost");
    if (nowRep && state.nowPlaying && state.nowPlaying.id === trackId) {
      nowRep.classList.toggle("active", Boolean(reposted));
      nowRep.querySelector("span").textContent = reposted ? t("repostedBtn") : t("repostBtn");
    }
  }

  function syncOfflineStateInDom(trackId, offline) {
    document.querySelectorAll(`.track-row [data-act="offline"][data-track-id="${trackId}"]`).forEach((btn) => {
      btn.dataset.offline = offline ? "1" : "0";
      btn.classList.toggle("active", Boolean(offline));
    });
    const nowOff = document.getElementById("btnNowOffline");
    if (nowOff && state.nowPlaying && state.nowPlaying.id === trackId) {
      nowOff.classList.toggle("is-saved", Boolean(offline));
      nowOff.querySelector("span").textContent = offline ? t("offlineSavedBtn") : t("offlineSaveBtn");
    }
  }

  function formatCapturedHotkey(e) {
    const ignoreKeys = new Set(["Control", "Alt", "Shift", "Meta", "OS"]);
    if (ignoreKeys.has(e.key)) return null;
    const mods = [];
    if (e.ctrlKey) mods.push("Ctrl");
    if (e.altKey) mods.push("Alt");
    if (e.shiftKey) mods.push("Shift");
    if (e.metaKey) mods.push("Win");
    if (mods.length === 0 && !/^F([1-9]|1[0-2])$/i.test(e.key)) return null;
    let key = e.key;
    if (key === " ") key = "Space";
    else if (key === "ArrowLeft") key = "Left";
    else if (key === "ArrowRight") key = "Right";
    else if (key === "ArrowUp") key = "Up";
    else if (key === "ArrowDown") key = "Down";
    else if (key.length === 1) key = key.toUpperCase();
    return [...mods, key].join("+");
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function imgTag(url, cls, eager = false) {
    const clean = url ? escapeHtml(url) : "";
    const emptyCls = clean ? "" : " is-empty";
    const loadingAttr = eager ? "" : ' loading="lazy"';
    return `<img class="${cls}${emptyCls}" src="${clean}" alt=""${loadingAttr} decoding="async" referrerpolicy="no-referrer" onerror="this.classList.add('is-empty')" />`;
  }

  const THEMES = [
    {
      id: "studio-warm",
      nameRu: "Тёплая студия",
      nameEn: "Studio Warm",
      subRu: "Тёмная · Rounded",
      subEn: "Dark · Rounded",
      defaultIconPack: "rounded",
      swatch: ["#100f0e", "#1c1a17", "#ff5500", "#f2ece2"],
    },
    {
      id: "obsidian",
      nameRu: "Графит",
      nameEn: "Obsidian",
      subRu: "Тёмная · Sharp",
      subEn: "Dark · Sharp",
      defaultIconPack: "sharp",
      swatch: ["#0e0e11", "#1a1a1e", "#ff6b35", "#ededef"],
    },
    {
      id: "midnight-ink",
      nameRu: "Ночные чернила",
      nameEn: "Midnight Ink",
      subRu: "Тёмная · Duotone",
      subEn: "Dark · Duotone",
      defaultIconPack: "duotone",
      swatch: ["#080b12", "#121723", "#38bdf8", "#e8edf5"],
    },
    {
      id: "forest-tape",
      nameRu: "Плёночный мох",
      nameEn: "Tape Moss",
      subRu: "Тёмная · Minimal",
      subEn: "Dark · Minimal",
      defaultIconPack: "minimal",
      swatch: ["#0b100d", "#161e1a", "#4ade80", "#e8efe9"],
    },
    {
      id: "daylight",
      nameRu: "Дневная бумага",
      nameEn: "Daylight Paper",
      subRu: "Светлая · Solid",
      subEn: "Light · Solid",
      defaultIconPack: "solid",
      swatch: ["#efece6", "#ffffff", "#d9480f", "#1a1815"],
    },
    {
      id: "rose-pink",
      nameRu: "Розовая",
      nameEn: "Rose Pink",
      subRu: "Тёмная · Duotone",
      subEn: "Dark · Duotone",
      defaultIconPack: "duotone",
      swatch: ["#140c10", "#22151c", "#f472b6", "#faedf3"],
    },
    {
      id: "monochrome",
      nameRu: "Чёрно-белая",
      nameEn: "Monochrome",
      subRu: "Тёмная · Sharp",
      subEn: "Dark · Sharp",
      defaultIconPack: "sharp",
      swatch: ["#090909", "#171717", "#ffffff", "#888888"],
    },
  ];

  const FONT_PRESETS = {
    segoe: {
      labelRu: "Segoe UI (Стандартный)",
      labelEn: "Segoe UI (System)",
      sans: '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
      display: '"Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif',
    },
    bahnschrift: {
      labelRu: "Bahnschrift (Геометрический)",
      labelEn: "Bahnschrift (Geometric)",
      sans: '"Bahnschrift", "Segoe UI", sans-serif',
      display: '"Bahnschrift", "Segoe UI", sans-serif',
    },
    trebuchet: {
      labelRu: "Trebuchet MS (Гуманистический)",
      labelEn: "Trebuchet MS (Humanist)",
      sans: '"Trebuchet MS", "Segoe UI", sans-serif',
      display: '"Trebuchet MS", "Segoe UI", sans-serif',
    },
    candara: {
      labelRu: "Candara (Мягкий)",
      labelEn: "Candara (Soft)",
      sans: '"Candara", "Calibri", "Segoe UI", sans-serif',
      display: '"Candara", "Calibri", "Segoe UI", sans-serif',
    },
    serif: {
      labelRu: "Georgia / Sitka (Редакционный)",
      labelEn: "Georgia / Sitka (Editorial)",
      sans: '"Sitka Text", "Georgia", "Cambria", serif',
      display: '"Georgia", "Sitka Display", "Cambria", serif',
    },
    mono: {
      labelRu: "Cascadia Mono (Студийный)",
      labelEn: "Cascadia Mono (Studio)",
      sans: '"Cascadia Mono", "Cascadia Code", "Consolas", monospace',
      display: '"Cascadia Mono", "Cascadia Code", "Consolas", monospace',
    },
    tahoma: {
      labelRu: "Tahoma (Компактный)",
      labelEn: "Tahoma (Compact)",
      sans: '"Tahoma", "Verdana", sans-serif',
      display: '"Tahoma", "Verdana", sans-serif',
    },
    custom: {
      labelRu: "Свой шрифт",
      labelEn: "Custom font",
      sans: '"Segoe UI", sans-serif',
      display: '"Segoe UI", sans-serif',
    },
  };

  function getEffectiveIconPack() {
    const th = THEMES.find((x) => x.id === (state.settings.theme || "studio-warm")) || THEMES[0];
    const ip = state.settings.iconPack || "auto";
    return ip === "auto" ? th.defaultIconPack : ip;
  }

  function renderIcon(name, size = 16, opts = {}) {
    const pack = opts.pack || getEffectiveIconPack();
    const isSharp = pack === "sharp";
    const isDuo = pack === "duotone";
    const isMin = pack === "minimal";
    const isSolid = pack === "solid";
    const filled = Boolean(opts.filled);
    const sw = isSharp ? "1.65" : isMin ? "1.3" : isSolid ? "1.8" : "1.5";
    const cap = isSharp ? "square" : "round";
    const join = isSharp ? "miter" : "round";
    const duoFill = isDuo ? ' fill="currentColor" fill-opacity="0.18"' : ' fill="none"';
    const solidFill = isSolid ? ' fill="currentColor"' : ' fill="none"';
    const attr = `width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}"`;

    switch (name) {
      case "discover":
        if (isSharp) return `<svg ${attr} fill="none"><polygon points="12 2 22 12 12 22 2 12"/><polygon points="15 9 13 13 9 15 11 11 15 9" fill="currentColor" stroke="none"/></svg>`;
        if (isSolid) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm3.8 6.2-2.1 5.5-5.5 2.1 2.1-5.5z"/></svg>`;
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="10"${duoFill}/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
      case "mixes":
        if (isSharp) return `<svg ${attr} fill="none"><rect x="3" y="3" width="7" height="7" rx="0"/><rect x="14" y="3" width="7" height="7" rx="0"/><rect x="3" y="14" width="7" height="7" rx="0"/><rect x="14" y="14" width="7" height="7" rx="0"/></svg>`;
        if (isSolid) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>`;
        return `<svg ${attr} fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5"${duoFill}/><rect x="14" y="3" width="7" height="7" rx="1.5"${duoFill}/><rect x="3" y="14" width="7" height="7" rx="1.5"${duoFill}/><rect x="14" y="14" width="7" height="7" rx="1.5"${duoFill}/></svg>`;
      case "mixlab":
      case "radio":
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="${isSolid ? "3" : "2"}"${isSolid || isDuo ? ' fill="currentColor"' : ""}/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>`;
      case "stream":
        return `<svg ${attr} fill="none"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="${isSolid ? "2" : "1.2"}" fill="currentColor"/></svg>`;
      case "heart": {
        const fAttr = filled ? ' fill="currentColor"' : (isSolid ? ' fill="currentColor" fill-opacity="0.2"' : duoFill);
        return `<svg ${attr}${fAttr}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      }
      case "dislike":
        return `<svg ${attr} fill="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/><line x1="3" y1="3" x2="21" y2="21"/></svg>`;
      case "playlists":
        return `<svg ${attr} fill="none"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"${isSolid ? ' fill="currentColor"' : duoFill}/><circle cx="18" cy="16" r="3"${isSolid ? ' fill="currentColor"' : duoFill}/></svg>`;
      case "history":
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="10"${duoFill}/><polyline points="12 6 12 12 16 14"/></svg>`;
      case "offline":
        return `<svg ${attr} fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
      case "stats":
        if (isSolid) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="13" width="4" height="8" rx="1"/><rect x="10" y="4" width="4" height="17" rx="1"/><rect x="16" y="9" width="4" height="12" rx="1"/></svg>`;
        return `<svg ${attr} fill="none"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`;
      case "headphones":
        return `<svg ${attr} fill="none"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"${isSolid ? ' fill="currentColor"' : duoFill}/></svg>`;
      case "info":
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="10"${duoFill}/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
      case "settings":
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="3"${isSolid ? ' fill="currentColor"' : duoFill}/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
      case "search":
        return `<svg ${attr} fill="none"><circle cx="11" cy="11" r="8"${duoFill}/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
      case "queue":
        return `<svg ${attr} fill="none"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`;
      case "refresh":
        return `<svg ${attr} fill="none"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
      case "folderOpen":
        return `<svg ${attr}${solidFill}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"${duoFill}/></svg>`;
      case "close":
        return `<svg ${attr} fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      case "playlistAdd":
        return `<svg ${attr} fill="none"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="15" y2="12"/><line x1="8" y1="18" x2="13" y2="18"/><line x1="18" y1="15" x2="18" y2="21"/><line x1="15" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`;
      case "link":
        return `<svg ${attr} fill="none"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
      case "shuffle":
        return `<svg ${attr} fill="none"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`;
      case "prev":
        return `<svg ${attr} fill="none"><polygon points="19 20 9 12 19 4 19 20"${isSolid || isDuo ? ' fill="currentColor"' : ""}/><line x1="5" y1="19" x2="5" y2="5"/></svg>`;
      case "next":
        return `<svg ${attr} fill="none"><polygon points="5 4 15 12 5 20 5 4"${isSolid || isDuo ? ' fill="currentColor"' : ""}/><line x1="19" y1="5" x2="19" y2="19"/></svg>`;
      case "repeat":
        return `<svg ${attr} fill="none"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
      case "sliders":
        return `<svg ${attr} fill="none"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
      case "play":
        if (isMin) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
        return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
      case "pause":
        if (isMin) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="4" width="4" height="16" rx="${isSharp ? "0" : "1"}"/><rect x="14" y="4" width="4" height="16" rx="${isSharp ? "0" : "1"}"/></svg>`;
        return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="${isSharp ? "0" : "1"}"/><rect x="14" y="4" width="4" height="16" rx="${isSharp ? "0" : "1"}"/></svg>`;
      case "disc":
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="9"${duoFill}/><circle cx="12" cy="12" r="2.5"${isSolid ? ' fill="currentColor"' : ""}/></svg>`;
      case "pin":
        return `<svg ${attr}${filled || isSolid ? ' fill="currentColor"' : ' fill="none"'}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
      case "copy":
        return `<svg ${attr} fill="none"><rect x="9" y="9" width="13" height="13" rx="${isSharp ? "0" : "2"}"${duoFill}/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      case "chevL":
        return `<svg ${attr} fill="none"><polyline points="15 18 9 12 15 6"/></svg>`;
      case "chevR":
        return `<svg ${attr} fill="none"><polyline points="9 18 15 12 9 6"/></svg>`;
      default:
        return `<svg ${attr} fill="none"><circle cx="12" cy="12" r="8"/></svg>`;
    }
  }

  function renderBrandMark(size = 20) {
    return `<svg class="brand-icon-svg" width="${size}" height="${size}" viewBox="30 34 198 188" fill="none">
      <rect class="brand-bar-accent" x="35" y="93" width="24" height="71" />
      <rect class="brand-bar-accent" x="76" y="65" width="24" height="127" />
      <rect class="brand-bar-accent" x="116" y="42" width="25" height="173" />
      <rect class="brand-bar-ink" x="157" y="75" width="25" height="107" />
      <rect class="brand-bar-ink" x="198" y="57" width="25" height="143" />
    </svg>`;
  }

  let PLACEHOLDER_DISC = `<span class="art-placeholder" aria-hidden="true">${renderIcon("disc", 18)}</span>`;
  let PLAY_SVG = renderIcon("play", 14);
  let PAUSE_SVG = renderIcon("pause", 14);
  const PLAYING_BARS_SVG = `<span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>`;
  let CHEV_L = renderIcon("chevL", 14);
  let CHEV_R = renderIcon("chevR", 14);
  let LINK_SVG = renderIcon("link", 15);
  let REFRESH_SVG = renderIcon("refresh", 14);

  function syncStaticIcons() {
    document.querySelectorAll("[data-brand-mark]").forEach((el) => {
      el.innerHTML = renderBrandMark(Number(el.dataset.brandSize || 20));
    });
    document.querySelectorAll("[data-icon]").forEach((el) => {
      const iconName = el.dataset.icon;
      const size = Number(el.dataset.iconSize || 16);
      const isHeart = iconName === "heart" && el.id === "btnPlayerLike";
      const filled = isHeart ? Boolean(state.nowPlaying && state.nowPlaying.liked) : false;
      const badge = el.querySelector(".repeat-one-dot");
      el.innerHTML = renderIcon(iconName, size, { filled });
      if (badge) el.appendChild(badge);
    });
  }

  function applyAppearance() {
    const themeId = THEMES.some((x) => x.id === state.settings.theme) ? state.settings.theme : "studio-warm";
    const pack = getEffectiveIconPack();
    const root = document.documentElement;
    root.dataset.theme = themeId;
    root.dataset.iconPack = pack;

    const fontKey = FONT_PRESETS[state.settings.fontFamily] ? state.settings.fontFamily : "segoe";
    let sansFont = FONT_PRESETS[fontKey].sans;
    let displayFont = FONT_PRESETS[fontKey].display;
    if (fontKey === "custom") {
      const rawName = String(state.settings.customFontName || "").replace(/["';{}]/g, "").trim();
      if (rawName) {
        sansFont = `"${rawName}", "Segoe UI", system-ui, sans-serif`;
        displayFont = sansFont;
      }
    }
    root.style.setProperty("--font-sans", sansFont);
    root.style.setProperty("--font-display", displayFont);

    PLACEHOLDER_DISC = `<span class="art-placeholder" aria-hidden="true">${renderIcon("disc", 18)}</span>`;
    PLAY_SVG = renderIcon("play", 14);
    PAUSE_SVG = renderIcon("pause", 14);
    CHEV_L = renderIcon("chevL", 14);
    CHEV_R = renderIcon("chevR", 14);
    LINK_SVG = renderIcon("link", 15);
    REFRESH_SVG = renderIcon("refresh", 14);

    syncStaticIcons();
    const reduceAnim = Boolean(state.settings.reduceAnimations);
    const prevReduceAnim = document.body.classList.contains("reduce-animations");
    document.body.classList.toggle("reduce-animations", reduceAnim);
    if (prevReduceAnim !== reduceAnim) {
      document.querySelectorAll("[data-marquee-width]").forEach((el) => {
        delete el.dataset.marqueeWidth;
      });
      refreshMarqueeTitles();
    }
    invalidateCanvasThemeCache();
    drawWaveform();
    drawMiniWaveform();
    if (state.view === "now") drawSpectrum();
  }

  function copyTrackLink(track) {
    const url = track && track.permalinkUrl ? String(track.permalinkUrl).trim() : "";
    if (!url) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    send("copyText", { text: url, notify: true });
  }

  function parseTagList(raw) {
    if (!raw) return [];
    const tags = [];
    const re = /"([^"]+)"|(\S+)/g;
    let m;
    while ((m = re.exec(String(raw))) !== null && tags.length < 12) {
      const val = (m[1] || m[2] || "").trim();
      if (val) tags.push(val);
    }
    return tags;
  }

  const shortDateFormatters = new Map();
  function formatShortDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const locale = state.lang === "ru" ? "ru-RU" : "en-US";
    let fmt = shortDateFormatters.get(locale);
    if (!fmt) {
      fmt = new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      shortDateFormatters.set(locale, fmt);
    }
    return fmt.format(d);
  }

  function formatRichTextHtml(raw) {
    if (!raw) return "";
    const urlRe = /(https?:\/\/[^\s<>"']+)/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = urlRe.exec(raw)) !== null) {
      out += escapeHtml(raw.slice(last, m.index));
      const url = m[1];
      out += `<button class="now-desc-link" type="button" data-ext-url="${escapeHtml(url)}">${escapeHtml(url)}</button>`;
      last = m.index + url.length;
    }
    out += escapeHtml(raw.slice(last));
    return out;
  }

  function isTrackStationPlaylist(pl) {
    if (!pl) return false;
    return pl.trackingFeatureName === "personalized-tracks" || /^Related tracks:\s*/i.test(pl.title || "");
  }

  function cleanPlaylistTitle(pl) {
    if (!pl) return "";
    if (pl.trackingFeatureName === "personalized-tracks" && pl.shortTitle) {
      return pl.shortTitle;
    }
    if (/^Related tracks:\s*/i.test(pl.title || "")) {
      return pl.title.replace(/^Related tracks:\s*/i, "");
    }
    return pl.title || "";
  }

  function playlistKey(pl) {
    if (!pl) return "";
    if (pl.urn) return String(pl.urn);
    if (pl.id > 0) return `id:${pl.id}`;
    return `title:${cleanPlaylistTitle(pl)}`;
  }

  function playlistDataAttrs(pl) {
    if (!pl) return "";
    return `data-pl-key="${escapeHtml(playlistKey(pl))}" data-pl-urn="${escapeHtml(pl.urn || "")}" data-pl-id="${Number(pl.id || 0)}" data-pl-title="${escapeHtml(cleanPlaylistTitle(pl))}"`;
  }

  function playlistSubtitle(pl, compact = false) {
    if (!pl) return "";
    let kindLabel = t("playlistLabel");
    if (pl.trackingFeatureName === "your-moods") kindLabel = compact ? t("mixLabel") : t("personalMixLabel");
    else if (pl.trackingFeatureName === "personalized-tracks") kindLabel = t("stationMixLabel");
    else if (pl.trackingFeatureName === "artist-stations") kindLabel = t("artistStationLabel");
    else if (pl.trackingFeatureName === "liked-by") kindLabel = t("pickerLabel");
    else if (pl.isMix) kindLabel = t("mixLabel");
    else if (pl.isAlbum) kindLabel = t("albumLabel");
    else if (pl.creatorName) kindLabel = pl.creatorName;

    if (pl.trackCount > 0) {
      return `${kindLabel} · ${formatTrackCount(pl.trackCount)}`;
    }
    return kindLabel;
  }

  function isPlaylistIdentityActive(urn, id, title) {
    const ctx = state.playbackContext;
    if (!ctx || !state.nowPlaying) return false;
    if (ctx.urn && urn && ctx.urn === urn) return true;
    if (ctx.id > 0 && id > 0 && ctx.id === id) return true;
    if (ctx.title && title && ctx.title === title) return true;
    return false;
  }

  function isActivePlaylistContext(pl) {
    if (!pl) return false;
    return isPlaylistIdentityActive(pl.urn || "", Number(pl.id || 0), cleanPlaylistTitle(pl))
      || (pl.title ? isPlaylistIdentityActive("", 0, pl.title) : false);
  }

  function isAudioActivelyPlaying() {
    return state.progress.state === "playing" || state.progress.state === "buffering";
  }

  function recordMixOptimistic(pl) {
    if (!pl || !pl.title || isTrackStationPlaylist(pl)) return;
    if (pl.urn && pl.urn.startsWith("local:custom_mix:")) return;
    if (pl.kind === "station" || pl.kind === "history" || pl.kind === "chart" || pl.kind === "artist") return;
    const key = pl.urn || (pl.id > 0 ? String(pl.id) : pl.title);
    state.recentMixes.mixes = [
      pl,
      ...(state.recentMixes.mixes || []).filter((m) => (m.urn || (m.id > 0 ? String(m.id) : m.title)) !== key),
    ].slice(0, 20);
  }

  function buildPlaylistContextPayload(pl) {
    if (!pl) return null;
    return {
      kind: pl.isMix ? "mix" : (pl.isAlbum ? "album" : "playlist"),
      id: pl.id || 0,
      urn: pl.urn || "",
      title: cleanPlaylistTitle(pl),
      permalinkUrl: pl.permalinkUrl || "",
      artworkUrl: pl.artworkUrl || "",
      description: pl.description || "",
      creatorName: pl.creatorName || "",
      trackingFeatureName: pl.trackingFeatureName || "",
      trackCount: pl.trackCount || (pl.tracks ? pl.tracks.length : 0),
    };
  }

  function fallbackWaveform(trackId) {
    const bars = [];
    let seed = Math.abs(Number(trackId) || 17) % 9973 + 1;
    for (let i = 0; i < 120; i++) {
      seed = (seed * 16807) % 2147483647;
      bars.push(Math.min(0.95, 0.22 + ((seed % 70) / 100)));
    }
    return bars;
  }

  function updateWindowControlsUi() {
    document.body.classList.toggle("is-maximized", Boolean(state.windowMaximized));
    const maxEl = document.getElementById("iconWinMax");
    const resEl = document.getElementById("iconWinRestore");
    if (maxEl && resEl) {
      maxEl.classList.toggle("hidden", state.windowMaximized);
      resEl.classList.toggle("hidden", !state.windowMaximized);
    }
  }

  function reportUiContextNow() {
    let title = "";
    if (state.view === "playlist" && state.playlistDetail.data) {
      title = cleanPlaylistTitle(state.playlistDetail.data);
    } else if (state.view === "artist" && state.artistDetail.user) {
      title = state.artistDetail.user.username || "";
    } else if (state.view === "now" && state.nowPlaying) {
      title = state.nowPlaying.title || "";
    }
    send("reportUiContext", {
      view: state.view,
      title,
      query: state.view === "search" ? state.search.query : "",
    });
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
  }

  let routeAnimTimer = 0;

  function applyRoute(route, pushHistory = true, fromPopState = false) {
    if (pushHistory) {
      const cur = state.routeStack[state.routeIndex];
      const same = cur && cur.view === route.view && JSON.stringify(cur.param || null) === JSON.stringify(route.param || null);
      if (!same) {
        state.routeStack = state.routeStack.slice(0, state.routeIndex + 1);
        state.routeStack.push(route);
        state.routeIndex = state.routeStack.length - 1;
        if (!fromPopState && window.history && window.history.pushState) {
          window.history.pushState({ idx: state.routeIndex }, "", `#${route.view}`);
        }
      }
    }
    const nextRouteKey = `${route.view}:${route.param ? `${route.param.id || 0}:${route.param.urn || ""}` : ""}`;
    const routeChanged = Boolean(state._routeKey) && state._routeKey !== nextRouteKey;
    state._routeKey = nextRouteKey;
    state.view = route.view;

    const mainViewEl = document.getElementById("mainView");
    if (mainViewEl) {
      clearTimeout(routeAnimTimer);
      if (routeChanged) {
        mainViewEl.classList.remove("view-route-enter");
        void mainViewEl.offsetWidth;
        mainViewEl.classList.add("view-route-enter");
        routeAnimTimer = setTimeout(() => mainViewEl.classList.remove("view-route-enter"), 210);
      } else {
        mainViewEl.classList.remove("view-route-enter");
      }
    }

    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === route.view);
    });

    if (route.view === "discover") {
      if (state.discover.sections.length === 0) {
        state.discover.loading = true;
        send("loadDiscover", { force: false });
      }
    } else if (route.view === "stream") {
      if (state.streamTab === "wave") {
        if (state.wave.tracks.length === 0 && !state.wave.loading && state.wave.loadedAt === 0) {
          const force = Boolean(state.tasteDirty);
          state.wave.loading = true;
          state.wave.error = "";
          state.tasteDirty = false;
          send("loadWave", {
            append: false,
            forceRefresh: force,
            seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
            excludeIds: [],
          });
        } else if (state.tasteDirty && !state.wave.loading) {
          state.tasteDirty = false;
          send("syncTasteProfile");
        }
      } else if (state.user) {
        const streamStale = !state.stream.loadedAt || (Date.now() - state.stream.loadedAt) > 60000;
        if ((state.stream.tracks.length === 0 && state.stream.playlists.length === 0) || streamStale) {
          if (state.stream.tracks.length === 0 && state.stream.playlists.length === 0) {
            state.stream.loading = true;
          }
          state.stream.error = "";
          send("loadStream", { forceRefresh: streamStale && state.stream.loadedAt > 0 });
        }
      }
    } else if (route.view === "likes" && state.user) {
      if (state.likes.tracks.length === 0) state.likes.loading = true;
      send("loadLikes", {});
    } else if (route.view === "library" && state.user && state.library.playlists.length === 0) {
      state.library.loading = true;
      send("loadLibrary");
    } else if (route.view === "history") {
      if (state.historyTab === "disliked") {
        if (state.dislikedList.tracks.length === 0 && (state.dislikedCount || 0) > 0) {
          state.dislikedList.loading = true;
        }
        send("loadDislikedTracks");
      } else {
        if (state.history.tracks.length === 0) state.history.loading = true;
        send("loadHistory");
      }
    } else if (route.view === "offline") {
      state.offline.loading = true;
      send("loadOffline");
    } else if (route.view === "stats") {
      state.stats.loading = true;
      send("loadStats");
    } else if (route.view === "now" && state.nowPlaying &&
               (state.related.trackId !== state.nowPlaying.id || state.comments.trackId !== state.nowPlaying.id)) {
      state.related = { trackId: state.nowPlaying.id, tracks: [], loading: true };
      state.comments = { trackId: state.nowPlaying.id, items: [], nextHref: "", loading: true, error: "" };
      send("loadTrackExtras", { trackId: state.nowPlaying.id });
    } else if (route.view === "playlist" && route.param) {
      if (!route.param.skipFetch) {
        state.playlistDetail = { data: route.param.preview || null, loading: true, error: "" };
        send("loadPlaylist", { id: route.param.id || 0, urn: route.param.urn || "", permalinkUrl: (route.param.preview && route.param.preview.permalinkUrl) || "" });
      }
    } else if (route.view === "artist" && route.param) {
      if (!route.param.skipFetch) {
        state.artistDetail = { user: null, tracks: [], likes: [], reposts: [], playlists: [], loading: true, error: "" };
        send("loadArtist", { id: route.param.id });
      }
      if (state.user && route.param.id === state.user.id) {
        send("loadStats");
      }
    }
    updateHistoryNavButtons();
    renderPinnedSidebar();
    reportUiContextNow();
    renderMain();
  }

  function updateHistoryNavButtons() {
    const backBtn = document.getElementById("btnNavBack");
    const fwdBtn = document.getElementById("btnNavForward");
    if (backBtn) backBtn.disabled = state.routeIndex <= 0;
    if (fwdBtn) fwdBtn.disabled = state.routeIndex >= state.routeStack.length - 1;
  }

  function navigateTo(view) {
    applyRoute({ view }, true);
  }

  function goBack() {
    if (state.routeIndex > 0) {
      state.routeIndex -= 1;
      applyRoute(state.routeStack[state.routeIndex], false, true);
    }
  }

  function goForward() {
    if (state.routeIndex < state.routeStack.length - 1) {
      state.routeIndex += 1;
      applyRoute(state.routeStack[state.routeIndex], false, true);
    }
  }

  function openPlaylist(pl, skipFetch = false) {
    if (!pl) return;
    applyRoute({ view: "playlist", param: { id: pl.id || 0, urn: pl.urn || "", preview: pl, skipFetch } }, true);
  }

  function openActiveContext() {
    const ctx = state.playbackContext;
    if (!ctx) return;
    if (ctx.urn && ctx.urn.startsWith("local:custom_mix:")) {
      const mid = ctx.urn.slice("local:custom_mix:".length);
      const found = (state.mixLab.savedMixes || []).find((m) => m.id === mid)
        || (state.mixLab.mixHistory || []).find((m) => m.id === mid);
      if (found) {
        state.mixLab.activeMix = found;
        state.mixLab.seeds = [...(found.seeds || [])];
      }
      navigateTo("mixlab");
      return;
    }
    if (ctx.id > 0 || ctx.urn) {
      if (ctx.kind === "station") {
        navigateTo("now");
      } else {
        openPlaylist({ id: ctx.id, urn: ctx.urn, title: ctx.title, permalinkUrl: ctx.permalinkUrl, isMix: ctx.kind === "mix", isAlbum: ctx.kind === "album" });
      }
    }
  }

  function playPlaylistNow(pl) {
    if (!pl) return;
    if (pl.urn && pl.urn.startsWith("local:custom_mix:")) {
      const cid = pl.urn.slice("local:custom_mix:".length);
      send("playCustomMix", { id: cid, startIndex: 0, shuffle: false });
      return;
    }
    if (isActivePlaylistContext(pl)) {
      send("togglePlayPause");
      return;
    }
    recordMixOptimistic(pl);
    send("playPlaylist", { id: pl.id || 0, urn: pl.urn || "", permalinkUrl: pl.permalinkUrl || "" });
  }

  function openArtist(userId, skipFetch = false) {
    if (!userId) return;
    applyRoute({ view: "artist", param: { id: userId, skipFetch } }, true);
  }

  function playTracks(tracks, startIndex = 0, context = null) {
    if (!tracks || tracks.length === 0) return;
    if (context && (context.kind === "mix" || context.kind === "playlist" || context.kind === "album")) {
      recordMixOptimistic({
        id: context.id || 0,
        urn: context.urn || "",
        title: context.title || "",
        permalinkUrl: context.permalinkUrl || "",
        artworkUrl: context.artworkUrl || "",
        description: context.description || "",
        creatorName: context.creatorName || "",
        trackingFeatureName: context.trackingFeatureName || "",
        trackCount: context.trackCount || tracks.length,
        isMix: context.kind === "mix",
        isAlbum: context.kind === "album",
      });
    }
    send("playList", { tracks, startIndex, context });
  }

  function openTokenModal() {
    document.getElementById("tokenModal").classList.remove("hidden");
    const inp = document.getElementById("tokenInput");
    inp.value = "";
    inp.focus();
  }

  function closeTokenModal() {
    document.getElementById("tokenModal").classList.add("hidden");
  }

  function renderPlaylistModalList() {
    const listEl = document.getElementById("playlistModalList");
    if (!listEl) return;
    const track = state.playlistModalTrack;
    const allPl = state.library.playlists || [];
    const meId = state.user ? state.user.id : 0;
    const ownPl = allPl.filter((pl) => !pl.isMix && (!pl.creatorId || pl.creatorId === meId));
    if (!track) {
      listEl.innerHTML = "";
      listEl.classList.add("hidden");
      return;
    }
    listEl.classList.remove("hidden");
    if (!state.user) {
      listEl.innerHTML = `<p class="modal-desc" style="margin:0">${escapeHtml(t("authNeededLibrary"))}</p>`;
      return;
    }
    if (ownPl.length === 0) {
      listEl.innerHTML = `<p class="modal-desc" style="margin:0">${escapeHtml(t("noOwnPlaylists"))}</p>`;
      return;
    }
    listEl.innerHTML = ownPl
      .map((pl) => `
        <button class="playlist-modal-item" data-pick-pl-id="${pl.id}" type="button">
          <span class="playlist-modal-name">${escapeHtml(cleanPlaylistTitle(pl))}</span>
          <span class="playlist-modal-meta">${escapeHtml(formatTrackCount(pl.trackCount || 0))}</span>
        </button>
      `)
      .join("");
    listEl.querySelectorAll("[data-pick-pl-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const plId = Number(btn.dataset.pickPlId);
        if (plId > 0 && state.playlistModalTrack) {
          send("addTrackToPlaylist", { playlistId: plId, trackId: state.playlistModalTrack.id });
          closePlaylistModal();
        }
      });
    });
  }

  function openPlaylistModal(track = null) {
    state.playlistModalTrack = track || null;
    const modal = document.getElementById("playlistModal");
    const titleEl = document.getElementById("playlistModalTitle");
    const trackLabelEl = document.getElementById("playlistModalTrackLabel");
    if (!modal) return;
    titleEl.textContent = track ? t("addToPlaylistTitle") : t("newPlaylistHeading");
    if (track) {
      trackLabelEl.textContent = track.artistName ? `${track.artistName} — ${track.title}` : track.title;
      trackLabelEl.classList.remove("hidden");
    } else {
      trackLabelEl.classList.add("hidden");
    }
    document.getElementById("newPlaylistTitle").value = "";
    if (state.user && (state.library.playlists || []).length === 0) {
      send("loadLibrary");
    }
    renderPlaylistModalList();
    modal.classList.remove("hidden");
    if (!track) {
      document.getElementById("newPlaylistTitle").focus();
    }
  }

  function closePlaylistModal() {
    const modal = document.getElementById("playlistModal");
    if (modal) modal.classList.add("hidden");
    state.playlistModalTrack = null;
  }

  function setPlayGlyph(btn, showPause) {
    if (!btn) return;
    const glyph = showPause ? "pause" : "play";
    if (btn.dataset.glyph !== glyph) {
      btn.dataset.glyph = glyph;
      btn.innerHTML = showPause ? PAUSE_SVG : PLAY_SVG;
    }
    btn.title = showPause ? t("pausePlayback") : t("playAll");
  }

  function syncPlayingStateInDom() {
    const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
    const playingNow = isAudioActivelyPlaying();

    document.querySelectorAll(".track-row").forEach((row) => {
      const isRowActive = activeId > 0 && Number(row.dataset.trackId) === activeId;
      row.classList.toggle("playing", isRowActive);
      row.classList.toggle("is-actively-playing", isRowActive && playingNow);
      row.classList.toggle("is-paused", isRowActive && !playingNow);
    });

    document.querySelectorAll("[data-pl-key]").forEach((el) => {
      const active = isPlaylistIdentityActive(
        el.dataset.plUrn || "",
        Number(el.dataset.plId || 0),
        el.dataset.plTitle || ""
      );
      const showPause = active && playingNow;
      el.classList.toggle("is-playing", active);

      const playBtn = el.querySelector(".js-pl-play");
      if (playBtn) {
        playBtn.classList.toggle("active", active);
        if (el.id === "discoverSpotlight") {
          const span = playBtn.querySelector("span");
          const label = active ? (playingNow ? t("pausePlayback") : t("continuePlayback")) : t("playMix");
          const glyph = showPause ? "pause" : "play";
          if (playBtn.dataset.glyph !== glyph) {
            playBtn.dataset.glyph = glyph;
            playBtn.innerHTML = `${showPause ? PAUSE_SVG : PLAY_SVG}<span>${escapeHtml(label)}</span>`;
          } else if (span) {
            span.textContent = label;
          }
        } else {
          setPlayGlyph(playBtn, showPause);
        }
      }

      if (el.id === "discoverSpotlight") {
        const kicker = el.querySelector(".spotlight-kicker");
        if (kicker) {
          kicker.classList.toggle("is-live", active);
          kicker.textContent = active ? t("playingNowTag") : (el.dataset.plDefaultSub || "");
        }
      } else if (el.id === "playlistDetailHero") {
        const kindEl = el.querySelector(".detail-kind");
        if (kindEl) {
          kindEl.textContent = active ? t("playingNowTag") : (el.dataset.plDefaultKind || "");
        }
        const btnAll = document.getElementById("btnPlayPlAll");
        if (btnAll) {
          btnAll.textContent = active ? (playingNow ? t("pausePlayback") : t("continuePlayback")) : t("playAll");
        }
      }
    });

    const waveBanner = document.getElementById("waveBanner");
    if (waveBanner) {
      const waveActive = Boolean(state.playbackContext && state.playbackContext.kind === "wave");
      waveBanner.classList.toggle("is-playing", waveActive);
      const waveStage = waveBanner.closest(".wave-stage");
      if (waveStage) waveStage.classList.toggle("is-playing", waveActive);
      const kickerText = document.getElementById("waveKickerText");
      if (kickerText) {
        kickerText.textContent = waveActive ? t("wavePlayingTag") : t("waveKicker");
      }
        const btnWave = document.getElementById("btnStartWave");
      if (btnWave) {
        const showPause = waveActive && playingNow;
        const label = waveActive ? (playingNow ? t("pausePlayback") : t("continuePlayback")) : t("startWaveBtn");
        btnWave.innerHTML = `${showPause ? PAUSE_SVG : PLAY_SVG}<span>${escapeHtml(label)}</span>`;
      }
    }
    updateTopWaveBtn();
  }

  function syncLikeStateInDom(trackId, liked) {
    document.querySelectorAll(`.track-row [data-act="like"][data-track-id="${trackId}"]`).forEach((btn) => {
      btn.dataset.liked = liked ? "1" : "0";
      btn.classList.toggle("active", Boolean(liked));
      btn.innerHTML = renderIcon("heart", 15, { filled: Boolean(liked) });
    });
    const pLike = document.getElementById("btnPlayerLike");
    if (pLike && state.nowPlaying && state.nowPlaying.id === trackId) {
      pLike.classList.toggle("active", Boolean(liked));
      pLike.innerHTML = renderIcon("heart", 16, { filled: Boolean(liked) });
    }
    const nowLike = document.getElementById("btnNowLike");
    if (nowLike && state.nowPlaying && state.nowPlaying.id === trackId) {
      nowLike.classList.toggle("active", Boolean(liked));
      nowLike.textContent = liked ? t("liked") : t("like");
    }
  }

  function syncAllLikedHeartsInDom(idSet) {
    if (!idSet) return;
    document.querySelectorAll('.track-row [data-act="like"]').forEach((btn) => {
      const tid = Number(btn.dataset.trackId);
      const liked = idSet.has(tid);
      btn.dataset.liked = liked ? "1" : "0";
      btn.classList.toggle("active", liked);
      btn.innerHTML = renderIcon("heart", 15, { filled: liked });
    });
    if (state.nowPlaying) {
      const pLike = document.getElementById("btnPlayerLike");
      if (pLike) {
        const liked = Boolean(state.nowPlaying.liked);
        pLike.classList.toggle("active", liked);
        pLike.innerHTML = renderIcon("heart", 16, { filled: liked });
      }
      const nowLike = document.getElementById("btnNowLike");
      if (nowLike) {
        const liked = Boolean(state.nowPlaying.liked);
        nowLike.classList.toggle("active", liked);
        nowLike.textContent = liked ? t("liked") : t("like");
      }
    }
  }

  const EQ_BAND_LABELS = ["31", "62", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
  const EQ_PRESET_CURVES = {
    default: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    voice: [-6, -4, -1.5, 0.5, 1.5, 3, 5.5, 4, 2.5, 1.5],
    bass: [7.5, 8.5, 4.5, 1, 0, 0, 0, 0.5, 1, 1.5],
    club: [5.5, 7.5, 4, 0, -1, 0, 1.5, 3, 4, 4],
  };

  function getDspChainSummary() {
    const s = state.settings;
    const preset = s.eqPreset || "default";
    const pct = s.boostPercent ?? 100;
    const speed = Number(s.playbackSpeed ?? 1.0);
    const rev = s.reverbPercent ?? 0;
    const norm = Boolean(s.normalizeVolume);
    const cf = s.crossfadeSeconds ?? 0;

    const parts = [];
    const presetLabel = preset === "bass" ? "Bass" : preset === "voice" ? "Voice" : preset === "club" ? "Club" : preset === "custom" ? "Custom" : "Flat";
    if (preset !== "default") parts.push(presetLabel);
    if (Math.abs(speed - 1.0) >= 0.005) parts.push(`${speed.toFixed(2)}x`);
    if (rev > 0) parts.push(`Rev ${rev}%`);
    if (pct !== 100 || parts.length === 0) parts.push(`${pct}%`);
    if (norm) parts.push("Auto");
    if (cf > 0) parts.push(`CF ${cf}s`);
    return parts.join(" · ");
  }

  function isDspModified() {
    const s = state.settings;
    const speed = Number(s.playbackSpeed ?? 1.0);
    return (
      (s.boostPercent ?? 100) !== 100 ||
      (s.eqPreset || "default") !== "default" ||
      Math.abs(speed - 1.0) >= 0.005 ||
      (s.reverbPercent ?? 0) > 0 ||
      Boolean(s.normalizeVolume) ||
      (s.crossfadeSeconds ?? 0) > 0
    );
  }

  function updateEqRackDom() {
    const bands = Array.isArray(state.settings.eqBands) && state.settings.eqBands.length === 10
      ? state.settings.eqBands
      : EQ_PRESET_CURVES.default;
    for (let i = 0; i < 10; i++) {
      const db = Math.max(-12, Math.min(12, Number(bands[i] || 0)));
      const valEl = document.querySelector(`[data-eq-val="${i}"]`);
      const fillEl = document.querySelector(`[data-eq-fill="${i}"]`);
      const thumbEl = document.querySelector(`[data-eq-thumb="${i}"]`);
      const railEl = document.querySelector(`[data-eq-rail="${i}"]`);
      if (!valEl || !fillEl || !thumbEl || !railEl) continue;

      const rounded = Math.round(db * 2) / 2;
      const text = rounded > 0 ? `+${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}` : (rounded < 0 ? `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}` : "0");
      valEl.textContent = text;
      const nonZero = Math.abs(db) >= 0.2;
      valEl.classList.toggle("nonzero", nonZero);
      thumbEl.classList.toggle("active", nonZero);

      const pctPos = ((db + 12) / 24) * 100;
      thumbEl.style.bottom = `${pctPos}%`;
      if (db >= 0) {
        fillEl.classList.remove("cut");
        fillEl.style.top = "";
        fillEl.style.bottom = "50%";
        fillEl.style.height = `${(db / 12) * 50}%`;
      } else {
        fillEl.classList.add("cut");
        fillEl.style.bottom = "";
        fillEl.style.top = "50%";
        fillEl.style.height = `${(-db / 12) * 50}%`;
      }
      railEl.setAttribute("aria-valuenow", String(rounded));
    }
  }

  function setRangePct(el) {
    if (!el) return;
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const val = Number(el.value || 0);
    const pct = max > min ? Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
  }

  function updateSidebarCounts() {
    const map = [
      ["navCountLikes", (state.likes.tracks || []).length],
      ["navCountLibrary", (state.library.playlists || []).length],
      ["navCountHistory", (state.history.tracks || []).length],
      ["navCountOffline", (state.offline.tracks || []).length],
    ];
    map.forEach(([id, count]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const num = Number(count || 0);
      el.textContent = num > 0 ? String(num) : "";
      el.classList.toggle("hidden", num <= 0);
    });
  }

  function updateTopWaveBtn() {
    const btn = document.getElementById("btnTopWave");
    if (!btn) return;
    const waveActive = Boolean(state.playbackContext && state.playbackContext.kind === "wave");
    const activeNow = waveActive && isAudioActivelyPlaying();
    btn.classList.toggle("is-active", waveActive);
    btn.classList.toggle("is-playing", activeNow);
  }

  function updateDspUi() {
    const pct = state.settings.boostPercent ?? 100;
    const preset = state.settings.eqPreset || "default";
    const speed = Number(state.settings.playbackSpeed ?? 1.0);
    const rev = state.settings.reverbPercent ?? 0;
    const norm = Boolean(state.settings.normalizeVolume);
    const cf = state.settings.crossfadeSeconds ?? 0;
    const modified = isDspModified();
    const summary = getDspChainSummary();

    const btn = document.getElementById("btnDsp");
    btn.classList.toggle("active", modified);

    const presetShort = preset === "bass" ? "Bass" : preset === "voice" ? "Voice" : preset === "club" ? "Club" : preset === "custom" ? "EQ" : "";
    let badgeText = `${pct}%`;
    if (Math.abs(speed - 1.0) >= 0.005) {
      badgeText = `${speed.toFixed(2)}x` + (rev > 0 ? ` · ${rev}%` : "");
    } else if (presetShort) {
      badgeText = pct !== 100 ? `${presetShort} · ${pct}%` : presetShort;
    } else if (rev > 0) {
      badgeText = `Rev ${rev}%`;
    }
    document.getElementById("dspBadgeText").textContent = badgeText;
    document.getElementById("dspChainSummary").textContent = summary;

    const boostValWrap = document.getElementById("dspBoostValWrap");
    if (boostValWrap) boostValWrap.classList.toggle("modified", pct !== 100);
    const boostInput = document.getElementById("dspBoostInput");
    if (boostInput && document.activeElement !== boostInput) {
      boostInput.value = String(pct);
    }
    const boostSlider = document.getElementById("dspBoostSlider");
    boostSlider.value = String(pct);
    setRangePct(boostSlider);

    const revValEl = document.getElementById("dspReverbValue");
    revValEl.textContent = `${rev}%`;
    revValEl.classList.toggle("modified", rev > 0);
    const revSlider = document.getElementById("dspReverbSlider");
    revSlider.value = String(rev);
    setRangePct(revSlider);

    const speedValEl = document.getElementById("dspSpeedValue");
    speedValEl.textContent = `${speed.toFixed(2)}x`;
    speedValEl.classList.toggle("modified", Math.abs(speed - 1.0) >= 0.005);
    const speedSlider = document.getElementById("dspSpeedSlider");
    speedSlider.value = String(Math.round(speed * 100));
    setRangePct(speedSlider);

    const keepPitch = state.settings.preservePitch !== false;
    const pitchChk = document.getElementById("dspPitchLockChk");
    if (pitchChk) pitchChk.checked = keepPitch;

    document.getElementById("btnSpeedSlowed").classList.toggle("active", Math.abs(speed - 0.85) < 0.015 && !keepPitch);
    document.getElementById("btnSpeedNormal").classList.toggle("active", Math.abs(speed - 1.0) < 0.015);
    document.getElementById("btnSpeedNightcore").classList.toggle("active", Math.abs(speed - 1.18) < 0.025 && !keepPitch);
    const btn125 = document.getElementById("btnSpeed125");
    if (btn125) btn125.classList.toggle("active", Math.abs(speed - 1.25) < 0.015 && keepPitch);
    const btn150 = document.getElementById("btnSpeed150");
    if (btn150) btn150.classList.toggle("active", Math.abs(speed - 1.50) < 0.015 && keepPitch);

    const cfValEl = document.getElementById("dspCrossfadeValue");
    cfValEl.textContent = cf > 0 ? `${cf}${t("crossfadeSec")}` : t("crossfadeOff");
    cfValEl.classList.toggle("modified", cf > 0);
    const cfSlider = document.getElementById("dspCrossfadeSlider");
    cfSlider.value = String(cf);
    setRangePct(cfSlider);

    document.getElementById("dspNormalizeChk").checked = norm;

    document.querySelectorAll(".dsp-preset-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.preset === preset);
    });
    updateEqRackDom();

    const nowChain = document.getElementById("nowSpectrumChainBtn");
    if (nowChain) {
      nowChain.textContent = summary;
      nowChain.classList.toggle("active", modified);
    }
    const settingsDspBtn = document.getElementById("btnOpenDspFromSettings");
    if (settingsDspBtn) {
      settingsDspBtn.textContent = summary;
    }
  }

  function renderTrackSkeletons(count = 7) {
    return `<div class="skeleton-track-list">${Array.from({ length: count }, (_, i) => `
      <div class="skeleton-track-row">
        <span class="sk-num">${i + 1}</span>
        <span class="sk-art"></span>
        <span class="sk-meta">
          <span class="sk-line sk-w1"></span>
          <span class="sk-line sk-w2"></span>
        </span>
        <span class="sk-dur"></span>
      </div>`).join("")}</div>`;
  }

  function renderAccountBox() {
    const box = document.getElementById("accountBox");
    if (!box) return;
    if (state.user) {
      const initials = escapeHtml((state.user.username || "SC").slice(0, 2).toUpperCase());
      box.innerHTML = `
        <div class="account-pill">
          <button class="account-profile-btn" id="btnMyProfile" type="button" title="${escapeHtml(state.user.username)}">
            <div class="account-avatar-wrap">
              <span>${initials}</span>
              ${imgTag(state.user.avatarUrl, "account-avatar")}
            </div>
            <span class="account-name">${escapeHtml(state.user.username)}</span>
          </button>
          <button class="icon-btn account-signout-btn" id="btnSignOut" type="button" title="${escapeHtml(t("signOut"))}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      `;
      document.getElementById("btnMyProfile").addEventListener("click", () => openArtist(state.user.id));
      document.getElementById("btnSignOut").addEventListener("click", () => send("signOut"));
    } else {
      box.innerHTML = `
        <div class="account-guest-inline">
          <button class="btn-primary btn-compact" id="btnSignIn" type="button" ${state.authModalOpen ? "disabled" : ""}>${escapeHtml(state.authModalOpen ? t("signingIn") : t("signInShort"))}</button>
          <button class="btn-ghost btn-compact" id="btnSignInToken" type="button">${escapeHtml(t("tokenShort"))}</button>
        </div>
      `;
      document.getElementById("btnSignIn").addEventListener("click", () => send("signIn"));
      document.getElementById("btnSignInToken").addEventListener("click", openTokenModal);
    }
  }

  function getPlaylistKey(pl) {
    if (!pl) return "";
    if (pl.urn) return `urn:${pl.urn}`;
    if (pl.id > 0) return `id:${pl.id}`;
    return pl.permalinkUrl ? `url:${pl.permalinkUrl}` : "";
  }

  function isPlaylistPinned(pl) {
    const key = getPlaylistKey(pl);
    if (!key) return false;
    return (state.pinnedPlaylists || []).some((item) => getPlaylistKey(item) === key);
  }

  function togglePinPlaylist(pl) {
    if (!pl) return;
    const pinned = !isPlaylistPinned(pl);
    send("togglePinPlaylist", {
      pinned,
      playlist: {
        id: pl.id || 0,
        urn: pl.urn || "",
        title: cleanPlaylistTitle(pl) || pl.title || "",
        shortTitle: pl.shortTitle || "",
        description: pl.description || "",
        artworkUrl: pl.artworkUrl || "",
        permalinkUrl: pl.permalinkUrl || "",
        creatorName: pl.creatorName || "",
        creatorId: pl.creatorId || 0,
        trackingFeatureName: pl.trackingFeatureName || "",
        isAlbum: Boolean(pl.isAlbum),
        isMix: Boolean(pl.isMix),
        isPublic: pl.isPublic !== false,
        trackCount: pl.trackCount || 0,
        durationMs: pl.durationMs || 0,
      },
    });
  }

  function renderPinnedSidebar() {
    const grp = document.getElementById("pinnedSidebarGroup");
    const list = document.getElementById("pinnedSidebarList");
    if (!grp || !list) return;
    const items = state.pinnedPlaylists || [];
    grp.classList.toggle("hidden", items.length === 0);
    if (items.length === 0) {
      list.innerHTML = "";
      return;
    }
    const activePl = state.view === "playlist" ? state.playlistDetail.data : null;
    const activeKey = activePl ? getPlaylistKey(activePl) : "";
    list.innerHTML = items.map((pl, idx) => {
      const title = cleanPlaylistTitle(pl) || pl.title || "";
      const active = activeKey && getPlaylistKey(pl) === activeKey;
      return `
        <button class="pinned-sidebar-item ${active ? "active" : ""}" data-sidebar-pin-idx="${idx}" type="button" title="${escapeHtml(title)}">
          ${pl.artworkUrl ? `<img class="pinned-sidebar-thumb" src="${escapeHtml(pl.artworkUrl)}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none'" />` : `<span class="nav-icon">${renderIcon("pin", 14, { filled: true })}</span>`}
          <span class="pinned-sidebar-title">${escapeHtml(title)}</span>
        </button>
      `;
    }).join("");
    list.querySelectorAll("[data-sidebar-pin-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pl = items[Number(btn.dataset.sidebarPinIdx)];
        if (pl) openPlaylist(pl);
      });
    });
  }

  function renderPlaylistCardsMarkup(playlists, layoutClass = "card-grid") {
    const playingNow = isAudioActivelyPlaying();
    return `
      <div class="${layoutClass}">
        ${playlists
          .map((pl, idx) => {
            const active = isActivePlaylistContext(pl);
            const pinned = isPlaylistPinned(pl);
            const showPause = active && playingNow;
            const title = cleanPlaylistTitle(pl);
            const sub = playlistSubtitle(pl, true);
            return `
              <div class="media-card ${active ? "is-playing" : ""}" ${playlistDataAttrs(pl)} data-pl-idx="${idx}" role="button" tabindex="0">
                <div class="card-art-wrap">
                  ${PLACEHOLDER_DISC}
                  ${imgTag(pl.artworkUrl, "card-art")}
                  <button class="card-pin-btn ${pinned ? "active" : ""}" data-pin-pl-idx="${idx}" type="button" title="${escapeHtml(pinned ? t("unpinPlaylistBtn") : t("pinPlaylistBtn"))}">
                    ${renderIcon("pin", 13, { filled: pinned })}
                  </button>
                  <button class="card-play-btn js-pl-play ${active ? "active" : ""}" data-glyph="${showPause ? "pause" : "play"}" data-play-pl-idx="${idx}" type="button" title="${escapeHtml(showPause ? t("pausePlayback") : t("playAll"))}">
                    ${showPause ? PAUSE_SVG : PLAY_SVG}
                  </button>
                </div>
                <div class="card-title-row">
                  <span class="card-live-dot" aria-hidden="true"></span>
                  <div class="card-title">${escapeHtml(title)}</div>
                </div>
                <div class="card-sub">${escapeHtml(sub)}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function bindPlaylistGridEvents(containerEl, playlists) {
    if (!containerEl) return;
    containerEl.querySelectorAll(".card-pin-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePinPlaylist(playlists[Number(btn.dataset.pinPlIdx)]);
      });
    });
    containerEl.querySelectorAll(".card-play-btn, .feature-play-btn, .recent-mix-play").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        playPlaylistNow(playlists[Number(btn.dataset.playPlIdx)]);
      });
    });
    containerEl.querySelectorAll("[data-pl-idx]").forEach((card) => {
      const openFn = () => openPlaylist(playlists[Number(card.dataset.plIdx)]);
      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        openFn();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFn();
        }
      });
    });
  }

  function renderTrackList(tracks, listId, compact = false, opts = {}) {
    if (!tracks || tracks.length === 0) {
      return "";
    }
    const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
    const removablePlId = Number(opts.removablePlaylistId || opts.ownPlaylistId || 0);
    const showExport = Boolean(opts.showExport);
    const showDislike = Boolean(opts.showDislike);
    const playingNow = isAudioActivelyPlaying();
    return `
      <div class="track-list" id="${listId}">
        ${tracks
          .map((tr, i) => {
            const isPlaying = activeId === tr.id;
            const rowStateClass = isPlaying ? (playingNow ? "playing is-actively-playing" : "playing is-paused") : "";
            const rowContext = tr.repostedBy
              ? `${t("repostBy")} ${tr.repostedBy}`
              : (tr.offlineFormat ? `${tr.offlineFormat.toUpperCase()} · ${formatBytes(tr.offlineSizeBytes)}` : tr.genre || "");
            return `
              <div class="track-row ${compact ? "compact" : ""} ${rowStateClass}" data-track-idx="${i}" data-track-id="${tr.id}">
                <div class="track-index-cell">
                  <span class="track-index">${i + 1}</span>
                  <span class="track-play-glyph" aria-hidden="true">${PLAY_SVG}</span>
                  <span class="track-pause-glyph" aria-hidden="true">${PAUSE_SVG}</span>
                  <span class="track-bars-glyph" aria-hidden="true">${PLAYING_BARS_SVG}</span>
                </div>
                <div class="track-thumb-wrap">
                  ${PLACEHOLDER_DISC}
                  ${imgTag(tr.artworkUrl, "track-thumb")}
                </div>
                <div class="track-main">
                  <div class="track-name">${escapeHtml(tr.title)}</div>
                  <div class="track-subline">
                    <button class="track-artist-btn" data-artist-id="${tr.artistId}" type="button">${escapeHtml(tr.artistName)}</button>
                    <span class="track-inline-stats" title="${escapeHtml(`${formatNumber(tr.playbackCount)} ${t("playsWord")} · ${formatNumber(tr.likesCount)} ${t("likes").toLowerCase()}`)}">
                      <span class="track-stat-chip">${STAT_PLAY_SVG}<span>${formatCompactNumber(tr.playbackCount)}</span></span>
                      <span class="track-stat-chip">${STAT_HEART_SVG}<span>${formatCompactNumber(tr.likesCount)}</span></span>
                    </span>
                  </div>
                </div>
                <div class="track-context">${escapeHtml(rowContext)}</div>
                <div class="track-actions">
                  <button class="icon-btn ${tr.liked ? "active" : ""} ${state.pendingLikes.has(tr.id) ? "is-pending" : ""}" data-act="like" data-track-id="${tr.id}" data-liked="${tr.liked ? "1" : "0"}" type="button" title="${escapeHtml(t("like"))}">
                    ${renderIcon("heart", 15, { filled: tr.liked })}
                  </button>
                  <button class="icon-btn btn-dislike ${state.dislikedTracks.has(tr.id) ? "active" : ""}" data-act="dislike" data-track-id="${tr.id}" type="button" title="${escapeHtml(t("dislikeTrack"))}">
                    ${renderIcon("dislike", 15)}
                  </button>
                  <button class="icon-btn" data-act="more" data-track-idx="${i}" data-track-id="${tr.id}" type="button" title="${escapeHtml(t("moreActions"))}">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                  </button>
                </div>
                <span class="track-duration">${formatTime((tr.durationMs || 0) / 1000)}</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  let trackMenuTrackId = 0;

  function closeTrackContextMenu() {
    const existing = document.getElementById("trackContextMenu");
    if (existing) existing.remove();
    trackMenuTrackId = 0;
  }

  function openTrackContextMenu(tr, anchorEl, removablePlId = 0, clientPt = null) {
    if (!tr) return;
    if (!clientPt && anchorEl && trackMenuTrackId === tr.id && document.getElementById("trackContextMenu")) {
      closeTrackContextMenu();
      return;
    }
    closeTrackContextMenu();
    trackMenuTrackId = tr.id;

    const reposted = isTrackReposted(tr);
    const offline = Boolean(tr.offlineCached);
    const menu = document.createElement("div");
    menu.id = "trackContextMenu";
    menu.className = "track-context-menu";
    menu.innerHTML = `
      <button class="track-menu-item" data-menu-act="next" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>
        <span>${escapeHtml(t("playNext"))}</span>
      </button>
      <button class="track-menu-item" data-menu-act="station" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        <span>${escapeHtml(t("station"))}</span>
      </button>
      <button class="track-menu-item" data-menu-act="seedMix" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>
        <span>${escapeHtml(t("mixLabSeedAction"))}</span>
      </button>
      ${state.user ? `
      <button class="track-menu-item" data-menu-act="playlist" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="15" y2="12"/><line x1="8" y1="18" x2="13" y2="18"/><line x1="18" y1="15" x2="18" y2="21"/><line x1="15" y1="18" x2="21" y2="18"/></svg>
        <span>${escapeHtml(t("addToPlaylist"))}</span>
      </button>
      <button class="track-menu-item ${reposted ? "active" : ""}" data-menu-act="repost" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
        <span>${escapeHtml(reposted ? t("repostedBtn") : t("repostBtn"))}</span>
      </button>
      ` : ""}
      <div class="track-menu-sep"></div>
      <button class="track-menu-item ${offline ? "active-positive" : ""}" data-menu-act="offline" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        <span>${escapeHtml(offline ? t("removeOfflineBtn") : t("offlineSaveBtn"))}</span>
      </button>
      <button class="track-menu-item" data-menu-act="export" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        <span>${escapeHtml(t("exportBtn"))}</span>
      </button>
      ${tr.permalinkUrl ? `
      <button class="track-menu-item" data-menu-act="copy" type="button">
        ${LINK_SVG}
        <span>${escapeHtml(t("copyLink"))}</span>
      </button>
      ` : ""}
      ${removablePlId > 0 ? `
      <div class="track-menu-sep"></div>
      <button class="track-menu-item danger" data-menu-act="removeFromPl" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        <span>${escapeHtml(t("removeFromPlBtn"))}</span>
      </button>
      ` : ""}
    `;
    document.body.appendChild(menu);

    const rect = menu.getBoundingClientRect();
    let left = 0;
    let top = 0;
    if (clientPt) {
      left = Math.min(window.innerWidth - rect.width - 10, Math.max(10, clientPt.x));
      top = clientPt.y + rect.height + 10 > window.innerHeight
        ? Math.max(10, clientPt.y - rect.height)
        : clientPt.y;
    } else if (anchorEl) {
      const a = anchorEl.getBoundingClientRect();
      left = Math.min(window.innerWidth - rect.width - 10, Math.max(10, a.right - rect.width));
      top = a.bottom + 6 + rect.height > window.innerHeight - 10
        ? Math.max(10, a.top - rect.height - 6)
        : a.bottom + 6;
    }
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;

    menu.addEventListener("click", (e) => {
      e.stopPropagation();
      const item = e.target.closest("[data-menu-act]");
      if (!item) return;
      const act = item.dataset.menuAct;
      closeTrackContextMenu();
      if (act === "next") send("enqueueNext", tr);
      else if (act === "station") send("startStation", { trackId: tr.id });
      else if (act === "seedMix") startSeedMixFromTrack(tr);
      else if (act === "playlist") openPlaylistModal(tr);
      else if (act === "repost") send("toggleRepost", { trackId: tr.id, repost: !reposted });
      else if (act === "offline") send(offline ? "removeOffline" : "saveOffline", { trackId: tr.id });
      else if (act === "export") send("exportTrack", { trackId: tr.id });
      else if (act === "copy") copyTrackLink(tr);
      else if (act === "removeFromPl" && removablePlId > 0) {
        send("removeTrackFromPlaylist", { playlistId: removablePlId, trackId: tr.id });
      }
    });
  }

  function bindTrackListEvents(containerEl, tracks, context = null, opts = {}) {
    if (!containerEl) return;
    const ownPlaylistId = Number(opts.removablePlaylistId || opts.ownPlaylistId || 0);
    containerEl.querySelectorAll(".track-row").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        const clickedId = Number(row.dataset.trackId || 0);
        const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
        if (clickedId > 0 && clickedId === activeId) {
          send("togglePlayPause");
          return;
        }
        playTracks(tracks, Number(row.dataset.trackIdx), context);
      });
      row.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const tr = tracks[Number(row.dataset.trackIdx)];
        if (tr) openTrackContextMenu(tr, null, ownPlaylistId, { x: e.clientX, y: e.clientY });
      });
    });
    containerEl.querySelectorAll(".track-artist-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openArtist(Number(btn.dataset.artistId));
      });
    });
    containerEl.querySelectorAll('[data-act="like"]').forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        requestToggleLike(Number(btn.dataset.trackId), btn.dataset.liked !== "1");
      });
    });
    containerEl.querySelectorAll('[data-act="dislike"]').forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tid = Number(btn.dataset.trackId);
        if (tid > 0) send("dislikeTrack", { trackId: tid, disliked: !state.dislikedTracks.has(tid) });
      });
    });
    containerEl.querySelectorAll('[data-act="more"]').forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tr = tracks[Number(btn.dataset.trackIdx)];
        if (tr) openTrackContextMenu(tr, btn, ownPlaylistId, null);
      });
    });
  }

  const EMPTY_ICONS = {
    offline: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    history: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    search: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
    playlists: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    stats: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    now: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
    auth: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    wave: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>`,
  };

  function renderStudioEmpty(kind, title, desc, actionsHtml = "") {
    const iconSvg = EMPTY_ICONS[kind] || EMPTY_ICONS.now;
    return `
      <div class="empty-studio">
        <div class="empty-studio-emblem" aria-hidden="true">
          ${iconSvg}
          <span class="empty-studio-accent" aria-hidden="true"></span>
        </div>
        ${title ? `<h2 class="empty-title">${escapeHtml(title)}</h2>` : ""}
        <p class="empty-desc">${escapeHtml(desc)}</p>
        ${actionsHtml ? `<div class="empty-actions">${actionsHtml}</div>` : ""}
      </div>
    `;
  }

  function filterTracksByQuery(tracks, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return tracks || [];
    return (tracks || []).filter((tr) => {
      const hay = `${tr.title || ""} ${tr.artistName || ""} ${tr.genre || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderMosaicCover(tracks, fallbackKind) {
    const arts = [];
    const seen = new Set();
    for (const tr of tracks || []) {
      if (tr && tr.artworkUrl && !seen.has(tr.artworkUrl)) {
        seen.add(tr.artworkUrl);
        arts.push(tr.artworkUrl);
        if (arts.length === 4) break;
      }
    }
    if (arts.length >= 4) {
      return `
        <div class="collection-mosaic is-grid" aria-hidden="true">
          ${arts.map((u) => `<img class="mosaic-cell" src="${escapeHtml(u)}" alt="" referrerpolicy="no-referrer" />`).join("")}
        </div>
      `;
    }
    if (arts.length > 0) {
      return `
        <div class="collection-mosaic" aria-hidden="true">
          <img class="mosaic-single" src="${escapeHtml(arts[0])}" alt="" referrerpolicy="no-referrer" />
        </div>
      `;
    }
    return `<div class="collection-mosaic is-empty" aria-hidden="true">${EMPTY_ICONS[fallbackKind] || EMPTY_ICONS.playlists}</div>`;
  }

  function renderCollectionHero({ title, kicker, tracks, fallbackKind, extraMeta = "", actionHtml = "" }) {
    const totalMs = (tracks || []).reduce((acc, tr) => acc + (Number(tr && tr.durationMs) || 0), 0);
    const metaParts = [formatTrackCount((tracks || []).length)];
    if (totalMs > 0) metaParts.push(formatDurationVerbose(totalMs));
    if (extraMeta) metaParts.push(extraMeta);
    return `
      <section class="collection-hero">
        ${renderMosaicCover(tracks, fallbackKind)}
        <div class="collection-hero-body">
          ${kicker ? `<div class="collection-hero-kicker">${escapeHtml(kicker)}</div>` : ""}
          <h1 class="page-title">${escapeHtml(title)}</h1>
          <div class="collection-hero-meta">${escapeHtml(metaParts.join(" · "))}</div>
        </div>
        ${actionHtml ? `<div class="collection-hero-actions">${actionHtml}</div>` : ""}
      </section>
    `;
  }

  function renderCollectionToolbar(filterKey, count, playAllId, shuffleId, filterInputId) {
    const q = state.filters[filterKey] || "";
    const disabled = count === 0 ? "disabled" : "";
    return `
      <div class="collection-toolbar">
        <div class="collection-toolbar-left">
          <button class="btn-accent" id="${playAllId}" type="button" ${disabled}>${PLAY_SVG}<span>${escapeHtml(t("playAll"))}</span></button>
          <button class="btn-secondary" id="${shuffleId}" type="button" ${disabled}>${escapeHtml(t("shufflePlay"))}</button>
        </div>
        <div class="list-filter-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="${filterInputId}" class="list-filter-input" type="search" autocomplete="off" spellcheck="false" value="${escapeHtml(q)}" placeholder="${escapeHtml(t("filterPlaceholder"))}" />
        </div>
      </div>
    `;
  }

  function mountCollectionControls({ filterKey, inputId, wrapId, listId, playAllId, shuffleId, tracks, ctx, opts = {} }) {
    const getVisible = () => filterTracksByQuery(tracks, state.filters[filterKey] || "");
    const redrawFiltered = () => {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      const visible = getVisible();
      if (visible.length === 0) {
        wrap.innerHTML = `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`;
      } else {
        wrap.innerHTML = renderTrackList(visible, listId, false, opts);
        bindTrackListEvents(document.getElementById(listId), visible, ctx, opts);
      }
    };
    const playAll = document.getElementById(playAllId);
    if (playAll) {
      playAll.addEventListener("click", () => {
        const vis = getVisible();
        if (vis.length > 0) playTracks(vis, 0, ctx);
      });
    }
    const shuf = document.getElementById(shuffleId);
    if (shuf) {
      shuf.addEventListener("click", () => {
        const vis = getVisible();
        if (vis.length > 0) {
          if (!state.queue.shuffle) send("toggleShuffle");
          playTracks(vis, Math.floor(Math.random() * vis.length), ctx);
        }
      });
    }
    const inp = document.getElementById(inputId);
    if (inp) {
      inp.addEventListener("input", (e) => {
        state.filters[filterKey] = e.target.value;
        redrawFiltered();
      });
    }
    bindTrackListEvents(document.getElementById(listId), getVisible(), ctx, opts);
  }

  function renderAuthPrompt(desc) {
    return renderStudioEmpty(
      "auth",
      t("authNeededTitle"),
      desc,
      `<button class="btn-accent js-auth-btn" type="button" ${state.authModalOpen ? "disabled" : ""}>${escapeHtml(state.authModalOpen ? t("signingIn") : t("signInFull"))}</button>
       <button class="btn-secondary js-token-btn" type="button">${escapeHtml(t("signInToken"))}</button>`
    );
  }

  function bindAuthPrompt(root) {
    const btn = root.querySelector(".js-auth-btn");
    if (btn) btn.addEventListener("click", () => send("signIn"));
    const tBtn = root.querySelector(".js-token-btn");
    if (tBtn) tBtn.addEventListener("click", openTokenModal);
  }

  function gatherRecentMixesForDiscover(sections) {
    const seen = new Set();
    const out = [];
    const addIfValid = (pl) => {
      if (!pl || !pl.title || isTrackStationPlaylist(pl)) return;
      const key = pl.urn || (pl.id > 0 ? String(pl.id) : pl.title);
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(pl);
    };
    (state.recentMixes.mixes || []).forEach(addIfValid);
    (sections || []).forEach((sec) => {
      if ((sec.urn || "").includes("recently-played")) {
        (sec.items || []).forEach(addIfValid);
      }
    });
    return out;
  }

  function renderRecentMixesPanelContent(recentMixItems) {
    const playingNow = isAudioActivelyPlaying();
    const recentMixesSlice = recentMixItems.slice(0, 7);
    return `
      <div class="section-head">
        <div class="section-head-left">
          <h2 class="section-title">${escapeHtml(t("recentMixesTitle"))}</h2>
          <span class="section-meta">${recentMixItems.length}</span>
        </div>
      </div>
      ${recentMixesSlice.length > 0
        ? `<div class="recent-mix-list">
            ${recentMixesSlice.map((pl, idx) => {
              const active = isActivePlaylistContext(pl);
              const showPause = active && playingNow;
              return `
                <div class="recent-mix-item ${active ? "is-playing" : ""}" ${playlistDataAttrs(pl)} data-pl-idx="${idx}" role="button" tabindex="0">
                  <div class="recent-mix-art-wrap">
                    ${PLACEHOLDER_DISC}
                    ${imgTag(pl.artworkUrl, "recent-mix-art")}
                  </div>
                  <div class="recent-mix-meta">
                    <div class="recent-mix-title">${escapeHtml(cleanPlaylistTitle(pl))}</div>
                    <div class="recent-mix-sub">${escapeHtml(playlistSubtitle(pl, true))}</div>
                  </div>
                  <button class="icon-btn recent-mix-play js-pl-play ${active ? "active" : ""}" data-glyph="${showPause ? "pause" : "play"}" data-play-pl-idx="${idx}" type="button" title="${escapeHtml(showPause ? t("pausePlayback") : t("playAll"))}">
                    ${showPause ? PAUSE_SVG : PLAY_SVG}
                  </button>
                </div>
              `;
            }).join("")}
          </div>`
        : `<p class="panel-empty-hint">${escapeHtml(t("recentMixesEmpty"))}</p>`}
    `;
  }

  function renderRecentTracksPanelContent() {
    const allTracks = state.history.tracks || [];
    const recentTracksSlice = allTracks.slice(0, 7);
    return `
      <div class="section-head">
        <div class="section-head-left">
          <h2 class="section-title">${escapeHtml(t("recentTracksTitle"))}</h2>
          <span class="section-meta">${allTracks.length}</span>
        </div>
        ${recentTracksSlice.length > 0 ? `<button class="btn-ghost btn-compact" id="btnAllRecentTracks" type="button">${escapeHtml(t("allHistoryBtn"))}</button>` : ""}
      </div>
      ${recentTracksSlice.length > 0
        ? renderTrackList(recentTracksSlice, "discoverRecentTracksList", true)
        : `<p class="panel-empty-hint">${escapeHtml(t("recentTracksEmpty"))}</p>`}
    `;
  }

  function updateDiscoverRecentPanelsInPlace() {
    if (state.view !== "discover" || state.discover.loading) return false;
    const mixPanel = document.getElementById("discoverRecentMixesPanel");
    const trackPanel = document.getElementById("discoverRecentTracksPanel");
    if (!mixPanel || !trackPanel) return false;

    const recentMixItems = gatherRecentMixesForDiscover(state.discover.sections);
    const recentMixesSlice = recentMixItems.slice(0, 7);
    mixPanel.innerHTML = renderRecentMixesPanelContent(recentMixItems);
    bindPlaylistGridEvents(mixPanel, recentMixesSlice);

    const recentTracksSlice = (state.history.tracks || []).slice(0, 7);
    trackPanel.innerHTML = renderRecentTracksPanelContent();
    const allHist = document.getElementById("btnAllRecentTracks");
    if (allHist) allHist.addEventListener("click", () => navigateTo("history"));
    bindTrackListEvents(document.getElementById("discoverRecentTracksList"), recentTracksSlice, { kind: "history", id: 0, urn: "", title: t("history"), permalinkUrl: "" });
    syncPlayingStateInDom();
    return true;
  }

  function getMixHubCollections() {
    const seen = new Set();
    const keyOf = (pl) => (pl && (pl.urn || (pl.id ? `id:${pl.id}` : ""))) || cleanPlaylistTitle(pl);
    const pushUnique = (target, pl) => {
      if (!pl) return;
      const k = keyOf(pl);
      if (!k || seen.has(k)) return;
      seen.add(k);
      target.push(pl);
    };

    let madeForYouSection = null;
    let moodsSection = null;
    const otherSections = [];
    (state.discover.sections || []).forEach((sec) => {
      const urn = sec.urn || "";
      if (urn.includes("recently-played")) return;
      if (urn.includes("made-for-you") && !madeForYouSection) madeForYouSection = sec;
      else if (urn.includes("your-moods") && !moodsSection) moodsSection = sec;
      else otherSections.push(sec);
    });

    const recentMixItems = gatherRecentMixesForDiscover(state.discover.sections);
    const dailyDrops = [];
    const personalMixes = [];

    if (madeForYouSection) {
      (madeForYouSection.items || []).forEach((pl) => pushUnique(dailyDrops, pl));
    }
    if (moodsSection) {
      (moodsSection.items || []).forEach((pl) => pushUnique(personalMixes, pl));
    }

    // Surface persisted Daily Drops / Weekly Wave / Your Mix collections even when signed out
    recentMixItems.forEach((pl) => {
      const rawTitle = (pl.title || "").toLowerCase();
      if (rawTitle.includes("daily") || rawTitle.includes("weekly") || rawTitle.includes("drop") || rawTitle.includes("wave")) {
        pushUnique(dailyDrops, pl);
      } else if (rawTitle.includes("mix") || pl.isMix) {
        pushUnique(personalMixes, pl);
      }
    });

    return {
      madeForYouSection,
      moodsSection,
      otherSections,
      recentMixItems,
      dailyDrops,
      personalMixes,
    };
  }

  function startSeedMixFromTrack(tr) {
    if (!tr || !tr.id) return;
    state.mixLab.query = tr.title || "";
    state.mixLab.seeds = [tr];
    state.mixLab.candidates = [];
    state.mixLab.loading = true;
    navigateTo("mixlab");
    send("generateCustomMix", {
      query: tr.title || "",
      seedTrackIds: [tr.id],
      title: tr.title || "",
      autoPlay: false,
    });
  }

  function renderDiscoverView(root) {
    if (state.discover.loading) {
      root.innerHTML = `<div class="main-inner"><div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(8)}</div></div>`;
      return;
    }

    const sectionBindings = [];
    const hub = getMixHubCollections();
    const { madeForYouSection, moodsSection, otherSections, recentMixItems, dailyDrops, personalMixes } = hub;

    const playingNow = isAudioActivelyPlaying();
    const spotlightMix = dailyDrops[0]
      || personalMixes[0]
      || recentMixItems[0]
      || (otherSections[0] && otherSections[0].items[0])
      || null;

    const combinedMade = [...dailyDrops, ...personalMixes];
    const madeItems = combinedMade.length > 0
      ? combinedMade
      : (otherSections.length && otherSections[0].items.length ? otherSections[0].items.slice(0, 3) : []);

    let html = '<div class="main-inner">';

    // Band 1: Studio Spotlight + Daily Drops / Personal Quick Access (matte Surface, zero blurred blobs)
    if (spotlightMix) {
      const spotActive = isActivePlaylistContext(spotlightMix);
      const spotPlayLabel = spotActive
        ? (playingNow ? t("pausePlayback") : t("continuePlayback"))
        : t("playMix");
      const spotSub = playlistSubtitle(spotlightMix);
      const spotDesc = (spotlightMix.description || "").trim();
      const spotCleanDesc = spotDesc && spotDesc !== spotSub ? spotDesc : "";
      const madeTitle = madeForYouSection ? madeForYouSection.title : t("dailyDropsSection");

      html += `<div class="discover-hero-row">`;
      html += `
        <div class="spotlight-card ${spotActive ? "is-playing" : ""}" id="discoverSpotlight" ${playlistDataAttrs(spotlightMix)} data-pl-default-sub="${escapeHtml(spotSub)}">
          <div class="spotlight-art-wrap" id="btnSpotArt">
            ${PLACEHOLDER_DISC}
            ${imgTag(spotlightMix.artworkUrl, "spotlight-art", true)}
          </div>
          <div class="spotlight-body">
            <div class="spotlight-kicker ${spotActive ? "is-live" : ""}">
              <span class="spotlight-kicker-dot" aria-hidden="true"></span>
              <span>${escapeHtml(spotActive ? t("playingNowTag") : spotSub)}</span>
            </div>
            <h1 class="spotlight-title">${escapeHtml(cleanPlaylistTitle(spotlightMix))}</h1>
            ${spotCleanDesc ? `<p class="spotlight-desc">${escapeHtml(spotCleanDesc)}</p>` : ""}
            <div class="spotlight-actions">
              <button class="btn-accent js-pl-play" id="btnSpotPlay" data-glyph="${spotActive && playingNow ? "pause" : "play"}" type="button">
                ${spotActive && playingNow ? PAUSE_SVG : PLAY_SVG}
                <span>${escapeHtml(spotPlayLabel)}</span>
              </button>
              <button class="btn-secondary" id="btnSpotOpen" type="button">${escapeHtml(t("openTracklist"))}</button>
            </div>
          </div>
        </div>
      `;

      if (madeItems.length > 0) {
        const bindId = sectionBindings.length;
        sectionBindings.push(madeItems);
        html += `
          <div class="feature-stack-panel" data-bind-idx="${bindId}">
            <div class="feature-panel-head">
              <h2 class="feature-panel-title">${escapeHtml(madeTitle)}</h2>
              <button class="btn-ghost btn-compact" id="btnDiscoverAllMixes" type="button">${escapeHtml(t("allMixesBtn"))} →</button>
            </div>
            <div class="feature-quick-grid">
              ${madeItems.slice(0, 3).map((pl, idx) => {
                const active = isActivePlaylistContext(pl);
                const showPause = active && playingNow;
                return `
                  <div class="feature-row-card ${active ? "is-playing" : ""}" ${playlistDataAttrs(pl)} data-pl-idx="${idx}" role="button" tabindex="0">
                    <div class="feature-row-art-wrap">
                      ${PLACEHOLDER_DISC}
                      ${imgTag(pl.artworkUrl, "feature-row-art", true)}
                    </div>
                    <div class="feature-row-info">
                      <div class="feature-row-title">${escapeHtml(cleanPlaylistTitle(pl))}</div>
                      <div class="feature-row-sub">${escapeHtml(playlistSubtitle(pl, true))}</div>
                    </div>
                    <button class="feature-play-btn js-pl-play" data-glyph="${showPause ? "pause" : "play"}" data-play-pl-idx="${idx}" type="button" title="${escapeHtml(showPause ? t("pausePlayback") : t("playAll"))}">
                      ${showPause ? PAUSE_SVG : PLAY_SVG}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }
      html += `</div>`;
    }

    // Band 2: Personal Mixes Horizontal Shelf
    const personalShelfItems = moodsSection && moodsSection.items.length
      ? moodsSection.items
      : personalMixes;
    if (personalShelfItems.length > 0) {
      const bindId = sectionBindings.length;
      sectionBindings.push(personalShelfItems);
      html += `
        <section class="section" data-bind-idx="${bindId}">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(moodsSection ? moodsSection.title : t("yourMixesSection"))}</h2>
              <span class="section-meta">${personalShelfItems.length}</span>
            </div>
            <div class="shelf-nav">
              <button class="btn-ghost btn-compact" id="btnDiscoverShelfAllMixes" type="button">${escapeHtml(t("allMixesBtn"))}</button>
              <button class="icon-btn js-shelf-prev" data-shelf="shelfMoods" type="button">${CHEV_L}</button>
              <button class="icon-btn js-shelf-next" data-shelf="shelfMoods" type="button">${CHEV_R}</button>
            </div>
          </div>
          <div id="shelfMoods">
            ${renderPlaylistCardsMarkup(personalShelfItems, "mix-shelf")}
          </div>
        </section>
      `;
    }

    // Band 3: Strictly Separated Dual Column — Recent Mixes (Left) + Recent Tracks (Right)
    const recentTracksSlice = (state.history.tracks || []).slice(0, 7);
    const recentMixesSlice = recentMixItems.slice(0, 7);
    const recentBindId = sectionBindings.length;
    sectionBindings.push(recentMixesSlice);

    html += `<div class="recent-split">`;
    html += `<section class="recent-col" id="discoverRecentMixesPanel" data-bind-idx="${recentBindId}">${renderRecentMixesPanelContent(recentMixItems)}</section>`;
    html += `<section class="recent-col" id="discoverRecentTracksPanel">${renderRecentTracksPanelContent()}</section>`;
    html += `</div>`;

    // Band 4: SoundCloud Chart
    if (state.discover.charts.length > 0) {
      html += `
        <section class="section">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(t("chartsTitle"))}</h2>
              <span class="section-meta">${escapeHtml(t("chartsSub"))}</span>
            </div>
          </div>
          ${renderTrackList(state.discover.charts.slice(0, 12), "discoverChartsList")}
        </section>
      `;
    }

    // Band 5+: Other Curated Horizontal Shelves
    otherSections.forEach((sec, sIdx) => {
      if (!sec.items || sec.items.length === 0) return;
      const bindId = sectionBindings.length;
      sectionBindings.push(sec.items);
      const shelfId = `shelfOther${sIdx}`;
      html += `
        <section class="section" data-bind-idx="${bindId}">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(sec.title)}</h2>
              <span class="section-meta">${sec.items.length}</span>
            </div>
            <div class="shelf-nav">
              <button class="icon-btn js-shelf-prev" data-shelf="${shelfId}" type="button">${CHEV_L}</button>
              <button class="icon-btn js-shelf-next" data-shelf="${shelfId}" type="button">${CHEV_R}</button>
            </div>
          </div>
          <div id="${shelfId}">
            ${renderPlaylistCardsMarkup(sec.items, "mix-shelf")}
          </div>
        </section>
      `;
    });

    html += "</div>";
    root.innerHTML = html;

    if (spotlightMix) {
      document.getElementById("btnSpotPlay").addEventListener("click", () => playPlaylistNow(spotlightMix));
      document.getElementById("btnSpotOpen").addEventListener("click", () => openPlaylist(spotlightMix));
      document.getElementById("btnSpotArt").addEventListener("click", () => openPlaylist(spotlightMix));
    }
    const goAll1 = document.getElementById("btnDiscoverAllMixes");
    if (goAll1) goAll1.addEventListener("click", () => navigateTo("mixes"));
    const goAll2 = document.getElementById("btnDiscoverShelfAllMixes");
    if (goAll2) goAll2.addEventListener("click", () => navigateTo("mixes"));

    root.querySelectorAll("[data-bind-idx]").forEach((el) => {
      bindPlaylistGridEvents(el, sectionBindings[Number(el.dataset.bindIdx)]);
    });

    root.querySelectorAll(".js-shelf-prev, .js-shelf-next").forEach((btn) => {
      btn.addEventListener("click", () => {
        const container = document.getElementById(btn.dataset.shelf);
        const shelf = container ? container.querySelector(".mix-shelf") : null;
        if (!shelf) return;
        const delta = Math.max(360, shelf.clientWidth * 0.72) * (btn.classList.contains("js-shelf-prev") ? -1 : 1);
        shelf.scrollBy({ left: delta, behavior: "smooth" });
      });
    });

    const allHist = document.getElementById("btnAllRecentTracks");
    if (allHist) allHist.addEventListener("click", () => navigateTo("history"));
    bindTrackListEvents(document.getElementById("discoverRecentTracksList"), recentTracksSlice, { kind: "history", id: 0, urn: "", title: t("history"), permalinkUrl: "" });
    bindTrackListEvents(document.getElementById("discoverChartsList"), state.discover.charts.slice(0, 12), { kind: "chart", id: 0, urn: "", title: t("chartsTitle"), permalinkUrl: "" });
  }

  function renderMixesView(root) {
    if (state.discover.loading) {
      root.innerHTML = `<div class="main-inner"><div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(8)}</div></div>`;
      return;
    }

    const hub = getMixHubCollections();
    const { otherSections, recentMixItems, dailyDrops, personalMixes } = hub;
    const sectionBindings = [];

    let html = '<div class="main-inner">';
    html += `
      <div class="page-header">
        <div class="page-header-meta">
          <h1 class="page-title">${escapeHtml(t("mixesTitle"))}</h1>
          <span class="section-meta">${escapeHtml(t("mixesSub"))}</span>
        </div>
        <div class="page-actions">
          <button class="btn-accent" id="btnMixesGoLab" type="button">${escapeHtml(t("mixLabNav"))}</button>
        </div>
      </div>
    `;

    if (dailyDrops.length === 0 && personalMixes.length === 0 && recentMixItems.length === 0) {
      html += renderStudioEmpty(
        "playlists",
        t("mixesTitle"),
        t("mixesSignInHint"),
        `${!state.user ? `<button class="btn-primary js-auth-btn" type="button">${escapeHtml(t("signInFull"))}</button>` : ""}
         <button class="btn-accent" id="btnEmptyMixLab" type="button">${escapeHtml(t("mixLabNav"))}</button>`
      );
    }

    if (dailyDrops.length > 0) {
      const bindId = sectionBindings.length;
      sectionBindings.push(dailyDrops);
      html += `
        <section class="section" data-bind-idx="${bindId}">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(t("dailyDropsSection"))}</h2>
              <span class="section-meta">${dailyDrops.length}</span>
            </div>
          </div>
          ${renderPlaylistCardsMarkup(dailyDrops, "card-grid")}
        </section>
      `;
    }

    if (personalMixes.length > 0) {
      const bindId = sectionBindings.length;
      sectionBindings.push(personalMixes);
      html += `
        <section class="section" data-bind-idx="${bindId}">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(t("yourMixesSection"))}</h2>
              <span class="section-meta">${personalMixes.length}</span>
            </div>
          </div>
          ${renderPlaylistCardsMarkup(personalMixes, "card-grid")}
        </section>
      `;
    }

    if (recentMixItems.length > 0) {
      const bindId = sectionBindings.length;
      sectionBindings.push(recentMixItems);
      html += `
        <section class="section" data-bind-idx="${bindId}">
          <div class="section-head">
            <div class="section-head-left">
              <h2 class="section-title">${escapeHtml(t("recentMixesTitle"))}</h2>
              <span class="section-meta">${recentMixItems.length}</span>
            </div>
          </div>
          ${renderPlaylistCardsMarkup(recentMixItems, "card-grid")}
        </section>
      `;
    }

    if (otherSections.length > 0) {
      otherSections.forEach((sec) => {
        if (!sec.items || sec.items.length === 0) return;
        const bindId = sectionBindings.length;
        sectionBindings.push(sec.items);
        html += `
          <section class="section" data-bind-idx="${bindId}">
            <div class="section-head">
              <div class="section-head-left">
                <h2 class="section-title">${escapeHtml(sec.title)}</h2>
                <span class="section-meta">${sec.items.length}</span>
              </div>
            </div>
            ${renderPlaylistCardsMarkup(sec.items, "card-grid")}
          </section>
        `;
      });
    }

    html += "</div>";
    root.innerHTML = html;
    bindAuthPrompt(root);
    const goLab = document.getElementById("btnMixesGoLab");
    if (goLab) goLab.addEventListener("click", () => navigateTo("mixlab"));
    const emptyLab = document.getElementById("btnEmptyMixLab");
    if (emptyLab) emptyLab.addEventListener("click", () => navigateTo("mixlab"));
    root.querySelectorAll("[data-bind-idx]").forEach((el) => {
      bindPlaylistGridEvents(el, sectionBindings[Number(el.dataset.bindIdx)]);
    });
  }

  function formatEpochShort(sec) {
    if (!sec) return "";
    const d = new Date(Number(sec) * 1000);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(state.lang === "ru" ? "ru-RU" : "en-US", { month: "short", day: "numeric" });
  }

  function renderMixLabView(root) {
    const ml = state.mixLab;
    const saved = ml.savedMixes || [];
    const hist = ml.mixHistory || [];
    const savedIdSet = new Set(saved.map((x) => x.id));
    let activeMix = ml.activeMix;
    if (activeMix && savedIdSet.has(activeMix.id)) {
      activeMix = { ...activeMix, saved: true };
    } else if (activeMix) {
      activeMix = { ...activeMix, saved: false };
    }

    const recentQuick = [];
    const seenQuickIds = new Set();
    [...(state.history.tracks || []), ...(state.likes.tracks || [])].forEach((tr) => {
      if (tr && tr.id && !seenQuickIds.has(tr.id) && recentQuick.length < 8) {
        seenQuickIds.add(tr.id);
        recentQuick.push(tr);
      }
    });
    const seedIds = new Set((ml.seeds || []).map((s) => s.id));

    let html = '<div class="main-inner">';
    html += `
      <div class="page-header">
        <div class="page-header-meta">
          <h1 class="page-title">${escapeHtml(t("mixLabTitle"))}</h1>
        </div>
      </div>
      <p class="page-sub mixlab-lead">${escapeHtml(t("mixLabSub"))}</p>

      <section class="mixlab-builder">
        <form class="mixlab-search-row" id="mixLabForm">
          <div class="mixlab-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input id="mixLabQueryInput" class="mixlab-query-input" type="search" autocomplete="off" spellcheck="false" value="${escapeHtml(ml.query || "")}" placeholder="${escapeHtml(t("mixLabPlaceholder"))}" />
          </div>
          <button class="btn-accent" id="btnMixLabBuild" type="submit" ${ml.loading ? "disabled" : ""}>${escapeHtml(t("mixLabBuildBtn"))}</button>
          <button class="btn-secondary" id="btnMixLabFind" type="button" ${ml.candidatesLoading ? "disabled" : ""}>${escapeHtml(t("mixLabPickBtn"))}</button>
          ${state.nowPlaying ? `<button class="btn-ghost" id="btnMixLabUseNow" type="button" title="${escapeHtml(state.nowPlaying.title)}">${escapeHtml(t("mixLabUseNowBtn"))}</button>` : ""}
        </form>
    `;

    if (ml.seeds && ml.seeds.length > 0) {
      html += `
        <div class="mixlab-seeds-bar">
          <span class="mixlab-seeds-label">${escapeHtml(t("mixLabSeedsLabel"))} <span class="mono-count">${ml.seeds.length}/12</span></span>
          <div class="mixlab-seeds-list">
            ${ml.seeds.map((s) => `
              <span class="seed-chip">
                ${s.artworkUrl ? `<img class="seed-chip-art" src="${escapeHtml(s.artworkUrl)}" alt="" referrerpolicy="no-referrer" />` : ""}
                <span class="seed-chip-text">${escapeHtml(s.title)}</span>
                <button class="seed-chip-rm" data-rm-seed="${s.id}" type="button" aria-label="Remove">×</button>
              </span>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (ml.candidatesLoading) {
      html += `<div class="mixlab-candidates">${renderTrackSkeletons(3)}</div>`;
    } else if (ml.candidates && ml.candidates.length > 0) {
      html += `
        <div class="mixlab-candidates">
          <div class="mixlab-cand-head">
            <span class="mixlab-cand-title">${escapeHtml(t("mixLabCandidatesTitle"))}</span>
            <button class="btn-ghost btn-compact" id="btnMixLabHideCand" type="button">×</button>
          </div>
          <div class="mixlab-cand-list">
            ${ml.candidates.slice(0, 8).map((c, idx) => {
              const inSeeds = seedIds.has(c.id);
              return `
                <div class="mixlab-cand-row">
                  <div class="mixlab-cand-art">${PLACEHOLDER_DISC}${imgTag(c.artworkUrl, "track-thumb")}</div>
                  <div class="mixlab-cand-info">
                    <div class="mixlab-cand-name">${escapeHtml(c.title)}</div>
                    <div class="mixlab-cand-sub">${escapeHtml(c.artistName)} · ${formatCompactNumber(c.playbackCount)}</div>
                  </div>
                  <div class="mixlab-cand-btns">
                    <button class="btn-secondary btn-compact ${inSeeds ? "is-selected" : ""}" data-add-cand="${idx}" type="button">${escapeHtml(inSeeds ? t("mixLabInSeeds") : t("mixLabAddSeed"))}</button>
                    <button class="btn-accent btn-compact" data-build-cand="${idx}" type="button">${escapeHtml(t("mixLabInstantBuild"))}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (recentQuick.length > 0 && (!ml.candidates || ml.candidates.length === 0)) {
      html += `
        <div class="mixlab-quick-row">
          <span class="mixlab-quick-label">${escapeHtml(t("mixLabQuickSeedsLabel"))}</span>
          <div class="genre-pill-row">
            ${recentQuick.map((rt, idx) => `<button class="genre-pill ${seedIds.has(rt.id) ? "active" : ""}" data-quick-seed="${idx}" type="button">${seedIds.has(rt.id) ? "✓ " : "+ "}${escapeHtml(rt.title)}</button>`).join("")}
          </div>
        </div>
      `;
    }

    html += `</section>`;

    // Two-column Split: Left Deck (Active Custom Mix) + Right Rail (Saved & History)
    html += `<div class="mixlab-split">`;
    html += `<div class="mixlab-stage">`;
    if (ml.loading) {
      html += `<div class="mixlab-loading-note">${escapeHtml(t("mixLabGenerating"))}</div>`;
      html += renderTrackSkeletons(8);
    } else if (activeMix && activeMix.tracks && activeMix.tracks.length > 0) {
      const seedText = (activeMix.seeds || []).map((s) => s.title).filter(Boolean).join(", ");
      const dateStr = formatEpochShort(activeMix.createdAtSec);
      const extraMeta = [seedText ? `${t("mixLabSeedPrefix")} ${seedText}` : "", dateStr].filter(Boolean).join(" · ");
      const isSaved = Boolean(activeMix.saved);
      html += renderCollectionHero({
        title: activeMix.title,
        kicker: t("mixLabNav"),
        tracks: activeMix.tracks,
        fallbackKind: "playlists",
        extraMeta,
        actionHtml: `
          <button class="btn-accent" id="btnMixLabPlayAll" type="button">${PLAY_SVG}<span>${escapeHtml(t("playAll"))}</span></button>
          <button class="btn-secondary" id="btnMixLabRebuild" type="button" ${ml.loading ? "disabled" : ""}>${escapeHtml(t("mixLabRegenBtn"))}</button>
          <button class="btn-secondary" id="btnMixLabShuffle" type="button">${escapeHtml(t("shufflePlay"))}</button>
          <button class="btn-secondary ${isSaved ? "is-saved" : ""}" id="btnMixLabSaveToggle" type="button">${escapeHtml(isSaved ? t("mixLabSavedActiveBtn") : t("mixLabSaveBtn"))}</button>
        `,
      });
      html += renderTrackList(activeMix.tracks, "mixLabTrackList");
    } else {
      html += renderStudioEmpty("wave", t("mixLabEmptyTitle"), t("mixLabEmptyDesc"));
    }
    html += `</div>`;

    const railList = ml.railTab === "history" ? hist : saved;
    html += `
      <aside class="mixlab-rail">
        <div class="mixlab-rail-head">
          <div class="now-tabs">
            <button class="now-tab-btn ${ml.railTab !== "history" ? "active" : ""}" data-rail-tab="saved" type="button">${escapeHtml(t("mixLabSavedTab"))} <span class="tab-badge">${saved.length}</span></button>
            <button class="now-tab-btn ${ml.railTab === "history" ? "active" : ""}" data-rail-tab="history" type="button">${escapeHtml(t("mixLabHistoryTab"))} <span class="tab-badge">${hist.length}</span></button>
          </div>
          ${ml.railTab === "history" && hist.length > 0 ? `<button class="btn-ghost btn-compact" id="btnClearMixHistory" type="button">${escapeHtml(t("clear"))}</button>` : ""}
        </div>
        <div class="mixlab-rail-list">
    `;

    if (railList.length === 0) {
      html += `<p class="panel-empty-hint">${escapeHtml(ml.railTab === "history" ? t("mixLabHistoryEmpty") : t("mixLabSavedEmpty"))}</p>`;
    } else {
      railList.forEach((m, idx) => {
        const isCurrent = activeMix && activeMix.id === m.id;
        const seedLabel = (m.seeds || []).map((s) => s.title).filter(Boolean).join(", ") || m.query || "";
        const dateLabel = formatEpochShort(m.createdAtSec);
        const totalMs = (m.tracks || []).reduce((acc, x) => acc + (Number(x.durationMs) || 0), 0);
        const isSavedItem = savedIdSet.has(m.id);
        html += `
          <div class="mix-saved-card ${isCurrent ? "active" : ""}" data-open-mix="${escapeHtml(m.id)}" role="button" tabindex="0">
            <div class="mix-saved-thumb">${renderMosaicCover(m.tracks, "playlists")}</div>
            <div class="mix-saved-info">
              <div class="mix-saved-title">${escapeHtml(m.title)}</div>
              <div class="mix-saved-sub">${escapeHtml(seedLabel ? `${t("mixLabSeedPrefix")} ${seedLabel}` : formatTrackCount((m.tracks || []).length))}</div>
              <div class="mix-saved-meta">${escapeHtml(formatTrackCount((m.tracks || []).length))}${totalMs > 0 ? ` · ${escapeHtml(formatDurationVerbose(totalMs))}` : ""}${dateLabel ? ` · ${escapeHtml(dateLabel)}` : ""}</div>
            </div>
            <div class="mix-saved-actions">
              <button class="icon-btn" data-play-cmix="${escapeHtml(m.id)}" type="button" title="${escapeHtml(t("playAll"))}">${PLAY_SVG}</button>
              <button class="icon-btn ${isSavedItem ? "active" : ""}" data-bm-cmix="${escapeHtml(m.id)}" type="button" title="${escapeHtml(isSavedItem ? t("mixLabDeleteSaved") : t("mixLabSaveBtn"))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="${isSavedItem ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              </button>
              <button class="icon-btn" data-del-cmix="${escapeHtml(m.id)}" data-del-mode="${ml.railTab === "history" ? "history" : "saved"}" type="button" title="×">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        `;
      });
    }

    html += `</div></aside></div></div>`;
    root.innerHTML = html;

    const queryInp = document.getElementById("mixLabQueryInput");
    if (queryInp) {
      queryInp.addEventListener("input", (e) => {
        state.mixLab.query = e.target.value;
      });
    }
    const form = document.getElementById("mixLabForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = (state.mixLab.query || "").trim();
        const seedIds = (state.mixLab.seeds || []).map((s) => s.id).filter(Boolean);
        if (!q && seedIds.length === 0) return;
        state.mixLab.loading = true;
        state.mixLab.candidates = [];
        renderMain();
        send("generateCustomMix", { query: q, seedTrackIds: seedIds, title: "", autoPlay: false });
      });
    }
    const findBtn = document.getElementById("btnMixLabFind");
    if (findBtn) {
      findBtn.addEventListener("click", () => {
        const q = (state.mixLab.query || "").trim();
        if (!q) {
          if (queryInp) queryInp.focus();
          return;
        }
        state.mixLab.candidatesLoading = true;
        renderMain();
        send("searchMixCandidates", { query: q });
      });
    }
    const useNowBtn = document.getElementById("btnMixLabUseNow");
    if (useNowBtn && state.nowPlaying) {
      useNowBtn.addEventListener("click", () => {
        if (!state.mixLab.seeds.some((s) => s.id === state.nowPlaying.id)) {
          state.mixLab.seeds = [...state.mixLab.seeds.slice(0, 11), state.nowPlaying];
        }
        renderMain();
      });
    }
    root.querySelectorAll("[data-rm-seed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = Number(btn.dataset.rmSeed);
        state.mixLab.seeds = (state.mixLab.seeds || []).filter((s) => s.id !== sid);
        renderMain();
      });
    });
    const hideCandBtn = document.getElementById("btnMixLabHideCand");
    if (hideCandBtn) {
      hideCandBtn.addEventListener("click", () => {
        state.mixLab.candidates = [];
        renderMain();
      });
    }
    root.querySelectorAll("[data-add-cand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tr = state.mixLab.candidates[Number(btn.dataset.addCand)];
        if (!tr) return;
        const exists = state.mixLab.seeds.some((s) => s.id === tr.id);
        if (exists) {
          state.mixLab.seeds = state.mixLab.seeds.filter((s) => s.id !== tr.id);
        } else {
          state.mixLab.seeds = [...state.mixLab.seeds.slice(0, 11), tr];
        }
        renderMain();
      });
    });
    root.querySelectorAll("[data-build-cand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tr = state.mixLab.candidates[Number(btn.dataset.buildCand)];
        if (tr) startSeedMixFromTrack(tr);
      });
    });
    root.querySelectorAll("[data-quick-seed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tr = recentQuick[Number(btn.dataset.quickSeed)];
        if (!tr) return;
        const exists = state.mixLab.seeds.some((s) => s.id === tr.id);
        if (exists) {
          state.mixLab.seeds = state.mixLab.seeds.filter((s) => s.id !== tr.id);
        } else {
          state.mixLab.seeds = [...state.mixLab.seeds.slice(0, 11), tr];
        }
        renderMain();
      });
    });

    if (activeMix && activeMix.tracks && activeMix.tracks.length > 0) {
      const mixCtx = { kind: "mix", id: 0, urn: `local:custom_mix:${activeMix.id}`, title: activeMix.title, permalinkUrl: "" };
      const playAllBtn = document.getElementById("btnMixLabPlayAll");
      if (playAllBtn) {
        playAllBtn.addEventListener("click", () => send("playCustomMix", { id: activeMix.id, startIndex: 0, shuffle: false }));
      }
      const rebuildBtn = document.getElementById("btnMixLabRebuild");
      if (rebuildBtn) {
        rebuildBtn.addEventListener("click", () => {
          const seedList = (activeMix.seeds && activeMix.seeds.length > 0) ? activeMix.seeds : (state.mixLab.seeds || []);
          const seedIdsList = seedList.map((s) => s.id).filter(Boolean);
          const seedIdSet = new Set(seedIdsList);
          const excludeIds = (activeMix.tracks || [])
            .map((x) => x.id)
            .filter((id) => id > 0 && !seedIdSet.has(id));
          state.mixLab.seeds = [...seedList];
          state.mixLab.query = activeMix.query || activeMix.title || "";
          state.mixLab.loading = true;
          state.mixLab.candidates = [];
          renderMain();
          send("generateCustomMix", {
            query: state.mixLab.query,
            seedTrackIds: seedIdsList,
            excludeTrackIds: excludeIds,
            rebuild: true,
            title: activeMix.title || "",
            autoPlay: false,
          });
        });
      }
      const shufBtn = document.getElementById("btnMixLabShuffle");
      if (shufBtn) {
        shufBtn.addEventListener("click", () => {
          const rnd = Math.floor(Math.random() * activeMix.tracks.length);
          send("playCustomMix", { id: activeMix.id, startIndex: rnd, shuffle: true });
        });
      }
      const saveBtn = document.getElementById("btnMixLabSaveToggle");
      if (saveBtn) {
        saveBtn.addEventListener("click", () => {
          if (savedIdSet.has(activeMix.id)) {
            send("deleteSavedCustomMix", { id: activeMix.id });
          } else {
            send("saveCustomMix", { id: activeMix.id, title: activeMix.title });
          }
        });
      }
      bindTrackListEvents(document.getElementById("mixLabTrackList"), activeMix.tracks, mixCtx);
    }

    root.querySelectorAll("[data-rail-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mixLab.railTab = btn.dataset.railTab;
        renderMain();
      });
    });
    const clrMixHist = document.getElementById("btnClearMixHistory");
    if (clrMixHist) {
      clrMixHist.addEventListener("click", () => send("clearCustomMixHistory"));
    }
    root.querySelectorAll("[data-open-mix]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        const mid = card.dataset.openMix;
        const found = saved.find((x) => x.id === mid) || hist.find((x) => x.id === mid);
        if (found) {
          state.mixLab.activeMix = found;
          renderMain();
        }
      });
    });
    root.querySelectorAll("[data-play-cmix]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        send("playCustomMix", { id: btn.dataset.playCmix, startIndex: 0, shuffle: false });
      });
    });
    root.querySelectorAll("[data-bm-cmix]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mid = btn.dataset.bmCmix;
        if (savedIdSet.has(mid)) {
          send("deleteSavedCustomMix", { id: mid });
        } else {
          send("saveCustomMix", { id: mid, title: "" });
        }
      });
    });
    root.querySelectorAll("[data-del-cmix]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mid = btn.dataset.delCmix;
        if (btn.dataset.delMode === "history") {
          send("deleteCustomMixHistory", { id: mid });
        } else {
          send("deleteSavedCustomMix", { id: mid });
        }
      });
    });
  }

  function renderMain() {
    const root = document.getElementById("mainView");
    clearPageAmbient();

    if (state.view === "discover") {
      renderDiscoverView(root);
      return;
    }

    if (state.view === "mixes") {
      renderMixesView(root);
      return;
    }

    if (state.view === "mixlab") {
      renderMixLabView(root);
      return;
    }

    let html = '<div class="main-inner">';

    if (state.view === "now") {
      const tr = state.nowPlaying;
      if (!tr) {
        html += `<div class="page-header"><h1 class="page-title">${escapeHtml(t("nowPlayingNav"))}</h1></div>`;
        html += renderStudioEmpty(
          "now",
          t("nothingPlaying"),
          t("emptyNowPlaying"),
          `<button class="btn-accent" id="btnEmptyNowWave" type="button">${PLAY_SVG}<span>${escapeHtml(t("openWaveBtn"))}</span></button>
           <button class="btn-secondary" id="btnEmptyNowDiscover" type="button">${escapeHtml(t("openDiscoverBtn"))}</button>`
        );
        html += `</div>`;
        root.innerHTML = html;
        const ew = document.getElementById("btnEmptyNowWave");
        if (ew) ew.addEventListener("click", () => { state.streamTab = "wave"; navigateTo("stream"); });
        const ed = document.getElementById("btnEmptyNowDiscover");
        if (ed) ed.addEventListener("click", () => navigateTo("discover"));
        return;
      }
      const durMs = Math.max(1, Number(tr.durationMs || 0));
      const tags = parseTagList(tr.tagList);
      const createdDate = formatShortDate(tr.createdAt);
      const descText = (tr.description || "").trim();
      const commentsObj = state.comments.trackId === tr.id ? state.comments : { items: [], nextHref: "", loading: false, error: "" };
      const comments = commentsObj.items || [];
      const pinnedComments = comments.filter((c) => Number(c.timestampMs || 0) >= 0).slice(0, 48);
      const commentCountLabel = tr.commentCount > 0 ? tr.commentCount : comments.length;
      const tab = state.nowTab === "comments" ? "comments" : "related";
      const curPosMs = Math.max(0, Math.round((state.progress.positionSec || 0) * 1000));

      html += `
        <div class="now-stage">
          <div class="now-ambient-bg" aria-hidden="true"><canvas id="nowAmbientCanvas" class="now-ambient-canvas is-empty" width="64" height="36"></canvas></div>
          <div class="now-studio-grid">
            <div class="now-deck-card">
              <div class="now-deck-cover">
                ${PLACEHOLDER_DISC}
                ${imgTag(tr.artworkUrl, "detail-cover")}
              </div>
              <div class="now-deck-meta">
                <div class="detail-kind">${escapeHtml(t("trackLabel"))}${tr.genre ? " · " + escapeHtml(tr.genre) : ""}</div>
                <h1 class="detail-title now-title" id="nowTrackTitle" title="${escapeHtml(tr.title)}">${escapeHtml(tr.title)}</h1>
                <div class="detail-meta now-artist-row">
                  <button class="track-artist-btn now-artist-btn" id="btnNowArtist" type="button">${escapeHtml(tr.artistName)}</button>
                  ${tr.artistId > 0 ? `<button class="btn-follow-mini ${isArtistFollowed(tr.artistId) ? "active" : ""}" id="btnNowFollow" data-follow-artist="${tr.artistId}" type="button">${escapeHtml(isArtistFollowed(tr.artistId) ? t("followingArtist") : t("follow"))}</button>` : ""}
                </div>
                ${state.playbackContext && state.playbackContext.title ? `<div class="now-context-hint">${escapeHtml(t("fromContextPrefix"))} ${escapeHtml(state.playbackContext.title)}</div>` : ""}
              </div>
              <div class="now-hero-stats">
                <span>${formatNumber(tr.playbackCount)} ${escapeHtml(t("playsWord"))}</span>
                <span>${formatNumber(tr.likesCount)} ${escapeHtml(t("likes").toLowerCase())}</span>
                <span>${formatTime((tr.durationMs || 0) / 1000)}</span>
              </div>
              <div class="detail-actions">
                <button class="btn-accent" id="btnNowStation" type="button">${escapeHtml(t("station"))}</button>
                <button class="btn-secondary ${tr.liked ? "active" : ""} ${state.pendingLikes.has(tr.id) ? "is-pending" : ""}" id="btnNowLike" type="button">${escapeHtml(tr.liked ? t("liked") : t("like"))}</button>
              </div>
              <button class="btn-secondary btn-compact now-seed-btn" id="btnNowMixLab" type="button">${escapeHtml(t("mixLabSeedAction"))}</button>
              <div class="deck-mini-actions">
                ${state.user ? `<button class="icon-btn deck-tool-btn" id="btnNowAddPl" type="button" title="${escapeHtml(t("addToPlaylist"))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>` : ""}
                <button class="icon-btn deck-tool-btn ${isTrackReposted(tr) ? "active" : ""}" id="btnNowRepost" type="button" title="${escapeHtml(isTrackReposted(tr) ? t("repostedBtn") : t("repostBtn"))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                </button>
                <button class="icon-btn deck-tool-btn ${tr.offlineCached ? "active" : ""}" id="btnNowOffline" type="button" title="${escapeHtml(tr.offlineCached ? t("offlineSavedBtn") : t("offlineSaveBtn"))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </button>
                <button class="icon-btn deck-tool-btn" id="btnNowExport" type="button" title="${escapeHtml(t("exportBtn"))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </button>
                <button class="icon-btn deck-tool-btn btn-dislike ${state.dislikedTracks.has(tr.id) ? "active" : ""}" id="btnNowDislike" type="button" title="${escapeHtml(t("dislikeTrack"))}">
                  ${dislikeHeartSvg(16)}
                </button>
                ${tr.permalinkUrl ? `<button class="icon-btn deck-tool-btn" id="btnNowCopyLink" type="button" title="${escapeHtml(t("copyLink"))}">${LINK_SVG}</button>` : ""}
                ${tr.permalinkUrl ? `<button class="icon-btn deck-tool-btn" id="btnNowExt" type="button" title="${escapeHtml(t("openInBrowser"))}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></button>` : ""}
              </div>
            </div>

          <div class="now-main-col">
            <section class="now-spectrum-panel">
              <div class="section-head">
                <div class="section-head-left">
                  <h2 class="section-title">${escapeHtml(t("spectrumTitle"))}</h2>
                  <span class="section-meta" id="nowSpectrumBandBadge">${state.spectrumCount || 24}-band</span>
                </div>
                <button class="spectrum-chain-btn ${isDspModified() ? "active" : ""}" id="nowSpectrumChainBtn" type="button">${escapeHtml(getDspChainSummary())}</button>
              </div>
              <div class="spectrum-stage">
                <canvas id="nowSpectrumCanvas" height="132"></canvas>
                <div class="spectrum-axis">
                  <span>42 Hz</span>
                  <span>125 Hz</span>
                  <span>500 Hz</span>
                  <span>2 kHz</span>
                  <span>8 kHz</span>
                  <span>16 kHz</span>
                </div>
                ${pinnedComments.length > 0 ? `
                <div class="comment-timeline-pins" id="nowCommentPins">
                  ${pinnedComments.map((c) => {
                    const pct = Math.min(99, Math.max(1, (Number(c.timestampMs || 0) / durMs) * 100));
                    return `<button class="comment-pin" data-ts-ms="${c.timestampMs}" style="left:${pct.toFixed(2)}%" type="button" title="${escapeHtml(`${formatTime((c.timestampMs || 0) / 1000)} · ${c.username}: ${c.body}`)}"></button>`;
                  }).join("")}
                </div>` : ""}
              </div>
            </section>

            ${(descText || tags.length > 0) ? `
            <section class="now-desc-panel">
              <div class="section-head">
                <div class="section-head-left">
                  <h2 class="section-title">${escapeHtml(t("trackDescTitle"))}</h2>
                  ${createdDate ? `<span class="section-meta">${escapeHtml(createdDate)}</span>` : ""}
                </div>
              </div>
              ${descText
                ? `<p class="now-desc-text${state.descExpanded ? "" : " is-clamped"}" id="nowDescText">${formatRichTextHtml(descText)}</p>
                   <button class="btn-desc-toggle hidden" id="btnToggleDesc" type="button">${escapeHtml(state.descExpanded ? t("showLess") : t("readMore"))}</button>`
                : ""}
              ${tags.length > 0
                ? `<div class="now-tags-row">${tags.map((tg) => `<span class="now-tag-chip">#${escapeHtml(tg)}</span>`).join("")}</div>`
                : ""}
            </section>
            ` : ""}

            <section class="now-list-section">
              <div class="now-tab-head">
                <div class="now-tabs">
                  <button class="now-tab-btn ${tab === "related" ? "active" : ""}" data-now-tab="related" type="button">
                    ${escapeHtml(t("relatedTab"))} <span class="mono-count">${state.related.tracks.length}</span>
                  </button>
                  <button class="now-tab-btn ${tab === "comments" ? "active" : ""}" data-now-tab="comments" type="button">
                    ${escapeHtml(t("commentsTab"))} <span class="mono-count">${formatNumber(commentCountLabel)}</span>
                  </button>
                </div>
                ${tab === "related" && state.related.tracks.length > 0
                  ? `<button class="btn-ghost btn-compact" id="btnPlayRelatedMix" type="button">${escapeHtml(t("playMix"))}</button>`
                  : ""}
              </div>
              ${tab === "related"
                ? (state.related.loading
                    ? renderTrackSkeletons(6)
                    : (state.related.tracks.length > 0
                        ? renderTrackList(state.related.tracks, "nowRelatedList")
                        : `<p class="panel-empty-hint">${escapeHtml(t("noResults"))}</p>`))
                : `
                  ${state.user ? `
                    <form class="comment-compose" id="commentComposeForm">
                      <input id="commentComposeInput" class="text-input" type="text" maxlength="500" autocomplete="off" placeholder="${escapeHtml(t("commentPlaceholder"))}" />
                      <button class="btn-primary btn-compact" id="btnSubmitComment" type="submit">${escapeHtml(t("commentPostBtn"))} · <span id="commentLiveTimecode" class="mono-count">${formatTime(curPosMs / 1000)}</span></button>
                    </form>
                  ` : `<div class="field-hint" style="margin-bottom:12px">${escapeHtml(t("commentSignInHint"))}</div>`}
                  ${commentsObj.loading && comments.length === 0
                    ? `<div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(2)}</div>`
                    : (commentsObj.error && comments.length === 0
                        ? `<p class="panel-empty-hint">${escapeHtml(t("commentsError"))}</p>`
                        : (comments.length === 0
                            ? `<p class="panel-empty-hint">${escapeHtml(t("emptyComments"))}</p>`
                            : `<div class="comment-list" id="nowCommentList">
                                ${comments.map((c) => {
                                  const initials = escapeHtml((c.username || "SC").slice(0, 2).toUpperCase());
                                  const cDate = formatShortDate(c.createdAt);
                                  const hasTs = Number.isFinite(c.timestampMs) && c.timestampMs >= 0;
                                  const isOwnComment = Boolean(state.user && c.userId === state.user.id && c.id > 0);
                                  return `
                                    <div class="comment-item">
                                      <div class="comment-avatar-wrap">
                                        <span>${initials}</span>
                                        ${imgTag(c.avatarUrl, "comment-avatar")}
                                      </div>
                                      <div class="comment-body-col">
                                        <div class="comment-head">
                                          <div class="comment-head-left">
                                            <button class="comment-author-btn" data-comment-artist="${c.userId}" type="button">${escapeHtml(c.username || "SoundCloud")}</button>
                                            ${hasTs ? `<button class="comment-time-chip" data-seek-ms="${c.timestampMs}" type="button">${formatTime(c.timestampMs / 1000)}</button>` : ""}
                                          </div>
                                          ${cDate ? `<span class="comment-date">${escapeHtml(cDate)}</span>` : ""}
                                          ${isOwnComment ? `<button class="comment-del-btn" data-comment-del="${c.id}" type="button">${escapeHtml(t("deleteComment"))}</button>` : ""}
                                        </div>
                                        <p class="comment-text">${escapeHtml(c.body)}</p>
                                      </div>
                                    </div>
                                  `;
                                }).join("")}
                              </div>
                              ${commentsObj.nextHref ? `<div class="load-more-row"><button class="btn-secondary btn-compact" id="btnLoadMoreComments" type="button">${escapeHtml(t("loadMore"))}</button></div>` : ""}`))}
                `}
            </section>
          </div>
        </div>
        </div>
      </div>`;
      root.innerHTML = html;
      document.getElementById("btnNowArtist").addEventListener("click", () => openArtist(tr.artistId));
      const nowFollowBtn = document.getElementById("btnNowFollow");
      if (nowFollowBtn) {
        nowFollowBtn.addEventListener("click", () => {
          send("toggleFollow", { artistId: tr.artistId, follow: !isArtistFollowed(tr.artistId) });
        });
      }
      document.getElementById("btnNowStation").addEventListener("click", () => send("startStation", { trackId: tr.id }));
      const nowMixLabBtn = document.getElementById("btnNowMixLab");
      if (nowMixLabBtn) nowMixLabBtn.addEventListener("click", () => startSeedMixFromTrack(tr));
      document.getElementById("btnNowLike").addEventListener("click", () => requestToggleLike(tr.id, !tr.liked));
      const nowAddPlBtn = document.getElementById("btnNowAddPl");
      if (nowAddPlBtn) {
        nowAddPlBtn.addEventListener("click", () => openPlaylistModal(tr));
      }
      const nowRepostBtn = document.getElementById("btnNowRepost");
      if (nowRepostBtn) {
        nowRepostBtn.addEventListener("click", () => {
          send("toggleRepost", { trackId: tr.id, repost: !isTrackReposted(tr) });
        });
      }
      const nowOfflineBtn = document.getElementById("btnNowOffline");
      if (nowOfflineBtn) {
        nowOfflineBtn.addEventListener("click", () => {
          if (tr.offlineCached) send("removeOffline", { trackId: tr.id });
          else send("saveOffline", { trackId: tr.id });
        });
      }
      const nowExportBtn = document.getElementById("btnNowExport");
      if (nowExportBtn) {
        nowExportBtn.addEventListener("click", () => send("exportTrack", { trackId: tr.id }));
      }
      const nowDislikeBtn = document.getElementById("btnNowDislike");
      if (nowDislikeBtn) {
        nowDislikeBtn.addEventListener("click", () => {
          const nextDisliked = !state.dislikedTracks.has(tr.id);
          send("dislikeTrack", { trackId: tr.id, disliked: nextDisliked });
        });
      }
      const copyBtn = document.getElementById("btnNowCopyLink");
      if (copyBtn) copyBtn.addEventListener("click", () => copyTrackLink(tr));
      const ext = document.getElementById("btnNowExt");
      if (ext) ext.addEventListener("click", () => send("openExternal", { url: tr.permalinkUrl }));
      document.getElementById("nowSpectrumChainBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("dspPopover").classList.toggle("hidden");
      });
      const descEl = document.getElementById("nowDescText");
      const toggleDescBtn = document.getElementById("btnToggleDesc");
      if (descEl) {
        descEl.querySelectorAll("[data-ext-url]").forEach((lnk) => {
          lnk.addEventListener("click", () => send("openExternal", { url: lnk.dataset.extUrl }));
        });
        if (toggleDescBtn) {
          const updateDescClampUi = () => {
            if (state.descExpanded) {
              toggleDescBtn.classList.remove("hidden");
              toggleDescBtn.textContent = t("showLess");
            } else {
              const needsClamp = descEl.scrollHeight > descEl.clientHeight + 2;
              toggleDescBtn.classList.toggle("hidden", !needsClamp);
              toggleDescBtn.textContent = t("readMore");
            }
          };
          updateDescClampUi();
          requestAnimationFrame(updateDescClampUi);
          toggleDescBtn.addEventListener("click", () => {
            state.descExpanded = !state.descExpanded;
            descEl.classList.toggle("is-clamped", !state.descExpanded);
            toggleDescBtn.textContent = state.descExpanded ? t("showLess") : t("readMore");
          });
        }
      }
      const mixBtn = document.getElementById("btnPlayRelatedMix");
      if (mixBtn) {
        mixBtn.addEventListener("click", () => {
          playTracks(state.related.tracks, 0, {
            kind: "station",
            id: tr.id,
            urn: "",
            title: tr.title,
            permalinkUrl: tr.permalinkUrl || "",
          });
        });
      }
      root.querySelectorAll("[data-now-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.nowTab = btn.dataset.nowTab;
          if (state.nowTab === "comments" && state.comments.trackId !== tr.id) {
            state.comments = { trackId: tr.id, items: [], nextHref: "", loading: true, error: "" };
            send("loadComments", { trackId: tr.id });
          }
          renderMain();
        });
      });
      root.querySelectorAll(".comment-pin[data-ts-ms]").forEach((pin) => {
        pin.addEventListener("click", () => {
          send("seek", { seconds: Math.max(0, Number(pin.dataset.tsMs || 0) / 1000) });
          if (state.nowTab !== "comments") {
            state.nowTab = "comments";
            renderMain();
          }
        });
      });
      root.querySelectorAll("[data-comment-artist]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const uid = Number(btn.dataset.commentArtist);
          if (uid > 0) openArtist(uid);
        });
      });
      root.querySelectorAll("[data-seek-ms]").forEach((btn) => {
        btn.addEventListener("click", () => send("seek", { seconds: Math.max(0, Number(btn.dataset.seekMs || 0) / 1000) }));
      });
      root.querySelectorAll("[data-comment-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = Number(btn.dataset.commentDel);
          if (cid > 0) send("deleteComment", { trackId: tr.id, commentId: cid });
        });
      });
      const moreComments = document.getElementById("btnLoadMoreComments");
      if (moreComments) {
        moreComments.addEventListener("click", () => {
          moreComments.disabled = true;
          send("loadComments", { trackId: tr.id, nextHref: commentsObj.nextHref });
        });
      }
      const cForm = document.getElementById("commentComposeForm");
      if (cForm) {
        cForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const inp = document.getElementById("commentComposeInput");
          const body = inp.value.trim();
          if (!body) return;
          const tsMs = Math.max(0, Math.round((state.progress.positionSec || 0) * 1000));
          state.lastCommentDraft = body;
          inp.value = "";
          send("postComment", { trackId: tr.id, body, timestampMs: tsMs });
        });
      }
      renderNowAmbient(tr.artworkUrl);
      drawSpectrum();
      requestAnimationFrame(() => applyMarqueeTitle(document.getElementById("nowTrackTitle"), tr.title || ""));
      bindTrackListEvents(document.getElementById("nowRelatedList"), state.related.tracks);
      return;
    }

    if (state.view === "stream") {
      const isWaveTab = state.streamTab === "wave";
      const isRefreshing = isWaveTab ? state.wave.loading : state.stream.loading;
      const canRefresh = isWaveTab || Boolean(state.user);
      const waveActive = Boolean(state.playbackContext && state.playbackContext.kind === "wave");
      const playingNow = isAudioActivelyPlaying();
      const showWavePause = waveActive && playingNow;
      const waveBtnLabel = waveActive ? (playingNow ? t("pausePlayback") : t("continuePlayback")) : t("startWaveBtn");
      const basisSubKey =
        (state.wave.basis === "likes" || state.wave.basis === "likes_history") ? "waveBasisLikes" :
        state.wave.basis === "history" ? "waveBasisHistory" :
        state.wave.basis === "following" ? "waveBasisFollowing" :
        state.wave.basis === "mixes" ? "waveBasisMixes" : "waveBasisCharts";

      if (isWaveTab) {
        const initWaveStyle = lastWavePalette.c1
          ? ` style="--wave-c1:${escapeHtml(lastWavePalette.c1)};--wave-c2:${escapeHtml(lastWavePalette.c2 || lastWavePalette.c1)}"`
          : "";
        html += `<div class="wave-stage ${waveActive ? "is-playing" : ""}" id="waveStage"${initWaveStyle}>`;
      }
      html += `
        <div class="stream-top-row ${isWaveTab ? "is-on-wave" : ""}">
          <div class="tab-row">
            <button class="tab-btn ${isWaveTab ? "active" : ""}" data-stream-tab="wave" type="button">${escapeHtml(t("waveTab"))}</button>
            <button class="tab-btn ${!isWaveTab ? "active" : ""}" data-stream-tab="following" type="button">${escapeHtml(t("followingTab"))}</button>
          </div>
          ${(!isWaveTab && canRefresh) ? `<button class="btn-secondary btn-compact" id="btnRefreshStream" type="button" ${isRefreshing ? "disabled" : ""}>${REFRESH_SVG}<span>${escapeHtml(isRefreshing ? t("refreshing") : t("refresh"))}</span></button>` : ""}
        </div>
      `;

      if (isWaveTab) {
        const tp = state.tasteProfile || {};
        const tasteArtists = (state.wave.tasteArtists && state.wave.tasteArtists.length > 0) ? state.wave.tasteArtists : (tp.artists || []);
        const tasteGenres = (state.wave.tasteGenres && state.wave.tasteGenres.length > 0) ? state.wave.tasteGenres : (tp.genres || []);
        const syncTimeStr = tp.updatedAtSec
          ? new Date(Number(tp.updatedAtSec) * 1000).toLocaleTimeString(state.lang === "ru" ? "ru-RU" : "en-US", { hour: "2-digit", minute: "2-digit" })
          : "—";
        const tasteSourceDefs = [
          { key: "tasteUseLikes", label: t("tasteSourceLikes") },
          { key: "tasteUseHistory", label: t("tasteSourceHistory") },
          { key: "tasteUseStats", label: t("tasteSourceStats") },
          { key: "tasteUseMixes", label: t("tasteSourceMixes") },
        ];
        const activeTasteLabels = tasteSourceDefs
          .filter((d) => state.settings[d.key] !== false)
          .map((d) => d.label);
        const allSourcesActive = activeTasteLabels.length === tasteSourceDefs.length;
        const minPlaysVal = Number(state.settings.waveMinPlays || 0);
        const minPlaysOpts = [
          { val: 0, label: t("waveMinPlaysAny") },
          { val: 1000, label: t("waveMinPlays1k") },
          { val: 5000, label: t("waveMinPlays5k") },
          { val: 25000, label: t("waveMinPlays25k") },
        ];
        const minPlaysActiveOpt = minPlaysOpts.find((o) => o.val === minPlaysVal);
        const minPlaysBadge = minPlaysVal > 0
          ? t("waveMinPlaysFmt").replace("{n}", minPlaysActiveOpt ? minPlaysActiveOpt.label : formatCompactNumber(minPlaysVal))
          : "";
        const customBasisText = activeTasteLabels.length > 0
          ? t("tasteBasisCustomFmt").replace("{sources}", activeTasteLabels.join(", "))
          : t(basisSubKey);
        let waveSubText = (state.wave.basis === "likes" || state.wave.basis === "likes_history" || state.wave.basis === "history") && !allSourcesActive
          ? customBasisText
          : t(basisSubKey);
        if (minPlaysBadge) {
          waveSubText = `${waveSubText} · ${minPlaysBadge}`;
        }
        const syncMetaText = t("tasteSyncFmt").replace("{time}", syncTimeStr);
        const hasCustomTasteFilter = !allSourcesActive || minPlaysVal > 0;
        const shortRefreshLabel = state.wave.loading ? t("refreshing") : t("refresh");

        html += `
          <section class="wave-banner ${waveActive ? "is-playing" : ""}" id="waveBanner">
            <div class="wave-hero-row">
              <div class="wave-copy">
                <div class="wave-kicker">
                  <span class="wave-live-dot"></span>
                  <span id="waveKickerText">${escapeHtml(waveActive ? t("wavePlayingTag") : t("waveKicker"))}</span>
                </div>
                <h1 class="wave-title">${escapeHtml(t("waveTitle"))}</h1>
                <p class="wave-sub">${escapeHtml(waveSubText)}</p>
              </div>
              <div class="wave-hero-actions">
                <button class="btn-primary wave-play-btn" id="btnStartWave" type="button">
                  ${showWavePause ? PAUSE_SVG : PLAY_SVG}<span>${escapeHtml(waveBtnLabel)}</span>
                </button>
                <button class="btn-secondary wave-sec-btn" id="btnSyncTasteNow" type="button" ${state.wave.loading ? "disabled" : ""}>
                  ${REFRESH_SVG}<span>${escapeHtml(shortRefreshLabel)}</span>
                </button>
              </div>
            </div>
            <div class="wave-sub-bar">
              <button class="btn-secondary btn-compact wave-taste-btn ${hasCustomTasteFilter ? "has-filter" : ""}" id="btnToggleTasteConfig" type="button">
                ${renderIcon("settings", 14)}<span>${escapeHtml(t("tasteSourcesBtn"))}</span>
                ${hasCustomTasteFilter ? `<span class="wave-filter-dot" aria-hidden="true"></span>` : ""}
              </button>
              <span class="wave-taste-meta">${escapeHtml(syncMetaText)}</span>
            </div>
          </section>
        </div>
        `;
        if (state.wave.loading && state.wave.tracks.length === 0) {
          html += renderTrackSkeletons(7);
        } else if (state.wave.error && state.wave.tracks.length === 0) {
          html += renderStudioEmpty(
            "wave",
            t("waveErrorTitle"),
            state.wave.error,
            `<button class="btn-accent" id="btnRetryWave" type="button">${escapeHtml(t("retry"))}</button>`
          );
        } else if (state.wave.tracks.length === 0) {
          html += renderStudioEmpty(
            "wave",
            t("waveTitle"),
            t("waveEmpty"),
            `<button class="btn-secondary" id="btnRetryWave" type="button">${escapeHtml(t("refresh"))}</button>`
          );
        } else {
          html += `
            <div class="wave-list-head">
              <div class="wave-list-title-wrap">
                <h3 class="wave-list-title">${escapeHtml(t("waveUpNextTitle"))}</h3>
                <span class="wave-list-count">${state.wave.tracks.length}</span>
              </div>
              <span class="wave-list-hint">${escapeHtml(t("waveDislikeHint"))}</span>
            </div>
          `;
          html += renderTrackList(state.wave.tracks, "waveTrackList", false, { showDislike: true });
          html += `<div class="load-more-row"><button class="btn-secondary" id="btnLoadMoreWave" type="button" ${state.wave.loading ? "disabled" : ""}>${escapeHtml(state.wave.loading ? t("refreshing") : t("loadMore"))}</button></div>`;
        }
      } else {
        if (!state.user) {
          html += renderAuthPrompt(t("authNeededStream"));
        } else if (state.stream.loading && state.stream.tracks.length === 0 && state.stream.playlists.length === 0) {
          html += renderTrackSkeletons(7);
        } else if (state.stream.error && state.stream.tracks.length === 0 && state.stream.playlists.length === 0) {
          html += renderStudioEmpty(
            "wave",
            t("streamErrorTitle"),
            state.stream.error,
            `<button class="btn-accent" id="btnRetryStream" type="button">${escapeHtml(t("retry"))}</button>`
          );
        } else if (state.stream.tracks.length === 0 && state.stream.playlists.length === 0) {
          html += renderStudioEmpty(
            "wave",
            t("followingTab"),
            t("emptyStream"),
            `<button class="btn-accent" id="btnSwitchToWaveEmpty" type="button">${PLAY_SVG}<span>${escapeHtml(t("openWaveBtn"))}</span></button>
             <button class="btn-secondary" id="btnRetryStream" type="button">${escapeHtml(t("refresh"))}</button>`
          );
        } else {
          const summaryText = t("streamSummaryFmt")
            .replace("{tracks}", String(state.stream.tracks.length))
            .replace("{playlists}", String(state.stream.playlists.length));
          html += `<div class="stream-summary-bar"><span>${escapeHtml(summaryText)}</span></div>`;
          if (state.stream.playlists.length > 0) {
            html += `
              <section class="section">
                <div class="section-head">
                  <div class="section-head-left">
                    <h2 class="section-title">${escapeHtml(t("streamPlaylistsTitle"))}</h2>
                    <span class="section-meta">${state.stream.playlists.length}</span>
                  </div>
                </div>
                <div id="streamPlaylistsGrid">${renderPlaylistCardsMarkup(state.stream.playlists, "mix-shelf")}</div>
              </section>
            `;
          }
          if (state.stream.tracks.length > 0) {
            html += renderTrackList(state.stream.tracks, "streamTrackList");
          }
          if (state.stream.nextHref) {
            html += `<div class="load-more-row"><button class="btn-secondary" id="btnLoadMoreStream" type="button">${escapeHtml(t("loadMore"))}</button></div>`;
          }
        }
      }
      html += "</div>";
      root.innerHTML = html;
      bindAuthPrompt(root);

      root.querySelectorAll("[data-stream-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextTab = btn.dataset.streamTab;
          if (!nextTab || nextTab === state.streamTab) return;
          state.streamTab = nextTab;
          if (nextTab === "wave") {
            if (state.wave.tracks.length === 0 && !state.wave.loading && state.wave.loadedAt === 0) {
              const force = Boolean(state.tasteDirty);
              state.wave.loading = true;
              state.wave.error = "";
              state.tasteDirty = false;
              send("loadWave", {
                append: false,
                forceRefresh: force,
                seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
                excludeIds: [],
              });
            } else if (state.tasteDirty && !state.wave.loading) {
              state.tasteDirty = false;
              send("syncTasteProfile");
            }
          } else if (nextTab === "following" && state.user) {
            const streamStale = !state.stream.loadedAt || (Date.now() - state.stream.loadedAt) > 60000;
            if ((state.stream.tracks.length === 0 && state.stream.playlists.length === 0) || streamStale) {
              if (state.stream.tracks.length === 0 && state.stream.playlists.length === 0) {
                state.stream.loading = true;
              }
              state.stream.error = "";
              send("loadStream", { forceRefresh: streamStale && state.stream.loadedAt > 0 });
            }
          }
          renderMain();
        });
      });

      const refreshActiveTabFn = () => {
        if (state.streamTab === "wave") {
          const prevIds = (state.wave.tracks || []).map((tr) => tr.id).filter(Boolean);
          state.wave.tracks = [];
          state.wave.loading = true;
          state.wave.error = "";
          state.tasteDirty = false;
          renderMain();
          send("loadWave", {
            append: false,
            forceRefresh: true,
            seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
            excludeIds: prevIds,
          });
        } else if (state.user) {
          state.stream.tracks = [];
          state.stream.playlists = [];
          state.stream.nextHref = "";
          state.stream.loading = true;
          state.stream.error = "";
          renderMain();
          send("loadStream", { forceRefresh: true });
        }
      };

      const btnRefStream = document.getElementById("btnRefreshStream");
      if (btnRefStream) btnRefStream.addEventListener("click", refreshActiveTabFn);
      const btnRetryWave = document.getElementById("btnRetryWave");
      if (btnRetryWave) btnRetryWave.addEventListener("click", refreshActiveTabFn);
      const btnRetryStream = document.getElementById("btnRetryStream");
      if (btnRetryStream) btnRetryStream.addEventListener("click", refreshActiveTabFn);
      const btnSwWave = document.getElementById("btnSwitchToWaveEmpty");
      if (btnSwWave) btnSwWave.addEventListener("click", () => {
        state.streamTab = "wave";
        renderMain();
      });

      const btnStartWave = document.getElementById("btnStartWave");
      if (btnStartWave) {
        btnStartWave.addEventListener("click", () => {
          if (state.playbackContext && state.playbackContext.kind === "wave") {
            send("togglePlayPause");
          } else if (state.wave.tracks.length > 0) {
            playTracks(state.wave.tracks, 0, { kind: "wave", id: 0, urn: "", title: t("waveTitle"), permalinkUrl: "" });
          } else {
            state.wave.loading = true;
            renderMain();
            send("startWave", { seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0 });
          }
        });
      }
      const btnSyncTaste = document.getElementById("btnSyncTasteNow");
      if (btnSyncTaste) {
        btnSyncTaste.addEventListener("click", () => {
          if (state.wave.loading) return;
          state.tasteSyncPending = true;
          state.wave.tasteArtists = [];
          state.wave.tasteGenres = [];
          refreshActiveTabFn();
        });
      }
      const btnToggleTasteCfg = document.getElementById("btnToggleTasteConfig");
      if (btnToggleTasteCfg) {
        btnToggleTasteCfg.addEventListener("click", () => {
          openTasteModal();
        });
      }

      if (isWaveTab) {
        applyWaveAmbientFromCurrent();
      }
      bindTrackListEvents(document.getElementById("waveTrackList"), state.wave.tracks, { kind: "wave", id: 0, urn: "", title: t("waveTitle"), permalinkUrl: "" });
      const moreWave = document.getElementById("btnLoadMoreWave");
      if (moreWave) {
        moreWave.addEventListener("click", () => {
          state.wave.loading = true;
          moreWave.disabled = true;
          moreWave.textContent = t("refreshing");
          send("loadWave", { append: true, seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0 });
        });
      }

      bindPlaylistGridEvents(document.getElementById("streamPlaylistsGrid"), state.stream.playlists);
      bindTrackListEvents(document.getElementById("streamTrackList"), state.stream.tracks, { kind: "stream", id: 0, urn: "", title: t("stream"), permalinkUrl: "" });
      const more = document.getElementById("btnLoadMoreStream");
      if (more) more.addEventListener("click", () => {
        more.disabled = true;
        send("loadStream", { nextHref: state.stream.nextHref });
      });
      return;
    }

    if (state.view === "likes") {
      const tracks = state.likes.tracks || [];
      const likesCtx = { kind: "likes", id: 0, urn: "", title: t("likes"), permalinkUrl: "" };
      const cl = state.copyLikes;
      const copyToggleBtnHtml = state.user
        ? `<button class="btn-secondary btn-compact ${cl.open ? "active" : ""}" id="btnToggleCopyLikes" type="button">${renderIcon("copy", 14)}<span>${escapeHtml(t("copyLikesBtn"))}</span></button>`
        : "";

      // Compute top genre, top artist, and genre pill tags from liked tracks
      const genreCounts = new Map();
      const artistCounts = new Map();
      for (const tr of tracks) {
        if (!tr) continue;
        const gRaw = (tr.genre || "").trim();
        if (gRaw && gRaw.length <= 36) {
          const gKey = gRaw.toLowerCase();
          const prev = genreCounts.get(gKey) || { label: gRaw, count: 0 };
          prev.count += 1;
          genreCounts.set(gKey, prev);
        }
        const aRaw = (tr.artistName || "").trim();
        if (aRaw) {
          const aKey = aRaw.toLowerCase();
          const prevA = artistCounts.get(aKey) || { label: aRaw, count: 0 };
          prevA.count += 1;
          artistCounts.set(aKey, prevA);
        }
      }
      const sortedGenres = Array.from(genreCounts.entries())
        .sort((a, b) => b[1].count - a[1].count)
        .map(([key, val]) => ({ key, label: val.label, count: val.count }));
      const topGenre = sortedGenres[0] || null;
      const sortedArtists = Array.from(artistCounts.values()).sort((a, b) => b.count - a.count);
      const topArtist = sortedArtists[0] || null;
      if (state.likesGenre && !genreCounts.has(state.likesGenre)) {
        state.likesGenre = "";
      }

      const getFilteredSortedLikes = () => {
        let out = filterTracksByQuery(tracks, state.filters.likes);
        if (state.likesGenre) {
          out = out.filter((tr) => ((tr && tr.genre) || "").trim().toLowerCase() === state.likesGenre);
        }
        const sortMode = state.likesSort || "recent";
        if (sortMode !== "recent") {
          out = [...out];
          if (sortMode === "plays") {
            out.sort((a, b) => (Number(b.playbackCount) || 0) - (Number(a.playbackCount) || 0));
          } else if (sortMode === "likes") {
            out.sort((a, b) => (Number(b.likesCount) || 0) - (Number(a.likesCount) || 0));
          } else if (sortMode === "title") {
            out.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), state.lang || "ru"));
          } else if (sortMode === "duration") {
            out.sort((a, b) => (Number(b.durationMs) || 0) - (Number(a.durationMs) || 0));
          }
        }
        return out;
      };

      const renderLikesTracksContent = (visibleList) => {
        if (!visibleList || visibleList.length === 0) {
          return `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`;
        }
        if (state.likesViewMode === "grid") {
          const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
          const activePlay = isAudioActivelyPlaying();
          return `
            <div class="likes-card-grid" id="likesTrackGrid">
              ${visibleList.map((tr, i) => {
                const isPlaying = tr.id === activeId;
                return `
                  <article class="likes-grid-card ${isPlaying ? "playing" : ""}" data-track-idx="${i}" data-track-id="${tr.id}">
                    <div class="likes-grid-art-wrap">
                      ${PLACEHOLDER_DISC}
                      ${imgTag(tr.artworkUrl, "track-thumb")}
                      <button class="likes-grid-play" data-grid-play="${i}" type="button" aria-label="${escapeHtml(t("playAll"))}">
                        ${isPlaying && activePlay ? PAUSE_SVG : PLAY_SVG}
                      </button>
                    </div>
                    <div class="likes-grid-title">${escapeHtml(tr.title)}</div>
                    <div class="likes-grid-artist">${escapeHtml(tr.artistName)}</div>
                    <div class="likes-grid-foot">
                      <span class="likes-grid-meta">${escapeHtml(tr.genre || formatTime((tr.durationMs || 0) / 1000))}</span>
                      <button class="icon-btn ${tr.liked ? "active" : ""}" data-act="like" data-track-id="${tr.id}" data-liked="${tr.liked ? "1" : "0"}" type="button" title="${escapeHtml(t("like"))}">
                        ${renderIcon("heart", 14, { filled: tr.liked })}
                      </button>
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          `;
        }

        const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
        const activePlay = isAudioActivelyPlaying();
        return `
          <div class="likes-table-head">
            <span class="likes-table-head-num">#</span>
            <span class="likes-table-head-title">${escapeHtml(t("likesColTitle"))}</span>
            <span class="likes-table-head-genre">${escapeHtml(t("likesColGenre"))}</span>
            <span class="likes-table-head-pop">${escapeHtml(t("likesColPopularity"))}</span>
            <span class="likes-table-head-heart">${renderIcon("heart", 13, { filled: false })}</span>
            <span class="likes-table-head-time">${escapeHtml(t("likesColTime"))}</span>
          </div>
          <div class="track-list" id="likesTrackList">
            ${visibleList.map((tr, i) => {
              const isPlaying = tr.id === activeId;
              const playClass = isPlaying ? (activePlay ? "playing is-actively-playing" : "playing is-paused") : "";
              const genreText = (tr.genre || "").trim();
              return `
                <div class="track-row likes-track-row ${playClass}" data-track-idx="${i}" data-track-id="${tr.id}">
                  <div class="track-index-cell">
                    <span class="track-index">${i + 1}</span>
                    <span class="track-play-glyph" aria-hidden="true">${PLAY_SVG}</span>
                    <span class="track-pause-glyph" aria-hidden="true">${PAUSE_SVG}</span>
                    <span class="track-bars-glyph" aria-hidden="true">${PLAYING_BARS_SVG}</span>
                  </div>
                  <div class="track-thumb-wrap">
                    ${PLACEHOLDER_DISC}
                    ${imgTag(tr.artworkUrl, "track-thumb")}
                  </div>
                  <div class="track-main">
                    <div class="track-name">${escapeHtml(tr.title)}</div>
                    <div class="track-subline">
                      <button class="track-artist-btn" data-artist-id="${tr.artistId}" type="button">${escapeHtml(tr.artistName)}</button>
                    </div>
                  </div>
                  <div class="likes-genre-cell">
                    ${genreText ? `<span class="likes-genre-badge" title="${escapeHtml(genreText)}">${escapeHtml(genreText)}</span>` : ""}
                  </div>
                  <div class="likes-pop-cell" title="${escapeHtml(`${formatNumber(tr.playbackCount)} ${t("playsWord")} · ${formatNumber(tr.likesCount)} ${t("likes").toLowerCase()}`)}">
                    ${STAT_PLAY_SVG}
                    <span>${formatCompactNumber(tr.playbackCount)} · ${formatCompactNumber(tr.likesCount)}</span>
                  </div>
                  <div class="track-actions">
                    <button class="icon-btn ${tr.liked ? "active" : ""}" data-act="like" data-track-id="${tr.id}" data-liked="${tr.liked ? "1" : "0"}" type="button" title="${escapeHtml(t("like"))}">
                      ${renderIcon("heart", 15, { filled: tr.liked })}
                    </button>
                    <button class="icon-btn btn-dislike ${state.dislikedTracks.has(tr.id) ? "active" : ""}" data-act="dislike" data-track-id="${tr.id}" type="button" title="${escapeHtml(t("dislikeTrack"))}">
                      ${renderIcon("dislike", 15)}
                    </button>
                    <button class="icon-btn" data-act="more" data-track-idx="${i}" data-track-id="${tr.id}" type="button" title="${escapeHtml(t("moreActions"))}">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
                    </button>
                  </div>
                  <span class="track-duration">${formatTime((tr.durationMs || 0) / 1000)}</span>
                </div>
              `;
            }).join("")}
          </div>
        `;
      };

      const visible = getFilteredSortedLikes();

      if (!state.user || (state.likes.loading && tracks.length === 0) || tracks.length === 0) {
        html += `
          <div class="page-header">
            <div class="page-header-meta">
              <h1 class="page-title">${escapeHtml(t("likes"))}</h1>
            </div>
            ${copyToggleBtnHtml ? `<div class="page-actions">${copyToggleBtnHtml}</div>` : ""}
          </div>
        `;
      } else {
        const totalMs = tracks.reduce((acc, tr) => acc + (Number(tr && tr.durationMs) || 0), 0);
        const heroMetaParts = [formatTrackCount(tracks.length)];
        if (totalMs > 0) heroMetaParts.push(formatDurationVerbose(totalMs));
        html += `
          <section class="likes-hero">
            <div class="likes-hero-left">
              <div class="likes-cover-wrap">
                ${renderMosaicCover(tracks, "playlists")}
                <span class="likes-cover-badge" aria-hidden="true">${renderIcon("heart", 14, { filled: true })}</span>
              </div>
              <div class="likes-hero-copy">
                <div class="likes-hero-kicker">${escapeHtml(t("likesHeroKicker"))}</div>
                <h1 class="likes-hero-title">${escapeHtml(t("likes"))}</h1>
                <div class="likes-hero-meta">${escapeHtml(heroMetaParts.join(" · "))}</div>
              </div>
            </div>
            <div class="likes-hero-right">
              <div class="likes-stat-pills">
                ${topGenre ? `
                  <div class="likes-stat-card">
                    <div class="likes-stat-label">${escapeHtml(t("likesTopGenreLabel"))}</div>
                    <div class="likes-stat-val">${escapeHtml(topGenre.label)} (${formatTrackCount(topGenre.count)})</div>
                  </div>
                ` : ""}
                ${topArtist ? `
                  <div class="likes-stat-card">
                    <div class="likes-stat-label">${escapeHtml(t("likesTopArtistLabel"))}</div>
                    <div class="likes-stat-val">${escapeHtml(topArtist.label)} (${topArtist.count})</div>
                  </div>
                ` : ""}
              </div>
              ${copyToggleBtnHtml}
            </div>
          </section>
        `;
      }

      if (state.user && cl.open) {
        const clTracks = cl.tracks || [];
        const freshTracks = clTracks.filter((x) => !x.liked);
        const pct = cl.pasteTotal > 0 ? Math.min(100, Math.round((cl.pasteDone / cl.pasteTotal) * 100)) : 0;
        const statsLine = t("copyLikesStatsFmt")
          .replace("{total}", formatNumber(clTracks.length))
          .replace("{fresh}", formatNumber(freshTracks.length));
        const progLine = t("copyLikesProgressFmt")
          .replace("{done}", formatNumber(cl.pasteDone || 0))
          .replace("{total}", formatNumber(cl.pasteTotal || 0))
          .replace("{added}", formatNumber(cl.pasteAdded || 0));
        html += `
          <section class="copy-likes-panel">
            <div class="copy-likes-head">
              <div>
                <h2 class="copy-likes-title">${escapeHtml(t("copyLikesPanelTitle"))}</h2>
                <p class="copy-likes-sub">${escapeHtml(t("copyLikesPanelHint"))}</p>
              </div>
              <button class="icon-btn" id="btnCloseCopyLikes" type="button" title="${escapeHtml(t("cancel"))}">${renderIcon("close", 14)}</button>
            </div>
            <div class="copy-likes-form">
              <input id="inpCopyLikesTarget" class="text-input" type="text" value="${escapeHtml(cl.targetInput || "")}" placeholder="${escapeHtml(t("copyLikesPlaceholder"))}" />
              <button class="btn-accent btn-compact" id="btnFetchCopyLikes" type="button" ${cl.loading || cl.pasting ? "disabled" : ""}>${escapeHtml(t("copyLikesFetchBtn"))}</button>
            </div>
            ${cl.loading ? `<p class="panel-empty-hint">${escapeHtml(t("copyLikesLoading"))}</p>` : ""}
            ${!cl.loading && cl.error ? `<p class="panel-empty-hint">${escapeHtml(cl.error)}</p>` : ""}
            ${!cl.loading && !cl.error && cl.user ? `
              <div class="copy-likes-user-bar">
                <div class="copy-likes-user-meta">
                  ${imgTag(cl.user.avatarUrl, "copy-likes-avatar")}
                  <div>
                    <div class="copy-likes-user-name">${escapeHtml(cl.user.username || "")}</div>
                    <div class="copy-likes-user-stats">${escapeHtml(statsLine)}</div>
                  </div>
                </div>
                <div class="copy-likes-actions">
                  <button class="btn-accent btn-compact" id="btnPasteCopiedLikes" type="button" ${freshTracks.length === 0 || cl.pasting ? "disabled" : ""}>
                    ${renderIcon("heart", 14, { filled: true })}
                    <span>${escapeHtml(freshTracks.length > 0 ? t("copyLikesPasteBtn").replace("{n}", String(freshTracks.length)) : t("copyLikesPasteDone"))}</span>
                  </button>
                  ${clTracks.length > 0 ? `<button class="btn-secondary btn-compact" id="btnPlayCopiedLikes" type="button">${PLAY_SVG}<span>${escapeHtml(t("playAll"))}</span></button>` : ""}
                  ${!cl.pasting ? `<button class="btn-ghost btn-compact" id="btnClearCopyLikes" type="button">${escapeHtml(t("copyLikesClearBtn"))}</button>` : ""}
                </div>
              </div>
              ${(cl.pasting || cl.pasteTotal > 0) ? `
                <div class="copy-likes-progress-wrap">
                  <div class="copy-likes-progress-row">
                    <span id="copyLikesProgressText">${escapeHtml(progLine)}</span>
                    ${cl.pasting ? `<button class="btn-ghost btn-compact" id="btnCancelPasteLikes" type="button">${escapeHtml(t("copyLikesCancelBtn"))}</button>` : ""}
                  </div>
                  <div class="copy-likes-progress-bar">
                    <div class="copy-likes-progress-fill" id="copyLikesProgressFill" style="width:${pct}%"></div>
                  </div>
                </div>
              ` : ""}
              ${clTracks.length > 0
                ? `<div class="copy-likes-preview-list">${renderTrackList(clTracks, "copiedLikesTrackList", true)}</div>`
                : `<p class="panel-empty-hint">${escapeHtml(t("copyLikesEmptyUser"))}</p>`}
            ` : ""}
          </section>
        `;
      }
      if (!state.user) {
        html += renderAuthPrompt(t("authNeededLikes"));
      } else if (state.likes.loading && tracks.length === 0) {
        html += renderTrackSkeletons(8);
      } else if (tracks.length === 0) {
        html += renderStudioEmpty(
          "playlists",
          t("likes"),
          t("emptyPlaylists"),
          `<button class="btn-accent" id="btnLikesGoDiscover" type="button">${escapeHtml(t("openDiscoverBtn"))}</button>`
        );
      } else {
        const topGenreChips = sortedGenres.slice(0, 6);
        const curSort = state.likesSort || "recent";
        html += `
          <div class="likes-actions-bar">
            <div class="likes-actions-left">
              <button class="btn-accent" id="btnPlayLikesAll" type="button">${PLAY_SVG}<span>${escapeHtml(t("playAll"))}</span></button>
              <button class="btn-secondary" id="btnShuffleLikes" type="button">${escapeHtml(t("shufflePlay"))}</button>
              <button class="btn-secondary" id="btnLikesRadio" type="button">${renderIcon("radio", 14)}<span>${escapeHtml(t("likesRadioBtn"))}</span></button>
            </div>
            <div class="likes-actions-right">
              <div class="list-filter-box">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input id="filterLikesInput" class="list-filter-input" type="search" autocomplete="off" spellcheck="false" value="${escapeHtml(state.filters.likes || "")}" placeholder="${escapeHtml(t("filterPlaceholder"))}" />
              </div>
              <label class="likes-sort-wrap">
                <span class="likes-sort-label">${escapeHtml(t("likesSortLabel"))}</span>
                <select id="selLikesSort" class="select-input likes-sort-select">
                  <option value="recent" ${curSort === "recent" ? "selected" : ""}>${escapeHtml(t("likesSortRecent"))}</option>
                  <option value="plays" ${curSort === "plays" ? "selected" : ""}>${escapeHtml(t("likesSortPlays"))}</option>
                  <option value="likes" ${curSort === "likes" ? "selected" : ""}>${escapeHtml(t("likesSortLikes"))}</option>
                  <option value="title" ${curSort === "title" ? "selected" : ""}>${escapeHtml(t("likesSortTitle"))}</option>
                  <option value="duration" ${curSort === "duration" ? "selected" : ""}>${escapeHtml(t("likesSortDuration"))}</option>
                </select>
              </label>
            </div>
          </div>
          <div class="likes-filter-strip">
            <div class="likes-genre-pills">
              <button class="likes-genre-pill ${!state.likesGenre ? "active" : ""}" data-likes-genre="" type="button">${escapeHtml(t("likesAllGenres"))}</button>
              ${topGenreChips.map((g) => `
                <button class="likes-genre-pill ${state.likesGenre === g.key ? "active" : ""}" data-likes-genre="${escapeHtml(g.key)}" type="button">${escapeHtml(g.label)}</button>
              `).join("")}
            </div>
            <div class="likes-view-switch">
              <button class="likes-view-btn ${state.likesViewMode !== "grid" ? "active" : ""}" data-likes-view="list" type="button" title="${escapeHtml(t("likesListMode"))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
              </button>
              <button class="likes-view-btn ${state.likesViewMode === "grid" ? "active" : ""}" data-likes-view="grid" type="button" title="${escapeHtml(t("likesGridMode"))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
              </button>
            </div>
          </div>
          <div id="likesTrackListWrap">${renderLikesTracksContent(visible)}</div>
        `;
        if (state.likes.nextHref) {
          html += `<div class="load-more-row"><button class="btn-secondary" id="btnLoadMoreLikes" type="button">${escapeHtml(t("loadMore"))}</button></div>`;
        }
      }
      html += "</div>";
      root.innerHTML = html;
      const firstArtTrack = tracks.find((tr) => tr && tr.artworkUrl);
      if (firstArtTrack && firstArtTrack.artworkUrl) {
        applyPageAmbientFromImage(firstArtTrack.artworkUrl);
      } else if (state.user && state.user.avatarUrl) {
        applyPageAmbientFromImage(state.user.avatarUrl);
      }
      bindAuthPrompt(root);
      const toggleCopyBtn = document.getElementById("btnToggleCopyLikes");
      if (toggleCopyBtn) toggleCopyBtn.addEventListener("click", () => {
        state.copyLikes.open = !state.copyLikes.open;
        renderMain();
        if (state.copyLikes.open) {
          const inp = document.getElementById("inpCopyLikesTarget");
          if (inp) inp.focus();
        }
      });
      const closeCopyBtn = document.getElementById("btnCloseCopyLikes");
      if (closeCopyBtn) closeCopyBtn.addEventListener("click", () => {
        state.copyLikes.open = false;
        renderMain();
      });
      const inpCopy = document.getElementById("inpCopyLikesTarget");
      const submitFetchCopy = () => {
        const val = (inpCopy ? inpCopy.value : state.copyLikes.targetInput || "").trim();
        state.copyLikes.targetInput = val;
        if (!val) return;
        state.copyLikes.loading = true;
        state.copyLikes.error = "";
        state.copyLikes.pasteDone = 0;
        state.copyLikes.pasteTotal = 0;
        state.copyLikes.pasteAdded = 0;
        renderMain();
        send("fetchUserLikes", { target: val });
      };
      if (inpCopy) {
        inpCopy.addEventListener("input", (e) => {
          state.copyLikes.targetInput = e.target.value;
        });
        inpCopy.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitFetchCopy();
          }
        });
      }
      const fetchCopyBtn = document.getElementById("btnFetchCopyLikes");
      if (fetchCopyBtn) fetchCopyBtn.addEventListener("click", submitFetchCopy);
      const pasteCopyBtn = document.getElementById("btnPasteCopiedLikes");
      if (pasteCopyBtn) pasteCopyBtn.addEventListener("click", () => {
        const freshIds = (state.copyLikes.tracks || []).filter((x) => !x.liked).map((x) => x.id);
        if (freshIds.length === 0) return;
        state.copyLikes.pasting = true;
        state.copyLikes.pasteDone = 0;
        state.copyLikes.pasteTotal = freshIds.length;
        state.copyLikes.pasteAdded = 0;
        state.copyLikes.pasteFailed = 0;
        renderMain();
        send("pasteCopiedLikes", { trackIds: freshIds });
      });
      const cancelPasteBtn = document.getElementById("btnCancelPasteLikes");
      if (cancelPasteBtn) cancelPasteBtn.addEventListener("click", () => send("cancelPasteLikes"));
      const clearCopyBtn = document.getElementById("btnClearCopyLikes");
      if (clearCopyBtn) clearCopyBtn.addEventListener("click", () => {
        state.copyLikes.user = null;
        state.copyLikes.tracks = [];
        state.copyLikes.error = "";
        state.copyLikes.pasteDone = 0;
        state.copyLikes.pasteTotal = 0;
        state.copyLikes.pasteAdded = 0;
        renderMain();
      });
      const playCopyBtn = document.getElementById("btnPlayCopiedLikes");
      if (playCopyBtn && cl.tracks && cl.tracks.length > 0) {
        playCopyBtn.addEventListener("click", () => {
          const srcName = (cl.user && cl.user.username) ? cl.user.username : t("likes");
          playTracks(cl.tracks, 0, { kind: "artist", id: cl.user ? cl.user.id : 0, urn: "", title: srcName, permalinkUrl: (cl.user && cl.user.permalinkUrl) || "" });
        });
      }
      if (cl.tracks && cl.tracks.length > 0) {
        const srcName = (cl.user && cl.user.username) ? cl.user.username : t("likes");
        bindTrackListEvents(document.getElementById("copiedLikesTrackList"), cl.tracks, { kind: "artist", id: cl.user ? cl.user.id : 0, urn: "", title: srcName, permalinkUrl: (cl.user && cl.user.permalinkUrl) || "" });
      }
      const gd = document.getElementById("btnLikesGoDiscover");
      if (gd) gd.addEventListener("click", () => navigateTo("discover"));

      const bindLikesContent = (list) => {
        const wrap = document.getElementById("likesTrackListWrap");
        if (!wrap) return;
        const listEl = document.getElementById("likesTrackList");
        if (listEl) {
          bindTrackListEvents(listEl, list, likesCtx);
          return;
        }
        const gridEl = document.getElementById("likesTrackGrid");
        if (gridEl) {
          gridEl.querySelectorAll(".likes-grid-card").forEach((card) => {
            card.addEventListener("click", (e) => {
              if (e.target.closest('[data-act="like"]')) return;
              const idx = Number(card.dataset.trackIdx);
              const tid = Number(card.dataset.trackId || 0);
              const activeId = state.nowPlaying ? state.nowPlaying.id : 0;
              if (tid > 0 && tid === activeId) {
                send("togglePlayPause");
                return;
              }
              playTracks(list, idx, likesCtx);
            });
            card.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              e.stopPropagation();
              const tr = list[Number(card.dataset.trackIdx)];
              if (tr) openTrackContextMenu(tr, null, 0, { x: e.clientX, y: e.clientY });
            });
          });
          gridEl.querySelectorAll('[data-act="like"]').forEach((btn) => {
            btn.addEventListener("click", (e) => {
              e.stopPropagation();
              requestToggleLike(Number(btn.dataset.trackId), btn.dataset.liked !== "1");
            });
          });
        }
      };

      const redrawLikesContent = () => {
        const wrap = document.getElementById("likesTrackListWrap");
        if (!wrap) return;
        const nextList = getFilteredSortedLikes();
        wrap.innerHTML = renderLikesTracksContent(nextList);
        bindLikesContent(nextList);
      };

      bindLikesContent(visible);

      const playAllLikes = document.getElementById("btnPlayLikesAll");
      if (playAllLikes) playAllLikes.addEventListener("click", () => {
        const vis = getFilteredSortedLikes();
        if (vis.length > 0) playTracks(vis, 0, likesCtx);
      });
      const shufLikes = document.getElementById("btnShuffleLikes");
      if (shufLikes) shufLikes.addEventListener("click", () => {
        const vis = getFilteredSortedLikes();
        if (vis.length > 0) {
          if (!state.queue.shuffle) send("toggleShuffle");
          playTracks(vis, Math.floor(Math.random() * vis.length), likesCtx);
        }
      });
      const radioLikes = document.getElementById("btnLikesRadio");
      if (radioLikes) radioLikes.addEventListener("click", () => {
        const vis = getFilteredSortedLikes();
        const pool = vis.length > 0 ? vis : tracks;
        if (pool.length === 0) return;
        const activeInPool = state.nowPlaying && pool.some((x) => x.id === state.nowPlaying.id) ? state.nowPlaying : null;
        const seed = activeInPool || pool[Math.floor(Math.random() * Math.min(pool.length, 15))];
        if (seed && seed.id > 0) {
          send("startStation", { trackId: seed.id });
        }
      });
      const inpFilter = document.getElementById("filterLikesInput");
      if (inpFilter) inpFilter.addEventListener("input", (e) => {
        state.filters.likes = e.target.value;
        redrawLikesContent();
      });
      const selSort = document.getElementById("selLikesSort");
      if (selSort) selSort.addEventListener("change", (e) => {
        state.likesSort = e.target.value || "recent";
        redrawLikesContent();
      });
      root.querySelectorAll("[data-likes-genre]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.likesGenre = btn.dataset.likesGenre || "";
          root.querySelectorAll("[data-likes-genre]").forEach((pBtn) => {
            pBtn.classList.toggle("active", (pBtn.dataset.likesGenre || "") === state.likesGenre);
          });
          redrawLikesContent();
        });
      });
      root.querySelectorAll("[data-likes-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextMode = btn.dataset.likesView === "grid" ? "grid" : "list";
          if (nextMode === state.likesViewMode) return;
          state.likesViewMode = nextMode;
          root.querySelectorAll("[data-likes-view]").forEach((vBtn) => {
            vBtn.classList.toggle("active", (vBtn.dataset.likesView === "grid" ? "grid" : "list") === state.likesViewMode);
          });
          redrawLikesContent();
        });
      });

      const more = document.getElementById("btnLoadMoreLikes");
      if (more) more.addEventListener("click", () => send("loadLikes", { nextHref: state.likes.nextHref }));
      return;
    }

    if (state.view === "library") {
      const pls = state.library.playlists || [];
      const pinnedPls = state.pinnedPlaylists || [];
      html += `
        <div class="page-header">
          <div class="page-header-meta">
            <h1 class="page-title">${escapeHtml(t("library"))}</h1>
            ${pls.length ? `<span class="section-meta">${pls.length}</span>` : ""}
          </div>
          ${state.user ? `<div class="page-actions"><button class="btn-accent btn-compact" id="btnNewPlaylistPage" type="button">+ ${escapeHtml(t("newPlaylistBtn"))}</button></div>` : ""}
        </div>
      `;
      if (pinnedPls.length > 0) {
        html += `
          <section class="section" id="pinnedLibrarySection">
            <div class="section-head">
              <div class="section-head-left">
                <h2 class="section-title">${escapeHtml(t("pinnedSectionTitle"))}</h2>
                <span class="section-meta">${pinnedPls.length}</span>
              </div>
            </div>
            ${renderPlaylistCardsMarkup(pinnedPls, "card-grid")}
          </section>
        `;
      }
      if (!state.user) {
        if (pinnedPls.length === 0) html += renderAuthPrompt(t("authNeededLibrary"));
      } else if (state.library.loading) {
        html += `<div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(6)}</div>`;
      } else if (pls.length === 0) {
        html += renderStudioEmpty(
          "playlists",
          t("library"),
          t("emptyPlaylists"),
          `<button class="btn-accent" id="btnCreatePlaylist" type="button">+ ${escapeHtml(t("newPlaylistBtn"))}</button>`
        );
      } else {
        html += `
          <section class="section" id="allLibrarySection">
            ${pinnedPls.length ? `<div class="section-head"><div class="section-head-left"><h2 class="section-title">${escapeHtml(t("allPlaylistsSection"))}</h2><span class="section-meta">${pls.length}</span></div></div>` : ""}
            ${renderPlaylistCardsMarkup(pls, "card-grid")}
          </section>
        `;
      }
      html += "</div>";
      root.innerHTML = html;
      const newPlBtn = document.getElementById("btnNewPlaylistPage");
      if (newPlBtn) newPlBtn.addEventListener("click", () => openPlaylistModal(null));
      bindAuthPrompt(root);
      const createBtn = document.getElementById("btnCreatePlaylist");
      if (createBtn) createBtn.addEventListener("click", () => openPlaylistModal(null));
      bindPlaylistGridEvents(document.getElementById("pinnedLibrarySection"), pinnedPls);
      bindPlaylistGridEvents(document.getElementById("allLibrarySection"), pls);
      return;
    }

    if (state.view === "history") {
      const isDislikedTab = state.historyTab === "disliked";
      const tabRowHtml = `
        <div class="tab-row">
          <button class="tab-btn ${!isDislikedTab ? "active" : ""}" data-history-tab="played" type="button">${escapeHtml(t("historyPlayedTab"))}</button>
          <button class="tab-btn ${isDislikedTab ? "active" : ""}" data-history-tab="disliked" type="button">${escapeHtml(t("historyDislikedTab"))}${state.dislikedCount ? ` (${state.dislikedCount})` : ""}</button>
        </div>
      `;

      if (isDislikedTab) {
        const dTracks = state.dislikedList.tracks || [];
        const dVisible = filterTracksByQuery(dTracks, state.filters.history);
        const disCtx = { kind: "history", id: 0, urn: "", title: t("historyDislikedTab"), permalinkUrl: "" };
        const clearDisHtml = dTracks.length
          ? `<button class="btn-secondary btn-compact" id="btnClearAllDisliked" type="button">${escapeHtml(t("restoreAllDisliked"))}</button>`
          : "";
        if ((state.dislikedList.loading && dTracks.length === 0) || dTracks.length === 0) {
          html += `
            <div class="page-header">
              <div class="page-header-meta">
                <h1 class="page-title">${escapeHtml(t("history"))}</h1>
              </div>
              ${clearDisHtml ? `<div class="page-actions">${clearDisHtml}</div>` : ""}
            </div>
            ${tabRowHtml}
          `;
        } else {
          html += renderCollectionHero({
            title: t("historyDislikedTab"),
            kicker: t("history"),
            tracks: dTracks,
            fallbackKind: "history",
            actionHtml: clearDisHtml,
          });
          html += tabRowHtml;
        }
        if (state.dislikedList.loading && dTracks.length === 0) {
          html += renderTrackSkeletons(5);
        } else if (dTracks.length === 0) {
          html += renderStudioEmpty(
            "history",
            t("historyDislikedTab"),
            t("historyDislikedEmpty"),
            `<button class="btn-secondary" id="btnDislikedBackPlayed" type="button">${escapeHtml(t("historyPlayedTab"))}</button>`
          );
        } else {
          html += `<p class="panel-empty-hint" style="margin:0 0 12px">${escapeHtml(t("historyDislikedHint"))}</p>`;
          html += renderCollectionToolbar("history", dTracks.length, "btnPlayDislikedAll", "btnShuffleDisliked", "filterHistoryInput");
          html += `<div id="dislikedTrackListWrap">${dVisible.length ? renderTrackList(dVisible, "dislikedTrackList") : `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`}</div>`;
        }
        html += "</div>";
        root.innerHTML = html;
        root.querySelectorAll("[data-history-tab]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const nextTab = btn.dataset.historyTab || "played";
            if (nextTab === state.historyTab) return;
            state.historyTab = nextTab;
            if (nextTab === "disliked") {
              if (state.dislikedList.tracks.length === 0 && (state.dislikedCount || 0) > 0) {
                state.dislikedList.loading = true;
              }
              send("loadDislikedTracks");
            } else if (state.history.tracks.length === 0) {
              state.history.loading = true;
              send("loadHistory");
            }
            renderMain();
          });
        });
        const clrDis = document.getElementById("btnClearAllDisliked");
        if (clrDis) clrDis.addEventListener("click", () => send("clearDisliked"));
        const backPlayed = document.getElementById("btnDislikedBackPlayed");
        if (backPlayed) backPlayed.addEventListener("click", () => {
          state.historyTab = "played";
          renderMain();
        });
        mountCollectionControls({
          filterKey: "history",
          inputId: "filterHistoryInput",
          wrapId: "dislikedTrackListWrap",
          listId: "dislikedTrackList",
          playAllId: "btnPlayDislikedAll",
          shuffleId: "btnShuffleDisliked",
          tracks: dTracks,
          ctx: disCtx,
        });
        return;
      }

      const tracks = state.history.tracks || [];
      const visible = filterTracksByQuery(tracks, state.filters.history);
      const histCtx = { kind: "history", id: 0, urn: "", title: t("history"), permalinkUrl: "" };
      const clearBtnHtml = tracks.length
        ? `<button class="btn-secondary btn-compact" id="btnClearHistory" type="button">${escapeHtml(t("clearHistory"))}</button>`
        : "";
      if ((state.history.loading && tracks.length === 0) || tracks.length === 0) {
        html += `
          <div class="page-header">
            <div class="page-header-meta">
              <h1 class="page-title">${escapeHtml(t("history"))}</h1>
            </div>
          </div>
          ${tabRowHtml}
        `;
      } else {
        html += renderCollectionHero({
          title: t("history"),
          kicker: t("navCollection"),
          tracks,
          fallbackKind: "history",
          actionHtml: clearBtnHtml,
        });
        html += tabRowHtml;
      }
      if (state.history.loading && tracks.length === 0) {
        html += renderTrackSkeletons(7);
      } else if (tracks.length === 0) {
        html += renderStudioEmpty(
          "history",
          t("history"),
          t("emptyHistory"),
          `<button class="btn-accent" id="btnHistoryGoWave" type="button">${PLAY_SVG}<span>${escapeHtml(t("openWaveBtn"))}</span></button>
           <button class="btn-secondary" id="btnHistoryGoDiscover" type="button">${escapeHtml(t("openDiscoverBtn"))}</button>`
        );
      } else {
        html += renderCollectionToolbar("history", tracks.length, "btnPlayHistoryAll", "btnShuffleHistory", "filterHistoryInput");
        html += `<div id="historyTrackListWrap">${visible.length ? renderTrackList(visible, "historyTrackList") : `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`}</div>`;
      }
      html += "</div>";
      root.innerHTML = html;
      root.querySelectorAll("[data-history-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextTab = btn.dataset.historyTab || "played";
          if (nextTab === state.historyTab) return;
          state.historyTab = nextTab;
          if (nextTab === "disliked") {
            if (state.dislikedList.tracks.length === 0 && (state.dislikedCount || 0) > 0) {
              state.dislikedList.loading = true;
            }
            send("loadDislikedTracks");
          }
          renderMain();
        });
      });
      const clr = document.getElementById("btnClearHistory");
      if (clr) clr.addEventListener("click", () => send("clearHistory"));
      const hWave = document.getElementById("btnHistoryGoWave");
      if (hWave) hWave.addEventListener("click", () => { state.streamTab = "wave"; navigateTo("stream"); });
      const hDisc = document.getElementById("btnHistoryGoDiscover");
      if (hDisc) hDisc.addEventListener("click", () => navigateTo("discover"));
      mountCollectionControls({
        filterKey: "history",
        inputId: "filterHistoryInput",
        wrapId: "historyTrackListWrap",
        listId: "historyTrackList",
        playAllId: "btnPlayHistoryAll",
        shuffleId: "btnShuffleHistory",
        tracks,
        ctx: histCtx,
      });
      return;
    }

    if (state.view === "offline") {
      const tracks = state.offline.tracks || [];
      const visible = filterTracksByQuery(tracks, state.filters.offline);
      const offCtx = { kind: "offline", id: 0, urn: "local:offline", title: t("offlineNav"), permalinkUrl: "" };
      const openPcBtnHtml = `<button class="btn-secondary btn-compact" id="btnOfflineOpenLocalFile" type="button">${renderIcon("folderOpen", 14)}<span>${escapeHtml(t("openLocalFile"))}</span></button>`;
      if ((state.offline.loading && tracks.length === 0) || tracks.length === 0) {
        html += `
          <div class="page-header">
            <div class="page-header-meta">
              <h1 class="page-title">${escapeHtml(t("offlineNav"))}</h1>
            </div>
            <div class="page-actions">${openPcBtnHtml}</div>
          </div>
        `;
      } else {
        html += renderCollectionHero({
          title: t("offlineNav"),
          kicker: t("navCollection"),
          tracks,
          fallbackKind: "offline",
          extraMeta: `${formatBytes(state.offline.totalBytes || 0)} ${t("offlineDiskWord")}`,
          actionHtml: openPcBtnHtml,
        });
      }
      if (state.offline.loading && tracks.length === 0) {
        html += renderTrackSkeletons(7);
      } else if (tracks.length === 0) {
        html += renderStudioEmpty(
          "offline",
          t("emptyOffline"),
          t("emptyOfflineHint"),
          `<button class="btn-accent" id="btnOfflineOpenLocalEmpty" type="button">${renderIcon("folderOpen", 14)}<span>${escapeHtml(t("openLocalFile"))}</span></button>
           <button class="btn-secondary" id="btnOfflineGoLikes" type="button">${escapeHtml(t("openLikesBtn"))}</button>
           <button class="btn-secondary" id="btnOfflineGoDiscover" type="button">${escapeHtml(t("openDiscoverBtn"))}</button>`
        );
      } else {
        html += renderCollectionToolbar("offline", tracks.length, "btnPlayOfflineAll", "btnShuffleOffline", "filterOfflineInput");
        html += `<div id="offlineTrackListWrap">${visible.length ? renderTrackList(visible, "offlineTrackList", false, { showExport: true }) : `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`}</div>`;
      }
      html += "</div>";
      root.innerHTML = html;
      const oLocal = document.getElementById("btnOfflineOpenLocalFile");
      if (oLocal) oLocal.addEventListener("click", () => send("openLocalFilePicker"));
      const oLocalEmpty = document.getElementById("btnOfflineOpenLocalEmpty");
      if (oLocalEmpty) oLocalEmpty.addEventListener("click", () => send("openLocalFilePicker"));
      const oLikes = document.getElementById("btnOfflineGoLikes");
      if (oLikes) oLikes.addEventListener("click", () => navigateTo("likes"));
      const oDisc = document.getElementById("btnOfflineGoDiscover");
      if (oDisc) oDisc.addEventListener("click", () => navigateTo("discover"));
      mountCollectionControls({
        filterKey: "offline",
        inputId: "filterOfflineInput",
        wrapId: "offlineTrackListWrap",
        listId: "offlineTrackList",
        playAllId: "btnPlayOfflineAll",
        shuffleId: "btnShuffleOffline",
        tracks,
        ctx: offCtx,
        opts: { showExport: true },
      });
      return;
    }

    if (state.view === "stats") {
      const st = state.stats;
      const periodKey = ["day", "week", "month", "all"].includes(state.statsPeriod) ? state.statsPeriod : "all";
      const periodData = (st.periods && st.periods[periodKey]) ? st.periods[periodKey] : st;
      const pPlays = Number(periodData.totalPlays || 0);
      const pDurationMs = Number(periodData.totalDurationMs || 0);
      const pUniqTracks = Number(periodData.uniqueTracks || 0);
      const pUniqArtists = Number(periodData.uniqueArtists || 0);
      const pTopTracks = periodData.topTracks || [];
      const pTopArtists = periodData.topArtists || [];
      const pTopMixes = (periodKey === "all" ? (st.topMixes || []) : []);
      const maxTrPlays = Math.max(1, ...pTopTracks.map((x) => x.playCount || 0));
      const maxArPlays = Math.max(1, ...pTopArtists.map((x) => x.playCount || 0));
      const maxMxPlays = Math.max(1, ...pTopMixes.map((x) => x.playCount || 0));
      const leadTrack = pTopTracks[0] || null;
      const leadArtist = pTopArtists[0] || null;
      const avgPerTrack = pUniqTracks > 0 ? (pPlays / pUniqTracks).toFixed(1) : "0";
      const periodDefs = [
        { key: "day", label: t("statsPeriodDay") },
        { key: "week", label: t("statsPeriodWeek") },
        { key: "month", label: t("statsPeriodMonth") },
        { key: "all", label: t("statsPeriodAll") },
      ];

      html += `
        <div class="page-header">
          <h1 class="page-title">${escapeHtml(t("statsNav"))}</h1>
          ${st.totalPlays > 0 ? `<button class="btn-secondary btn-compact" id="btnClearStats" type="button">${escapeHtml(t("statsClearBtn"))}</button>` : ""}
        </div>
        ${st.totalPlays > 0 ? `
          <div class="stats-period-row">
            <div class="tab-row" style="margin-bottom:0;border-bottom:0">
              ${periodDefs.map((d) => `<button class="tab-btn ${periodKey === d.key ? "active" : ""}" data-stats-period="${d.key}" type="button">${escapeHtml(d.label)}</button>`).join("")}
            </div>
          </div>
        ` : ""}
      `;
      if (state.stats.loading && st.totalPlays === 0) {
        html += renderTrackSkeletons(5);
      } else if (st.totalPlays === 0) {
        html += renderStudioEmpty(
          "stats",
          t("statsNav"),
          t("emptyStats"),
          `<button class="btn-accent" id="btnStatsGoDiscover" type="button">${escapeHtml(t("openDiscoverBtn"))}</button>`
        );
      } else if (pPlays === 0) {
        html += renderStudioEmpty(
          "stats",
          periodDefs.find((d) => d.key === periodKey)?.label || t("statsNav"),
          t("statsPeriodEmpty"),
          `<button class="btn-secondary" id="btnStatsShowAll" type="button">${escapeHtml(t("statsPeriodAll"))}</button>`
        );
      } else {
        html += `
          <div class="stats-summary-strip">
            <div class="stats-metric-card">
              <div class="stats-metric-label">${escapeHtml(t("statsTotalPlays"))}</div>
              <div class="stats-metric-value">${formatNumber(pPlays)}</div>
              <div class="stats-metric-sub">${escapeHtml(t("statsAvgPlaysFmt").replace("{n}", avgPerTrack))}</div>
            </div>
            <div class="stats-metric-card">
              <div class="stats-metric-label">${escapeHtml(t("statsTotalTime"))}</div>
              <div class="stats-metric-value">${escapeHtml(formatDurationVerbose(pDurationMs))}</div>
              <div class="stats-metric-sub">${escapeHtml(periodDefs.find((d) => d.key === periodKey)?.label || "")}</div>
            </div>
            <div class="stats-metric-card">
              <div class="stats-metric-label">${escapeHtml(t("statsUniqueTracksLabel"))}</div>
              <div class="stats-metric-value">${formatNumber(pUniqTracks)}</div>
            </div>
            <div class="stats-metric-card">
              <div class="stats-metric-label">${escapeHtml(t("statsUniqueArtistsLabel"))}</div>
              <div class="stats-metric-value">${formatNumber(pUniqArtists)}</div>
            </div>
          </div>

          ${(leadTrack || leadArtist) ? `
            <div class="stats-spotlight-grid">
              ${leadTrack ? `
                <button class="stats-spotlight-card" id="btnStatLeadTrack" type="button">
                  <div class="stats-spotlight-art">${PLACEHOLDER_DISC}${imgTag(leadTrack.artworkUrl, "track-thumb")}</div>
                  <div class="stats-spotlight-body">
                    <div class="stats-spotlight-kicker">${escapeHtml(t("statsSpotlightTrack"))}</div>
                    <div class="stats-spotlight-title">${escapeHtml(leadTrack.title)}</div>
                    <div class="stats-spotlight-sub">${escapeHtml(leadTrack.artistName)}</div>
                  </div>
                  <span class="stats-spotlight-pill">${formatNumber(leadTrack.playCount || 0)}</span>
                </button>
              ` : ""}
              ${leadArtist ? `
                <button class="stats-spotlight-card" id="btnStatLeadArtist" type="button" data-artist-id="${leadArtist.artistId}">
                  <div class="stats-spotlight-art round">${PLACEHOLDER_DISC}${imgTag(leadArtist.avatarUrl, "track-thumb")}</div>
                  <div class="stats-spotlight-body">
                    <div class="stats-spotlight-kicker">${escapeHtml(t("statsSpotlightArtist"))}</div>
                    <div class="stats-spotlight-title">${escapeHtml(leadArtist.artistName)}</div>
                    <div class="stats-spotlight-sub">${escapeHtml(formatDurationVerbose(leadArtist.durationMs))}</div>
                  </div>
                  <span class="stats-spotlight-pill">${formatNumber(leadArtist.playCount || 0)}</span>
                </button>
              ` : ""}
            </div>
          ` : ""}

          <div class="stats-split">
            <section class="stats-col">
              <div class="stats-card">
                <div class="stats-card-head">
                  <h2 class="stats-card-title">${escapeHtml(t("statsTopTracks"))}</h2>
                  <span class="stats-card-count">${pTopTracks.length}</span>
                </div>
                <div class="stats-rank-list">
                  ${pTopTracks.map((tr, i) => `
                    <div class="stats-rank-row ${i === 0 ? "is-lead" : ""}" data-stat-track-idx="${i}">
                      <span class="stats-rank-idx">${i + 1}</span>
                      <div class="track-thumb-wrap">${PLACEHOLDER_DISC}${imgTag(tr.artworkUrl, "track-thumb")}</div>
                      <div class="stats-rank-info">
                        <div class="stats-rank-title">${escapeHtml(tr.title)}</div>
                        <div class="stats-rank-sub">${escapeHtml(tr.artistName)}</div>
                        <div class="stats-rank-bar-track"><div class="stats-rank-bar-fill" style="width:${Math.round(((tr.playCount || 0) / maxTrPlays) * 100)}%"></div></div>
                      </div>
                      <span class="stats-rank-count">${formatNumber(tr.playCount || 0)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </section>

            <section class="stats-col">
              <div class="stats-card">
                <div class="stats-card-head">
                  <h2 class="stats-card-title">${escapeHtml(t("statsTopArtists"))}</h2>
                  <span class="stats-card-count">${pTopArtists.length}</span>
                </div>
                <div class="stats-rank-list">
                  ${pTopArtists.map((ar, i) => `
                    <div class="stats-rank-row ${i === 0 ? "is-lead" : ""}" data-stat-artist-id="${ar.artistId}">
                      <span class="stats-rank-idx">${i + 1}</span>
                      <div class="track-thumb-wrap" style="border-radius:50%">${PLACEHOLDER_DISC}${imgTag(ar.avatarUrl, "track-thumb")}</div>
                      <div class="stats-rank-info">
                        <div class="stats-rank-title">${escapeHtml(ar.artistName)}</div>
                        <div class="stats-rank-sub">${escapeHtml(formatDurationVerbose(ar.durationMs))}</div>
                        <div class="stats-rank-bar-track"><div class="stats-rank-bar-fill" style="width:${Math.round(((ar.playCount || 0) / maxArPlays) * 100)}%"></div></div>
                      </div>
                      <span class="stats-rank-count">${formatNumber(ar.playCount || 0)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
              ${pTopMixes.length ? `
                <div class="stats-card">
                  <div class="stats-card-head">
                    <h2 class="stats-card-title">${escapeHtml(t("statsTopMixes"))}</h2>
                    <span class="stats-card-count">${pTopMixes.length}</span>
                  </div>
                  <div class="stats-rank-list">
                    ${pTopMixes.map((mx, i) => `
                      <div class="stats-rank-row ${i === 0 ? "is-lead" : ""}" data-stat-mix-idx="${i}">
                        <span class="stats-rank-idx">${i + 1}</span>
                        <div class="track-thumb-wrap">${PLACEHOLDER_DISC}${imgTag(mx.artworkUrl, "track-thumb")}</div>
                        <div class="stats-rank-info">
                          <div class="stats-rank-title">${escapeHtml(mx.title)}</div>
                          <div class="stats-rank-bar-track"><div class="stats-rank-bar-fill" style="width:${Math.round(((mx.playCount || 0) / maxMxPlays) * 100)}%"></div></div>
                        </div>
                        <span class="stats-rank-count">${formatNumber(mx.playCount || 0)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              ` : ""}
            </section>
          </div>
        `;
      }
      html += "</div>";
      root.innerHTML = html;
      const clr = document.getElementById("btnClearStats");
      if (clr) clr.addEventListener("click", () => send("clearStats"));
      const statsDisc = document.getElementById("btnStatsGoDiscover");
      if (statsDisc) statsDisc.addEventListener("click", () => navigateTo("discover"));
      const showAllBtn = document.getElementById("btnStatsShowAll");
      if (showAllBtn) showAllBtn.addEventListener("click", () => {
        state.statsPeriod = "all";
        renderMain();
      });
      root.querySelectorAll("[data-stats-period]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.statsPeriod;
          if (!next || next === state.statsPeriod) return;
          state.statsPeriod = next;
          renderMain();
        });
      });
      const leadTrBtn = document.getElementById("btnStatLeadTrack");
      if (leadTrBtn && pTopTracks.length > 0) {
        leadTrBtn.addEventListener("click", () => {
          playTracks(pTopTracks, 0, { kind: "stats", id: 0, urn: "local:stats", title: t("statsNav"), permalinkUrl: "" });
        });
      }
      const leadArBtn = document.getElementById("btnStatLeadArtist");
      if (leadArBtn) {
        leadArBtn.addEventListener("click", () => {
          const id = Number(leadArBtn.dataset.artistId || 0);
          if (id > 0) openArtist(id);
        });
      }
      root.querySelectorAll("[data-stat-track-idx]").forEach((row) => {
        row.addEventListener("click", () => {
          playTracks(pTopTracks, Number(row.dataset.statTrackIdx), { kind: "stats", id: 0, urn: "local:stats", title: t("statsNav"), permalinkUrl: "" });
        });
      });
      root.querySelectorAll("[data-stat-artist-id]").forEach((row) => {
        row.addEventListener("click", () => {
          const id = Number(row.dataset.statArtistId);
          if (id > 0) openArtist(id);
        });
      });
      root.querySelectorAll("[data-stat-mix-idx]").forEach((row) => {
        row.addEventListener("click", () => {
          const mx = pTopMixes[Number(row.dataset.statMixIdx)];
          if (mx) openPlaylist(mx);
        });
      });
      return;
    }

    if (state.view === "search") {
      html += `
        <div class="page-header"><h1 class="page-title">${escapeHtml(t("search"))}</h1></div>
        <div class="tab-row">
          ${["tracks", "playlists", "albums", "users"]
            .map((cat) => {
              const labelKey = cat === "users" ? "artists" : cat;
              return `<button class="tab-btn ${state.search.category === cat ? "active" : ""}" data-cat="${cat}" type="button">${escapeHtml(t(labelKey))}</button>`;
            })
            .join("")}
        </div>
      `;
      if (!state.search.query) {
        const quickGenres = ["Electronic", "Phonk", "Hip Hop", "Ambient", "Drum & Bass", "House", "Synthwave", "Indie"];
        html += renderStudioEmpty("search", t("search"), t("emptySearch"));
        html += `
          <section class="genre-shelf">
            <div class="genre-shelf-label">${escapeHtml(t("genreExploreLabel"))}</div>
            <div class="genre-pill-row">
              ${quickGenres.map((g) => `<button class="genre-pill" data-quick-genre="${escapeHtml(g)}" type="button">${escapeHtml(g)}</button>`).join("")}
            </div>
          </section>
        `;
      } else if (state.search.loading && state.search.tracks.length === 0 && state.search.playlists.length === 0 && state.search.users.length === 0) {
        html += state.search.category === "tracks"
          ? renderTrackSkeletons(7)
          : `<div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(4)}</div>`;
      } else if (state.search.category === "tracks") {
        html += state.search.tracks.length
          ? renderTrackList(state.search.tracks, "searchTrackList")
          : renderStudioEmpty("search", state.search.query, t("noResults"));
      } else if (state.search.category === "playlists" || state.search.category === "albums") {
        html += state.search.playlists.length
          ? renderPlaylistCardsMarkup(state.search.playlists, "card-grid")
          : renderStudioEmpty("search", state.search.query, t("noResults"));
      } else if (state.search.category === "users") {
        html += state.search.users.length
          ? `<div class="card-grid">${state.search.users
              .map(
                (u, i) => `
                  <button class="media-card" data-user-idx="${i}" type="button">
                    <div class="card-art-wrap round">${PLACEHOLDER_DISC}${imgTag(u.avatarUrl, "card-art")}</div>
                    <div class="card-title">${escapeHtml(u.username)}</div>
                    <div class="card-sub">${formatNumber(u.followersCount)}</div>
                  </button>
                `
              )
              .join("")}</div>`
          : renderStudioEmpty("search", state.search.query, t("noResults"));
      }
      if (state.search.nextHref) {
        html += `<div class="load-more-row"><button class="btn-secondary" id="btnLoadMoreSearch" type="button">${escapeHtml(t("loadMore"))}</button></div>`;
      }
      html += "</div>";
      root.innerHTML = html;
      root.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.search.category = btn.dataset.cat;
          if (state.search.query) {
            state.search.loading = true;
            state.search.tracks = [];
            state.search.playlists = [];
            state.search.users = [];
            send("search", { query: state.search.query, category: state.search.category });
          }
          renderMain();
        });
      });
      bindTrackListEvents(document.getElementById("searchTrackList"), state.search.tracks);
      bindPlaylistGridEvents(root, state.search.playlists);
      root.querySelectorAll(".media-card[data-user-idx]").forEach((card) => {
        card.addEventListener("click", () => openArtist(state.search.users[Number(card.dataset.userIdx)].id));
      });
      root.querySelectorAll(".genre-pill[data-quick-genre]").forEach((pill) => {
        pill.addEventListener("click", () => {
          const q = pill.dataset.quickGenre;
          const inp = document.getElementById("searchInput");
          if (inp) inp.value = q;
          state.search.query = q;
          state.search.loading = true;
          state.search.tracks = [];
          state.search.playlists = [];
          state.search.users = [];
          send("search", { query: q, category: state.search.category });
          renderMain();
        });
      });
      const more = document.getElementById("btnLoadMoreSearch");
      if (more) more.addEventListener("click", () => send("search", { query: state.search.query, category: state.search.category, nextHref: state.search.nextHref }));
      return;
    }

    if (state.view === "playlist") {
      const pl = state.playlistDetail.data;
      const isOwnPlaylist = Boolean(pl && state.user && pl.creatorId === state.user.id && !pl.isMix && !pl.isAlbum);
      const isOwnedPl = Boolean(pl && state.user && !pl.isMix && !pl.isAlbum &&
        (pl.creatorId === state.user.id || (state.library.playlists || []).some((x) => x.id === pl.id && (!x.creatorId || x.creatorId === state.user.id))));
      if (pl) {
        const tracks = pl.tracks || [];
        const active = isActivePlaylistContext(pl);
        const defaultKind = isOwnedPl
          ? `${t("ownPlaylistLabel")}${pl.isPublic === false ? " · " + t("privateLabel") : ""}`
          : (pl.isMix ? t("mixLabel") : pl.isAlbum ? t("albumLabel") : t("playlistLabel"));
        html += `
          <div class="detail-hero ${active ? "is-playing" : ""}" id="playlistDetailHero" ${playlistDataAttrs(pl)} data-pl-default-kind="${escapeHtml(defaultKind)}">
            <div class="detail-cover-wrap">
              ${PLACEHOLDER_DISC}
              ${imgTag(pl.artworkUrl, "detail-cover")}
            </div>
            <div class="detail-body">
              <div class="detail-kind">${escapeHtml(active ? t("playingNowTag") : defaultKind)}</div>
              <h1 class="detail-title">${escapeHtml(cleanPlaylistTitle(pl))}</h1>
              <div class="detail-meta">${escapeHtml(playlistSubtitle(pl))}${pl.description ? " · " + escapeHtml(pl.description) : ""}</div>
              <div class="detail-actions">
                <button class="btn-accent js-pl-play" id="btnPlayPlAll" type="button" ${tracks.length ? "" : "disabled"}>${escapeHtml(active ? (isAudioActivelyPlaying() ? t("pausePlayback") : t("continuePlayback")) : t("playAll"))}</button>
                <button class="btn-secondary" id="btnShufflePl" type="button" ${tracks.length ? "" : "disabled"}>${escapeHtml(t("shufflePlay"))}</button>
                <button class="btn-secondary ${isPlaylistPinned(pl) ? "active" : ""}" id="btnPinPlaylist" type="button">${renderIcon("pin", 14, { filled: isPlaylistPinned(pl) })}<span>${escapeHtml(isPlaylistPinned(pl) ? t("unpinPlaylistBtn") : t("pinPlaylistBtn"))}</span></button>
                ${isOwnPlaylist ? `<button class="btn-secondary active-danger" id="btnDeletePlaylist" type="button">${escapeHtml(t("deletePlaylist"))}</button>` : ""}
                ${pl.permalinkUrl ? `<button class="btn-ghost" id="btnOpenPlExt" type="button">${escapeHtml(t("openInBrowser"))}</button>` : ""}
              </div>
            </div>
          </div>
        `;
        if (state.playlistDetail.loading && tracks.length === 0) {
          html += renderTrackSkeletons(7);
        } else {
          const visiblePl = filterTracksByQuery(tracks, state.filters.playlist);
          if (tracks.length > 5) {
            html += `
              <div class="collection-toolbar collection-toolbar-compact">
                <div class="list-filter-box">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input id="filterPlaylistInput" class="list-filter-input" type="search" autocomplete="off" spellcheck="false" value="${escapeHtml(state.filters.playlist || "")}" placeholder="${escapeHtml(t("filterPlaceholder"))}" />
                </div>
              </div>
            `;
          }
          html += `<div id="playlistTrackListWrap">${visiblePl.length ? renderTrackList(visiblePl, "playlistTrackList", false, { removablePlaylistId: isOwnedPl ? pl.id : 0 }) : `<p class="panel-empty-hint">${escapeHtml(t("noFilteredTracks"))}</p>`}</div>`;
        }
      }
      html += "</div>";
      root.innerHTML = html;
      const tracks = (pl && pl.tracks) || [];
      const plContext = buildPlaylistContextPayload(pl);
      const plOpts = isOwnedPl ? { removablePlaylistId: pl.id, ownPlaylistId: pl.id } : {};
      const playAll = document.getElementById("btnPlayPlAll");
      if (playAll) playAll.addEventListener("click", () => {
        if (isActivePlaylistContext(pl)) send("togglePlayPause");
        else playTracks(tracks, 0, plContext);
      });
      const shuf = document.getElementById("btnShufflePl");
      if (shuf) shuf.addEventListener("click", () => {
        if (!state.queue.shuffle) send("toggleShuffle");
        playTracks(tracks, Math.floor(Math.random() * Math.max(1, tracks.length)), plContext);
      });
      const pinPlBtn = document.getElementById("btnPinPlaylist");
      if (pinPlBtn && pl) {
        pinPlBtn.addEventListener("click", () => togglePinPlaylist(pl));
      }
      const delPl = document.getElementById("btnDeletePlaylist");
      if (delPl && pl) {
        let armed = false;
        let armTimer = 0;
        delPl.addEventListener("click", () => {
          if (!armed) {
            armed = true;
            delPl.textContent = t("confirmDeletePlaylist");
            armTimer = setTimeout(() => {
              armed = false;
              delPl.textContent = t("deletePlaylist");
            }, 4000);
          } else {
            clearTimeout(armTimer);
            delPl.disabled = true;
            send("deletePlaylist", { playlistId: pl.id });
          }
        });
      }
      const ext = document.getElementById("btnOpenPlExt");
      if (ext) ext.addEventListener("click", () => send("openExternal", { url: pl.permalinkUrl }));
      mountCollectionControls({
        filterKey: "playlist",
        inputId: "filterPlaylistInput",
        wrapId: "playlistTrackListWrap",
        listId: "playlistTrackList",
        playAllId: "__none",
        shuffleId: "__none",
        tracks,
        ctx: plContext,
        opts: plOpts,
      });
      return;
    }

    if (state.view === "artist") {
      const u = state.artistDetail.user;
      const isOwnProfile = Boolean(u && state.user && state.user.id === u.id);
      const periodKey = state.profileTopPeriod || "day";
      const periodData = (state.stats && state.stats.periods && state.stats.periods[periodKey])
        ? state.stats.periods[periodKey]
        : { totalPlays: 0, totalDurationMs: 0, uniqueTracks: 0, uniqueArtists: 0, topTracks: [], topArtists: [] };
      const topPeriodTracks = periodData.topTracks || [];
      const topPeriodArtists = periodData.topArtists || [];

      if (state.artistDetail.loading || !u) {
        html += `<div class="skeleton-grid">${"<div class='skeleton-card'></div>".repeat(4)}</div>`;
      } else {
        const showFollow = !isOwnProfile;
        const tracks = state.artistDetail.tracks || [];
        const likes = state.artistDetail.likes || [];
        const reposts = state.artistDetail.reposts || [];
        const playlists = state.artistDetail.playlists || [];
        const availTabs = [];
        if (tracks.length || (!likes.length && !reposts.length && !playlists.length && !isOwnProfile)) availTabs.push({ id: "tracks", label: `${t("tracks")} (${tracks.length})` });
        if (isOwnProfile) availTabs.push({ id: "top", label: t("profileTopTab") });
        if (likes.length) availTabs.push({ id: "likes", label: `${t("profileLikesTab")} (${likes.length})` });
        if (reposts.length) availTabs.push({ id: "reposts", label: `${t("profileRepostsTab")} (${reposts.length})` });
        if (playlists.length) availTabs.push({ id: "playlists", label: `${t("playlists")} (${playlists.length})` });
        if (!availTabs.some((x) => x.id === state.artistTab)) {
          state.artistTab = availTabs[0] ? availTabs[0].id : "tracks";
        }
        const locationText = [u.city, u.country].filter(Boolean).join(", ");
        const activeTracks = state.artistTab === "top"
          ? topPeriodTracks
          : (state.artistTab === "likes" ? likes : (state.artistTab === "reposts" ? reposts : tracks));
        const verifiedSvg = u.verified
          ? `<span class="verified-badge" title="Verified"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`
          : "";

        let tabBodyHtml = "";
        if (state.artistTab === "playlists") {
          tabBodyHtml = playlists.length
            ? `<section class="section">${renderPlaylistCardsMarkup(playlists, "card-grid")}</section>`
            : `<p class="panel-empty-hint">${escapeHtml(t("noResults"))}</p>`;
        } else if (state.artistTab === "top") {
          const maxTr = Math.max(1, ...topPeriodTracks.map((x) => x.playCount || 0));
          const maxAr = Math.max(1, ...topPeriodArtists.map((x) => x.playCount || 0));
          tabBodyHtml = `
            <section class="section">
              <div class="period-switcher" role="tablist">
                <button class="period-pill ${periodKey === "day" ? "active" : ""}" data-top-period="day" type="button">${escapeHtml(t("periodDay"))}</button>
                <button class="period-pill ${periodKey === "week" ? "active" : ""}" data-top-period="week" type="button">${escapeHtml(t("periodWeek"))}</button>
                <button class="period-pill ${periodKey === "month" ? "active" : ""}" data-top-period="month" type="button">${escapeHtml(t("periodMonth"))}</button>
              </div>
              ${topPeriodTracks.length === 0 ? `
                <p class="panel-empty-hint">${escapeHtml(t("profileTopEmpty"))}</p>
              ` : `
                <div class="stats-summary-strip" style="margin-bottom:20px">
                  <div class="stats-metric-col">
                    <div class="stats-metric-label">${escapeHtml(t("statsTotalPlays"))}</div>
                    <div class="stats-metric-value">${formatNumber(periodData.totalPlays || 0)}</div>
                  </div>
                  <div class="stats-metric-col">
                    <div class="stats-metric-label">${escapeHtml(t("statsTotalTime"))}</div>
                    <div class="stats-metric-value">${escapeHtml(formatDurationVerbose(periodData.totalDurationMs || 0))}</div>
                  </div>
                  <div class="stats-metric-col">
                    <div class="stats-metric-label">${escapeHtml(t("statsUniqueLabel"))}</div>
                    <div class="stats-metric-value">${formatNumber(periodData.uniqueTracks || 0)} <span class="stats-slash">/</span> ${formatNumber(periodData.uniqueArtists || 0)}</div>
                  </div>
                </div>
                <div class="stats-split">
                  <div class="stats-col">
                    <div class="section-head"><div class="section-head-left"><h2 class="section-title">${escapeHtml(t("statsTopTracks"))}</h2><span class="section-meta">${topPeriodTracks.length}</span></div></div>
                    <div class="stats-rank-list">
                      ${topPeriodTracks.map((tr, i) => `
                        <div class="stats-rank-row ${i === 0 ? "is-lead" : ""}" data-profile-top-track-idx="${i}">
                          <span class="stats-rank-idx">${i + 1}</span>
                          <div class="track-thumb-wrap">${PLACEHOLDER_DISC}${imgTag(tr.artworkUrl, "track-thumb")}</div>
                          <div class="stats-rank-info">
                            <div class="stats-rank-title">${escapeHtml(tr.title)}</div>
                            <div class="stats-rank-sub">${escapeHtml(tr.artistName)}</div>
                            <div class="stats-rank-bar-track"><div class="stats-rank-bar-fill" style="width:${Math.round(((tr.playCount || 0) / maxTr) * 100)}%"></div></div>
                          </div>
                          <span class="stats-rank-count">${formatNumber(tr.playCount || 0)}</span>
                        </div>
                      `).join("")}
                    </div>
                  </div>
                  <div class="stats-col">
                    <div class="section-head"><div class="section-head-left"><h2 class="section-title">${escapeHtml(t("statsTopArtists"))}</h2><span class="section-meta">${topPeriodArtists.length}</span></div></div>
                    <div class="stats-rank-list">
                      ${topPeriodArtists.map((ar, i) => `
                        <div class="stats-rank-row ${i === 0 ? "is-lead" : ""}" data-profile-top-artist-id="${ar.artistId}">
                          <span class="stats-rank-idx">${i + 1}</span>
                          <div class="track-thumb-wrap" style="border-radius:50%">${PLACEHOLDER_DISC}${imgTag(ar.avatarUrl, "track-thumb")}</div>
                          <div class="stats-rank-info">
                            <div class="stats-rank-title">${escapeHtml(ar.artistName)}</div>
                            <div class="stats-rank-sub">${escapeHtml(formatDurationVerbose(ar.durationMs || 0))}</div>
                            <div class="stats-rank-bar-track"><div class="stats-rank-bar-fill" style="width:${Math.round(((ar.playCount || 0) / maxAr) * 100)}%"></div></div>
                          </div>
                          <span class="stats-rank-count">${formatNumber(ar.playCount || 0)}</span>
                        </div>
                      `).join("")}
                    </div>
                  </div>
                </div>
              `}
            </section>
          `;
        } else {
          const copyBannerHtml = (!isOwnProfile && state.artistTab === "likes" && activeTracks.length > 0 && state.user)
            ? `<div class="collection-toolbar collection-toolbar-compact"><div class="collection-toolbar-left"><button class="btn-secondary btn-compact" id="btnCopyProfileLikes" type="button">${renderIcon("copy", 14)}<span>${escapeHtml(t("copyLikesFromProfileBtn"))}</span></button></div></div>`
            : "";
          tabBodyHtml = activeTracks.length
            ? `<section class="section">${copyBannerHtml}${renderTrackList(activeTracks, "artistTrackList")}</section>`
            : `<p class="panel-empty-hint">${escapeHtml(t("noResults"))}</p>`;
        }

        html += `
          <section class="profile-hero-stage">
            <div class="detail-hero">
              <div class="detail-cover-wrap round">
                ${PLACEHOLDER_DISC}
                ${imgTag(u.avatarUrl, "detail-cover")}
              </div>
              <div class="detail-body">
                <div class="detail-kind">${escapeHtml(t("artistLabel"))}${locationText ? ` · ${escapeHtml(locationText)}` : ""}</div>
                <h1 class="detail-title">${escapeHtml(u.username)}${verifiedSvg}</h1>
                <div class="artist-stats-line">
                  <span>${formatNumber(u.followersCount)} ${escapeHtml(t("profileFollowersWord"))}</span>
                  <span>${formatNumber(u.followingsCount)} ${escapeHtml(t("profileFollowingsWord"))}</span>
                  <span>${escapeHtml(formatTrackCount(u.trackCount))}</span>
                  ${u.likesCount ? `<span>${formatNumber(u.likesCount)} ${escapeHtml(t("profileLikesTab").toLowerCase())}</span>` : ""}
                </div>
                ${u.description ? `<p class="artist-bio">${escapeHtml(u.description)}</p>` : ""}
                <div class="detail-actions">
                  <button class="btn-accent" id="btnPlayArtistAll" type="button" ${activeTracks.length ? "" : "disabled"}>${PLAY_SVG}<span>${escapeHtml(t("playAll"))}</span></button>
                  ${showFollow ? `<button class="btn-secondary ${(isArtistFollowed(u.id) || u.followed) ? "active" : ""}" id="btnArtistFollow" data-follow-artist="${u.id}" type="button">${escapeHtml((isArtistFollowed(u.id) || u.followed) ? t("followingBtn") : t("followBtn"))}</button>` : ""}
                  <button class="btn-secondary" id="btnRefreshArtist" type="button">${REFRESH_SVG}<span>${escapeHtml(t("profileRefreshBtn"))}</span></button>
                  ${u.permalinkUrl ? `<button class="btn-ghost" id="btnOpenArtistExt" type="button">${escapeHtml(t("openInBrowser"))}</button>` : ""}
                </div>
              </div>
            </div>
          </section>
          <div class="tab-row">
            ${availTabs.map((tb) => `<button class="tab-btn ${state.artistTab === tb.id ? "active" : ""}" data-artist-tab="${tb.id}" type="button">${escapeHtml(tb.label)}</button>`).join("")}
          </div>
          ${tabBodyHtml}
        `;
      }
      html += "</div>";
      root.innerHTML = html;
      if (u && u.avatarUrl) {
        applyPageAmbientFromImage(u.avatarUrl);
      }
      const artistCtx = u ? { kind: "artist", id: u.id, urn: "", title: u.username, permalinkUrl: u.permalinkUrl || "" } : null;
      const activeList = state.artistTab === "top"
        ? topPeriodTracks
        : (state.artistTab === "likes"
          ? (state.artistDetail.likes || [])
          : (state.artistTab === "reposts" ? (state.artistDetail.reposts || []) : (state.artistDetail.tracks || [])));
      const playAll = document.getElementById("btnPlayArtistAll");
      if (playAll) playAll.addEventListener("click", () => playTracks(activeList, 0, artistCtx));
      const followBtn = document.getElementById("btnArtistFollow");
      if (followBtn && u) {
        followBtn.addEventListener("click", () => {
          const curFollowed = isArtistFollowed(u.id) || Boolean(u.followed);
          send("toggleFollow", { artistId: u.id, follow: !curFollowed });
        });
      }
      const refArtistBtn = document.getElementById("btnRefreshArtist");
      if (refArtistBtn && u) {
        refArtistBtn.addEventListener("click", () => {
          state.artistDetail.loading = true;
          renderMain();
          send("loadArtist", { id: u.id });
          if (state.user && u.id === state.user.id) send("loadStats");
        });
      }
      root.querySelectorAll("[data-artist-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.artistTab = btn.dataset.artistTab || "tracks";
          if (state.artistTab === "top") send("loadStats");
          renderMain();
        });
      });
      root.querySelectorAll("[data-top-period]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.profileTopPeriod = btn.dataset.topPeriod || "day";
          renderMain();
        });
      });
      root.querySelectorAll("[data-profile-top-track-idx]").forEach((row) => {
        row.addEventListener("click", () => {
          const idx = Number(row.dataset.profileTopTrackIdx);
          if (topPeriodTracks[idx]) {
            playTracks(topPeriodTracks, idx, { kind: "artist", id: u ? u.id : 0, urn: "", title: t("profileTopTab"), permalinkUrl: "" });
          }
        });
      });
      root.querySelectorAll("[data-profile-top-artist-id]").forEach((row) => {
        row.addEventListener("click", () => {
          const aid = Number(row.dataset.profileTopArtistId);
          if (aid > 0) openArtist(aid);
        });
      });
      const ext = document.getElementById("btnOpenArtistExt");
      if (ext && u) ext.addEventListener("click", () => send("openExternal", { url: u.permalinkUrl }));
      const copyProfLikesBtn = document.getElementById("btnCopyProfileLikes");
      if (copyProfLikesBtn && u) {
        copyProfLikesBtn.addEventListener("click", () => {
          state.copyLikes.open = true;
          state.copyLikes.targetInput = u.permalinkUrl || u.username || String(u.id);
          state.copyLikes.loading = true;
          state.copyLikes.error = "";
          state.copyLikes.user = u;
          state.copyLikes.tracks = (state.artistDetail.likes || []).slice();
          state.copyLikes.pasteDone = 0;
          state.copyLikes.pasteTotal = 0;
          state.copyLikes.pasteAdded = 0;
          navigateTo("likes");
          send("fetchUserLikes", { target: String(u.id) });
        });
      }
      bindTrackListEvents(document.getElementById("artistTrackList"), activeList, artistCtx);
      bindPlaylistGridEvents(root, state.artistDetail.playlists);
      return;
    }

    if (state.view === "settings") {
      const s = state.settings;
      const net = state.network || {};
      const cacheMb = (state.cacheBytes / (1024 * 1024)).toFixed(1);
      const hkDefs = [
        { key: "hkPlayPause", label: t("hkPlayPauseLabel") },
        { key: "hkNext", label: t("hkNextLabel") },
        { key: "hkPrev", label: t("hkPrevLabel") },
        { key: "hkLike", label: t("hkLikeLabel") },
        { key: "hkMiniMode", label: t("hkMiniModeLabel") },
      ];
      const activeTab = ["appearance", "audio", "system", "network", "updates", "shortcuts"].includes(state.settingsTab)
        ? state.settingsTab
        : "appearance";
      const settingsTabs = [
        { id: "appearance", label: t("stabAppearance"), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>` },
        { id: "audio", label: t("stabAudio"), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>` },
        { id: "system", label: t("stabSystem"), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>` },
        { id: "network", label: t("stabNetwork"), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>` },
        { id: "updates", label: t("stabUpdates"), dot: Boolean(state.update.available), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>` },
        { id: "shortcuts", label: t("stabShortcuts"), icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>` },
      ];
      html += `
        <div class="page-header"><h1 class="page-title">${escapeHtml(t("settings"))}</h1></div>
        <div class="settings-tabs" role="tablist" aria-label="${escapeHtml(t("settings"))}">
          ${settingsTabs.map((tb) => {
            const isActive = tb.id === activeTab;
            return `<button class="settings-tab-btn ${isActive ? "active" : ""}" data-settings-tab="${tb.id}" role="tab" aria-selected="${isActive}" tabindex="${isActive ? "0" : "-1"}" type="button">
              <span class="settings-tab-icon" aria-hidden="true">${tb.icon}</span>
              <span>${escapeHtml(tb.label)}</span>
              ${tb.dot ? `<span class="settings-tab-dot" aria-hidden="true"></span>` : ""}
            </button>`;
          }).join("")}
        </div>
        <div class="settings-stack">
          <section class="settings-section settings-tab-panel" data-settings-panel="appearance" role="tabpanel" ${activeTab === "appearance" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsAppearance"))}</h2>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("themeLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("themeHint"))}</div>
              </div>
              <div class="theme-dropdown" id="themeDropdown">
                ${(() => {
                  const curTh = THEMES.find((x) => x.id === (s.theme || "studio-warm")) || THEMES[0];
                  const curName = state.lang === "ru" ? curTh.nameRu : curTh.nameEn;
                  return `
                    <button class="theme-dropdown-btn" id="themeDropdownBtn" type="button" aria-haspopup="listbox" aria-expanded="false">
                      <span class="theme-dot" style="--dot-bg:${curTh.swatch[0]};--dot-acc:${curTh.swatch[2]}" aria-hidden="true"></span>
                      <span class="theme-dropdown-label">${escapeHtml(curName)}</span>
                      <svg class="theme-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div class="theme-dropdown-menu hidden" id="themeDropdownMenu" role="listbox" aria-label="${escapeHtml(t("themeLabel"))}">
                      ${THEMES.map((th) => {
                        const active = th.id === curTh.id;
                        const thName = state.lang === "ru" ? th.nameRu : th.nameEn;
                        const thSub = state.lang === "ru" ? th.subRu : th.subEn;
                        return `
                          <button class="theme-option ${active ? "active" : ""}" data-theme-id="${th.id}" type="button" role="option" aria-selected="${active ? "true" : "false"}">
                            <span class="theme-dot" style="--dot-bg:${th.swatch[0]};--dot-acc:${th.swatch[2]}" aria-hidden="true"></span>
                            <span class="theme-option-copy">
                              <span class="theme-option-name">${escapeHtml(thName)}</span>
                              <span class="theme-option-sub">${escapeHtml(thSub)}</span>
                            </span>
                            ${active ? `<svg class="theme-option-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
                          </button>
                        `;
                      }).join("")}
                    </div>
                  `;
                })()}
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("iconPackLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("iconPackHint"))}</div>
              </div>
              <div class="field-control">
                <span class="icon-pack-preview" aria-hidden="true">
                  ${renderIcon("discover", 15)}${renderIcon("heart", 15)}${renderIcon("playlists", 15)}${renderIcon("settings", 15)}
                </span>
                <select id="selIconPack" class="select-input">
                  <option value="auto" ${(s.iconPack || "auto") === "auto" ? "selected" : ""}>${escapeHtml(t("iconPackAuto"))}</option>
                  <option value="rounded" ${s.iconPack === "rounded" ? "selected" : ""}>${escapeHtml(t("iconPackRounded"))}</option>
                  <option value="sharp" ${s.iconPack === "sharp" ? "selected" : ""}>${escapeHtml(t("iconPackSharp"))}</option>
                  <option value="duotone" ${s.iconPack === "duotone" ? "selected" : ""}>${escapeHtml(t("iconPackDuotone"))}</option>
                  <option value="minimal" ${s.iconPack === "minimal" ? "selected" : ""}>${escapeHtml(t("iconPackMinimal"))}</option>
                  <option value="solid" ${s.iconPack === "solid" ? "selected" : ""}>${escapeHtml(t("iconPackSolid"))}</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("fontLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("fontHint"))}</div>
              </div>
              <div class="theme-dropdown" id="fontDropdown">
                ${(() => {
                  const curFontKey = s.fontFamily && FONT_PRESETS[s.fontFamily] ? s.fontFamily : "segoe";
                  const curFp = FONT_PRESETS[curFontKey];
                  const curLabel = state.lang === "ru" ? curFp.labelRu : curFp.labelEn;
                  const customClean = String(s.customFontName || "").replace(/["';{}]/g, "").trim();
                  const fontCssFor = (k, fp) => {
                    if (k === "custom" && customClean) return `"${customClean}", "Segoe UI", sans-serif`;
                    return fp.sans || '"Segoe UI", sans-serif';
                  };
                  return `
                    <button class="theme-dropdown-btn font-dropdown-btn" id="fontDropdownBtn" type="button" aria-haspopup="listbox" aria-expanded="false">
                      <span class="theme-dropdown-label" style="font-family:${escapeHtml(fontCssFor(curFontKey, curFp))}">${escapeHtml(curLabel)}</span>
                      <svg class="theme-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div class="theme-dropdown-menu hidden" id="fontDropdownMenu" role="listbox" aria-label="${escapeHtml(t("fontLabel"))}">
                      ${Object.entries(FONT_PRESETS).map(([k, fp]) => {
                        const active = k === curFontKey;
                        const label = state.lang === "ru" ? fp.labelRu : fp.labelEn;
                        const cssFam = fontCssFor(k, fp);
                        return `
                          <button class="theme-option ${active ? "active" : ""}" data-font-key="${k}" type="button" role="option" aria-selected="${active ? "true" : "false"}">
                            <span class="font-option-glyph" style="font-family:${escapeHtml(cssFam)}" aria-hidden="true">Aa</span>
                            <span class="font-option-name" style="font-family:${escapeHtml(cssFam)}">${escapeHtml(label)}</span>
                            ${active ? `<svg class="theme-option-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
                          </button>
                        `;
                      }).join("")}
                    </div>
                  `;
                })()}
              </div>
            </div>
            ${(s.fontFamily || "segoe") === "custom" ? `
              <div class="field-row">
                <div class="field-copy"><div class="field-label">${escapeHtml(t("fontCustomLabel"))}</div></div>
                <div class="field-control proxy-input-wrap">
                  <input id="inpCustomFont" class="text-input" type="text" value="${escapeHtml(s.customFontName || "")}" placeholder="${escapeHtml(t("fontCustomPlaceholder"))}" />
                </div>
              </div>
            ` : ""}
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("fpsLimitLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("fpsLimitHint"))}</div>
              </div>
              <div class="field-control">
                <select id="selFpsLimit" class="select-input">
                  ${[240, 120, 60, 30].map((fps) => `<option value="${fps}" ${getFpsLimit() === fps ? "selected" : ""}>${fps} FPS</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("reduceAnimLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("reduceAnimHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkReduceAnimations" type="checkbox" ${s.reduceAnimations ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
          </section>

          <section class="settings-section settings-tab-panel" data-settings-panel="audio" role="tabpanel" ${activeTab === "audio" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsPlayback"))}</h2>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("audioDevice"))}</div></div>
              <div class="field-control">
                <select id="selAudioDevice" class="select-input">
                  ${state.audioDevices
                    .map((d) => `<option value="${escapeHtml(d.id)}" ${d.id === s.audioDeviceId ? "selected" : ""}>${escapeHtml(d.name)}</option>`)
                    .join("")}
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("globalHotkeys"))}</div></div>
              <label class="switch">
                <input id="chkMediaKeys" type="checkbox" ${s.globalMediaKeys ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("normalizeSetting"))}</div>
                <div class="field-hint">${escapeHtml(t("normalizeHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkNormalizeVolume" type="checkbox" ${s.normalizeVolume ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("crossfadeSetting"))}</div></div>
              <div class="field-control">
                <select id="selCrossfade" class="select-input">
                  ${[0, 2, 4, 6, 8]
                    .map((sec) => `<option value="${sec}" ${(s.crossfadeSeconds || 0) === sec ? "selected" : ""}>${sec === 0 ? escapeHtml(t("crossfadeOff")) : `${sec} ${escapeHtml(t("crossfadeSec"))}`}</option>`)
                    .join("")}
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("dspTitle"))}</div></div>
              <div class="field-control">
                <button class="btn-secondary btn-compact" id="btnOpenDspFromSettings" type="button">${escapeHtml(getDspChainSummary())}</button>
              </div>
            </div>
          </section>

          <section class="settings-section settings-tab-panel" data-settings-panel="system" role="tabpanel" ${activeTab === "system" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsApp"))}</h2>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("language"))}</div></div>
              <div class="field-control">
                <select id="selLang" class="select-input">
                  <option value="ru" ${s.language === "ru" ? "selected" : ""}>Русский</option>
                  <option value="en" ${s.language === "en" ? "selected" : ""}>English</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("minimizeToTraySetting"))}</div>
                <div class="field-hint">${escapeHtml(t("minimizeToTrayHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkMinimizeToTray" type="checkbox" ${s.minimizeToTray !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("discordRpc"))}</div>
                <div class="field-hint">${escapeHtml(t("discordRpcHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkDiscordRpc" type="checkbox" ${s.discordRpc ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("discordStatusModeLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("discordStatusModeHint"))}</div>
              </div>
              <div class="field-control">
                <select id="selDiscordStatusMode" class="select-input">
                  <option value="app" ${(s.discordStatusMode || "app") === "app" ? "selected" : ""}>${escapeHtml(t("discordStatusAppOpt"))}</option>
                  <option value="track" ${s.discordStatusMode === "track" ? "selected" : ""}>${escapeHtml(t("discordStatusTrackOpt"))}</option>
                  <option value="artist" ${s.discordStatusMode === "artist" ? "selected" : ""}>${escapeHtml(t("discordStatusArtistOpt"))}</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("discordCustomToggleLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("discordCustomToggleHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkDiscordCustomText" type="checkbox" ${s.discordUseCustomText ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("discordCustomDetailsLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("discordCustomDetailsHint"))}</div>
              </div>
              <div class="field-control proxy-input-wrap">
                <input id="inpDiscordCustomDetails" class="text-input" type="text" value="${escapeHtml(s.discordCustomDetails || "")}" placeholder="Хочет вырвать себе уши" />
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("discordCustomStateLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("discordCustomStateHint"))}</div>
              </div>
              <div class="field-control proxy-input-wrap">
                <input id="inpDiscordCustomState" class="text-input" type="text" value="${escapeHtml(s.discordCustomState || "")}" placeholder="{artist}" />
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("discordShowArtworkLabel"))}</div></div>
              <label class="switch">
                <input id="chkDiscordArtwork" type="checkbox" ${s.discordShowArtwork !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("discordShowTimestampsLabel"))}</div></div>
              <label class="switch">
                <input id="chkDiscordTimestamps" type="checkbox" ${s.discordShowTimestamps !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy"><div class="field-label">${escapeHtml(t("discordShowButtonLabel"))}</div></div>
              <label class="switch">
                <input id="chkDiscordButton" type="checkbox" ${s.discordShowButton ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="discord-preview-card" id="discordPreviewCard">
              <div class="discord-preview-head">${escapeHtml(t("discordPreviewLabel"))}</div>
              <div class="discord-preview-body">
                <div class="discord-preview-art" id="discordPreviewArt">
                  ${(s.discordShowArtwork !== false && state.nowPlaying && state.nowPlaying.artworkUrl)
                    ? `<img src="${escapeHtml(state.nowPlaying.artworkUrl)}" alt="" referrerpolicy="no-referrer" />`
                    : renderBrandMark(28)}
                </div>
                <div class="discord-preview-copy">
                  <div class="discord-preview-app">${escapeHtml(t("discordListeningPrefix"))} Soundline</div>
                  <div class="discord-preview-line1" id="discordPreviewLine1"></div>
                  <div class="discord-preview-line2" id="discordPreviewLine2"></div>
                </div>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("openWithRegLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("openWithRegHint"))}</div>
              </div>
              <div class="field-control">
                <button class="btn-secondary btn-compact" id="btnSettingsOpenFile" type="button">${renderIcon("folderOpen", 14)}<span>${escapeHtml(t("openLocalFile"))}</span></button>
                <button class="btn-ghost btn-compact" id="btnRegisterOpenWith" type="button">${escapeHtml(t("openWithRegBtn"))}</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("clearCache"))}</div>
                <div class="field-hint">${cacheMb} MB / ${s.cacheMaxMb} MB</div>
              </div>
              <div class="field-control">
                <button class="btn-secondary btn-compact" id="btnClearCache" type="button">${escapeHtml(t("clearCache"))}</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("dislikedSetting"))}</div>
                <div class="field-hint">${escapeHtml(t("dislikedCountHint"))} ${state.dislikedCount || 0}</div>
              </div>
              <div class="field-control">
                <button class="btn-ghost btn-compact" id="btnOpenDislikedList" type="button">${escapeHtml(t("openDislikedListBtn"))}</button>
                <button class="btn-secondary btn-compact" id="btnClearDisliked" type="button" ${state.dislikedCount ? "" : "disabled"}>${escapeHtml(t("resetDisliked"))}</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("tasteSettingLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("tasteSettingHint"))}</div>
              </div>
              <div class="field-control taste-source-pills">
                ${[
                  { key: "tasteUseLikes", label: t("tasteSourceLikes") },
                  { key: "tasteUseHistory", label: t("tasteSourceHistory") },
                  { key: "tasteUseStats", label: t("tasteSourceStats") },
                  { key: "tasteUseMixes", label: t("tasteSourceMixes") },
                ].map((item) => {
                  const on = s[item.key] !== false;
                  return `<button class="taste-source-chip ${on ? "active" : ""}" data-settings-taste-source="${item.key}" type="button"><span class="taste-source-dot" aria-hidden="true"></span><span>${escapeHtml(item.label)}</span></button>`;
                }).join("")}
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("overlayTitle"))}</div>
                <div class="field-hint">${escapeHtml(t("overlayHint"))}</div>
              </div>
              <div class="field-control overlay-head-ctrl">
                <span class="online-pill ${s.streamOverlayRunning ? "is-live" : ""}">
                  <span class="online-dot"></span>
                  ${escapeHtml(s.streamOverlayRunning ? t("overlayRunning") : t("overlayStopped"))}
                </span>
                <label class="switch">
                  <input id="chkStreamOverlay" type="checkbox" ${s.streamOverlayEnabled === true ? "checked" : ""} />
                  <span class="switch-track"></span>
                </label>
              </div>
            </div>
            ${s.streamOverlayEnabled === true ? (() => {
              const oPort = Number(s.streamOverlayPort || 47890);
              const urlNormal = `http://127.0.0.1:${oPort}/`;
              const urlCompact = `http://127.0.0.1:${oPort}/compact`;
              return `
                <div class="overlay-box">
                  <div class="overlay-url-row">
                    <span class="overlay-url-tag">${escapeHtml(t("overlayNormalLabel"))}</span>
                    <code class="overlay-url-code">${escapeHtml(urlNormal)}</code>
                    <button class="btn-ghost btn-compact" data-copy-overlay="${escapeHtml(urlNormal)}" type="button">${escapeHtml(t("overlayCopyBtn"))}</button>
                    <button class="btn-secondary btn-compact" data-open-overlay="${escapeHtml(urlNormal)}" type="button">${escapeHtml(t("overlayOpenBtn"))}</button>
                  </div>
                  <div class="overlay-url-row">
                    <span class="overlay-url-tag">${escapeHtml(t("overlayCompactLabel"))}</span>
                    <code class="overlay-url-code">${escapeHtml(urlCompact)}</code>
                    <button class="btn-ghost btn-compact" data-copy-overlay="${escapeHtml(urlCompact)}" type="button">${escapeHtml(t("overlayCopyBtn"))}</button>
                    <button class="btn-secondary btn-compact" data-open-overlay="${escapeHtml(urlCompact)}" type="button">${escapeHtml(t("overlayOpenBtn"))}</button>
                  </div>
                  <div class="overlay-foot-row">
                    <span class="field-hint">${escapeHtml(t("overlayParamsHint"))}</span>
                    <label class="overlay-port-wrap">
                      <span>${escapeHtml(t("overlayPortLabel"))}</span>
                      <input id="inpStreamOverlayPort" class="text-input overlay-port-input" type="number" min="1024" max="65535" value="${oPort}" />
                    </label>
                  </div>
                </div>
              `;
            })() : ""}
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("account"))}</div>
                <div class="field-hint">${escapeHtml(state.user ? state.user.username : t("guestLabel"))}</div>
              </div>
              <div class="field-control">
                <button class="btn-ghost btn-compact" id="btnBrowserCheck" type="button">${escapeHtml(t("browserCheckBtn"))}</button>
                ${state.user ? "" : `<button class="btn-ghost btn-compact" id="btnSettingsToken" type="button">${escapeHtml(t("signInToken"))}</button>`}
                <button class="btn-secondary btn-compact" id="btnSettingsAuth" type="button">${escapeHtml(state.user ? t("signOut") : t("signInFull"))}</button>
              </div>
            </div>
          </section>

          <section class="settings-section settings-tab-panel" data-settings-panel="network" role="tabpanel" ${activeTab === "network" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsNetwork"))}</h2>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("networkModeLabel"))}</div>
                <div class="field-hint">${escapeHtml(t("networkModeHint"))}</div>
              </div>
              <div class="field-control">
                <select id="selNetworkMode" class="select-input">
                  <option value="auto" ${s.networkMode === "auto" ? "selected" : ""}>${escapeHtml(t("netAutoOpt"))}</option>
                  <option value="bypass" ${s.networkMode === "bypass" ? "selected" : ""}>${escapeHtml(t("netBypassOpt"))}</option>
                  <option value="direct" ${s.networkMode === "direct" ? "selected" : ""}>${escapeHtml(t("netDirectOpt"))}</option>
                  <option value="custom" ${s.networkMode === "custom" ? "selected" : ""}>${escapeHtml(t("netCustomOpt"))}</option>
                </select>
              </div>
            </div>
            ${s.networkMode === "custom" ? `
              <div class="field-row">
                <div class="field-copy">
                  <div class="field-label">${escapeHtml(t("customProxyLabel"))}</div>
                  <div class="field-hint">${escapeHtml(t("customProxyHint"))}</div>
                </div>
                <div class="field-control proxy-input-wrap">
                  <input id="inpCustomProxy" class="text-input" type="text" value="${escapeHtml(s.customProxy || "")}" placeholder="127.0.0.1:2080" />
                </div>
              </div>
            ` : ""}
            <div class="field-row">
              <div class="diag-pills">
                <span class="diag-item"><span class="diag-dot ${net.checked ? (net.soundcloudOk ? "ok" : "fail") : ""}"></span>soundcloud.com</span>
                <span class="diag-item"><span class="diag-dot ${net.checked ? (net.apiOk ? "ok" : "fail") : ""}"></span>api-v2</span>
                <span class="diag-item"><span class="diag-dot ${net.checked ? (net.cdnOk ? "ok" : "fail") : ""}"></span>CDN Audio</span>
                ${net.checked && net.latencyMs ? `<span class="diag-item diag-ms">${net.latencyMs} ms</span>` : ""}
              </div>
              <button class="btn-secondary btn-compact" id="btnCheckNetwork" type="button">${escapeHtml(t("checkNetworkBtn"))}</button>
            </div>
          </section>

          <section class="settings-section settings-tab-panel" data-settings-panel="updates" role="tabpanel" ${activeTab === "updates" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsUpdates"))}</h2>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">Soundline ${escapeHtml(state.appVersion || "0.1.0")} · ${escapeHtml(state.appCommit || "dev")}</div>
                <div class="field-hint">${
                  state.update.available
                    ? `${escapeHtml(t("updateAvailableTitle"))}: ${escapeHtml(state.update.version)}${state.update.commit ? " · " + escapeHtml(state.update.commit.slice(0, 7)) : ""}${state.update.notes ? " — " + escapeHtml(state.update.notes) : ""}`
                    : (state.update.error ? escapeHtml(state.update.error) : escapeHtml(t("updateUpToDate")))
                }</div>
              </div>
              <div class="field-control update-actions">
                <button class="btn-ghost btn-compact" id="btnWhatsNew" type="button">${escapeHtml(t("whatsNewBtn"))}</button>
                ${state.update.available
                  ? `<button class="btn-primary btn-compact" id="btnInstallUpdate" type="button" ${state.update.installing ? "disabled" : ""}>${
                      state.update.installing
                        ? `${escapeHtml(t("installingUpdateBtn"))} ${Number(state.update.progress || 0)}%`
                        : escapeHtml(t("installUpdateBtn"))
                    }</button>`
                  : `<button class="btn-secondary btn-compact" id="btnCheckUpdates" type="button" ${state.update.checking ? "disabled" : ""}>${
                      state.update.checking ? escapeHtml(t("checkingUpdatesBtn")) : escapeHtml(t("checkUpdatesBtn"))
                    }</button>`
                }
              </div>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("autoCheckUpdates"))}</div>
                <div class="field-hint">${escapeHtml(t("autoCheckUpdatesHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkAutoCheckUpdates" type="checkbox" ${s.autoCheckUpdates !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("autoInstallUpdates"))}</div>
                <div class="field-hint">${escapeHtml(t("autoInstallUpdatesHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkAutoInstallUpdates" type="checkbox" ${s.autoInstallUpdates !== false ? "checked" : ""} ${s.autoCheckUpdates === false ? "disabled" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("shareOnlinePresence"))}</div>
                <div class="field-hint">${escapeHtml(t("shareOnlinePresenceHint"))}</div>
              </div>
              <label class="switch">
                <input id="chkShareOnline" type="checkbox" ${s.shareOnlinePresence !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("onlineStatusLabel"))}</div>
              </div>
              <div class="field-control update-actions">
                <span class="online-pill ${state.pulse.loaded && state.pulse.listening > 0 ? "is-live" : ""}">
                  <span class="online-dot"></span>
                  ${state.pulse.loaded
                    ? `${Number(state.pulse.listening)} ${escapeHtml(t("onlineListeningSuffix"))} · ${Number(state.pulse.online)} ${escapeHtml(t("onlineTotalSuffix"))}`
                    : "—"}
                </span>
                <button class="btn-secondary btn-compact" id="btnRefreshOnline" type="button" ${state.pulse.refreshing ? "disabled" : ""}>${
                  state.pulse.refreshing ? escapeHtml(t("refreshingOnlineBtn")) : escapeHtml(t("refreshOnlineBtn"))
                }</button>
              </div>
            </div>
          </section>

          <section class="settings-section settings-tab-panel" data-settings-panel="shortcuts" role="tabpanel" ${activeTab === "shortcuts" ? "" : "hidden"}>
            <h2 class="settings-section-title">${escapeHtml(t("settingsShortcuts"))}</h2>
            <div class="field-row">
              <div class="field-copy">
                <div class="field-label">${escapeHtml(t("customHotkeysToggle"))}</div>
                <div class="field-hint">${escapeHtml(t("customHotkeysSection"))}</div>
              </div>
              <label class="switch">
                <input id="chkCustomHotkeys" type="checkbox" ${s.customHotkeysEnabled !== false ? "checked" : ""} />
                <span class="switch-track"></span>
              </label>
            </div>
            <div class="shortcut-grid">
              ${hkDefs.map((hk) => {
                const isRec = state.recordingHotkeyKey === hk.key;
                const val = isRec ? t("hkRecordPrompt") : (s[hk.key] || "—");
                return `
                  <div class="shortcut-row">
                    <span>${escapeHtml(hk.label)}</span>
                    <button class="hotkey-capture-btn ${isRec ? "is-recording" : ""}" data-hk-key="${hk.key}" type="button" ${s.customHotkeysEnabled === false ? "disabled" : ""}>${escapeHtml(val)}</button>
                  </div>
                `;
              }).join("")}
            </div>
            <div class="shortcut-grid shortcut-grid-static">
              <div class="shortcut-row"><span>${escapeHtml(t("scMouseNav"))}</span><kbd class="keycap">Mouse 4 / 5</kbd></div>
              <div class="shortcut-row"><span>${escapeHtml(t("scPlayPause"))}</span><kbd class="keycap">Space</kbd></div>
              <div class="shortcut-row"><span>${escapeHtml(t("scSeek"))}</span><kbd class="keycap">J / K</kbd></div>
              <div class="shortcut-row"><span>${escapeHtml(t("scMute"))}</span><kbd class="keycap">M</kbd></div>
              <div class="shortcut-row"><span>${escapeHtml(t("scLike"))}</span><kbd class="keycap">Ctrl+L</kbd></div>
              <div class="shortcut-row"><span>${escapeHtml(t("scSearch"))}</span><kbd class="keycap">Ctrl+F</kbd></div>
            </div>
          </section>
        </div>
      `;
      html += "</div>";
      root.innerHTML = html;

      const tabBtns = Array.from(root.querySelectorAll(".settings-tab-btn[data-settings-tab]"));
      const tabPanels = Array.from(root.querySelectorAll(".settings-tab-panel[data-settings-panel]"));
      const switchSettingsTab = (tabId, focusBtn = false) => {
        if (!tabId) return;
        state.settingsTab = tabId;
        try { localStorage.setItem("sl-settings-tab", tabId); } catch (_) {}
        tabBtns.forEach((b) => {
          const active = b.dataset.settingsTab === tabId;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
          b.tabIndex = active ? 0 : -1;
          if (active && focusBtn) b.focus();
        });
        tabPanels.forEach((p) => {
          p.hidden = p.dataset.settingsPanel !== tabId;
        });
      };
      tabBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => switchSettingsTab(btn.dataset.settingsTab));
        btn.addEventListener("keydown", (e) => {
          let nextIdx = -1;
          if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabBtns.length;
          else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
          else if (e.key === "Home") nextIdx = 0;
          else if (e.key === "End") nextIdx = tabBtns.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            switchSettingsTab(tabBtns[nextIdx].dataset.settingsTab, true);
          }
        });
      });

      const themeDd = document.getElementById("themeDropdown");
      const themeDdBtn = document.getElementById("themeDropdownBtn");
      const themeDdMenu = document.getElementById("themeDropdownMenu");
      if (themeDd && themeDdBtn && themeDdMenu) {
        const setThemeMenuOpen = (open) => {
          themeDdMenu.classList.toggle("hidden", !open);
          themeDdBtn.setAttribute("aria-expanded", open ? "true" : "false");
          themeDd.classList.toggle("is-open", open);
        };
        themeDdBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const fnMenu = document.getElementById("fontDropdownMenu");
          const fnBtn = document.getElementById("fontDropdownBtn");
          const fnWrap = document.getElementById("fontDropdown");
          if (fnMenu && !fnMenu.classList.contains("hidden")) {
            fnMenu.classList.add("hidden");
            if (fnBtn) fnBtn.setAttribute("aria-expanded", "false");
            if (fnWrap) fnWrap.classList.remove("is-open");
          }
          setThemeMenuOpen(themeDdMenu.classList.contains("hidden"));
        });
        themeDdMenu.querySelectorAll(".theme-option[data-theme-id]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const th = btn.dataset.themeId;
            setThemeMenuOpen(false);
            if (!th || th === (state.settings.theme || "studio-warm")) return;
            state.settings.theme = th;
            applyAppearance();
            send("updateSettings", { theme: th });
            renderMain();
          });
        });
      }
      const selIconPack = document.getElementById("selIconPack");
      if (selIconPack) {
        selIconPack.addEventListener("change", (e) => {
          state.settings.iconPack = e.target.value;
          applyAppearance();
          send("updateSettings", { iconPack: e.target.value });
          renderMain();
        });
      }
      const fontDd = document.getElementById("fontDropdown");
      const fontDdBtn = document.getElementById("fontDropdownBtn");
      const fontDdMenu = document.getElementById("fontDropdownMenu");
      if (fontDd && fontDdBtn && fontDdMenu) {
        const setFontMenuOpen = (open) => {
          fontDdMenu.classList.toggle("hidden", !open);
          fontDdBtn.setAttribute("aria-expanded", open ? "true" : "false");
          fontDd.classList.toggle("is-open", open);
        };
        fontDdBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const thMenu = document.getElementById("themeDropdownMenu");
          const thBtn = document.getElementById("themeDropdownBtn");
          const thWrap = document.getElementById("themeDropdown");
          if (thMenu && !thMenu.classList.contains("hidden")) {
            thMenu.classList.add("hidden");
            if (thBtn) thBtn.setAttribute("aria-expanded", "false");
            if (thWrap) thWrap.classList.remove("is-open");
          }
          setFontMenuOpen(fontDdMenu.classList.contains("hidden"));
        });
        fontDdMenu.querySelectorAll(".theme-option[data-font-key]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const fk = btn.dataset.fontKey;
            setFontMenuOpen(false);
            if (!fk || fk === (state.settings.fontFamily || "segoe")) return;
            state.settings.fontFamily = fk;
            applyAppearance();
            send("updateSettings", { fontFamily: fk });
            renderMain();
          });
        });
      }
      const inpCustomFont = document.getElementById("inpCustomFont");
      if (inpCustomFont) {
        inpCustomFont.addEventListener("change", (e) => {
          const val = e.target.value.trim();
          state.settings.customFontName = val;
          applyAppearance();
          send("updateSettings", { customFontName: val });
          renderMain();
        });
      }
      const selFpsLimit = document.getElementById("selFpsLimit");
      if (selFpsLimit) {
        selFpsLimit.addEventListener("change", (e) => {
          const fps = normalizeFpsLimit(e.target.value);
          state.settings.fpsLimit = fps;
          send("updateSettings", { fpsLimit: fps });
        });
      }
      const chkReduceAnimations = document.getElementById("chkReduceAnimations");
      if (chkReduceAnimations) {
        chkReduceAnimations.addEventListener("change", (e) => {
          const val = Boolean(e.target.checked);
          state.settings.reduceAnimations = val;
          applyAppearance();
          send("updateSettings", { reduceAnimations: val });
        });
      }
      const syncDiscordPreview = () => {
        const l1El = document.getElementById("discordPreviewLine1");
        const l2El = document.getElementById("discordPreviewLine2");
        if (!l1El || !l2El) return;
        const tr = state.nowPlaying;
        const trTitle = (tr && tr.title) ? tr.title : "Midnight Drive";
        const trArtist = (tr && tr.artistName) ? tr.artistName : "Soundline";
        const subTokens = (val) => String(val || "")
          .replace(/\{track\}/g, trTitle)
          .replace(/\{artist\}/g, trArtist)
          .replace(/\{context\}/g, (state.playbackContext && state.playbackContext.title) || "");
        const st = state.settings;
        let line1 = trTitle;
        let line2 = trArtist;
        if (st.discordUseCustomText && (st.discordCustomDetails || st.discordCustomState)) {
          line1 = st.discordCustomDetails ? subTokens(st.discordCustomDetails) : subTokens(st.discordCustomState);
          line2 = (st.discordCustomDetails && st.discordCustomState) ? subTokens(st.discordCustomState) : "";
        }
        l1El.textContent = line1;
        l2El.textContent = line2;
        l2El.style.display = line2 ? "" : "none";
      };
      syncDiscordPreview();

      const selDiscordMode = document.getElementById("selDiscordStatusMode");
      if (selDiscordMode) {
        selDiscordMode.addEventListener("change", (e) => {
          state.settings.discordStatusMode = e.target.value;
          send("updateSettings", { discordStatusMode: e.target.value });
        });
      }
      const chkDiscordCustom = document.getElementById("chkDiscordCustomText");
      if (chkDiscordCustom) {
        chkDiscordCustom.addEventListener("change", (e) => {
          state.settings.discordUseCustomText = e.target.checked;
          syncDiscordPreview();
          send("updateSettings", { discordUseCustomText: e.target.checked });
        });
      }
      const inpDiscordDetails = document.getElementById("inpDiscordCustomDetails");
      if (inpDiscordDetails) {
        inpDiscordDetails.addEventListener("input", (e) => {
          state.settings.discordCustomDetails = e.target.value;
          syncDiscordPreview();
        });
        inpDiscordDetails.addEventListener("change", (e) => {
          state.settings.discordCustomDetails = e.target.value;
          if (e.target.value.trim() && !state.settings.discordUseCustomText) {
            state.settings.discordUseCustomText = true;
            if (chkDiscordCustom) chkDiscordCustom.checked = true;
            send("updateSettings", { discordCustomDetails: e.target.value, discordUseCustomText: true });
          } else {
            send("updateSettings", { discordCustomDetails: e.target.value });
          }
          syncDiscordPreview();
        });
      }
      const inpDiscordState = document.getElementById("inpDiscordCustomState");
      if (inpDiscordState) {
        inpDiscordState.addEventListener("input", (e) => {
          state.settings.discordCustomState = e.target.value;
          syncDiscordPreview();
        });
        inpDiscordState.addEventListener("change", (e) => {
          state.settings.discordCustomState = e.target.value;
          syncDiscordPreview();
          send("updateSettings", { discordCustomState: e.target.value });
        });
      }
      const chkDiscordArt = document.getElementById("chkDiscordArtwork");
      if (chkDiscordArt) {
        chkDiscordArt.addEventListener("change", (e) => {
          state.settings.discordShowArtwork = e.target.checked;
          send("updateSettings", { discordShowArtwork: e.target.checked });
          renderMain();
        });
      }
      const chkDiscordTs = document.getElementById("chkDiscordTimestamps");
      if (chkDiscordTs) {
        chkDiscordTs.addEventListener("change", (e) => {
          state.settings.discordShowTimestamps = e.target.checked;
          send("updateSettings", { discordShowTimestamps: e.target.checked });
        });
      }
      const chkDiscordBtn = document.getElementById("chkDiscordButton");
      if (chkDiscordBtn) {
        chkDiscordBtn.addEventListener("change", (e) => {
          state.settings.discordShowButton = e.target.checked;
          send("updateSettings", { discordShowButton: e.target.checked });
        });
      }
      const btnOpenLocal = document.getElementById("btnSettingsOpenFile");
      if (btnOpenLocal) {
        btnOpenLocal.addEventListener("click", () => send("openLocalFilePicker"));
      }
      const btnRegOpenWith = document.getElementById("btnRegisterOpenWith");
      if (btnRegOpenWith) {
        btnRegOpenWith.addEventListener("click", () => send("registerOpenWith"));
      }
      document.getElementById("selAudioDevice").addEventListener("change", (e) => send("updateSettings", { audioDeviceId: e.target.value }));
      document.getElementById("chkMediaKeys").addEventListener("change", (e) => send("updateSettings", { globalMediaKeys: e.target.checked }));
      document.getElementById("chkMinimizeToTray").addEventListener("change", (e) => send("updateSettings", { minimizeToTray: e.target.checked }));
      document.getElementById("chkCustomHotkeys").addEventListener("change", (e) => send("updateSettings", { customHotkeysEnabled: e.target.checked }));
      document.getElementById("chkDiscordRpc").addEventListener("change", (e) => send("updateSettings", { discordRpc: e.target.checked }));
      const chkOverlay = document.getElementById("chkStreamOverlay");
      if (chkOverlay) chkOverlay.addEventListener("change", (e) => send("updateSettings", { streamOverlayEnabled: e.target.checked }));
      const inpOverlayPort = document.getElementById("inpStreamOverlayPort");
      if (inpOverlayPort) inpOverlayPort.addEventListener("change", (e) => {
        const val = Math.max(1024, Math.min(65535, Number(e.target.value) || 47890));
        e.target.value = String(val);
        send("updateSettings", { streamOverlayPort: val });
      });
      root.querySelectorAll("[data-copy-overlay]").forEach((btn) => {
        btn.addEventListener("click", () => send("copyText", { text: btn.dataset.copyOverlay, notify: true }));
      });
      root.querySelectorAll("[data-open-overlay]").forEach((btn) => {
        btn.addEventListener("click", () => send("openExternal", { url: btn.dataset.openOverlay }));
      });
      const chkAutoUpd = document.getElementById("chkAutoCheckUpdates");
      if (chkAutoUpd) chkAutoUpd.addEventListener("change", (e) => send("updateSettings", { autoCheckUpdates: e.target.checked }));
      const chkAutoInst = document.getElementById("chkAutoInstallUpdates");
      if (chkAutoInst) chkAutoInst.addEventListener("change", (e) => send("updateSettings", { autoInstallUpdates: e.target.checked }));
      const chkShareOn = document.getElementById("chkShareOnline");
      if (chkShareOn) chkShareOn.addEventListener("change", (e) => send("updateSettings", { shareOnlinePresence: e.target.checked }));
      const btnRefOn = document.getElementById("btnRefreshOnline");
      if (btnRefOn) btnRefOn.addEventListener("click", () => {
        state.pulse.refreshing = true;
        renderMain();
        send("refreshOnline");
      });
      const btnChkUpd = document.getElementById("btnCheckUpdates");
      if (btnChkUpd) btnChkUpd.addEventListener("click", () => send("checkUpdates"));
      const btnInstUpd = document.getElementById("btnInstallUpdate");
      if (btnInstUpd) btnInstUpd.addEventListener("click", () => send("installUpdate"));
      const btnWhatsNew = document.getElementById("btnWhatsNew");
      if (btnWhatsNew) btnWhatsNew.addEventListener("click", openChangelogModal);
      document.getElementById("selLang").addEventListener("change", (e) => send("updateSettings", { language: e.target.value }));
      document.getElementById("selNetworkMode").addEventListener("change", (e) => send("updateSettings", { networkMode: e.target.value }));
      const cpInp = document.getElementById("inpCustomProxy");
      if (cpInp) cpInp.addEventListener("change", (e) => send("updateSettings", { customProxy: e.target.value.trim() }));
      document.getElementById("btnCheckNetwork").addEventListener("click", () => send("checkNetwork"));
      document.getElementById("btnBrowserCheck").addEventListener("click", () => send("openBrowserCheck", { url: "https://soundcloud.com/discover" }));
      document.getElementById("btnClearCache").addEventListener("click", () => send("clearCache"));
      const openDisBtn = document.getElementById("btnOpenDislikedList");
      if (openDisBtn) openDisBtn.addEventListener("click", () => {
        state.historyTab = "disliked";
        navigateTo("history");
      });
      const clrDisliked = document.getElementById("btnClearDisliked");
      if (clrDisliked) clrDisliked.addEventListener("click", () => send("clearDisliked"));
      root.querySelectorAll("[data-settings-taste-source]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.settingsTasteSource;
          if (!key) return;
          const nextCfg = {
            tasteUseLikes: state.settings.tasteUseLikes !== false,
            tasteUseHistory: state.settings.tasteUseHistory !== false,
            tasteUseStats: state.settings.tasteUseStats !== false,
            tasteUseMixes: state.settings.tasteUseMixes !== false,
          };
          nextCfg[key] = !nextCfg[key];
          if (!nextCfg.tasteUseLikes && !nextCfg.tasteUseHistory && !nextCfg.tasteUseStats && !nextCfg.tasteUseMixes) {
            showToast("info", t("tasteMinOneToast"));
            return;
          }
          state.settings = { ...state.settings, ...nextCfg };
          state.wave.tasteArtists = [];
          state.wave.tasteGenres = [];
          renderMain();
          send("updateSettings", { [key]: nextCfg[key] });
        });
      });
      document.getElementById("btnSettingsAuth").addEventListener("click", () => send(state.user ? "signOut" : "signIn"));
      document.getElementById("chkNormalizeVolume").addEventListener("change", (e) => {
        state.settings.normalizeVolume = e.target.checked;
        updateDspUi();
        send("setAudioDsp", { normalizeVolume: e.target.checked });
      });
      document.getElementById("selCrossfade").addEventListener("change", (e) => {
        const cf = Number(e.target.value);
        state.settings.crossfadeSeconds = cf;
        updateDspUi();
        send("setAudioDsp", { crossfadeSeconds: cf });
      });
      document.getElementById("btnOpenDspFromSettings").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("dspPopover").classList.toggle("hidden");
      });
      root.querySelectorAll(".hotkey-capture-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.recordingHotkeyKey = btn.dataset.hkKey || "";
          renderMain();
        });
      });
      const tBtn = document.getElementById("btnSettingsToken");
      if (tBtn) tBtn.addEventListener("click", openTokenModal);
      return;
    }

    if (state.view === "about") {
      const repoUrl = "https://github.com/flirrder/SoundLine";
      const siteUrl = "https://flirrder.github.io/SoundLine/";
      const appVersion = state.appVersion || "1.2.0";
      const buildMeta = "Win64 Release · C++20 / MSVC";
      const authorsText = "flirrder";
      const iconWave = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2.5-6 4 12 3-8 2 4H22"/></svg>`;
      const iconCompass = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
      const iconShield = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`;
      const iconLayers = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`;

      html += `
        <div class="page-header"><h1 class="page-title">${escapeHtml(t("about"))}</h1></div>
        <section class="about-hero">
          <div class="about-logo-badge" aria-hidden="true">${renderBrandMark(48)}</div>
          <div class="about-title-row">
            <h2 class="about-title">Soundline</h2>
            <span class="about-version-pill">v${appVersion}</span>
            <span class="about-license-pill">GPL-3.0</span>
          </div>
          <p class="about-tagline">${escapeHtml(t("aboutTagline"))}</p>
          <div class="about-cta-row">
            <button class="btn-primary" id="btnAboutGithub" type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.98 10.98 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
              <span>${escapeHtml(t("aboutGithubBtn"))}</span>
            </button>
            <button class="btn-secondary" id="btnAboutSite" type="button">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              <span>${escapeHtml(t("aboutSiteBtn"))}</span>
            </button>
            <button class="btn-ghost" id="btnAboutCopyInfo" type="button">${escapeHtml(t("aboutCopyInfoBtn"))}</button>
          </div>
        </section>

        <section class="about-stats-strip">
          <div class="about-stat-card">
            <span class="about-stat-label">${escapeHtml(t("aboutStatPlatformLabel"))}</span>
            <span class="about-stat-val">${escapeHtml(t("aboutStatPlatformVal"))}</span>
          </div>
          <div class="about-stat-card">
            <span class="about-stat-label">${escapeHtml(t("aboutStatEngineLabel"))}</span>
            <span class="about-stat-val">${escapeHtml(t("aboutStatEngineVal"))}</span>
          </div>
          <div class="about-stat-card">
            <span class="about-stat-label">${escapeHtml(t("aboutStatLicenseLabel"))}</span>
            <span class="about-stat-val">${escapeHtml(t("aboutStatLicenseVal"))}</span>
          </div>
          <div class="about-stat-card">
            <span class="about-stat-label">${escapeHtml(t("aboutStatMobileLabel"))}</span>
            <span class="about-stat-val">${escapeHtml(t("aboutStatMobileVal"))}</span>
          </div>
        </section>

        <section class="about-feature-grid">
          <div class="about-feature-card">
            <div class="about-feature-icon" aria-hidden="true">${iconWave}</div>
            <div class="about-feature-body">
              <h3 class="about-feature-title">${escapeHtml(t("aboutCardAudioTitle"))}</h3>
              <p class="about-feature-desc">${escapeHtml(t("aboutCardAudioDesc"))}</p>
            </div>
          </div>
          <div class="about-feature-card">
            <div class="about-feature-icon" aria-hidden="true">${iconCompass}</div>
            <div class="about-feature-body">
              <h3 class="about-feature-title">${escapeHtml(t("aboutCardCloudTitle"))}</h3>
              <p class="about-feature-desc">${escapeHtml(t("aboutCardCloudDesc"))}</p>
            </div>
          </div>
          <div class="about-feature-card">
            <div class="about-feature-icon" aria-hidden="true">${iconShield}</div>
            <div class="about-feature-body">
              <h3 class="about-feature-title">${escapeHtml(t("aboutCardNetTitle"))}</h3>
              <p class="about-feature-desc">${escapeHtml(t("aboutCardNetDesc"))}</p>
            </div>
          </div>
          <div class="about-feature-card">
            <div class="about-feature-icon" aria-hidden="true">${iconLayers}</div>
            <div class="about-feature-body">
              <h3 class="about-feature-title">${escapeHtml(t("aboutCardDeskTitle"))}</h3>
              <p class="about-feature-desc">${escapeHtml(t("aboutCardDeskDesc"))}</p>
            </div>
          </div>
        </section>

        <div class="about-bottom-grid">
          <div class="settings-card">
            <h2 class="settings-card-title">${escapeHtml(t("aboutAuthorsTitle"))}</h2>
            <div class="about-meta-list">
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutAuthorsLabel"))}</span>
                <span class="about-meta-val">${escapeHtml(authorsText)}</span>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutVersionLabel"))}</span>
                <span class="about-meta-val about-meta-mono">v${appVersion}</span>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutBuildLabel"))}</span>
                <span class="about-meta-val">${escapeHtml(buildMeta)}</span>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutRepoLabel"))}</span>
                <button class="about-link-btn" id="btnAboutRepoLink" type="button">github.com/flirrder/SoundLine</button>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutSiteLabel"))}</span>
                <button class="about-link-btn" id="btnAboutSiteLink" type="button">flirrder.github.io/SoundLine</button>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutStorageLabel"))}</span>
                <span class="about-meta-val about-meta-mono">%APPDATA%\\Soundline</span>
              </div>
              <div class="about-meta-row">
                <span class="about-meta-key">${escapeHtml(t("aboutLicenseLabel"))}</span>
                <span class="about-meta-val">${escapeHtml(t("aboutLicenseVal"))}</span>
              </div>
            </div>
          </div>

          <div class="settings-card">
            <h2 class="settings-card-title">${escapeHtml(t("aboutStackTitle"))}</h2>
            <div class="about-chip-list">
              <span class="about-chip">C++20</span>
              <span class="about-chip">WebView2</span>
              <span class="about-chip">miniaudio</span>
              <span class="about-chip">WASAPI</span>
              <span class="about-chip">Media Foundation</span>
              <span class="about-chip">WinHTTP / Winsock2</span>
              <span class="about-chip">DoH + SNI Split</span>
              <span class="about-chip">nlohmann/json</span>
              <span class="about-chip">Windows SMTC</span>
              <span class="about-chip">Discord RPC</span>
              <span class="about-chip">Android / Media3 (Beta)</span>
            </div>
            <p class="about-note">${escapeHtml(t("aboutDisclaimer"))}</p>
          </div>
        </div>
      `;
      html += "</div>";
      root.innerHTML = html;
      const openRepo = () => send("openExternal", { url: repoUrl });
      const openSite = () => send("openExternal", { url: siteUrl });
      document.getElementById("btnAboutGithub").addEventListener("click", openRepo);
      document.getElementById("btnAboutRepoLink").addEventListener("click", openRepo);
      document.getElementById("btnAboutSite").addEventListener("click", openSite);
      document.getElementById("btnAboutSiteLink").addEventListener("click", openSite);
      document.getElementById("btnAboutCopyInfo").addEventListener("click", () => {
        send("copyText", {
          text: `Soundline v${appVersion} (${buildMeta})\nAuthor: ${authorsText}\nLicense: MIT\nGitHub: ${repoUrl}\nWebsite: ${siteUrl}`,
        });
        showToast("info", t("aboutInfoCopied"));
      });
      return;
    }
  }

  function renderQueue() {
    const list = document.getElementById("queueList");
    const badge = document.getElementById("queueCountBadge");
    const sub = document.getElementById("queueSubtitle");
    const ctxBtn = document.getElementById("queueContextBtn");
    const tracks = state.queue.tracks || [];
    const totalSec = tracks.reduce((acc, tr) => acc + ((tr.durationMs || 0) / 1000), 0);
    badge.textContent = String(tracks.length);
    sub.textContent = tracks.length > 0 ? `${formatTrackCount(tracks.length)} · ${formatTime(totalSec)}` : formatTrackCount(0);

    if (state.playbackContext && state.playbackContext.title) {
      ctxBtn.textContent = `${t("fromContextPrefix")} ${state.playbackContext.title}`;
      ctxBtn.classList.remove("hidden");
    } else {
      ctxBtn.classList.add("hidden");
    }

    list.innerHTML = tracks
      .map(
        (tr, i) => `
          <div class="queue-item ${i === state.queue.currentIndex ? "active" : ""}" data-q-idx="${i}" draggable="true">
            <span class="queue-drag-grip" aria-hidden="true">
              <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="2.5" cy="3" r="1.1"/><circle cx="7.5" cy="3" r="1.1"/><circle cx="2.5" cy="7" r="1.1"/><circle cx="7.5" cy="7" r="1.1"/><circle cx="2.5" cy="11" r="1.1"/><circle cx="7.5" cy="11" r="1.1"/></svg>
            </span>
            <div class="queue-item-art-wrap">
              ${PLACEHOLDER_DISC}
              ${imgTag(tr.artworkUrl, "queue-item-art")}
            </div>
            <div class="queue-item-info">
              <div class="queue-item-title">${escapeHtml(tr.title)}</div>
              <div class="queue-item-artist">${escapeHtml(tr.artistName)}</div>
            </div>
            <button class="icon-btn" data-q-del="${i}" type="button" title="Remove">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        `
      )
      .join("");

    let dragFromIdx = -1;
    list.querySelectorAll(".queue-item").forEach((el) => {
      const idx = Number(el.dataset.qIdx);
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-q-del]")) return;
        send("jumpQueue", { index: idx });
      });
      el.addEventListener("dragstart", (e) => {
        dragFromIdx = idx;
        el.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(idx));
        }
      });
      el.addEventListener("dragover", (e) => {
        if (dragFromIdx < 0 || dragFromIdx === idx) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        const rect = el.getBoundingClientRect();
        const isTop = e.clientY < rect.top + rect.height / 2;
        el.classList.toggle("drag-over-top", isTop);
        el.classList.toggle("drag-over-bottom", !isTop);
      });
      el.addEventListener("dragleave", () => {
        el.classList.remove("drag-over-top", "drag-over-bottom");
      });
      el.addEventListener("drop", (e) => {
        e.preventDefault();
        el.classList.remove("drag-over-top", "drag-over-bottom");
        if (dragFromIdx < 0 || dragFromIdx === idx) return;
        const from = dragFromIdx;
        dragFromIdx = -1;
        send("reorderQueue", { fromIndex: from, toIndex: idx });
      });
      el.addEventListener("dragend", () => {
        dragFromIdx = -1;
        list.querySelectorAll(".queue-item").forEach((item) => {
          item.classList.remove("is-dragging", "drag-over-top", "drag-over-bottom");
        });
      });
    });
    list.querySelectorAll("[data-q-del]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        send("removeQueue", { index: Number(btn.dataset.qDel) });
      });
    });

    document.getElementById("btnShuffle").classList.toggle("active", Boolean(state.queue.shuffle));
    const repBtn = document.getElementById("btnRepeat");
    repBtn.classList.toggle("active", state.queue.repeat !== "off");
    document.getElementById("repeatOneDot").classList.toggle("hidden", state.queue.repeat !== "one");
  }

  function syncCoverImg(imgEl, url) {
    if (!imgEl) return;
    if (url) {
      if (imgEl.getAttribute("src") !== url) {
        imgEl.classList.remove("is-empty");
        imgEl.src = url;
      }
    } else {
      imgEl.classList.add("is-empty");
      imgEl.removeAttribute("src");
    }
  }

  function updateMiniDeck() {
    const tr = state.nowPlaying;
    const artUrl = tr && tr.artworkUrl ? tr.artworkUrl : "";
    syncCoverImg(document.getElementById("miniCover"), artUrl);

    const titleEl = document.getElementById("miniTitle");
    const artistEl = document.getElementById("miniArtist");
    if (titleEl) titleEl.textContent = tr ? tr.title : t("nothingPlaying");
    if (artistEl) artistEl.textContent = tr ? tr.artistName : "Soundline";

    const st = state.progress.state;
    const isPlaying = st === "playing" || st === "buffering";
    const ip = document.getElementById("miniIconPlay");
    const ipau = document.getElementById("miniIconPause");
    if (ip && ipau) {
      ip.classList.toggle("hidden", isPlaying);
      ipau.classList.toggle("hidden", !isPlaying);
    }

    const likeBtn = document.getElementById("btnMiniLike");
    if (likeBtn) {
      const liked = Boolean(tr && tr.liked);
      likeBtn.classList.toggle("active", liked);
      const svg = likeBtn.querySelector("svg");
      if (svg) svg.setAttribute("fill", liked ? "currentColor" : "none");
    }
    const dislikeBtn = document.getElementById("btnMiniDislike");
    if (dislikeBtn) {
      dislikeBtn.classList.toggle("active", Boolean(tr && state.dislikedTracks.has(tr.id)));
    }

    const dur = tr ? (state.progress.durationSec || ((tr.durationMs || 0) / 1000)) : 0;
    const pos = tr ? (state.progress.positionSec || 0) : 0;
    const te = document.getElementById("miniTimeElapsed");
    const td = document.getElementById("miniTimeDuration");
    if (te) te.textContent = tr ? formatTime(pos) : "0:00";
    if (td) td.textContent = tr ? formatTime(dur) : "0:00";
    if (state.miniMode) drawMiniWaveform();
  }

  function applyMarqueeTitle(el, rawText) {
    if (!el) return;
    const text = String(rawText || "");
    const widthKey = String(el.clientWidth || 0);
    if (el.dataset.marqueeText === text && el.dataset.marqueeWidth === widthKey) {
      return;
    }
    el.dataset.marqueeText = text;
    el.dataset.marqueeWidth = widthKey;
    el.classList.remove("is-marquee");
    el.style.removeProperty("--marquee-shift");
    el.style.removeProperty("--marquee-dur");

    if (!text) {
      el.textContent = "";
      return;
    }

    el.textContent = text;
    if (state.settings.reduceAnimations || !el.clientWidth || el.scrollWidth <= el.clientWidth + 2) {
      return;
    }

    const esc = escapeHtml(text);
    el.innerHTML =
      `<span class="marquee-track">` +
      `<span class="marquee-copy">${esc}</span>` +
      `<span class="marquee-sep" aria-hidden="true"></span>` +
      `<span class="marquee-copy" aria-hidden="true">${esc}</span>` +
      `</span>`;
    const copyEl = el.querySelector(".marquee-copy");
    const copyWidth = copyEl ? copyEl.getBoundingClientRect().width : 0;
    if (copyWidth <= 0) return;
    const shiftPx = copyWidth + 44;
    const durSec = Math.max(6, Math.min(30, shiftPx / 42 + 1.8));
    el.style.setProperty("--marquee-shift", `-${shiftPx.toFixed(1)}px`);
    el.style.setProperty("--marquee-dur", `${durSec.toFixed(2)}s`);
    el.classList.add("is-marquee");
  }

  function refreshMarqueeTitles() {
    if (state.nowPlaying) {
      applyMarqueeTitle(document.getElementById("playerTitle"), state.nowPlaying.title || "");
      applyMarqueeTitle(document.getElementById("nowTrackTitle"), state.nowPlaying.title || "");
    }
  }

  function renderPlayerBar() {
    const tr = state.nowPlaying;
    const bar = document.getElementById("playerBar");
    const idleSlot = document.getElementById("playerIdleSlot");
    const coverBtn = document.getElementById("btnOpenNowPlaying");
    const coverEl = document.getElementById("playerCover");
    const metaBlock = document.getElementById("playerMetaBlock");
    const trackActions = document.getElementById("playerTrackActions");

    bar.classList.toggle("is-idle", !tr);
    idleSlot.classList.toggle("hidden", Boolean(tr));
    coverBtn.classList.toggle("hidden", !tr);
    metaBlock.classList.toggle("hidden", !tr);
    trackActions.classList.toggle("hidden", !tr);

    const artUrl = tr && tr.artworkUrl ? tr.artworkUrl : "";
    syncCoverImg(coverEl, artUrl);

    const navNowChip = document.getElementById("navNowChip");
    if (navNowChip) {
      const playingNow = state.progress.state === "playing" || state.progress.state === "buffering";
      navNowChip.classList.toggle("has-track", Boolean(tr));
      navNowChip.classList.toggle("is-live", Boolean(tr && playingNow));
    }

    applyMarqueeTitle(document.getElementById("playerTitle"), tr ? tr.title : "");
    document.getElementById("playerArtist").textContent = tr ? tr.artistName : "";
    const pCtxBtn = document.getElementById("playerContextBtn");
    if (tr && state.playbackContext && state.playbackContext.title) {
      pCtxBtn.textContent = `· ${state.playbackContext.title}`;
      pCtxBtn.classList.remove("hidden");
    } else {
      pCtxBtn.classList.add("hidden");
    }

    document.getElementById("playerSnipTag").classList.toggle("hidden", !(tr && (state.isSnipped || tr.isSnipped)));

    const likeBtn = document.getElementById("btnPlayerLike");
    const dislikeBtn = document.getElementById("btnPlayerDislike");
    const copyLinkBtn = document.getElementById("btnPlayerCopyLink");
    const wantFilled = Boolean(tr && tr.liked);
    if (tr) {
      likeBtn.classList.toggle("active", wantFilled);
      likeBtn.classList.toggle("is-pending", state.pendingLikes.has(tr.id));
      if (dislikeBtn) dislikeBtn.classList.toggle("active", state.dislikedTracks.has(tr.id));
      if (copyLinkBtn) copyLinkBtn.classList.toggle("hidden", !tr.permalinkUrl);
    } else {
      likeBtn.classList.remove("active", "is-pending");
      if (dislikeBtn) dislikeBtn.classList.remove("active");
      if (copyLinkBtn) copyLinkBtn.classList.add("hidden");
    }
    const wantFilledStr = wantFilled ? "1" : "0";
    if (likeBtn.dataset.filled !== wantFilledStr) {
      likeBtn.dataset.filled = wantFilledStr;
      likeBtn.innerHTML = renderIcon("heart", 16, { filled: wantFilled });
    }

    const st = state.progress.state;
    const isPlaying = st === "playing" || st === "buffering";
    document.getElementById("iconPlay").classList.toggle("hidden", isPlaying);
    document.getElementById("iconPause").classList.toggle("hidden", !isPlaying);

    if (tr) {
      const dur = state.progress.durationSec || ((tr.durationMs || 0) / 1000);
      document.getElementById("timeElapsed").textContent = formatTime(state.progress.positionSec || 0);
      document.getElementById("timeDuration").textContent = formatTime(dur);
    } else {
      document.getElementById("timeElapsed").textContent = "";
      document.getElementById("timeDuration").textContent = "";
    }

    const liveTc = document.getElementById("commentLiveTimecode");
    if (liveTc && tr) {
      liveTc.textContent = formatTime(state.progress.positionSec || 0);
    }

    if (state.miniMode) updateMiniDeck();
    drawWaveform();
  }

  function normalizeFpsLimit(raw) {
    const n = Number(raw) || 60;
    if (n <= 30) return 30;
    if (n <= 60) return 60;
    if (n <= 120) return 120;
    return 240;
  }

  function getFpsLimit() {
    return normalizeFpsLimit(state.settings.fpsLimit);
  }

  function isAppHidden() {
    return Boolean(document.hidden || state.windowHidden);
  }

  function syncWindowHiddenState() {
    const hidden = isAppHidden();
    document.body.classList.toggle("is-window-hidden", hidden);
    if (hidden) {
      if (state.spectrumRafId) {
        window.cancelAnimationFrame(state.spectrumRafId);
        state.spectrumRafId = 0;
      }
    } else if (state.view === "now") {
      lastSpectrumDrawTs = 0;
      scheduleSpectrumDraw();
    }
  }

  document.addEventListener("visibilitychange", syncWindowHiddenState);

  let ambientCacheUrl = "";
  let ambientCacheCanvas = null;
  let cachedAmbientEl = null;
  let lastAmbientOp = "";
  let lastAmbientScale = "";
  let ambientPulse = 0;
  let ambientBeatImpulse = 0;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function renderNowAmbient(artworkUrl) {
    const canvas = document.getElementById("nowAmbientCanvas");
    if (!canvas) return;
    const url = artworkUrl ? String(artworkUrl) : "";
    if (!url) {
      canvas.classList.add("is-empty");
      canvas.dataset.src = "";
      return;
    }
    if (ambientCacheUrl === url && ambientCacheCanvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(ambientCacheCanvas, 0, 0, canvas.width, canvas.height);
        canvas.dataset.src = url;
        canvas.classList.remove("is-empty");
        return;
      }
    }
    if (canvas.dataset.src === url && !canvas.classList.contains("is-empty")) {
      return;
    }
    canvas.dataset.src = url;
    canvas.classList.add("is-empty");
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.onload = () => {
      try {
        const off = document.createElement("canvas");
        off.width = 64;
        off.height = 36;
        const octx = off.getContext("2d");
        if (!octx) return;
        const iw = img.naturalWidth || 1;
        const ih = img.naturalHeight || 1;
        const scale = Math.max((off.width + 16) / iw, (off.height + 16) / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (off.width - dw) * 0.5;
        const dy = (off.height - dh) * 0.5;
        octx.filter = "blur(5px) saturate(1.25) brightness(0.42)";
        octx.drawImage(img, dx, dy, dw, dh);
        ambientCacheUrl = url;
        ambientCacheCanvas = off;
        const live = document.getElementById("nowAmbientCanvas");
        if (!live || live.dataset.src !== url) return;
        const lctx = live.getContext("2d");
        if (!lctx) return;
        lctx.clearRect(0, 0, live.width, live.height);
        lctx.drawImage(off, 0, 0, live.width, live.height);
        live.classList.remove("is-empty");
      } catch (_) {}
    };
    img.src = url;
  }

  let lastWaveformDrawTs = 0;

  function renderPlayerBarProgress() {
    const tr = state.nowPlaying;
    const st = state.progress.state;
    const isPlaying = st === "playing" || st === "buffering";
    const navNowChip = document.getElementById("navNowChip");
    if (navNowChip) {
      navNowChip.classList.toggle("is-live", Boolean(tr && isPlaying));
    }
    document.getElementById("iconPlay").classList.toggle("hidden", isPlaying);
    document.getElementById("iconPause").classList.toggle("hidden", !isPlaying);

    if (tr) {
      const dur = state.progress.durationSec || ((tr.durationMs || 0) / 1000);
      const pos = state.progress.positionSec || 0;
      const posText = formatTime(pos);
      const durText = formatTime(dur);
      const te = document.getElementById("timeElapsed");
      const td = document.getElementById("timeDuration");
      if (te && te.textContent !== posText) te.textContent = posText;
      if (td && td.textContent !== durText) td.textContent = durText;
      const ctl = document.getElementById("commentTimeLabel") || document.getElementById("commentLiveTimecode");
      if (ctl && ctl.textContent !== posText) ctl.textContent = posText;
      if (state.miniMode) {
        const mip = document.getElementById("miniIconPlay");
        const mipau = document.getElementById("miniIconPause");
        if (mip && mipau) {
          mip.classList.toggle("hidden", isPlaying);
          mipau.classList.toggle("hidden", !isPlaying);
        }
        const mte = document.getElementById("miniTimeElapsed");
        const mtd = document.getElementById("miniTimeDuration");
        if (mte && mte.textContent !== posText) mte.textContent = posText;
        if (mtd && mtd.textContent !== durText) mtd.textContent = durText;
      }
    }
    if (!isAppHidden()) {
      const nowTs = performance.now();
      const minInterval = 1000 / getFpsLimit();
      if ((nowTs - lastWaveformDrawTs) >= (minInterval - 1.5)) {
        lastWaveformDrawTs = nowTs;
        if (state.miniMode) drawMiniWaveform();
        drawWaveform();
      }
    }
  }

  const rgbaColorCache = new Map();
  let cachedThemeCanvasColors = null;
  let cachedSpectrumGrads = null;

  function invalidateCanvasThemeCache() {
    cachedThemeCanvasColors = null;
    cachedSpectrumGrads = null;
  }

  function cssColorToRgba(raw, alpha) {
    const c = String(raw || "").trim();
    const key = `${c}|${alpha}`;
    const hit = rgbaColorCache.get(key);
    if (hit !== undefined) return hit;

    let result = `rgba(255, 85, 0, ${alpha})`;
    if (c.startsWith("#")) {
      let hex = c.slice(1);
      if (hex.length === 3) {
        hex = hex.split("").map((ch) => ch + ch).join("");
      }
      if (hex.length >= 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
          result = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
      }
    } else {
      const m = c.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (m) result = `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${alpha})`;
    }
    if (rgbaColorCache.size > 128) rgbaColorCache.clear();
    rgbaColorCache.set(key, result);
    return result;
  }

  function getThemeCanvasColors() {
    if (cachedThemeCanvasColors) return cachedThemeCanvasColors;
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue("--accent").trim() || "#ff5500";
    const ink = cs.getPropertyValue("--text-primary").trim() || "#f2ece2";
    cachedThemeCanvasColors = {
      accent,
      ink,
      accentHover: cssColorToRgba(accent, 0.52),
      accentRefl: cssColorToRgba(accent, 0.38),
      inkBuf: cssColorToRgba(ink, 0.34),
      inkBase: cssColorToRgba(ink, 0.14),
      inkEmpty: cssColorToRgba(ink, 0.08),
      inkRefl: cssColorToRgba(ink, 0.07),
      inkGrid: cssColorToRgba(ink, 0.055),
      inkPeak: cssColorToRgba(ink, 0.68),
      inkMidTop: cssColorToRgba(ink, 0.62),
      inkHotMid: cssColorToRgba(ink, 0.56),
      accentHotTop: cssColorToRgba(accent, 0.92),
    };
    return cachedThemeCanvasColors;
  }

  function drawWaveformBars(canvas, wrap, h, hoverRatio, targetBars = 0) {
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    if (w <= 0) return;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const colors = getThemeCanvasColors();

    if (!state.nowPlaying) {
      ctx.fillStyle = colors.inkEmpty;
      ctx.fillRect(0, Math.floor(h * 0.5) - 1, w, 2);
      return;
    }

    const raw = state.waveform.length
      ? state.waveform
      : fallbackWaveform(state.nowPlaying.id);
    let bars = raw;
    if (targetBars > 0 && raw.length > targetBars) {
      bars = [];
      for (let i = 0; i < targetBars; i++) {
        bars.push(raw[Math.floor((i * raw.length) / targetBars)]);
      }
    }

    const trDur = state.progress.durationSec || ((state.nowPlaying.durationMs || 0) / 1000);
    const playRatio = trDur > 0 ? Math.min(1, Math.max(0, state.progress.positionSec / trDur)) : 0;
    const bufRatio = trDur > 0 ? Math.min(1, Math.max(playRatio, state.progress.bufferedSec / trDur)) : 0;

    const count = bars.length;
    const step = w / count;
    const barW = Math.max(1.5, step - 1.5);
    const midY = h * 0.68;

    for (let i = 0; i < count; i++) {
      const ratio = i / count;
      const amp = bars[i];
      const topH = Math.max(2, amp * (h * 0.58));
      const botH = Math.max(1.5, amp * (h * 0.22));
      const x = i * step;

      if (ratio <= playRatio) {
        ctx.fillStyle = colors.accent;
      } else if (hoverRatio !== null && ratio <= hoverRatio) {
        ctx.fillStyle = colors.accentHover;
      } else if (ratio <= bufRatio) {
        ctx.fillStyle = colors.inkBuf;
      } else {
        ctx.fillStyle = colors.inkBase;
      }

      ctx.fillRect(x, midY - topH, barW, topH);
      ctx.fillStyle = ratio <= playRatio ? colors.accentRefl : colors.inkRefl;
      ctx.fillRect(x, midY + 1, barW, botH);
    }
  }

  function drawWaveform() {
    drawWaveformBars(
      document.getElementById("waveformCanvas"),
      document.getElementById("waveformWrap"),
      28,
      state.hoverRatio
    );
  }

  function drawMiniWaveform() {
    drawWaveformBars(
      document.getElementById("miniWaveformCanvas"),
      document.getElementById("miniProgressWrap"),
      22,
      state.miniHoverRatio,
      54
    );
  }

  function drawSpectrum(dtMs = 16.67) {
    const canvas = document.getElementById("nowSpectrumCanvas");
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const colors = getThemeCanvasColors();
    if (!cachedSpectrumGrads || cachedSpectrumGrads.ctx !== ctx || cachedSpectrumGrads.accent !== colors.accent || cachedSpectrumGrads.ink !== colors.ink) {
      const hotGrad = ctx.createLinearGradient(0, 0, 0, 1);
      hotGrad.addColorStop(0, colors.accentHotTop);
      hotGrad.addColorStop(0.28, colors.inkHotMid);
      hotGrad.addColorStop(1, colors.inkBase);

      const midGrad = ctx.createLinearGradient(0, 0, 0, 1);
      midGrad.addColorStop(0, colors.inkMidTop);
      midGrad.addColorStop(1, colors.inkBase);

      const lowGrad = ctx.createLinearGradient(0, 0, 0, 1);
      lowGrad.addColorStop(0, colors.inkBase);
      lowGrad.addColorStop(1, colors.inkEmpty);

      cachedSpectrumGrads = { ctx, accent: colors.accent, ink: colors.ink, hotGrad, midGrad, lowGrad };
    }

    // Subtle dB reference gridlines
    ctx.fillStyle = colors.inkGrid;
    [0.25, 0.5, 0.75].forEach((r) => {
      const y = Math.round(h * r);
      ctx.fillRect(0, y, w, 1);
    });

    const srcBars = Array.isArray(state.spectrumTarget) ? state.spectrumTarget : [];
    const srcLen = srcBars.length || 64;
    const gap = w >= 720 ? 3 : w >= 520 ? 4 : 5;
    const count = Math.max(24, Math.min(64, Math.floor((w + gap) / 13)));
    if (state.spectrumCount !== count) {
      state.spectrumCount = count;
      const badge = document.getElementById("nowSpectrumBandBadge");
      if (badge) badge.textContent = `${count}-band`;
    }
    const barW = Math.max(4, (w - gap * (count - 1)) / count);
    const dtScale = Math.min(2.5, Math.max(0.12, (dtMs || 16.67) / 16.67));
    const attackRate = 1 - Math.pow(1 - 0.38, dtScale);
    const decayRate = 1 - Math.pow(1 - 0.19, dtScale);
    const peakDrop = 0.0065 * dtScale;
    let moving = false;

    for (let i = 0; i < count; i++) {
      let target = 0;
      if (srcLen > 0) {
        const fPos = count > 1 ? (i / (count - 1)) * (srcLen - 1) : 0;
        const lo = Math.floor(fPos);
        const hi = Math.min(srcLen - 1, lo + 1);
        const frac = fPos - lo;
        const interp = Number(srcBars[lo] || 0) * (1 - frac) + Number(srcBars[hi] || 0) * frac;
        target = Math.max(0, Math.min(1, interp));
      }
      const cur = Number(state.spectrumBars[i] || 0);
      const next = cur + (target - cur) * (target > cur ? attackRate : decayRate);
      state.spectrumBars[i] = next < 0.002 ? 0 : next;

      let peak = Number(state.spectrumPeaks[i] || 0);
      if (state.spectrumBars[i] >= peak) {
        peak = state.spectrumBars[i];
      } else {
        peak = Math.max(0, peak - peakDrop);
      }
      state.spectrumPeaks[i] = peak < 0.002 ? 0 : peak;

      if (Math.abs(target - state.spectrumBars[i]) > 0.003 || state.spectrumPeaks[i] > 0.003) {
        moving = true;
      }

      const x = Math.round(i * (barW + gap));
      const amp = state.spectrumBars[i];
      const barH = Math.max(2, amp * (h - 8));
      const y = h - barH;

      ctx.setTransform(dpr, 0, 0, dpr * barH, 0, y * dpr);
      ctx.fillStyle = amp >= 0.62 ? cachedSpectrumGrads.hotGrad : amp > 0.04 ? cachedSpectrumGrads.midGrad : cachedSpectrumGrads.lowGrad;
      ctx.fillRect(x, 0, barW, 1);
    }

    const dtSec = Math.min(0.05, Math.max(0.001, (dtMs || 16.67) / 1000));
    ambientBeatImpulse *= Math.exp(-dtSec * 4.8);
    if (ambientBeatImpulse < 0.003) ambientBeatImpulse = 0;
    const beatTarget = Math.min(1, Math.max(Math.max(0, Math.min(1, state.beatLevel || 0)) * 0.65, ambientBeatImpulse));
    const beatAttack = 1 - Math.exp(-dtSec * 20);
    const beatDecay = 1 - Math.exp(-dtSec * 5.2);
    ambientPulse += (beatTarget - ambientPulse) * (beatTarget > ambientPulse ? beatAttack : beatDecay);
    if (ambientPulse < 0.002) ambientPulse = 0;

    if (!cachedAmbientEl || !cachedAmbientEl.isConnected) {
      cachedAmbientEl = document.getElementById("nowAmbientCanvas");
      lastAmbientOp = "";
      lastAmbientScale = "";
    }
    if (cachedAmbientEl && !cachedAmbientEl.classList.contains("is-empty") && !prefersReducedMotion()) {
      const isLight = document.documentElement.dataset.theme === "daylight";
      const baseOp = isLight ? 0.46 : 0.52;
      const opRange = isLight ? 0.40 : 0.48;
      const scaleRange = isLight ? 0.038 : 0.050;
      const nextOp = Math.min(1, baseOp + ambientPulse * opRange).toFixed(3);
      const nextScale = `scale(${(1.05 + ambientPulse * scaleRange).toFixed(4)})`;
      if (nextOp !== lastAmbientOp) {
        lastAmbientOp = nextOp;
        cachedAmbientEl.style.opacity = nextOp;
      }
      if (nextScale !== lastAmbientScale) {
        lastAmbientScale = nextScale;
        cachedAmbientEl.style.transform = nextScale;
      }
    }
    if (ambientPulse > 0.004 || ambientBeatImpulse > 0.004 || (state.beatLevel || 0) > 0.004) {
      moving = true;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < count; i++) {
      const peak = state.spectrumPeaks[i];
      if (peak > 0.03) {
        const x = Math.round(i * (barW + gap));
        const peakY = Math.max(0, Math.min(h - 2, Math.round(h - peak * (h - 8) - 2)));
        ctx.fillStyle = peak >= 0.60 ? colors.accent : colors.inkPeak;
        ctx.fillRect(x, peakY, barW, 2);
      }
    }
    return moving;
  }

  let lastSpectrumDrawTs = 0;

  function scheduleSpectrumDraw() {
    if (state.spectrumRafId || isAppHidden() || state.view !== "now") return;
    const step = (now) => {
      state.spectrumRafId = 0;
      if (isAppHidden() || state.view !== "now") return;
      const minInterval = 1000 / getFpsLimit();
      const elapsed = lastSpectrumDrawTs > 0 ? (now - lastSpectrumDrawTs) : minInterval;
      if (lastSpectrumDrawTs > 0 && elapsed < (minInterval - 1.5)) {
        state.spectrumRafId = window.requestAnimationFrame(step);
        return;
      }
      lastSpectrumDrawTs = now;
      const keepGoing = drawSpectrum(elapsed);
      if (keepGoing) {
        state.spectrumRafId = window.requestAnimationFrame(step);
      }
    };
    state.spectrumRafId = window.requestAnimationFrame(step);
  }

  let toastTimer = null;
  function showToast(level, message, actionUrl = "", actionLabel = "", onAction = null) {
    if (!message) return;
    const stack = document.getElementById("toastStack");
    stack.innerHTML = "";
    const el = document.createElement("div");
    el.className = `toast ${level === "error" ? "error" : ""}`;
    const span = document.createElement("span");
    span.textContent = message;
    el.appendChild(span);
    if (onAction && actionLabel) {
      const btn = document.createElement("button");
      btn.className = "toast-action-btn";
      btn.type = "button";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        stack.innerHTML = "";
        onAction();
      });
      el.appendChild(btn);
    } else if (actionUrl) {
      const btn = document.createElement("button");
      btn.className = "toast-action-btn";
      btn.type = "button";
      btn.textContent = t("browserCheckAction");
      btn.addEventListener("click", () => {
        stack.innerHTML = "";
        send("openBrowserCheck", { url: actionUrl });
      });
      el.appendChild(btn);
    }
    stack.appendChild(el);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      stack.innerHTML = "";
    }, (actionUrl || onAction) ? 12000 : 3600);
  }

  function updateVolumeUi() {
    const pct = Math.round((state.settings.volume || 0) * 100);
    const volSlider = document.getElementById("volumeSlider");
    volSlider.value = String(pct);
    setRangePct(volSlider);
    document.getElementById("volumeLabel").textContent = `${state.settings.muted ? 0 : pct}%`;
    document.getElementById("iconVolOn").classList.toggle("hidden", Boolean(state.settings.muted));
    document.getElementById("iconVolOff").classList.toggle("hidden", !state.settings.muted);
    const mv = document.getElementById("miniVolumeSlider");
    if (mv) {
      mv.value = String(pct);
      setRangePct(mv);
    }
    const mOn = document.getElementById("miniIconVolOn");
    const mOff = document.getElementById("miniIconVolOff");
    if (mOn && mOff) {
      mOn.classList.toggle("hidden", Boolean(state.settings.muted));
      mOff.classList.toggle("hidden", !state.settings.muted);
    }
  }

  const SPLASH_SLOW_MS = 6000;
  const SPLASH_TIMEOUT_MS = 18000;
  const SPLASH_COVER_TIMEOUT_MS = 4500;
  const SPLASH_MIN_VISIBLE_MS = 320;

  const splash = {
    el: null,
    statusEl: null,
    progressFillEl: null,
    alertEl: null,
    alertTitleEl: null,
    alertTextEl: null,
    actionsEl: null,
    retryBtn: null,
    skipBtn: null,
    active: true,
    leaving: false,
    bootstrapped: false,
    discoverDone: false,
    coverCheckId: 0,
    mode: "loading",
    statusKey: "splashConnecting",
    errorText: "",
    progress: 16,
    startedAt: Date.now(),
    slowTimer: null,
    timeoutTimer: null,
    coverTimer: null,
    leaveTimer: null,
  };

  function clearSplashTimers() {
    if (splash.slowTimer) { clearTimeout(splash.slowTimer); splash.slowTimer = null; }
    if (splash.timeoutTimer) { clearTimeout(splash.timeoutTimer); splash.timeoutTimer = null; }
    if (splash.coverTimer) { clearTimeout(splash.coverTimer); splash.coverTimer = null; }
  }

  function setSplashProgress(pct) {
    const clamped = Math.max(splash.progress, Math.min(100, Math.round(pct)));
    splash.progress = clamped;
    if (splash.progressFillEl) {
      splash.progressFillEl.style.width = `${clamped}%`;
    }
  }

  function renderSplashUi() {
    if (!splash.el || !splash.active) return;
    splash.el.classList.toggle("is-slow", splash.mode === "slow");
    splash.el.classList.toggle("is-timeout", splash.mode === "timeout");
    splash.el.classList.toggle("is-error", splash.mode === "error");

    if (splash.statusEl) {
      splash.statusEl.textContent = t(splash.statusKey);
    }
    if (splash.retryBtn) {
      splash.retryBtn.textContent = t("retry");
    }
    if (splash.skipBtn) {
      splash.skipBtn.textContent = t("splashSkipBtn");
    }
    const minBtn = document.getElementById("btnSplashMin");
    const maxBtn = document.getElementById("btnSplashMax");
    const closeBtn = document.getElementById("btnSplashClose");
    if (minBtn) minBtn.title = t("splashWinMinTitle");
    if (maxBtn) maxBtn.title = t("splashWinMaxTitle");
    if (closeBtn) closeBtn.title = t("splashWinCloseTitle");

    const showAlert = splash.mode === "slow" || splash.mode === "timeout" || splash.mode === "error";
    if (splash.alertEl) splash.alertEl.classList.toggle("hidden", !showAlert);
    if (splash.actionsEl) splash.actionsEl.classList.toggle("hidden", !showAlert);
    if (showAlert && splash.alertTitleEl && splash.alertTextEl) {
      if (splash.mode === "slow") {
        splash.alertTitleEl.textContent = t("splashSlowTitle");
        splash.alertTextEl.textContent = t("splashSlowText");
      } else if (splash.mode === "timeout") {
        splash.alertTitleEl.textContent = t("splashTimeoutTitle");
        splash.alertTextEl.textContent = t("splashTimeoutText");
      } else {
        splash.alertTitleEl.textContent = t("splashErrorTitle");
        const detail = String(splash.errorText || "").trim();
        const fallback = t("splashErrorFallback");
        splash.alertTextEl.textContent = detail ? `${detail} — ${fallback}` : fallback;
      }
    }
  }

  function startSplashWatchdog() {
    clearSplashTimers();
    splash.slowTimer = setTimeout(() => {
      if (!splash.active || splash.leaving || splash.mode !== "loading") return;
      splash.mode = "slow";
      renderSplashUi();
    }, SPLASH_SLOW_MS);

    splash.timeoutTimer = setTimeout(() => {
      if (!splash.active || splash.leaving) return;
      if (splash.mode === "loading" || splash.mode === "slow") {
        splash.mode = "timeout";
        renderSplashUi();
      }
    }, SPLASH_TIMEOUT_MS);
  }

  function dismissSplash(immediate = false) {
    if (!splash.active || splash.leaving) return;
    splash.leaving = true;
    splash.coverCheckId += 1;
    clearSplashTimers();
    setSplashProgress(100);

    const beginFade = () => {
      document.body.classList.remove("splash-open");
      if (!splash.el) {
        splash.active = false;
        return;
      }
      requestAnimationFrame(() => {
        if (!splash.el) return;
        splash.el.classList.add("is-leaving");
      });
      if (splash.leaveTimer) clearTimeout(splash.leaveTimer);
      splash.leaveTimer = setTimeout(() => {
        splash.active = false;
        if (splash.el) splash.el.classList.add("hidden");
      }, 660);
    };

    if (immediate) {
      beginFade();
    } else {
      const waitMs = Math.max(0, SPLASH_MIN_VISIBLE_MS - (Date.now() - splash.startedAt));
      setTimeout(beginFade, waitMs);
    }
  }

  function waitForSplashCovers() {
    if (!splash.active || splash.leaving) return;
    const checkId = ++splash.coverCheckId;
    splash.statusKey = "splashLoadingCovers";
    renderSplashUi();

    requestAnimationFrame(() => {
      if (!splash.active || splash.leaving || checkId !== splash.coverCheckId) return;
      const root = document.getElementById("mainView");
      const allImgs = root ? Array.from(root.querySelectorAll("img")) : [];
      const seen = new Set();
      const pending = [];
      let total = 0;

      for (const img of allImgs) {
        const src = (img.getAttribute("src") || "").trim();
        if (!src || src.startsWith("data:") || seen.has(src)) continue;
        seen.add(src);
        total += 1;
        if (total > 16) break;
        if (!img.complete) {
          pending.push(img);
        }
      }

      if (pending.length === 0) {
        dismissSplash(false);
        return;
      }

      const trackedTotal = pending.length;
      let doneCount = 0;
      const finishOne = () => {
        if (!splash.active || splash.leaving || checkId !== splash.coverCheckId) return;
        doneCount += 1;
        setSplashProgress(74 + (doneCount / trackedTotal) * 26);
        if (doneCount >= trackedTotal) {
          if (splash.coverTimer) { clearTimeout(splash.coverTimer); splash.coverTimer = null; }
          dismissSplash(false);
        }
      };

      for (const img of pending) {
        img.addEventListener("load", finishOne, { once: true });
        img.addEventListener("error", finishOne, { once: true });
      }

      if (splash.coverTimer) clearTimeout(splash.coverTimer);
      splash.coverTimer = setTimeout(() => {
        if (!splash.active || splash.leaving || checkId !== splash.coverCheckId) return;
        dismissSplash(false);
      }, SPLASH_COVER_TIMEOUT_MS);
    });
  }

  function handleSplashRetry() {
    if (!splash.active || splash.leaving) return;
    splash.mode = "loading";
    splash.errorText = "";
    splash.statusKey = "splashRetrying";
    splash.progress = Math.max(24, Math.min(splash.progress, 44));
    if (splash.progressFillEl) splash.progressFillEl.style.width = `${splash.progress}%`;
    renderSplashUi();
    startSplashWatchdog();
    if (!splash.bootstrapped) {
      send("init");
    } else {
      state.discover.loading = true;
      state.discover.error = "";
      send("checkNetwork");
      send("loadDiscover", { force: true });
    }
  }

  function initSplashScreen() {
    splash.el = document.getElementById("splashScreen");
    if (!splash.el) {
      splash.active = false;
      return;
    }
    splash.statusEl = document.getElementById("splashStatus");
    splash.progressFillEl = document.getElementById("splashProgressFill");
    splash.alertEl = document.getElementById("splashAlert");
    splash.alertTitleEl = document.getElementById("splashAlertTitle");
    splash.alertTextEl = document.getElementById("splashAlertText");
    splash.actionsEl = document.getElementById("splashActions");
    splash.retryBtn = document.getElementById("btnSplashRetry");
    splash.skipBtn = document.getElementById("btnSplashSkip");

    const minBtn = document.getElementById("btnSplashMin");
    const maxBtn = document.getElementById("btnSplashMax");
    const closeBtn = document.getElementById("btnSplashClose");
    if (minBtn) minBtn.addEventListener("click", () => send("winMinimize"));
    if (maxBtn) maxBtn.addEventListener("click", () => send("winToggleMaximize"));
    if (closeBtn) closeBtn.addEventListener("click", () => send("winClose"));
    if (splash.retryBtn) splash.retryBtn.addEventListener("click", handleSplashRetry);
    if (splash.skipBtn) splash.skipBtn.addEventListener("click", () => dismissSplash(true));

    splash.startedAt = Date.now();
    document.body.classList.add("splash-open");
    setSplashProgress(18);
    renderSplashUi();
    startSplashWatchdog();
  }

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener("message", (ev) => {
      const msg = ev.data;
      if (!msg || !msg.event) return;
      const p = msg.payload || {};

      switch (msg.event) {
        case "bootstrap":
          state.user = p.user || null;
          state.settings = { ...state.settings, ...(p.settings || {}) };
          state.lang = state.settings.language || "ru";
          state.audioDevices = p.audioDevices || [];
          state.pinnedPlaylists = p.pinnedPlaylists || [];
          state.cacheBytes = p.cacheBytes || 0;
          if (p.appVersion) state.appVersion = p.appVersion;
          if (p.appCommit) state.appCommit = p.appCommit;
          state.dislikedTracks = new Set(p.dislikedIds || []);
          state.dislikedCount = Number(p.dislikedCount ?? state.dislikedTracks.size);
          applyAppearance();
          applyStaticI18n();
          renderAccountBox();
          renderPinnedSidebar();
          updateVolumeUi();
          updateDspUi();
          updateSidebarCounts();
          updateTopWaveBtn();
          updateWindowControlsUi();
          renderPlayerBar();
          renderMain();
          if (splash.active) {
            splash.bootstrapped = true;
            if (splash.mode === "loading" || splash.mode === "slow") {
              splash.statusKey = "splashLoadingHome";
            }
            setSplashProgress(44);
            renderSplashUi();
          }
          break;

        case "windowState":
          state.windowMaximized = Boolean(p.maximized);
          updateWindowControlsUi();
          break;

        case "windowVisibility":
          state.windowHidden = !p.visible;
          syncWindowHiddenState();
          break;

        case "miniModeUpdated":
          state.miniMode = Boolean(p.miniMode);
          if (state.miniMode && splash.active) dismissSplash(true);
          document.body.classList.toggle("mini-mode", state.miniMode);
          const miniDeckEl = document.getElementById("miniDeck");
          if (miniDeckEl) miniDeckEl.classList.toggle("hidden", !state.miniMode);
          updateMiniDeck();
          setTimeout(() => {
            if (state.miniMode) {
              drawMiniWaveform();
            } else {
              drawWaveform();
              drawSpectrum();
            }
          }, 40);
          break;

        case "networkStatus":
          state.network = { ...state.network, ...p };
          if (state.view === "settings") renderMain();
          break;

        case "navAction":
          if (p.dir === "back") goBack();
          else if (p.dir === "forward") goForward();
          break;

        case "authModalState":
          state.authModalOpen = Boolean(p.open);
          renderAccountBox();
          if (state.view === "stream" || state.view === "likes" || state.view === "library") {
            renderMain();
          }
          break;

        case "authUpdated": {
          const prevUserId = state.user ? Number(state.user.id || 0) : 0;
          state.user = p.user || null;
          const nextUserId = state.user ? Number(state.user.id || 0) : 0;
          const userSwitched = prevUserId !== nextUserId && (prevUserId > 0 || !state.user);
          state.authModalOpen = false;
          if (!state.user) {
            state.followedArtists = new Set();
            state.repostedTracks = new Set();
          }
          state.stream = { tracks: [], playlists: [], nextHref: "", loadedAt: 0, loading: false, error: "" };
          state.likes = { tracks: [], nextHref: "", loading: false, error: "" };
          state.library = { playlists: [], loading: false, error: "" };
          if (userSwitched) {
            state.wave = { ...state.wave, tracks: [], loadedAt: 0, loading: false, error: "" };
          }
          renderAccountBox();
          if (state.user && state.view === "stream") {
            if (state.streamTab === "wave") {
              if (state.wave.tracks.length === 0 && !state.wave.loading && state.wave.loadedAt === 0) {
                state.wave.loading = true;
                state.tasteDirty = false;
                send("loadWave", {
                  append: false,
                  forceRefresh: false,
                  seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
                  excludeIds: [],
                });
              }
            } else {
              state.stream.loading = true;
              send("loadStream", { forceRefresh: true });
            }
          } else if (state.user && state.view === "likes") {
            state.likes.loading = true;
            send("loadLikes", {});
          } else if (state.user && state.view === "library") {
            state.library.loading = true;
            send("loadLibrary");
          }
          renderMain();
          break;
        }

        case "socialIdsSynced": {
          state.followedArtists = new Set(p.followedArtistIds || []);
          state.repostedTracks = new Set(p.repostedTrackIds || []);
          [
            state.discover.charts,
            state.wave.tracks,
            state.stream.tracks,
            state.history.tracks,
            state.search.tracks,
            state.related.tracks,
            state.queue.tracks,
            state.playlistDetail.data ? state.playlistDetail.data.tracks : null,
            state.artistDetail.tracks,
          ].forEach((list) => {
            if (!list) return;
            list.forEach((tr) => {
              tr.reposted = state.repostedTracks.has(tr.id);
            });
          });
          if (state.nowPlaying) {
            state.nowPlaying.reposted = state.repostedTracks.has(state.nowPlaying.id);
          }
          if (state.view === "now" || state.view === "artist") renderMain();
          break;
        }

        case "followUpdated": {
          const aid = Number(p.artistId || p.userId || 0);
          const followed = Boolean(p.followed);
          if (aid > 0) {
            if (followed) state.followedArtists.add(aid);
            else state.followedArtists.delete(aid);
            if (state.artistDetail.user && state.artistDetail.user.id === aid) {
              state.artistDetail.user.followed = followed;
            }
            document.querySelectorAll(`[data-follow-artist="${aid}"]`).forEach((btn) => {
              btn.classList.toggle("active", followed);
              btn.textContent = followed ? t("followingArtist") : t("follow");
            });
            const fBtn = document.getElementById("btnArtistFollow");
            if (fBtn && (!fBtn.dataset.followArtist || Number(fBtn.dataset.followArtist) === aid)) {
              fBtn.classList.toggle("active", followed);
              fBtn.textContent = followed ? t("followingBtn") : t("followBtn");
            }
            const nfBtn = document.getElementById("btnNowFollow");
            if (nfBtn && state.nowPlaying && state.nowPlaying.artistId === aid) {
              nfBtn.classList.toggle("active", followed);
              nfBtn.textContent = followed ? t("followingBtn") : t("followBtn");
            }
            state.tasteDirty = true;
            state.stream.loadedAt = 0;
          }
          break;
        }

        case "repostUpdated": {
          const tid = Number(p.trackId || 0);
          const reposted = Boolean(p.reposted);
          if (tid > 0) {
            if (reposted) state.repostedTracks.add(tid);
            else state.repostedTracks.delete(tid);
            if (state.nowPlaying && state.nowPlaying.id === tid) {
              state.nowPlaying.reposted = reposted;
              const repBtn = document.getElementById("btnNowRepost");
              if (repBtn) {
                repBtn.classList.toggle("active", reposted);
                repBtn.textContent = reposted ? t("reposted") : t("repost");
              }
            }
          }
          break;
        }

        case "dislikeUpdated": {
          const tid = Number(p.trackId || 0);
          const disliked = Boolean(p.disliked);
          if (tid > 0) {
            state.tasteDirty = true;
            if (disliked) {
              state.dislikedTracks.add(tid);
              state.wave.tracks = state.wave.tracks.filter((x) => x.id !== tid);
              if (p.track && p.track.id === tid && !state.dislikedList.tracks.some((x) => x.id === tid)) {
                state.dislikedList.tracks = [p.track, ...state.dislikedList.tracks];
              }
            } else {
              state.dislikedTracks.delete(tid);
              state.dislikedList.tracks = state.dislikedList.tracks.filter((x) => x.id !== tid);
            }
            document.querySelectorAll(`.track-row [data-act="dislike"][data-track-id="${tid}"]`).forEach((btn) => {
              btn.classList.toggle("active", disliked);
            });
          }
          if (p.dislikedCount !== undefined) state.dislikedCount = Number(p.dislikedCount);
          const pDis = document.getElementById("btnPlayerDislike");
          if (pDis && state.nowPlaying && state.nowPlaying.id === tid) {
            pDis.classList.toggle("active", disliked);
          }
          const mDis = document.getElementById("btnMiniDislike");
          if (mDis && state.nowPlaying && state.nowPlaying.id === tid) {
            mDis.classList.toggle("active", disliked);
          }
          const btnDis = document.getElementById("btnNowDislike");
          if (btnDis && state.nowPlaying && state.nowPlaying.id === tid) {
            btnDis.classList.toggle("active", disliked);
          }
          if (state.view === "stream" && state.streamTab === "wave") {
            renderMain();
          } else if (state.view === "settings" || (state.view === "history" && state.historyTab === "disliked")) {
            renderMain();
          }
          break;
        }

        case "dislikedTracksLoaded":
          state.dislikedList = { tracks: Array.isArray(p.tracks) ? p.tracks : [], loading: false };
          if (p.dislikedCount !== undefined) state.dislikedCount = Number(p.dislikedCount);
          if (state.view === "history" && state.historyTab === "disliked") renderMain();
          break;

        case "imagePaletteLoaded": {
          const u = p.url || "";
          if (u) {
            pendingPaletteUrls.delete(u);
            state.avatarPaletteCache.set(u, { c1: p.c1 || "", c2: p.c2 || p.c1 || "" });
            const mainEl = document.getElementById("mainView");
            if (mainEl && mainEl.dataset.ambientUrl === u) {
              applyPageAmbientPalette(mainEl, p.c1 || "", p.c2 || p.c1 || "");
            }
            const waveStage = document.getElementById("waveStage");
            if (waveStage && waveStage.dataset.ambientUrl === u) {
              applyWaveStagePalette(p.c1 || "", p.c2 || p.c1 || "");
            }
          }
          break;
        }

        case "dislikedCleared":
          state.dislikedTracks = new Set();
          state.dislikedCount = 0;
          state.dislikedList = { tracks: [], loading: false };
          document.querySelectorAll('.track-row [data-act="dislike"], #btnPlayerDislike, #btnMiniDislike, #btnNowDislike').forEach((btn) => {
            btn.classList.remove("active");
          });
          if (state.view === "settings" || (state.view === "history" && state.historyTab === "disliked")) renderMain();
          break;

        case "likedIdsSynced": {
          const idSet = new Set(p.ids || []);
          updateAllTrackArrays(0, (tr) => {
            tr.liked = idSet.has(tr.id);
          });
          renderPlayerBar();
          syncAllLikedHeartsInDom(idSet);
          break;
        }

        case "discoverLoaded":
          state.discover = {
            sections: p.sections || [],
            charts: p.charts || [],
            loading: false,
            error: p.error || "",
          };
          if (state.view === "discover" || state.view === "mixes") renderMain();
          if (splash.active && !splash.leaving) {
            splash.discoverDone = true;
            const hasContent = state.discover.sections.length > 0 || state.discover.charts.length > 0;
            if (state.discover.error && !hasContent) {
              clearSplashTimers();
              splash.mode = "error";
              splash.errorText = state.discover.error;
              renderSplashUi();
            } else {
              splash.mode = "loading";
              splash.errorText = "";
              clearSplashTimers();
              setSplashProgress(74);
              waitForSplashCovers();
            }
          }
          break;

        case "recentMixesLoaded":
          state.recentMixes = {
            mixes: p.mixes || [],
            loading: false,
          };
          if (state.view === "discover" && !state.discover.loading) {
            renderMain();
          } else if (state.view === "mixes" && !state.discover.loading) {
            renderMain();
          }
          break;

        case "tasteProfileUpdated":
          state.tasteProfile = {
            updatedAtSec: p.updatedAtSec || 0,
            nextRefreshSec: p.nextRefreshSec || 0,
            intervalHours: p.intervalHours || 12,
            artists: Array.isArray(p.artists) ? p.artists : [],
            genres: Array.isArray(p.genres) ? p.genres : [],
          };
          state.wave.tasteArtists = [];
          state.wave.tasteGenres = [];
          if (state.tasteSyncPending) {
            state.tasteSyncPending = false;
            showToast("info", t("tasteSyncDoneToast"));
          }
          if (state.view === "stream" && state.streamTab === "wave") renderMain();
          break;

        case "customMixesUpdated":
          state.mixLab.savedMixes = p.savedMixes || [];
          state.mixLab.mixHistory = p.mixHistory || [];
          if (!state.mixLab.activeMix) {
            state.mixLab.activeMix = state.mixLab.mixHistory[0] || state.mixLab.savedMixes[0] || null;
          } else {
            const aid = state.mixLab.activeMix.id;
            const refreshed = state.mixLab.savedMixes.find((x) => x.id === aid)
              || state.mixLab.mixHistory.find((x) => x.id === aid);
            if (refreshed) state.mixLab.activeMix = refreshed;
          }
          if (state.view === "mixlab") renderMain();
          break;

        case "mixCandidatesLoaded":
          state.mixLab.candidates = p.tracks || [];
          state.mixLab.candidatesLoading = false;
          if (state.view === "mixlab") renderMain();
          break;

        case "customMixGenerated":
          state.mixLab.loading = false;
          if (p.mix) {
            state.mixLab.activeMix = p.mix;
            state.mixLab.seeds = [...(p.mix.seeds || [])];
          }
          if (state.view === "mixlab") renderMain();
          break;

        case "streamLoaded":
          state.stream.tracks = p.append ? [...state.stream.tracks, ...(p.tracks || [])] : p.tracks || [];
          state.stream.playlists = p.append ? [...state.stream.playlists, ...(p.playlists || [])] : p.playlists || [];
          state.stream.nextHref = p.nextHref || "";
          state.stream.error = p.error || "";
          if (!p.append) state.stream.loadedAt = Date.now();
          state.stream.loading = false;
          if (state.view === "stream" && state.streamTab === "following") renderMain();
          break;

        case "waveLoaded": {
          const incoming = p.tracks || [];
          if (p.append) {
            const seen = new Set(state.wave.tracks.map((tr) => tr.id));
            const uniqueNew = incoming.filter((tr) => !seen.has(tr.id));
            state.wave.tracks = [...state.wave.tracks, ...uniqueNew].slice(-120);
            if (Array.isArray(p.tasteArtists) && p.tasteArtists.length > 0) state.wave.tasteArtists = p.tasteArtists;
            if (Array.isArray(p.tasteGenres) && p.tasteGenres.length > 0) state.wave.tasteGenres = p.tasteGenres;
          } else {
            state.wave.tracks = incoming;
            state.wave.tasteArtists = Array.isArray(p.tasteArtists) ? p.tasteArtists : [];
            state.wave.tasteGenres = Array.isArray(p.tasteGenres) ? p.tasteGenres : [];
            state.wave.loadedAt = Date.now();
            state.tasteDirty = false;
          }
          if (p.basis) state.wave.basis = p.basis;
          state.wave.error = p.error || "";
          state.wave.loading = false;
          if (state.view === "stream" && state.streamTab === "wave") renderMain();
          break;
        }

        case "likesLoaded":
          state.likes.tracks = p.append ? [...state.likes.tracks, ...(p.tracks || [])] : p.tracks || [];
          state.likes.nextHref = p.nextHref || "";
          state.likes.loading = false;
          updateSidebarCounts();
          if (state.view === "likes") renderMain();
          break;

        case "libraryLoaded":
          state.library = { playlists: p.playlists || [], loading: false, error: p.error || "" };
          updateSidebarCounts();
          if (!document.getElementById("playlistModal").classList.contains("hidden")) {
            renderPlaylistModalList();
          }
          if (state.view === "library") renderMain();
          if (state.playlistModalTrack) renderPlaylistPickerList();
          break;

        case "playlistCreated":
          if (p.playlist) {
            state.library.playlists = [p.playlist, ...state.library.playlists.filter((x) => x.id !== p.playlist.id)];
            updateSidebarCounts();
            if (state.view === "library") renderMain();
            if (state.playlistModalTrack) renderPlaylistPickerList();
          }
          break;

        case "playlistDeleted":
          if (p.playlistId) {
            state.library.playlists = state.library.playlists.filter((x) => x.id !== p.playlistId);
            updateSidebarCounts();
            if (state.view === "playlist" && state.playlistDetail.data && state.playlistDetail.data.id === p.playlistId) {
              state.playlistDetail = { data: null, loading: false, error: "" };
              applyRoute({ view: "library" }, true);
            } else if (state.view === "library") {
              renderMain();
            }
          }
          break;

        case "historyLoaded":
          state.history = { tracks: p.tracks || [], loading: false, error: p.error || "" };
          updateSidebarCounts();
          if (state.view === "history") renderMain();
          else if (state.view === "discover" && !state.discover.loading) updateDiscoverRecentPanelsInPlace();
          break;

        case "offlineLoaded":
          state.offline = { tracks: p.tracks || [], totalBytes: p.totalBytes || 0, loading: false };
          updateSidebarCounts();
          if (state.view === "offline") renderMain();
          break;

        case "offlineTrackChanged":
          updateAllTrackArrays(p.trackId, (tr) => {
            tr.offlineCached = Boolean(p.offline);
          });
          syncOfflineStateInDom(p.trackId, Boolean(p.offline));
          break;

        case "statsLoaded":
          state.stats = {
            totalPlays: p.totalPlays || 0,
            totalDurationMs: p.totalDurationMs || 0,
            uniqueTracks: p.uniqueTracks || 0,
            uniqueArtists: p.uniqueArtists || 0,
            topTracks: p.topTracks || [],
            topArtists: p.topArtists || [],
            topMixes: p.topMixes || [],
            periods: p.periods || null,
            loading: false,
          };
          if (state.view === "stats" || state.view === "artist") renderMain();
          break;

        case "pinnedPlaylistsUpdated":
          state.pinnedPlaylists = p.playlists || [];
          renderPinnedSidebar();
          if (state.view === "library" || state.view === "playlist" || state.view === "discover" ||
              state.view === "mixes" || state.view === "artist" || state.view === "stream" || state.view === "search") {
            renderMain();
          }
          break;

        case "userLikesFetched":
          state.copyLikes.loading = false;
          state.copyLikes.error = p.error || "";
          state.copyLikes.user = p.user || null;
          state.copyLikes.tracks = p.tracks || [];
          state.copyLikes.pasteDone = 0;
          state.copyLikes.pasteTotal = 0;
          state.copyLikes.pasteAdded = 0;
          if (state.view === "likes") renderMain();
          break;

        case "pasteLikesProgress": {
          const wasPasting = state.copyLikes.pasting;
          state.copyLikes.pasting = !Boolean(p.finished);
          state.copyLikes.pasteDone = Number(p.done || 0);
          state.copyLikes.pasteTotal = Number(p.total || 0);
          state.copyLikes.pasteAdded = Number(p.added || 0);
          state.copyLikes.pasteFailed = Number(p.failed || 0);
          if (state.view === "likes") {
            if (!p.finished && wasPasting === state.copyLikes.pasting) {
              const txtEl = document.getElementById("copyLikesProgressText");
              const fillEl = document.getElementById("copyLikesProgressFill");
              if (txtEl) {
                txtEl.textContent = t("copyLikesProgressFmt")
                  .replace("{done}", formatNumber(state.copyLikes.pasteDone))
                  .replace("{total}", formatNumber(state.copyLikes.pasteTotal))
                  .replace("{added}", formatNumber(state.copyLikes.pasteAdded));
              }
              if (fillEl && state.copyLikes.pasteTotal > 0) {
                const pct = Math.min(100, Math.round((state.copyLikes.pasteDone / state.copyLikes.pasteTotal) * 100));
                fillEl.style.width = `${pct}%`;
              }
            } else {
              renderMain();
            }
          }
          break;
        }

        case "playlistLoaded":
          if (p.playlist) {
            state.playlistDetail = { data: p.playlist, loading: false, error: p.error || "" };
          } else {
            state.playlistDetail.loading = false;
            state.playlistDetail.error = p.error || "";
          }
          if (state.view === "playlist") {
            reportUiContextNow();
            renderMain();
          }
          break;

        case "artistLoaded":
          if (p.user && p.user.id && p.followed !== undefined) {
            if (p.followed) state.followedArtists.add(p.user.id);
            else state.followedArtists.delete(p.user.id);
          }
          state.artistDetail = {
            user: p.user || null,
            tracks: p.tracks || [],
            likes: p.likes || [],
            reposts: p.reposts || [],
            playlists: p.playlists || [],
            artistTab: (state.artistDetail && state.artistDetail.user && p.user && state.artistDetail.user.id === p.user.id && state.artistDetail.artistTab)
              ? state.artistDetail.artistTab
              : "tracks",
            loading: false,
            error: p.error || "",
          };
          if (state.view === "artist") {
            reportUiContextNow();
            renderMain();
          }
          break;

        case "urlResolved":
          if (p.kind === "track" && p.track) {
            navigateTo("now");
          } else if (p.kind === "playlist" && p.playlist) {
            openPlaylist(p.playlist, true);
          } else if (p.kind === "user" && p.user && p.user.id) {
            openArtist(p.user.id, true);
          }
          break;

        case "relatedLoaded":
          if (state.nowPlaying && p.trackId === state.nowPlaying.id) {
            state.related = { trackId: p.trackId, tracks: p.tracks || [], loading: false };
            if (state.view === "now") renderMain();
          }
          break;

        case "trackDetailLoaded":
          if (p.track && state.nowPlaying && p.track.id === state.nowPlaying.id) {
            if (p.artistFollowed !== undefined && p.track.artistId > 0) {
              if (p.artistFollowed) state.followedArtists.add(p.track.artistId);
              else state.followedArtists.delete(p.track.artistId);
            }
            state.nowPlaying = { ...state.nowPlaying, ...p.track };
            renderPlayerBar();
            if (state.view === "now") renderMain();
          }
          break;

        case "commentsLoaded":
          if (state.nowPlaying && p.trackId === state.nowPlaying.id) {
            state.comments = {
              trackId: p.trackId,
              items: p.append ? [...state.comments.items, ...(p.comments || [])] : (p.comments || []),
              nextHref: p.nextHref || "",
              loading: false,
              error: p.error || "",
            };
            if (state.view === "now") renderMain();
          }
          break;

        case "repostUpdated":
          if (p.reposted) state.repostedTracks.add(p.trackId);
          else state.repostedTracks.delete(p.trackId);
          updateAllTrackArrays(p.trackId, (tr) => {
            tr.reposted = Boolean(p.reposted);
          });
          syncRepostStateInDom(p.trackId, Boolean(p.reposted));
          break;

        case "commentAdded":
          if (state.nowPlaying && p.trackId === state.nowPlaying.id && p.comment) {
            if (state.comments.trackId !== p.trackId) {
              state.comments = { trackId: p.trackId, items: [], nextHref: "", loading: false, error: "" };
            }
            const cInp = document.getElementById("commentComposeInput");
            if (cInp && cInp.value.trim() && cInp.value.trim() === (p.comment.body || "").trim()) {
              cInp.value = "";
            }
            state.lastCommentDraft = "";
            state.comments.items = [p.comment, ...state.comments.items];
            state.nowPlaying.commentCount = (state.nowPlaying.commentCount || 0) + 1;
            if (state.view === "now") renderMain();
          }
          break;

        case "commentPostFailed": {
          const sendBtn = document.getElementById("btnSubmitComment");
          if (sendBtn) sendBtn.disabled = false;
          const cInp = document.getElementById("commentComposeInput");
          if (cInp && !cInp.value && state.lastCommentDraft) {
            cInp.value = state.lastCommentDraft;
          }
          state.lastCommentDraft = "";
          break;
        }

        case "commentDeleted":
          if (state.nowPlaying && p.trackId === state.nowPlaying.id && p.commentId) {
            state.comments.items = state.comments.items.filter((c) => c.id !== p.commentId);
            if (state.nowPlaying.commentCount > 0) state.nowPlaying.commentCount -= 1;
            if (state.view === "now") renderMain();
          }
          break;
        case "searchLoaded":
          state.search.tracks = p.append ? [...state.search.tracks, ...(p.tracks || [])] : p.tracks || [];
          state.search.playlists = p.append ? [...state.search.playlists, ...(p.playlists || [])] : p.playlists || [];
          state.search.users = p.append ? [...state.search.users, ...(p.users || [])] : p.users || [];
          state.search.nextHref = p.nextHref || "";
          state.search.loading = false;
          if (state.view === "search") {
            reportUiContextNow();
            renderMain();
          }
          break;

        case "queueUpdated":
          state.queue = p;
          if (p.context !== undefined) state.playbackContext = p.context || null;
          renderQueue();
          renderPlayerBar();
          updateTopWaveBtn();
          if (state.view === "stream" && state.streamTab === "wave") {
            applyWaveAmbientFromCurrent();
          }
          if (state.view === "discover" || state.view === "playlist" || state.view === "library") {
            syncPlayingStateInDom();
          }
          break;

        case "nowPlaying": {
          const prevId = state.nowPlaying ? state.nowPlaying.id : 0;
          state.nowPlaying = p.track || null;
          state.isSnipped = Boolean(p.isSnipped);
          if (p.codecLabel !== undefined) state.codecLabel = p.codecLabel;
          if (p.context !== undefined) state.playbackContext = p.context || null;
          if (!state.nowPlaying) {
            state.waveform = [];
            state.waveformTrackId = 0;
            state.progress = { state: "idle", positionSec: 0, durationSec: 0, bufferedSec: 0, errorMessage: "" };
          } else {
            if (state.waveformTrackId !== state.nowPlaying.id) {
              state.waveform = [];
            }
            if (prevId !== state.nowPlaying.id) {
              state.descExpanded = false;
              state.tasteDirty = true;
              if (!isAudioActivelyPlaying()) {
                state.progress = { ...state.progress, state: "buffering", errorMessage: "" };
              }
              state.history.tracks = [
                state.nowPlaying,
                ...state.history.tracks.filter((x) => x.id !== state.nowPlaying.id),
              ].slice(0, 60);
              updateSidebarCounts();
            }
          }
          renderPlayerBar();
          updateTopWaveBtn();
          if (state.view === "stream" && state.streamTab === "wave") {
            applyWaveAmbientFromCurrent();
          }
          if (state.view === "now" && state.nowPlaying && prevId !== state.nowPlaying.id) {
            state.related = { trackId: state.nowPlaying.id, tracks: [], loading: true };
            state.comments = { trackId: state.nowPlaying.id, items: [], nextHref: "", loading: true, error: "" };
            send("loadTrackExtras", { trackId: state.nowPlaying.id });
            renderMain();
          } else if (state.view === "now" && !state.nowPlaying) {
            renderMain();
          } else if (state.view === "history" && prevId !== (state.nowPlaying ? state.nowPlaying.id : 0)) {
            renderMain();
          } else if (state.view === "discover" && prevId !== (state.nowPlaying ? state.nowPlaying.id : 0) && !state.discover.loading) {
            if (!updateDiscoverRecentPanelsInPlace()) syncPlayingStateInDom();
          } else {
            syncPlayingStateInDom();
          }
          break;
        }

        case "waveformLoaded":
          if (state.nowPlaying && p.trackId === state.nowPlaying.id) {
            state.waveformTrackId = p.trackId;
            state.waveform = p.samples || [];
            drawWaveform();
          }
          break;

        case "playbackProgress": {
          const prevSt = state.progress.state;
          const wasActive = prevSt === "playing" || prevSt === "buffering";
          const nowActive = p.state === "playing" || p.state === "buffering";
          state.progress = p;
          renderPlayerBarProgress();
          if (wasActive !== nowActive) {
            syncPlayingStateInDom();
          }
          break;
        }

        case "likeUpdated": {
          const tid = Number(p.trackId || 0);
          const seq = Number(p.seq || 0);
          const pendingReq = state.likeRequests.get(tid);
          if (pendingReq && seq > 0 && seq < pendingReq.seq) {
            break;
          }
          if (pendingReq) state.likeRequests.delete(tid);
          clearLikePending(tid);
          applyLocalLikeVisual(tid, Boolean(p.liked), p.track || null);
          break;
        }

        case "likeFailed": {
          const tid = Number(p.trackId || 0);
          const seq = Number(p.seq || 0);
          if (tid > 0) {
            clearLikePending(tid);
            const pendingReq = state.likeRequests.get(tid);
            if (pendingReq && (seq === 0 || seq >= pendingReq.seq)) {
              state.likeRequests.delete(tid);
              applyLocalLikeVisual(tid, pendingReq.rollbackLiked, null);
            }
          }
          break;
        }

        case "dspUpdated":
          state.settings.boostPercent = p.boostPercent ?? state.settings.boostPercent;
          state.settings.eqPreset = p.eqPreset || state.settings.eqPreset;
          if (Array.isArray(p.eqBands) && p.eqBands.length === 10) state.settings.eqBands = p.eqBands;
          if (p.playbackSpeed !== undefined) state.settings.playbackSpeed = p.playbackSpeed;
          if (p.preservePitch !== undefined) state.settings.preservePitch = Boolean(p.preservePitch);
          if (p.reverbPercent !== undefined) state.settings.reverbPercent = p.reverbPercent;
          if (p.normalizeVolume !== undefined) state.settings.normalizeVolume = Boolean(p.normalizeVolume);
          if (p.crossfadeSeconds !== undefined) state.settings.crossfadeSeconds = p.crossfadeSeconds;
          updateDspUi();
          if (state.view === "settings") {
            const chkN = document.getElementById("chkNormalizeVolume");
            if (chkN) chkN.checked = Boolean(state.settings.normalizeVolume);
            const selCf = document.getElementById("selCrossfade");
            if (selCf) selCf.value = String(state.settings.crossfadeSeconds || 0);
          }
          break;

        case "spectrumUpdated":
          if (Array.isArray(p.bars) && p.bars.length > 0) {
            state.spectrumTarget = p.bars;
          }
          if (typeof p.beat === "number") {
            state.beatLevel = Math.max(0, Math.min(1, p.beat));
          }
          if (typeof p.beatSeq === "number" && p.beatSeq !== state.lastBeatSeq) {
            const firstSync = state.lastBeatSeq === 0;
            state.lastBeatSeq = p.beatSeq;
            if (!firstSync && state.beatLevel > 0.06) {
              ambientBeatImpulse = Math.max(ambientBeatImpulse, Math.min(1, Math.max(0.75, state.beatLevel)));
            }
          }
          if (state.view === "now") scheduleSpectrumDraw();
          break;

        case "settingsUpdated":
          state.settings = { ...state.settings, ...p };
          applyAppearance();
          if (state.settings.language && state.settings.language !== state.lang) {
            state.lang = state.settings.language;
            applyStaticI18n();
            renderAccountBox();
          }
          updateVolumeUi();
          updateDspUi();
          if (state.view === "settings" || state.view === "now" || state.view === "offline" || state.view === "artist") renderMain();
          break;

        case "localFilesOpened": {
          const title = p.title || "";
          const count = Number(p.count || 0);
          if (count > 0) {
            const label = count > 1
              ? `${t("localFilesTitle")}: ${count} (${title})`
              : `${t("localFilesTitle")}: ${title}`;
            showToast("info", label);
            navigateTo("now");
          }
          break;
        }

        case "cacheStats":
          state.cacheBytes = p.bytes || 0;
          if (state.view === "settings") renderMain();
          break;

        case "updateState": {
          const prevKey = state.update.available ? `${state.update.version}:${state.update.commit}` : "";
          const nextKey = p.available ? `${p.version || ""}:${p.commit || ""}` : "";
          state.update = {
            ...state.update,
            checking: Boolean(p.checking),
            available: Boolean(p.available),
            installing: Boolean(p.installing),
            progress: Number(p.progress || 0),
            error: p.error || "",
            version: p.version || "",
            commit: p.commit || "",
            notes: p.notes || "",
            url: p.url || "",
            sizeBytes: Number(p.sizeBytes || 0),
          };
          if (p.currentVersion) state.appVersion = p.currentVersion;
          if (p.currentCommit) state.appCommit = p.currentCommit;
          if (state.view === "settings") renderMain();
          if (nextKey && nextKey !== prevKey && !state.update.installing) {
            const tag = p.commit ? `${p.version || ""} · ${String(p.commit).slice(0, 7)}` : (p.version || "");
            showToast("info", `${t("updateAvailableTitle")}: ${tag}`, "", t("installUpdateBtn"), () => send("installUpdate"));
          }
          break;
        }

        case "pulseStats":
          state.pulse.refreshing = false;
          if (p.ok !== false && typeof p.online === "number") {
            state.pulse = {
              loaded: true,
              refreshing: false,
              online: Number(p.online || 0),
              listening: Number(p.listening || 0),
              win: Number(p.win || 0),
              android: Number(p.android || 0),
            };
          }
          if (state.view === "settings") renderMain();
          break;

        case "changelogLoaded":
          renderChangelogContent(p);
          break;

        case "toast":
          showToast(p.level || "info", p.message || "", p.actionUrl || "");
          break;
      }
    });
  }

  // Frameless Window Drag, Edge-Resize & Titlebar Controls
  document.querySelectorAll("[data-win-resize]").forEach((el) => {
    el.addEventListener("mousedown", (e) => {
      if (e.button === 0 && !state.windowMaximized && !state.miniMode) {
        e.preventDefault();
        send(el.dataset.winResize);
      }
    });
  });
  document.querySelectorAll("[data-win-drag]").forEach((bar) => {
    bar.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest(".no-drag, button, input, select, a")) return;
      if (e.detail === 2) {
        send("winToggleMaximize");
      } else {
        send("winStartDrag");
      }
    });
  });
  document.getElementById("btnWinMini").addEventListener("click", () => send("toggleMiniMode"));
  document.getElementById("btnWinMin").addEventListener("click", () => send("winMinimize"));
  document.getElementById("btnWinMax").addEventListener("click", () => send("winToggleMaximize"));
  document.getElementById("btnWinClose").addEventListener("click", () => send("winClose"));

  // Mini-Player Deck Controls
  document.getElementById("btnMiniExpand").addEventListener("click", () => send("toggleMiniMode"));
  document.getElementById("btnMiniClose").addEventListener("click", () => send("winMinimize"));
  document.getElementById("btnMiniPlayPause").addEventListener("click", () => send("togglePlayPause"));
  document.getElementById("btnMiniNext").addEventListener("click", () => send("nextTrack"));
  document.getElementById("btnMiniPrev").addEventListener("click", () => send("prevTrack"));
  document.getElementById("btnMiniLike").addEventListener("click", () => {
    if (state.nowPlaying) requestToggleLike(state.nowPlaying.id, !state.nowPlaying.liked);
  });
  document.getElementById("btnMiniDislike").addEventListener("click", () => {
    if (state.nowPlaying) {
      send("dislikeTrack", { trackId: state.nowPlaying.id, disliked: !state.dislikedTracks.has(state.nowPlaying.id) });
    }
  });
  document.getElementById("btnMiniMute").addEventListener("click", () => {
    state.settings.muted = !state.settings.muted;
    send("setMuted", { muted: state.settings.muted });
    updateVolumeUi();
  });
  document.getElementById("miniVolumeSlider").addEventListener("input", (e) => {
    const vol = Number(e.target.value) / 100;
    state.settings.volume = vol;
    state.settings.muted = false;
    send("setMuted", { muted: false });
    send("setVolume", { volume: vol });
    updateVolumeUi();
  });
  const miniProgressWrap = document.getElementById("miniProgressWrap");
  miniProgressWrap.addEventListener("mousemove", (e) => {
    const r = getWaveRatioForWrap(miniProgressWrap, e.clientX);
    state.miniHoverRatio = r;
    if (state.draggingMiniWaveform) {
      seekToRatio(r);
    } else {
      drawMiniWaveform();
    }
  });
  miniProgressWrap.addEventListener("mouseleave", () => {
    state.miniHoverRatio = null;
    drawMiniWaveform();
  });
  miniProgressWrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || !state.nowPlaying) return;
    state.draggingMiniWaveform = true;
    seekToRatio(getWaveRatioForWrap(miniProgressWrap, e.clientX));
  });

  // Static UI Event Bindings
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.view));
  });
  document.getElementById("btnBrandHome").addEventListener("click", () => navigateTo("discover"));

  // Mouse 4 / Mouse 5 back/forward navigation
  window.addEventListener("mousedown", (e) => {
    if (e.button === 3) {
      e.preventDefault();
      goBack();
    } else if (e.button === 4) {
      e.preventDefault();
      goForward();
    }
  });
  window.addEventListener("popstate", (e) => {
    const idx = e.state && typeof e.state.idx === "number" ? e.state.idx : 0;
    if (idx >= 0 && idx < state.routeStack.length && idx !== state.routeIndex) {
      state.routeIndex = idx;
      applyRoute(state.routeStack[idx], false, true);
    }
  });
  if (window.history && window.history.replaceState) {
    window.history.replaceState({ idx: 0 }, "", "#discover");
  }

  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("searchInput").value.trim();
    if (!q) return;
    if (/^(https?:\/\/)?(www\.|m\.|on\.)?soundcloud\.com\//i.test(q)) {
      send("resolveUrl", { url: q });
      return;
    }
    state.search.query = q;
    state.search.loading = true;
    state.search.tracks = [];
    state.search.playlists = [];
    state.search.users = [];
    navigateTo("search");
    send("search", { query: q, category: state.search.category });
  });

  document.getElementById("btnRefresh").addEventListener("click", () => {
    if (state.view === "discover" || state.view === "mixes") {
      state.discover.loading = true;
      renderMain();
      send("loadDiscover", { force: true });
    } else if (state.view === "stream") {
      if (state.streamTab === "wave") {
        const prevIds = (state.wave.tracks || []).map((tr) => tr.id).filter(Boolean);
        state.wave.tracks = [];
        state.wave.loading = true;
        state.wave.error = "";
        state.tasteDirty = false;
        renderMain();
        send("loadWave", {
          append: false,
          forceRefresh: true,
          seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
          excludeIds: prevIds,
        });
      } else if (state.user) {
        state.stream.tracks = [];
        state.stream.playlists = [];
        state.stream.nextHref = "";
        state.stream.loading = true;
        state.stream.error = "";
        renderMain();
        send("loadStream", { forceRefresh: true });
      }
    } else if (state.view === "likes" && state.user) {
      state.likes.loading = true;
      renderMain();
      send("loadLikes", {});
    } else if (state.view === "library" && state.user) {
      state.library.loading = true;
      renderMain();
      send("loadLibrary");
    } else if (state.view === "history") {
      state.history.loading = true;
      renderMain();
      send("loadHistory");
    } else if (state.view === "offline") {
      state.offline.loading = true;
      renderMain();
      send("loadOffline");
    } else if (state.view === "stats") {
      state.stats.loading = true;
      renderMain();
      send("loadStats");
    } else if (state.view === "playlist" && state.playlistDetail.data) {
      send("loadPlaylist", { id: state.playlistDetail.data.id || 0, urn: state.playlistDetail.data.urn || "" });
    } else if (state.view === "artist" && state.artistDetail.user) {
      send("loadArtist", { id: state.artistDetail.user.id });
    } else if (state.view === "now" && state.nowPlaying) {
      state.related = { trackId: state.nowPlaying.id, tracks: [], loading: true };
      state.comments = { trackId: state.nowPlaying.id, items: [], nextHref: "", loading: true, error: "" };
      renderMain();
      send("loadTrackExtras", { trackId: state.nowPlaying.id });
    } else if (state.view === "settings") {
      send("checkNetwork");
    }
  });

  const topWaveBtn = document.getElementById("btnTopWave");
  if (topWaveBtn) {
    topWaveBtn.addEventListener("click", () => {
      if (state.playbackContext && state.playbackContext.kind === "wave") {
        send("togglePlayPause");
      } else if (state.wave.tracks && state.wave.tracks.length > 0) {
        playTracks(state.wave.tracks, 0, { kind: "wave", id: 0, urn: "", title: t("waveTitle"), permalinkUrl: "" });
      } else {
        state.streamTab = "wave";
        state.wave.loading = true;
        navigateTo("stream");
        send("startWave", { seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0 });
      }
    });
  }

  document.getElementById("btnToggleQueue").addEventListener("click", () => {
    state.queueOpen = !state.queueOpen;
    document.getElementById("queueDrawer").classList.toggle("collapsed", !state.queueOpen);
    document.getElementById("btnToggleQueue").classList.toggle("active", state.queueOpen);
  });
  document.getElementById("btnCloseQueue").addEventListener("click", () => {
    state.queueOpen = false;
    document.getElementById("queueDrawer").classList.add("collapsed");
    document.getElementById("btnToggleQueue").classList.remove("active");
  });

  document.getElementById("queueContextBtn").addEventListener("click", openActiveContext);
  document.getElementById("playerContextBtn").addEventListener("click", openActiveContext);
  const btnQueueOpenFile = document.getElementById("btnQueueOpenFile");
  if (btnQueueOpenFile) btnQueueOpenFile.addEventListener("click", () => send("openLocalFilePicker"));
  document.getElementById("btnClearQueue").addEventListener("click", () => send("clearQueue"));
  document.getElementById("btnPlayPause").addEventListener("click", () => send("togglePlayPause"));
  document.getElementById("btnNext").addEventListener("click", () => send("nextTrack"));
  document.getElementById("btnPrev").addEventListener("click", () => send("prevTrack"));
  document.getElementById("btnShuffle").addEventListener("click", () => send("toggleShuffle"));
  document.getElementById("btnRepeat").addEventListener("click", () => send("cycleRepeat"));

  document.getElementById("btnOpenNowPlaying").addEventListener("click", () => navigateTo("now"));
  document.getElementById("playerTitle").addEventListener("click", () => {
    if (state.nowPlaying) navigateTo("now");
  });

  document.getElementById("btnPlayerLike").addEventListener("click", () => {
    if (state.nowPlaying) {
      requestToggleLike(state.nowPlaying.id, !state.nowPlaying.liked);
    }
  });
  document.getElementById("btnPlayerDislike").addEventListener("click", () => {
    if (state.nowPlaying) {
      send("dislikeTrack", { trackId: state.nowPlaying.id, disliked: !state.dislikedTracks.has(state.nowPlaying.id) });
    }
  });
  document.getElementById("btnPlayerAddPlaylist").addEventListener("click", () => {
    if (state.nowPlaying) openPlaylistModal(state.nowPlaying);
  });
  document.getElementById("btnPlayerStation").addEventListener("click", () => {
    if (state.nowPlaying) {
      send("startStation", { trackId: state.nowPlaying.id });
    }
  });
  document.getElementById("btnPlayerCopyLink").addEventListener("click", () => {
    if (state.nowPlaying) {
      copyTrackLink(state.nowPlaying);
    }
  });
  document.getElementById("playerArtist").addEventListener("click", () => {
    if (state.nowPlaying && state.nowPlaying.artistId) {
      openArtist(state.nowPlaying.artistId);
    }
  });

  document.getElementById("btnMute").addEventListener("click", () => {
    state.settings.muted = !state.settings.muted;
    send("setMuted", { muted: state.settings.muted });
    updateVolumeUi();
  });

  document.getElementById("volumeSlider").addEventListener("input", (e) => {
    const vol = Number(e.target.value) / 100;
    state.settings.volume = vol;
    state.settings.muted = false;
    send("setMuted", { muted: false });
    send("setVolume", { volume: vol });
    updateVolumeUi();
  });

  // DSP Studio & 10-band EQ Popover events
  const dspPopover = document.getElementById("dspPopover");
  const eqRack = document.getElementById("dspEqRack");
  eqRack.innerHTML = EQ_BAND_LABELS.map((label, idx) => `
    <div class="eq-band" data-eq-band="${idx}">
      <span class="eq-band-val" data-eq-val="${idx}">0</span>
      <div class="eq-rail" data-eq-rail="${idx}" role="slider" tabindex="0" aria-valuemin="-12" aria-valuemax="12" aria-valuenow="0" aria-label="${label} Hz">
        <div class="eq-zero-line"></div>
        <div class="eq-fill" data-eq-fill="${idx}"></div>
        <div class="eq-thumb" data-eq-thumb="${idx}"></div>
      </div>
      <span class="eq-band-freq">${label}</span>
    </div>
  `).join("");

  let eqSendTimer = 0;
  function commitEqBands(immediate = false) {
    state.settings.eqPreset = "custom";
    updateDspUi();
    const flush = () => {
      eqSendTimer = 0;
      send("setAudioDsp", { eqPreset: "custom", eqBands: state.settings.eqBands });
    };
    if (immediate) {
      if (eqSendTimer) clearTimeout(eqSendTimer);
      flush();
    } else if (!eqSendTimer) {
      eqSendTimer = setTimeout(flush, 45);
    }
  }

  let activeEqBand = -1;
  function applyEqPointerY(bandIdx, clientY, immediate = false) {
    const rail = document.querySelector(`[data-eq-rail="${bandIdx}"]`);
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    if (!rect.height) return;
    const ratio = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const db = Math.round((ratio * 24 - 12) * 2) / 2;
    const nextBands = Array.isArray(state.settings.eqBands) && state.settings.eqBands.length === 10
      ? [...state.settings.eqBands]
      : [...EQ_PRESET_CURVES.default];
    nextBands[bandIdx] = Math.max(-12, Math.min(12, db));
    state.settings.eqBands = nextBands;
    commitEqBands(immediate);
  }

  eqRack.querySelectorAll(".eq-rail").forEach((rail) => {
    const idx = Number(rail.dataset.eqRail);
    rail.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      activeEqBand = idx;
      applyEqPointerY(idx, e.clientY, false);
    });
    rail.addEventListener("dblclick", () => {
      const nextBands = Array.isArray(state.settings.eqBands) && state.settings.eqBands.length === 10
        ? [...state.settings.eqBands]
        : [...EQ_PRESET_CURVES.default];
      nextBands[idx] = 0;
      state.settings.eqBands = nextBands;
      commitEqBands(true);
    });
    rail.addEventListener("wheel", (e) => {
      e.preventDefault();
      const nextBands = Array.isArray(state.settings.eqBands) && state.settings.eqBands.length === 10
        ? [...state.settings.eqBands]
        : [...EQ_PRESET_CURVES.default];
      const delta = e.deltaY < 0 ? 1 : -1;
      nextBands[idx] = Math.max(-12, Math.min(12, (nextBands[idx] || 0) + delta));
      state.settings.eqBands = nextBands;
      commitEqBands(true);
    }, { passive: false });
    rail.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown" && e.key !== "Home" && e.key !== "0") return;
      e.preventDefault();
      const nextBands = Array.isArray(state.settings.eqBands) && state.settings.eqBands.length === 10
        ? [...state.settings.eqBands]
        : [...EQ_PRESET_CURVES.default];
      if (e.key === "ArrowUp") nextBands[idx] = Math.min(12, (nextBands[idx] || 0) + 1);
      else if (e.key === "ArrowDown") nextBands[idx] = Math.max(-12, (nextBands[idx] || 0) - 1);
      else nextBands[idx] = 0;
      state.settings.eqBands = nextBands;
      commitEqBands(true);
    });
  });

  window.addEventListener("mousemove", (e) => {
    if (activeEqBand >= 0) {
      applyEqPointerY(activeEqBand, e.clientY, false);
    }
  });
  window.addEventListener("mouseup", () => {
    if (activeEqBand >= 0) {
      activeEqBand = -1;
      commitEqBands(true);
    }
  });

  document.getElementById("btnDsp").addEventListener("click", (e) => {
    e.stopPropagation();
    dspPopover.classList.toggle("hidden");
  });
  document.addEventListener("click", (e) => {
    if (!dspPopover.classList.contains("hidden") && !e.target.closest("#dspPopover") && !e.target.closest("#btnDsp")) {
      dspPopover.classList.add("hidden");
    }
    const thDd = document.getElementById("themeDropdown");
    const thMenu = document.getElementById("themeDropdownMenu");
    const thBtn = document.getElementById("themeDropdownBtn");
    if (thDd && thMenu && !thMenu.classList.contains("hidden") && !e.target.closest("#themeDropdown")) {
      thMenu.classList.add("hidden");
      thDd.classList.remove("is-open");
      if (thBtn) thBtn.setAttribute("aria-expanded", "false");
    }
    const fnDd = document.getElementById("fontDropdown");
    const fnMenu = document.getElementById("fontDropdownMenu");
    const fnBtn = document.getElementById("fontDropdownBtn");
    if (fnDd && fnMenu && !fnMenu.classList.contains("hidden") && !e.target.closest("#fontDropdown")) {
      fnMenu.classList.add("hidden");
      fnDd.classList.remove("is-open");
      if (fnBtn) fnBtn.setAttribute("aria-expanded", "false");
    }
    if (!e.target.closest("#trackContextMenu") && !e.target.closest('[data-act="more"]')) {
      closeTrackContextMenu();
    }
  });
  const mainViewEl = document.getElementById("mainView");
  if (mainViewEl) {
    mainViewEl.addEventListener("scroll", closeTrackContextMenu, { passive: true });
  }
  document.getElementById("dspBoostSlider").addEventListener("input", (e) => {
    const pct = Number(e.target.value);
    state.settings.boostPercent = pct;
    const boostInput = document.getElementById("dspBoostInput");
    if (boostInput) boostInput.value = String(pct);
    updateDspUi();
    send("setAudioDsp", { boostPercent: pct });
  });
  const dspBoostInp = document.getElementById("dspBoostInput");
  if (dspBoostInp) {
    const commitBoostInput = (commitStrict) => {
      const raw = String(dspBoostInp.value || "").trim();
      if (!raw) {
        if (!commitStrict) return;
        const fallback = 100;
        dspBoostInp.value = String(fallback);
        state.settings.boostPercent = fallback;
        updateDspUi();
        send("setAudioDsp", { boostPercent: fallback });
        return;
      }
      const parsed = Math.round(Number(raw));
      if (!Number.isFinite(parsed)) {
        if (commitStrict) dspBoostInp.value = String(state.settings.boostPercent ?? 100);
        return;
      }
      const clamped = Math.max(0, Math.min(600, parsed));
      if (commitStrict) dspBoostInp.value = String(clamped);
      if (clamped !== state.settings.boostPercent) {
        state.settings.boostPercent = clamped;
        updateDspUi();
        send("setAudioDsp", { boostPercent: clamped });
      }
    };
    dspBoostInp.addEventListener("input", () => commitBoostInput(false));
    dspBoostInp.addEventListener("change", () => commitBoostInput(true));
    dspBoostInp.addEventListener("blur", () => commitBoostInput(true));
    dspBoostInp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        commitBoostInput(true);
        dspBoostInp.blur();
      }
    });
  }
  document.getElementById("dspReverbSlider").addEventListener("input", (e) => {
    const rev = Number(e.target.value);
    state.settings.reverbPercent = rev;
    updateDspUi();
    send("setAudioDsp", { reverbPercent: rev });
  });
  document.getElementById("dspSpeedSlider").addEventListener("input", (e) => {
    const sp = Math.round(Number(e.target.value)) / 100;
    state.settings.playbackSpeed = sp;
    updateDspUi();
    send("setAudioDsp", { playbackSpeed: sp });
  });
  const pitchChkEl = document.getElementById("dspPitchLockChk");
  if (pitchChkEl) {
    pitchChkEl.addEventListener("change", (e) => {
      const keep = Boolean(e.target.checked);
      state.settings.preservePitch = keep;
      updateDspUi();
      send("setAudioDsp", { preservePitch: keep });
    });
  }
  document.getElementById("btnSpeedSlowed").addEventListener("click", () => {
    const nextRev = Math.max(state.settings.reverbPercent || 0, 38);
    state.settings.playbackSpeed = 0.85;
    state.settings.preservePitch = false;
    state.settings.reverbPercent = nextRev;
    updateDspUi();
    send("setAudioDsp", { playbackSpeed: 0.85, preservePitch: false, reverbPercent: nextRev });
  });
  document.getElementById("btnSpeedNormal").addEventListener("click", () => {
    state.settings.playbackSpeed = 1.0;
    state.settings.preservePitch = true;
    state.settings.reverbPercent = 0;
    updateDspUi();
    send("setAudioDsp", { playbackSpeed: 1.0, preservePitch: true, reverbPercent: 0 });
  });
  document.getElementById("btnSpeedNightcore").addEventListener("click", () => {
    state.settings.playbackSpeed = 1.18;
    state.settings.preservePitch = false;
    state.settings.reverbPercent = 0;
    updateDspUi();
    send("setAudioDsp", { playbackSpeed: 1.18, preservePitch: false, reverbPercent: 0 });
  });
  const btnSpeed125 = document.getElementById("btnSpeed125");
  if (btnSpeed125) {
    btnSpeed125.addEventListener("click", () => {
      state.settings.playbackSpeed = 1.25;
      state.settings.preservePitch = true;
      updateDspUi();
      send("setAudioDsp", { playbackSpeed: 1.25, preservePitch: true });
    });
  }
  const btnSpeed150 = document.getElementById("btnSpeed150");
  if (btnSpeed150) {
    btnSpeed150.addEventListener("click", () => {
      state.settings.playbackSpeed = 1.50;
      state.settings.preservePitch = true;
      updateDspUi();
      send("setAudioDsp", { playbackSpeed: 1.50, preservePitch: true });
    });
  }
  document.getElementById("dspCrossfadeSlider").addEventListener("input", (e) => {
    const cf = Number(e.target.value);
    state.settings.crossfadeSeconds = cf;
    updateDspUi();
    send("setAudioDsp", { crossfadeSeconds: cf });
  });
  document.getElementById("dspNormalizeChk").addEventListener("change", (e) => {
    const en = e.target.checked;
    state.settings.normalizeVolume = en;
    updateDspUi();
    send("setAudioDsp", { normalizeVolume: en });
  });
  document.querySelectorAll(".dsp-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.dataset.preset;
      state.settings.eqPreset = preset;
      if (EQ_PRESET_CURVES[preset]) {
        state.settings.eqBands = [...EQ_PRESET_CURVES[preset]];
      }
      updateDspUi();
      if (preset === "custom") {
        send("setAudioDsp", { eqPreset: "custom", eqBands: state.settings.eqBands });
      } else {
        send("setAudioDsp", { eqPreset: preset });
      }
    });
  });
  document.getElementById("btnResetDsp").addEventListener("click", () => {
    state.settings.boostPercent = 100;
    state.settings.eqPreset = "default";
    state.settings.eqBands = [...EQ_PRESET_CURVES.default];
    state.settings.playbackSpeed = 1.0;
    state.settings.preservePitch = true;
    state.settings.reverbPercent = 0;
    state.settings.normalizeVolume = false;
    state.settings.crossfadeSeconds = 0;
    updateDspUi();
    send("setAudioDsp", {
      boostPercent: 100,
      eqPreset: "default",
      playbackSpeed: 1.0,
      preservePitch: true,
      reverbPercent: 0,
      normalizeVolume: false,
      crossfadeSeconds: 0,
    });
  });

  // Token modal handlers
  document.getElementById("btnCloseTokenModal").addEventListener("click", closeTokenModal);
  document.getElementById("btnCancelTokenModal").addEventListener("click", closeTokenModal);
  document.getElementById("tokenModal").addEventListener("click", (e) => {
    if (e.target.id === "tokenModal") closeTokenModal();
  });
  function openChangelogModal() {
    const modal = document.getElementById("changelogModal");
    const body = document.getElementById("changelogBody");
    const titleEl = document.getElementById("changelogModalTitle");
    if (!modal || !body) return;
    if (titleEl) titleEl.textContent = t("whatsNewTitle");
    body.innerHTML = `<div class="changelog-empty">${escapeHtml(t("whatsNewLoading"))}</div>`;
    modal.classList.remove("hidden");
    send("loadChangelog", { force: false });
  }

  function closeChangelogModal() {
    const modal = document.getElementById("changelogModal");
    if (modal) modal.classList.add("hidden");
  }

  function renderChangelogContent(payload) {
    const body = document.getElementById("changelogBody");
    if (!body) return;
    const items = Array.isArray(payload && payload.items) ? payload.items : [];
    let out = "";
    if (state.update && state.update.available && state.update.notes) {
      const tag = state.update.commit
        ? `${state.update.version || ""} · ${String(state.update.commit).slice(0, 7)}`
        : (state.update.version || "");
      out += `<div class="changelog-highlight">
        <div class="changelog-highlight-head">${escapeHtml(t("whatsNewPendingTag"))} ${escapeHtml(tag)}</div>
        <div class="changelog-msg">${escapeHtml(state.update.notes)}</div>
      </div>`;
    }
    if (items.length > 0) {
      out += `<div class="changelog-list">` + items.map((it) => {
        const curSha = String(state.appCommit || "").slice(0, 7).toLowerCase();
        const isCurrent = curSha && String(it.sha || "").toLowerCase() === curSha;
        return `<button class="changelog-item ${isCurrent ? "is-current" : ""}" data-cl-url="${escapeHtml(it.url || "")}" type="button">
          <div class="changelog-item-top">
            <code class="changelog-sha">${escapeHtml(it.sha || "")}</code>
            ${it.date ? `<span class="changelog-date">${escapeHtml(it.date)}</span>` : ""}
          </div>
          <div class="changelog-msg">${escapeHtml(it.message || "")}</div>
        </button>`;
      }).join("") + `</div>`;
    } else if (!out) {
      const errTxt = (payload && payload.error) ? ` (${payload.error})` : "";
      out = `<div class="changelog-empty">${escapeHtml(t("whatsNewEmpty") + errTxt)}</div>`;
    }
    body.innerHTML = out;
    body.querySelectorAll("[data-cl-url]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = btn.dataset.clUrl;
        if (url) send("openExternal", { url });
      });
    });
  }

  const changelogModalEl = document.getElementById("changelogModal");
  if (changelogModalEl) {
    changelogModalEl.addEventListener("click", (e) => {
      if (e.target === changelogModalEl) closeChangelogModal();
    });
  }
  const btnCloseCl = document.getElementById("btnCloseChangelogModal");
  if (btnCloseCl) btnCloseCl.addEventListener("click", closeChangelogModal);
  const btnCloseClFoot = document.getElementById("btnChangelogCloseFooter");
  if (btnCloseClFoot) btnCloseClFoot.addEventListener("click", closeChangelogModal);
  const btnClGithub = document.getElementById("btnChangelogGithub");
  if (btnClGithub) btnClGithub.addEventListener("click", () => {
    send("openExternal", { url: "https://github.com/flirrder/SoundLine/releases" });
  });

  document.getElementById("tokenForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const token = document.getElementById("tokenInput").value.trim();
    if (!token) return;
    closeTokenModal();
    send("signInWithToken", { token });
  });

  // Interactive Waveform Scrubber
  const waveWrap = document.getElementById("waveformWrap");
  const hoverBadge = document.getElementById("waveformHoverTime");

  function getWaveRatioForWrap(wrap, clientX) {
    if (!wrap) return 0;
    const rect = wrap.getBoundingClientRect();
    return rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
  }

  function seekToRatio(ratio) {
    const dur = state.progress.durationSec || (state.nowPlaying ? (state.nowPlaying.durationMs || 0) / 1000 : 0);
    if (dur > 0) {
      const target = ratio * dur;
      state.progress.positionSec = target;
      renderPlayerBar();
      send("seek", { seconds: target });
    }
  }

  waveWrap.addEventListener("mousemove", (e) => {
    const r = getWaveRatioForWrap(waveWrap, e.clientX);
    state.hoverRatio = r;
    const dur = state.progress.durationSec || (state.nowPlaying ? (state.nowPlaying.durationMs || 0) / 1000 : 0);
    if (dur > 0) {
      hoverBadge.textContent = formatTime(r * dur);
      hoverBadge.style.left = `${r * 100}%`;
      hoverBadge.classList.remove("hidden");
    }
    if (state.draggingWaveform) {
      seekToRatio(r);
    } else {
      drawWaveform();
    }
  });

  waveWrap.addEventListener("mouseleave", () => {
    state.hoverRatio = null;
    hoverBadge.classList.add("hidden");
    drawWaveform();
  });

  waveWrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    state.draggingWaveform = true;
    seekToRatio(getWaveRatioForWrap(waveWrap, e.clientX));
  });

  window.addEventListener("mouseup", () => {
    state.draggingWaveform = false;
    state.draggingMiniWaveform = false;
  });

  window.addEventListener("resize", () => {
    drawWaveform();
    drawMiniWaveform();
    drawSpectrum();
  });

  // Wave taste configuration modal helpers
  function closeTasteModal() {
    const modal = document.getElementById("tasteConfigModal");
    if (modal) modal.classList.add("hidden");
    state.tasteConfigOpen = false;
    state.tasteDraft = null;
  }

  function renderTasteModal() {
    const bodyEl = document.getElementById("tasteModalBody");
    const titleEl = document.getElementById("tasteModalTitle");
    if (!bodyEl) return;
    if (titleEl) titleEl.textContent = t("tasteSourcesBtn");

    const tp = state.tasteProfile || {};
    const tasteArtists = (state.wave.tasteArtists && state.wave.tasteArtists.length > 0) ? state.wave.tasteArtists : (tp.artists || []);
    const tasteGenres = (state.wave.tasteGenres && state.wave.tasteGenres.length > 0) ? state.wave.tasteGenres : (tp.genres || []);
    const syncTimeStr = tp.updatedAtSec
      ? new Date(Number(tp.updatedAtSec) * 1000).toLocaleTimeString(state.lang === "ru" ? "ru-RU" : "en-US", { hour: "2-digit", minute: "2-digit" })
      : "—";
    const tasteSourceDefs = [
      { key: "tasteUseLikes", label: t("tasteSourceLikes") },
      { key: "tasteUseHistory", label: t("tasteSourceHistory") },
      { key: "tasteUseStats", label: t("tasteSourceStats") },
      { key: "tasteUseMixes", label: t("tasteSourceMixes") },
    ];
    const minPlaysOpts = [
      { val: 0, label: t("waveMinPlaysAny") },
      { val: 1000, label: t("waveMinPlays1k") },
      { val: 5000, label: t("waveMinPlays5k") },
      { val: 25000, label: t("waveMinPlays25k") },
    ];
    const draft = state.tasteDraft || {
      tasteUseLikes: state.settings.tasteUseLikes !== false,
      tasteUseHistory: state.settings.tasteUseHistory !== false,
      tasteUseStats: state.settings.tasteUseStats !== false,
      tasteUseMixes: state.settings.tasteUseMixes !== false,
      waveMinPlays: Number(state.settings.waveMinPlays || 0),
    };
    const draftMinPlays = Number(draft.waveMinPlays ?? 0);

    const profileSummaryHtml = (tasteArtists.length > 0 || tasteGenres.length > 0) ? `
      <div class="taste-modal-summary">
        <div class="taste-modal-summary-head">
          <span class="taste-filter-label">${escapeHtml(t("tasteBasedOn"))}</span>
          <span class="wave-taste-meta">${escapeHtml(t("tasteSyncFmt").replace("{time}", syncTimeStr))}</span>
        </div>
        <div class="wave-taste-items">
          ${tasteArtists.slice(0, 4).map((a) => `<span class="wave-taste-item">${escapeHtml(a)}</span>`).join("")}
          ${tasteGenres.slice(0, 3).map((g) => `<span class="wave-taste-item is-genre"><span class="wave-taste-hash">#</span>${escapeHtml(g)}</span>`).join("")}
        </div>
      </div>
    ` : "";

    bodyEl.innerHTML = `
      ${profileSummaryHtml}
      <div class="taste-modal-section">
        <div class="taste-config-head">
          <span class="taste-filter-label">${escapeHtml(t("tasteSourcesGroupLabel"))}</span>
          <button class="btn-ghost btn-compact" id="btnTastePresetLikesOnly" type="button">${escapeHtml(t("tastePresetOnlyLikes"))}</button>
        </div>
        <div class="taste-source-pills">
          ${tasteSourceDefs.map((item) => {
            const on = draft[item.key] !== false;
            return `<button class="taste-source-chip ${on ? "active" : ""}" data-taste-source="${item.key}" type="button"><span class="taste-source-dot" aria-hidden="true"></span><span>${escapeHtml(item.label)}</span></button>`;
          }).join("")}
        </div>
      </div>
      <div class="taste-modal-section">
        <span class="taste-filter-label">${escapeHtml(t("waveMinPlaysLabel"))}</span>
        <div class="taste-source-pills">
          ${minPlaysOpts.map((opt) => {
            const active = draftMinPlays === opt.val;
            return `<button class="taste-source-chip ${active ? "active" : ""}" data-taste-min-plays="${opt.val}" type="button">${escapeHtml(opt.label)}</button>`;
          }).join("")}
        </div>
      </div>
      <p class="taste-config-hint taste-modal-hint">${escapeHtml(t("tasteSourcesHint"))}</p>
      <div class="modal-actions taste-modal-actions">
        <button class="btn-secondary btn-compact" id="btnCancelTasteModal" type="button">${escapeHtml(t("cancel"))}</button>
        <button class="btn-accent btn-compact" id="btnApplyTasteSources" type="button">${escapeHtml(t("tasteApplyBtn"))}</button>
      </div>
    `;

    const applyTasteConfig = (nextCfg) => {
      state.settings = { ...state.settings, ...nextCfg };
      closeTasteModal();
      state.tasteSyncPending = true;
      state.wave.tasteArtists = [];
      state.wave.tasteGenres = [];
      const prevIds = (state.wave.tracks || []).map((tr) => tr.id).filter(Boolean);
      state.wave.tracks = [];
      state.wave.loading = true;
      state.wave.error = "";
      state.tasteDirty = false;
      send("updateSettings", { ...nextCfg, refreshTaste: false });
      if (state.view === "stream" && state.streamTab === "wave") renderMain();
      send("loadWave", {
        append: false,
        forceRefresh: true,
        seedTrackId: state.nowPlaying ? state.nowPlaying.id : 0,
        excludeIds: prevIds,
      });
    };

    bodyEl.querySelectorAll("[data-taste-source]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.tasteSource;
        if (!key) return;
        const nextVal = !(draft[key] !== false);
        const candidate = { ...draft, [key]: nextVal };
        if (!candidate.tasteUseLikes && !candidate.tasteUseHistory && !candidate.tasteUseStats && !candidate.tasteUseMixes) {
          showToast("info", t("tasteMinOneToast"));
          return;
        }
        state.tasteDraft = candidate;
        renderTasteModal();
      });
    });

    bodyEl.querySelectorAll("[data-taste-min-plays]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.dataset.tasteMinPlays || 0);
        state.tasteDraft = { ...draft, waveMinPlays: val };
        renderTasteModal();
      });
    });

    const btnPresetLikes = document.getElementById("btnTastePresetLikesOnly");
    if (btnPresetLikes) {
      btnPresetLikes.addEventListener("click", () => {
        applyTasteConfig({
          tasteUseLikes: true,
          tasteUseHistory: false,
          tasteUseStats: false,
          tasteUseMixes: false,
          waveMinPlays: draftMinPlays,
        });
      });
    }

    const btnCancel = document.getElementById("btnCancelTasteModal");
    if (btnCancel) btnCancel.addEventListener("click", closeTasteModal);

    const btnApply = document.getElementById("btnApplyTasteSources");
    if (btnApply) {
      btnApply.addEventListener("click", () => {
        applyTasteConfig(draft);
      });
    }
  }

  function openTasteModal() {
    state.tasteConfigOpen = true;
    state.tasteDraft = {
      tasteUseLikes: state.settings.tasteUseLikes !== false,
      tasteUseHistory: state.settings.tasteUseHistory !== false,
      tasteUseStats: state.settings.tasteUseStats !== false,
      tasteUseMixes: state.settings.tasteUseMixes !== false,
      waveMinPlays: Number(state.settings.waveMinPlays || 0),
    };
    renderTasteModal();
    const modal = document.getElementById("tasteConfigModal");
    if (modal) modal.classList.remove("hidden");
  }

  // Playlist picker & creator modal handlers
  document.getElementById("btnClosePlaylistModal").addEventListener("click", closePlaylistModal);
  document.getElementById("playlistModal").addEventListener("click", (e) => {
    if (e.target.id === "playlistModal") closePlaylistModal();
  });
  const btnCloseTasteModalEl = document.getElementById("btnCloseTasteModal");
  if (btnCloseTasteModalEl) btnCloseTasteModalEl.addEventListener("click", closeTasteModal);
  const tasteModalBackdrop = document.getElementById("tasteConfigModal");
  if (tasteModalBackdrop) {
    tasteModalBackdrop.addEventListener("click", (e) => {
      if (e.target.id === "tasteConfigModal") closeTasteModal();
    });
  }
  document.getElementById("createPlaylistForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("newPlaylistTitle").value.trim();
    if (!title) return;
    const isPublic = document.getElementById("newPlaylistPublic").checked;
    const trackId = state.playlistModalTrack ? state.playlistModalTrack.id : 0;
    closePlaylistModal();
    send("createPlaylist", { title, isPublic, trackId });
  });

  // Global in-app keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (state.recordingHotkeyKey) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") {
        state.recordingHotkeyKey = "";
        if (state.view === "settings") renderMain();
        return;
      }
      const spec = formatCapturedHotkey(e);
      if (spec) {
        const key = state.recordingHotkeyKey;
        state.recordingHotkeyKey = "";
        state.settings[key] = spec;
        send("updateSettings", { [key]: spec });
        if (state.view === "settings") renderMain();
      }
      return;
    }

    const tag = document.activeElement ? document.activeElement.tagName : "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (e.key === "Escape") {
      closeTokenModal();
      closePlaylistModal();
      closeTasteModal();
      closeTrackContextMenu();
      const thMenu = document.getElementById("themeDropdownMenu");
      const thBtn = document.getElementById("themeDropdownBtn");
      const thWrap = document.getElementById("themeDropdown");
      if (thMenu && !thMenu.classList.contains("hidden")) {
        thMenu.classList.add("hidden");
        if (thBtn) thBtn.setAttribute("aria-expanded", "false");
        if (thWrap) thWrap.classList.remove("is-open");
      }
      const fnMenu = document.getElementById("fontDropdownMenu");
      const fnBtn = document.getElementById("fontDropdownBtn");
      const fnWrap = document.getElementById("fontDropdown");
      if (fnMenu && !fnMenu.classList.contains("hidden")) {
        fnMenu.classList.add("hidden");
        if (fnBtn) fnBtn.setAttribute("aria-expanded", "false");
        if (fnWrap) fnWrap.classList.remove("is-open");
      }
      dspPopover.classList.add("hidden");
    }
    if (e.altKey && e.key === "ArrowLeft") {
      e.preventDefault();
      goBack();
      return;
    }
    if (e.altKey && e.key === "ArrowRight") {
      e.preventDefault();
      goForward();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.code === "KeyF" || e.code === "KeyK" || e.key.toLowerCase() === "f" || e.key.toLowerCase() === "k")) {
      e.preventDefault();
      e.stopPropagation();
      const searchInp = document.getElementById("searchInput");
      if (searchInp) {
        searchInp.focus();
        searchInp.select();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.code === "KeyL" || e.key.toLowerCase() === "l")) {
      if (state.nowPlaying) {
        e.preventDefault();
        requestToggleLike(state.nowPlaying.id, !state.nowPlaying.liked);
      }
      return;
    }
    if (inInput) return;

    if (e.code === "Space") {
      e.preventDefault();
      send("togglePlayPause");
    } else if (e.code === "KeyM" || e.key.toLowerCase() === "m") {
      state.settings.muted = !state.settings.muted;
      send("setMuted", { muted: state.settings.muted });
      updateVolumeUi();
    } else if (e.code === "KeyK" || e.key.toLowerCase() === "k" || e.key === "ArrowRight") {
      const dur = state.progress.durationSec || 0;
      if (dur > 0) send("seek", { seconds: Math.min(dur, (state.progress.positionSec || 0) + 5) });
    } else if (e.code === "KeyJ" || e.key.toLowerCase() === "j" || e.key === "ArrowLeft") {
      send("seek", { seconds: Math.max(0, (state.progress.positionSec || 0) - 5) });
    }
  });

  const btnNavBackEl = document.getElementById("btnNavBack");
  if (btnNavBackEl) btnNavBackEl.addEventListener("click", goBack);
  const btnNavForwardEl = document.getElementById("btnNavForward");
  if (btnNavForwardEl) btnNavForwardEl.addEventListener("click", goForward);

  applyAppearance();
  applyStaticI18n();
  initSplashScreen();
  updateHistoryNavButtons();
  updateDspUi();
  window.addEventListener("resize", () => {
    refreshMarqueeTitles();
  });

  updateWindowControlsUi();
  renderPlayerBar();
  send("init");
})();
