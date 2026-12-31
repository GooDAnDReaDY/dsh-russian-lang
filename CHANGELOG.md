## 0.5.6 (2026-12-31)

Поддержка русской локализации плагина `dsh-auto-successor` v0.2.1 ([GH-60](https://github.com/GooDAnDReaDY/dsh-russian-lang/issues/60)).

### Добавлено и улучшено
- **Перевод `dsh-auto-successor` v0.2.1 (53 ZH→RU пары, GH-60)**:
  - Созданы исходники `zh-refs/104-dsh-auto-successor.zh.json` и `ru-plugins/104-dsh-auto-successor.json` (43 полные фразы панели «Автоэстафета» + 10 фрагментов для интерполированных шаблонных строк, включая `阈值`, `至少`, ` 轮`, `无冷静期`, `冷静期至`, `水位到`, `自动换新会话`, `个会话在阈值上方`, `天前`, `拿不到模型窗口元数据时按这个算（token）`).
  - Автоматически собраны `lib/locales/zh-ru.json` (693 → 746 пар) и `lib/locales/plugins/104-dsh-auto-successor.json` с 0 остаточных иероглифов на статических и интерполированных строках плагина.
- **Улучшена поддержка `{placeholder}`-шаблонов в `zhTranslateText` (`lib/client.template.js`, GH-60)**:
  - Шаблоны с плейсхолдером в начале или в конце строки (например, `{n} 天前`, `新会话 #{id}`) больше не отбрасываются при построении `ZH_PATTERNS` (используется якорное совпадение `^...$` при длине статической части ≥ 2 символов).

## 0.5.5 (2026-12-30)

Полное закрытие всех 17 переоткрытых задач повторной приёмки `v0.5.4` (`#414`, `#533`, `#534`, `#547`, `#548`, `#630`, `#634`, `#736`, `#740`, `#743`, `#747`, `#752`, `#756`, `#766`, `#769`, `#772`, `#808`).

### Исправлено и улучшено
- **Реальная декомпозиция клиента и сборка через `esbuild` (`#533`, `#534`, `#630`)**:
  - Из `lib/client.template.js` выделены реальные модульные компоненты и сервисы (`lib/core/dictionary-cache.js`, `lib/ui/quick-switch-component.js`, `lib/ui/translate-turn-action.js`, `lib/ui/settings-card-component.js`), подключаемые напрямую в рабочие слоты DSH.
  - Создан настоящий `esbuild`-сборщик `scripts/build-client.mjs` (`lib/ui/client-modules-entry.js`) без ручного вырезания `import`-строк регулярками: `INSPECTOR_STYLES` из `lib/ui/styles.js` автоматически попадает в `lib/client.js`, ESLint 8 из CI проходит с 0 ошибок, а `ui.getOrCreateInspectorHost(document)` создаёт ShadowRoot со стилями.
  - Исправлены декларации `lib/commands.d.ts` (`rewriteRussianSlashCommand`, `registerSlashAliases().dispose()`) и добавлен `lib/locales.d.ts` с экспортом типов в `package.json`; добавлены скрипты `build:client` и `typecheck`.
- **Совместимость с SDK `@deepseek-ai/dsh-llm` 0.4.0-rc.2 (`#547`)**:
  - `resolveLlmRoute` передаёт обязательный идентификатор провайдера `provider` в `llm.listModels(provider)`, а HTTP-обработчик `/api/dsh-russian-lang/translate` передаёт полный контекст (`llm`, `auxiliaryModel`, `settings`, `provider`, `model`).
- **Переключатель русских слэш-команд (`#548`)**:
  - Клиентский перехватчик `installSlashCommandInterceptor` теперь проверяет `slashAliasesEnabled()` динамически без перезагрузки страницы (на Enter и клике по кнопке отправки).
- **Безопасный `dispose()` и сохранение поздних правок владельцев (`#414`)**:
  - `restoreForeignDicts` отслеживает точное записанное плагином значение и не затирает более поздние изменения владельца чужого словаря (`native -> native-v2`).
  - `dispose()` очищает все расширения `runtime`, включая `toggleXray`, `isXrayActive`, `failedShards`, `retryCoreLoad`, `onShardStateChange`, `onXrayChange`, `reloadCustomLocales`.
- **Полное восстановление настроек из бэкапа (`#752`)**:
  - `SettingsCard` восстанавливает все экспортируемые поля схемы `Config` (`RESTORABLE_SETTINGS_KEYS`) и `overrides` через `safeSet`, и при отказе любой записи или POST показывает ошибку вместо сообщения об успехе.
- **Перевод всех 33 новых ключей `dsh-key-rotation 0.8.109` (`#808`) и синхронизация `DESIGN.md` (`#634`)**:
  - Добавлены все 33 ключа `dsh-key-rotation 0.8.109` (QoS lanes, автовывод по балансу, What-If Replay, Canary, группировка расхода) с проверкой плейсхолдеров; `supported-inventory.json` и `docs/design/DESIGN.md` синхронизированы (`DSH v0.4.0-rc.2`, 30 893 ключей, 200 пространств имён).
- **Fail-closed E2E-скрипт экранов (`#769`)**:
  - `tools/smoke_ui_screens.mjs` требует реального уникального маркера для каждого экрана и завершается ненулевым кодом на пустом стенде без DSH.
- **Поиск по глоссарию и EN-оригиналам (`#736`)**:
  - `searchGlossaryAndKeys` и `/api/dsh-russian-lang/search` ищут по `allowed` и `forbidden` вариантам с выводом статуса (`канон` / `допустимо` / `запрещено`), а также по EN-оригиналам.
- **Живой hot-reload пользовательских словарей в открытом браузере (`#747`)**:
  - `watchUserCustomLocales` отслеживает родительский каталог до первого создания `~/.dsh/locales/ru/`; сервер публикует SSE-события `/api/dsh-russian-lang/events`, а клиент мгновенно перезагружает словари в режиме `replace` (включая откат удалённых ключей) без перезагрузки страницы.
- **Реактивные баннеры шардов и кнопки X-Ray (`#766`, `#768`)**:
  - `SettingsCard` подписан на `runtime.onShardStateChange` и `runtime.onXrayChange`: поздний отказ шарда появляется автоматически, после успешного retry предупреждение исчезает без второго действия, а надпись кнопки X-Ray синхронизируется с `Alt+Shift+L`.
- **Диагностика `doctor`, таймер плагинов, классификация drift и изолированный движок локалей (`#743`, `#740`, `#756`, `#772`)**:
  - `runDoctor()` возвращает фактическую версию DSH (`activeDshVersion`), статус совместимости `dshCompatibility` (`compatible` / `incompatible` / `unknown`) и санитизированный журнал `suppressedErrors` из `lib/note.js`.
  - `tools/upstream_check.py` (точка входа systemd-таймера) отслеживает обновления и новые ключи плагинов и обновляет существующую сводную задачу Gitea.
  - `tools/baseline_drift.py` классифицирует исходные записи `term_check.collect_wording_drift()` со 100% сверкой суммы (`sum(categories) == 1330`, учёт `overlaps` и `unclassified`).
  - `createLocaleEngine({ locale, customHome })` полностью изолирован от глобального RU-кеша.

## 0.5.4 (2026-12-30)

Патч-релиз по итогам независимого пост-релизного аудита `v0.5.3` (4 задачи: `#811`–`#814`).

### Исправлено
- **Устранён двойной вызов режима X-Ray (`Alt+Shift+L`) при фокусе в поле ввода (`#811`)**:
  - Удалён дублирующий обработчик `Alt+Shift+L` из `layoutOnKeydown` в `lib/client.template.js`; остался единый capture-обработчик `onGlobalXrayKey` на `document`, поэтому `Alt+Shift+L` переключает X-Ray ровно один раз как на странице, так и внутри `<input>`/`<textarea>`/композера.
- **Увеличен запас до лимитов размера `lib/client.js` и npm-архива (`#812`)**:
  - Исторические секции `v0.4.0` — `v0.4.49` (~121 КБ) перенесены из `CHANGELOG.md` в `docs/CHANGELOG-archive.md` (исключён из npm-пакета), что увеличило запас `.tgz` до лимита 1 MiB с 947 Б до ~34 КБ.
  - В `build.py` безопасно усилена минификация пробелов вне строковых литералов с сохранением всех тестовых инвариантов, что снизило размер `lib/client.js` с 212 574 Б до ~207 КБ (запас > 5,8 КБ до лимита 208 KiB).
- **Явный allowlist для 5 намеренно пустых ключей перевода и строгая валидация реальных словарей (`#813`)**:
  - Создан `schemas/empty-value-allowlist.json` с документированием 5 оправданных пустых строк (`chat.message.stepProcess.sharedPrefix`, `clearai. 条`, `clearai. 项`, `clearai. 个`, `clearai.共 `).
  - В `tools/lint_translations.py` добавлена проверка `lint_empty_values()`, отклоняющая любые пустые значения вне allowlist, а в `test/test_batch4_linters.mjs` добавлена сквозная валидация всех реальных файлов `ru/*.json` и `ru-plugins/*.json`.
- **Таймаут сетевого запроса словарей и усиленная защита `POST /api/dsh-russian-lang/backup` (`#814`)**:
  - В `fetchCachedResource` (`lib/client.template.js`) добавлен `AbortSignal.timeout(15000)` для защиты от зависших HTTP-запросов (снято предупреждение `preflight verify.cjs`).
  - В `lib/index.js` эндпоинт `POST /api/dsh-russian-lang/backup` переведён на `isTrustedTranslatorRequest(request, wctx)` + `isLoopback(remoteAddress)` (HTTP 403 без заголовка `x-dsh-translator` или с не-loopback адреса), клиентская карточка настроек передаёт `x-dsh-translator: 1`.

## 0.5.3 (2026-12-30)

### Полное подключение UI, runtime, CLI и инструментов аудита (Audit Release 2/2)
- **#634 (актуальные метрики карточки и документации)**: убраны устаревшие захардкоженные числа `101 / 2 442 / 6 153` в `SettingsCard`; карточка получает динамические метрики из `build.py` и `GET /api/dsh-russian-lang/status/plugins` (`inventoryMetrics`).
- **#739 (честный статус покрытия до загрузки данных)**: убран преждевременный зелёный бейдж `100%` до получения сведений о профиле; добавлены реальные счётчики подтверждённых/неподтверждённых плагинов и `updateBadge` (`computeUpdateBadge`).
- **#729 (структурированный JSON и GitHub Issue в инспекторе)**: кнопка отчёта в инспекторе формирует JSON через `buildReportIssuePayload` (с версиями DSH и плагина) и предзаполненную ссылку `buildReportIssueUrl`.
- **#735 (предпросмотр и строгая валидация импорта словарей)**: импорт JSON-переопределений в `SettingsCard` проверяет все ключи и типы значений через `validateCustomLocalePatch` (отклоняя нестроковые значения и опасные ключи) и требует подтверждения на шаге предпросмотра до вызова `scope.set`.
- **#736 (поиск по глоссарию и ключам в UI)**: добавлен маршрут `GET /api/dsh-russian-lang/search` и интерактивный поиск по `glossary.json` и ключам словарей прямо в `SettingsCard`.
- **#744 (пресеты стиля терминологии)**: добавлена настройка `stylePreset` (`default` / `tech-en` / `informal`) в `Config`, применение `applyStylePreset` в `runtime.translate` и селектор стиля в `SettingsCard`.
- **#752 (резервное копирование настроек и `~/.dsh/locales/ru/`)**: добавлены `exportBackupBundle` / `importBackupBundle`, маршруты `GET/POST /api/dsh-russian-lang/backup` и кнопки экспорта/импорта полного бэкапа в `SettingsCard` с проверкой `validateBackupBundle`.
- **#767 (отложенная загрузка `zh-ru`)**: клиент запрашивает `/api/dsh-russian-lang/dict/core?zhRu=0` при старте и загружает `/api/dsh-russian-lang/dict/zh-ru` лениво только при первом появлении CJK в DOM.
- **#768 (рабочий режим X-Ray `Alt+Shift+L`)**: подключены глобальная горячая клавиша `Alt+Shift+L`, переключатель X-Ray в `SettingsCard`, подсветка источников (`ru`, `fallback-en`, `user-override`) с тултипами `formatXrayTooltip` и полная очистка при выключении / `dispose()`.
- **#747 (горячая перезагрузка пользовательских словарей)**: `watchUserCustomLocales` подключён в `lib/index.js` со сбросом `_compressedCache`, обновлением `revision` и корректным закрытием вотчера при выгрузке.
- **#743 (диагностика `doctor` в поставляемом пакете)**: добавлены `runDoctor()` в `lib/locales.js`, подкоманда `dsh-i18n doctor [--json]` в поставляемом CLI `bin/dsh-i18n.mjs` и маршрут `GET /api/dsh-russian-lang/doctor`.
- **#539 (единый резолвер профиля DSH)**: `resolveProfileDir()` в `lib/locales.js` и `lib/plugin-updater.js` унифицированы (приоритет `DSH_PROFILE_DIR` → `DSH_PROFILE` → `web`).
- **#772 (отвязка движка от жёсткого `ru`)**: добавлены `DEFAULT_LOCALE`, `getUserLocalesDir(customHome, locale)`, `createLocaleEngine({ locale })` в `lib/locales.js` и `TARGET_LOCALE` в `lib/client.template.js`.
- **#754 / #745 (публичное зеркало GitHub и CI-проверка)**: `scripts/publish-github.sh` теперь включает `CONTRIBUTING.md` и `.github/ISSUE_TEMPLATE/*`, учитывает отрицательные исключения `!` из `package.json` `files` (исключая `core.json` и `plugins-en/`) и реально проверяет состав в `--check`.
- **#520 / #740 / #756 / #764 / #769 / #770 (инструменты и схемы)**: `upstream_check.py` проверяет ветку до записи файлов и не ссылается на удалённый `core-en.json`; `upstream_watch.py` отслеживает обновления `supported_plugins`; `baseline_drift.py` классифицирует расхождения по категориям; `review_batch.py` поддерживает `--git-diff` и проверки орфографии/стиля; `smoke_ui_screens.mjs` выполняет навигацию по экранам DSH; `schemas/locale-dict.schema.json` запрещает пустые строки (`minLength: 1`) и проверяет формат namespace.

## 0.5.2 (2026-12-30)

### Критические исправления ядра, SDK и приёмки (Audit Release 1/2)
- **#414 (полная очистка при отключении плагина)**: `SafeLocaleProxy` теперь отслеживает исходный `ctx.locale.register` и все мутации/добавления ключей в чужих словарях; при `dispose()` восстанавливаются исходные значения и удаляются добавленные ключи, возвращается оригинальный `ctx.locale.register` и снимается флаг `__safeLocaleInstalled`.
- **#548 (русские слэш-команды через перехват композера)**: убрана отклонённая SDK серверная регистрация кириллических имён в `ctx.command.register`; добавлен клиентский перехватчик `lib/ui/slash-interceptor.js`, переписывающий 17 русских команд (`/цель` → `/goal`, `/план` → `/plan`, `/справка` → `/help` и др.) прямо в композере перед отправкой с полной очисткой обработчиков при `dispose()`.
- **#547 (контракт `ctx.llm.stream` DSH 0.4.0-rc.2)**: `translateLLM` и `resolveLlmRoute` теперь разрешают `provider` и `model` (через `auxiliaryModel`, `llm.listProviders()`, настройки или явные опции), передают обязательные поля в `llm.stream` и обрабатывают failure-чанки потока.
- **#766 (изоляция отказов шардов ядра)**: `getCoreDictionaries()` загружает `core-base.json`, `core-extra.json` и `core-extra2.json` независимо (потеря любого одного шарда больше не обнуляет остальные пространства имён); `getCoreShardSafe()` честно возвращает `{ ok: false, error }` при отсутствии/повреждении файла и подключён к `/api/dsh-russian-lang/dict/core?shard=...` (HTTP 503); в карточке настроек добавлен баннер ошибки шардов с кнопкой «Повторить загрузку».
- **#751 / #750 (защита Monaco/редакторов кода и перевод `aria-description`)**: `NO_TRANSLATE_SELECTORS` (включая `.monaco-editor`, `.cm-editor`, `.xterm`, `[data-code-viewer]`, `[data-worktree-branch]`, `[data-git-hash]`) и `TRANSLATABLE_ATTRS` (с `aria-description`) перенесены в `lib/core/dom-multiplexer.js` и напрямую подключены в живой DOM-переводчик `lib/client.js`.
- **#741 (RFC 9110 `Accept-Encoding` с `q=0`)**: добавлена функция `selectHttpEncoding()` с корректным разбором весов качества `q` (включая `br;q=0`, `gzip;q=0`, `*;q=0`).
- **#533 / #534 (декомпозиция клиента, esbuild-сборка и полные декларации TypeScript)**: вынесены клиентские модули `lib/ui/slash-interceptor.js` и `lib/ui/markdown-export.js`; в `build.py` добавлена AST-минификация через `esbuild`; `lib/index.d.ts` и `lib/pure.d.ts` приведены в 100% соответствие со всеми 74+ экспортами JS и проверены внешним `tsc --module nodenext --noEmit`.
- **#725 (жёсткие проверки `tools/release.py`)**: скрипт выпуска теперь блокирует запуск (включая dry-run) при расхождении `--version` с `package.json`/`package-lock.json`, отсутствии секции в `CHANGELOG.md` или грязном git-дереве, а также включает `npm test`, `npm run check` и `npm run check:self` в обязательный конвейер.
- **#732 (тесты и проверка Node 24/npm 12)**: починены все 42 падающих теста, восстановлены 3 пустых тестовых файла (`test_batch7_ui.mjs`, `test_invariants.mjs`, `test_dsh_040a1.mjs`), добавлена поддержка JSON-формата `npm 12` в `scripts/kit/check.mjs`, добавлен сквозной набор проверок `test/test_v052_audit_fixes.mjs`.
- **GH #61 (структурированный экспорт диалога в GFM Markdown)**: `ExportMarkdownButton` переведён с `innerText` на новый DOM-сериализатор `domToMarkdown()` (`lib/core/session.js` + `lib/ui/markdown-export.js`), сохраняющий заголовки, вложенные списки, GFM-таблицы, блоки кода с языком и отделённые необрезанные блоки рассуждений.

### Поддержка DSH `0.4.0-rc.2` и переводы (`#798`–`#808`)
- Подтверждена полная совместимость с `@deepseek-ai/dsh@0.4.0-rc.2` (`dshReleases["0.4.0-rc.2"] = "compatible"`), 0 непереведённых ключей ядра.
- Добавлены **144** новых перевода плагинов: `dsh-github-ops` (+55, `#799`–`#804`), `dsh-key-rotation` (+38, `#805`, `#808`), `settings.opencode` (+20, `#807`), `config-manager-sync` (+13), `settings.ollama` (+11, `#806`), `dsh-market` (+7). Закрыт устаревший отчёт `#798`.
- Итоговое покрытие: **30,860** ключей UI (**6,523** ядро + **24,337** плагины, **92** плагинов), **100.0%**, 0 CJK, 0 ошибок плейсхолдеров.

## 0.5.1 (2026-12-28)

### Added
- **`dsh-github-ops` 0.6.28–0.6.30** (#794, #795, #796): translated **98 new UI keys** (Worktree creation, Projects v2, Actions Health & Caches, Security Fix with Agent, Matrix Hygiene, Auto-merge badges, Review Checklist, Share as Gist, extension updater, chat link tracking).
- **`@goodandready/dsh-dsml-artifact-guard` 0.2.37**: translated **65 new keys** and updated **2 changed keys** (dry-run tester, token presets, reasoning/tool-call salvage, telemetry persistence/redaction, rollback, validation warnings).
- **`dsh-better-sidebar` 0.37.0**: translated **12 new keys** and updated **1 changed key** (rectangle measure tool, 3D Model Viewer recommendation cards).
- Documented agreed `complementOnly` default-replace / opt-in-complement policy in `docs/design/DESIGN.md`.
- Verified complete coverage for `dsh-cron` 0.3.67–0.4.0 (#786–#790) and synced all updated production plugin versions into `supported-inventory.json`.
- Total: **30,716 keys** (`6,523` core + `24,193` plugins, 100.0% coverage).

## 0.5.0 (2026-12-27)

### Added
- **DSH `v0.4.0-rc.1` compatibility** (#792): `dshReleases["0.4.0-rc.1"] = "compatible"`, `core.supported_version = "0.4.0-rc.1"`, verified against `@deepseek-ai/dsh@0.4.0-rc.1` (`cordis@4.3.0`, `schemastery@3.21.0`).
- **226 new plugin keys** translated (0 CJK, exact placeholders, glossary 16/16):
  - `dsh-cron` (`0.4.0`): **+156 keys** (DAG chain graph editor, run comparison diff, cost optimization benchmark, session distillation, sandbox replay, KV state editor, GitOps sync, quiet hours & digest notifications).
  - `@goodandready/dsh-agent-loop-guard` (`0.3.21`): **+39 new**, **~1 changed** (`copyDump`) — active sessions, Prometheus `/metrics`, manual overrides/snooze, tool quarantine, context preset rules, reflexive/side-effect guards.
  - `dsh-market` (`1.89.1`): **+13 keys** (sponsor list diagnostics).
  - `settings.pluginConsole` (`0.5.137`): **+12 keys** (offline core alignment preparation).
  - `@goodandready/dsh-dsml-artifact-guard` (`0.2.29`): **+6 keys** (quick profiles & unsaved changes).
- Total: **30,541 keys** (`6,523` core + `24,018` plugins, 100.0% coverage).

### Changed
- **10 updated core strings** for DSH `v0.4.0-rc.1` (`agent-team`, `conversation`, `forgePanel`, `settings.models`, `settings.webSearch`).
- Synced all 12 updated production plugin versions into `supported-inventory.json`, updated `media/banner.jpg` (`DSH v0.4.0-RC.1 · 30 541 КЛЮЧЕЙ`) and `COVERAGE.md`.

## 0.4.71 (2026-12-26)

### Fixed
- **Restored `README.md`, `README.ru.md`, and full `CHANGELOG.md` history** after a truncation bug during `0.4.61`–`0.4.70` release bumps; synced `index.md` and `docs/design/DESIGN.md` to `0.4.71`.
- **TDZ runtime fix (`lib/client.template.js`)**: moved `isDomScannerEnabled` declaration above `syncSpell` to eliminate `ReferenceError: Cannot access 'isDomScannerEnabled' before initialization`.
- **Empty catch cleanup (`dsh-plugin-preflight` AST)**: replaced all 7 empty catch blocks in `lib/commands.js`, `lib/locales.js`, `lib/plugin-updater.js`, and `lib/safe-locale-proxy.js` with `noteSuppressed(...)`.
- **`tools/baseline_drift.py`**: switched from `check-coverage.py` to `tools/term_check.py --ci` so `upstream/drift-baseline.json` records the exact wording-drift baseline.

### Added
- **`@goodandready/dsh-agent-loop-guard` 0.3.15**: translated 11 new settings keys (`fuzzySimilarityThreshold`, `invalidThreshold`, `maxEditOscillationsPerTarget`, `maxEmptyResultStreak`, `maxNearDuplicateCalls`, `maxReadOnlyStreak`, `maxReasoningCharsPerTurn`, `maxRepeatedReasoningLines`, `maxSchemaErrorsPerTool`, `maxWriteCharsPerTargetPerTurn`, `reasoningOutputGuard`) — total **30,315 keys** (`6,523` core + `23,792` plugins, 100.0% coverage).
- Synced `@goodandready/dsh-agent-loop-guard@0.3.15` and `@goodandready/dsh-cron@0.3.66` in `supported-inventory.json`, updated `media/banner.jpg` and `COVERAGE.md`.

## 0.4.62 – 0.4.70 (2026-12-26)

- Completed all 45 roadmap issues (`#725`–`#772`) across 9 releases: unified release pipeline (`tools/release.py`), Gitea CI mirror check, normalized `bin.dsh-i18n`, `br`/`gzip` HTTP compression, lazy `/dict/zh-ru`, startup benchmark, contract/HTTP tests, archived legacy `openwiki` tests, security/typography/length/TM/plural linters, `pluralRu`/`formatBytesRu`/`formatDateRu`, `no-translate`/a11y guards, `getCoreShardSafe`, `watchUserCustomLocales`, inspector/UI helpers, `tools/doctor.mjs`, `tools/review_batch.py`, `COVERAGE.md`, `.github/ISSUE_TEMPLATE/`, `CONTRIBUTING.md`, X-Ray metadata, `stats/growth.svg`, and `docs/ENGINE_ARCHITECTURE.md`.

## 0.4.61 (2026-12-26)

- Added DSH `v0.4.0-alpha.2` compatibility (`+26` new, `~12` changed core keys), updated plugin translations (`config-manager`, `config-manager-sync`, `dsh-cron`, `skills-manager`, `dsh-moa`, `dsh-voice`, `dsh-image-gen`, `dsh-skill-explorer`; closed `#700`–`#724`), and added `extract-dicts.py` quote normalization/`ui-schedule` support (`#727`), `build.py --sync-installed` (`#730`), and `tools/update_banner.py` (`#731`).

## 0.4.60 (2026-12-24)

### Added
- Vendored internal dsh-plugin-kit 0.2.0 into lib/kit/ (no runtime package dependency).
- Standard files and scripts/dsh-plugin-check.mjs; npm run check:self.

## [0.4.59] - 2026-12-24

### Added
- Compatibility with DeepSeek Harness **v0.4.0-alpha.1** (`>=0.4.0-alpha.1 <0.5.0-0` in `engines.dsh`, `dsh.compatibility.dsh`, all `@deepseek-ai/dsh-*` peers, and `dshReleases["0.4.0-alpha.1"] = "compatible"`).
- Translated **536 new keys** across 20 core namespaces (`codeViewer`, `imConnector`, `sidechat`, `worktreeUi`, `cuaPermissions`, `inspectorPanel`, `execHost`, `pluginManager`, `settings.models`, `workspace`, `sessionPanel`, `connectors`, `settings.account`, `sidebarPdf`, `cotTranslation`, `conversation`, `liveshare`, `model`, `settings.webSearch`, `schedule.manager`) in `ru/27-040a1-new.json` — total **30,066 keys** (`6,497` core + `23,569` plugins, 100.0% coverage).
- Added 3rd core shard (`lib/locales/core-extra2.json`) and updated `build.py`, `lib/locales.js`, and `lib/index.js` so every shard stays well below the 256 KiB DSH Store limit (`199.9 kB`, `199.8 kB`, `139.7 kB`).

### Changed
- Updated **36 changed core strings** in-place to match DSH v0.4.0-alpha.1 phrasing.
- Synced updated production plugin versions in `supported-inventory.json`: `@goodandready/dsh-smart-restart@0.1.23`, `@michengai/dsh-agency-agents@1.6.3`, `@michengai/dsh-skills-manager@1.5.23`.
- Updated `media/banner.jpg` (`DSH v0.4.0-ALPHA.1 · 30 066 КЛЮЧЕЙ`) and documentation.

## [0.4.58] - 2026-12-24

### Added & Updated
- **Совместимость с DSH `v0.3.0-rc.5` и обновление плагинов (Gitea #715, PR #716)**:
  - **Ядро `v0.3.0-rc.5`**: `0` новых/изменённых строк относительно `0.3.0-rc.4`; добавлено `dshReleases["0.3.0-rc.5"] = "compatible"` в `package.json`.
  - **Плагины** (+19 новых, ~13 изменённых): `dsh-context` (`0.99.1`, +8, ~2), `dsh-skill-hub` (`0.3.42`, +8 заметки и сортировка), `skills-manager` (`1.5.22`, +2), `dsh-image-gen` (`0.12.50`, +1, ~11).
  - **Метрики, бейджи и баннер**: `supported-inventory.json` обновлён под 9 обновлённых пакетов и `0.3.0-rc.5` (`29 530` UI-ключей, `195` пространств имён, `100%` покрытие), обновлены бейджи в `README.md`/`README.ru.md`/`README.zh.md` (`DSH-v0.3.0--rc.5+`, `29530`, `npm-v0.4.58`) и баннер `media/banner.jpg` (`DSH v0.3.0-RC.5 · 29 530 КЛЮЧЕЙ`).

## [0.4.57] - 2026-12-22

### Added & Updated
- **Локализация после обновления 41 плагина экосистемы (Gitea #711, PR #712)**:
  - `betterSidebar` (`0.36.0`, +51, ~6): инструменты измерения пикселей, язык сообщений коммитов, живой режим Markdown, переустановка официального плагина бокового чата, автосворачивание.
  - `dsh-context` (`0.99.0`, +43): файловая активность команды (`fleet.files.*`) и график добавленного контекста (`fleet.increment.*`).
  - `dsh-market` (`1.88.8`, +43): предпросмотр совместимости перед обновлением DSH (`hostPreview.*`), выбор версии/тега, просмотр изображений.
  - `settings.pluginConsole` (`0.5.136`, +36): каталог опциональных расширений (`consoleExt_*`).
  - `settings.ourFreeModel` (`3.1.5`, +12, ~3), `dsh-usage-stats` (`0.7.2`, +10, ~2), `settings.opencode` (`0.5.55`, +5, ~1), `dsh-cron` (`0.3.63`, +3).
  - **Метрики, бейджи и баннер**: `supported-inventory.json` обновлён под актуальные версии 41 пакета (`29 511` UI-ключей, `195` пространств имён, `100%` покрытие), обновлены бейджи в `README.md`/`README.ru.md`/`README.zh.md` (`npm-v0.4.57`, `29511`) и баннер `media/banner.jpg` (`DSH v0.3.0-RC.4 · 29 511 КЛЮЧЕЙ`).

## 0.4.56 (2026-12-19)

- Hygiene (#708): replaced 75 silent error-suppression sites with debug/noteSuppressed logging in client template/server modules and rebuilt client.

## [0.4.55] - 2026-12-18

### Added & Updated
- **Локализация и совместимость с DSH `v0.3.0-rc.4` и 32 обновлёнными плагинами экосистемы (Gitea #705, PR #706)**:
  - **Ядро `v0.3.0-rc.4`**: переведены 15 новых ключей (`cuaPermissions` +13 онбординг первого запуска, `approval.rejectCountdown`, `question.wait.rejectCountdown`; итого `5 961` ключей ядра), добавлено `dshReleases["0.3.0-rc.4"] = "compatible"`.
  - **Обновлённые плагины**: переведены и актуализированы `betterSidebar` (`0.35.1`, +679 ключей: Clues, Timeline, selection actions, floating windows), `config-manager-sync` (`0.17.0`, +415 ключей: Sync 2.0, ledger, undo, conflicts), `config-manager` (+116), `settings.pluginConsole` (`0.5.134`, +90 ключей: tool governance & todos), `config-manager-market` (+77), `ego-browser` (`0.17.3`, +39), `config-manager-recovery` (+33), `dsh-usage-stats` (`0.7.1`, +23 звуки сессий), `dsh-goal` (`0.2.52`, +19), `dsh-image-gen` (`0.12.48`, +15), `settings.commandcode` (`0.21.4`, +15 и +13 обновлённых), `settings.opencode` (`0.5.52`, +12), `dsh-context` (`0.97.0`, +7), `dsh-session-control` (`0.2.17`, +7), `@goodandready/dsh-agent-loop-guard` (`0.3.10`, +7), `config-manager-history` (+5), `dsh-subscriptions` (`0.9.24`, +5), `dsh-skill-explorer` (`0.4.31`, +3), `agency` (`1.6.0`, +2), `config-manager-chat` (+2), `dsh-cron` (`0.3.61`, +2), `dsh-market` (`1.88.5`, +2 и фикс плейсхолдера `filterCategory`), `@goodandready/dsh-plugin-notify` (`0.4.15`, +1).
  - **Метрики, бейджи и баннер**: `supported-inventory.json` обновлён под актуальные версии всех 32 обновлённых плагинов (`29 307` ключей UI, `195` пространств имён, `100%` покрытие), обновлены бейджи в `README.md`/`README.ru.md`/`README.zh.md` (`DSH-v0.3.0--rc.4+`, `29307`, `npm-v0.4.55`) и баннер `media/banner.jpg` (`DSH v0.3.0-RC.4 · 29 307 КЛЮЧЕЙ`).

## [0.4.54] - 2026-12-14

### Added & Updated
- **Локализация и совместимость с DSH `v0.3.0-rc.2` и обновлёнными плагинами экосистемы (Gitea #696, PR #697)**:
  - **Ядро `v0.3.0-rc.2`**: переведены 11 новых ключей и актуализированы строки в `cuaPermissions` (`ru/22-cua-permissions.json`, итого `5 946` ключей ядра), добавлена отметка `dshReleases["0.3.0-rc.2"] = "compatible"` в `package.json`.
  - **Обновлённые плагины**: переведены и актуализированы `dsh-subscriptions` (`0.9.17`, +142 ключа из lazy-чанка `client.en.js`), `panel.commandcode` & `settings.commandcode` (`0.20.2`, +123 ключа и обновления), `dsh-image-gen` (`0.12.47`, +95 ключей), `dsh-tts` (`0.4.49`, +71 ключ), `dsh-voice` (`0.10.6`, +55 ключей), `settings.subagentDirector` (`0.11.0`, +49 ключей), `dsh-goal` (`0.2.51`, +45 ключей), `settings.ourFreeModel` (`3.1.0`, +31 ключ), `dsh-context` (`0.95.0`, +30 ключей и обновления ленты контекста), `dsh-market` (`1.88.2`, +13 ключей и обновления), `dsh-usage-guard` (`0.1.22`, +2 ключа), `dsh-skill-hub` (`0.3.41`, `{max}`/`{count}` фиксы), `ego-browser` (`0.17.1`, `sectionNav`), а также изменения EN-строк в `dsh-cost-meter`, `betterSidebar`, `@goodandready/dsh-dsml-artifact-guard`, `settings.opencode`, `settings.pluginConsole`, `skills-manager` и `dsh-kanban`.
  - **Метрики, бейджи и баннер**: `supported-inventory.json` обновлён под актуальные версии 51 пакета в профиле `web` (`27 714` ключей UI, `195` пространств имён, `100%` покрытие), обновлены бейджи в `README.md`/`README.ru.md`/`README.zh.md` (`DSH-v0.3.0--rc.2+`, `27714`, `npm-v0.4.54`) и баннер `media/banner.jpg` (`DSH v0.3.0-RC.2 · 27 714 КЛЮЧЕЙ`).

## 0.4.53 (2026-12-14)

- Fix: `engines.dsh` ? ??? DSH peer-????????? ???????? ????? arm `>=0.3.0-alpha.1 <0.4.0-0`; ????????? ?? DSH 0.3.0-rc.2 ?????? ?? ??????? ?? ????????????????? ??????????.

## 0.4.52 (2026-12-14)

- Fix: баннер перенесён из `docs/media/banner.jpg` в `media/banner.jpg`; ссылки в README.md/README.ru.md обновлены, `docs/` целиком исключён из публичного GitHub-дерева (`scripts/publish-github.sh`, `docs/design/DESIGN.md`) (#692).
- Docs: в `index.md` зафиксировано, что `upstream/core-en.json` и `upstream/report.md` — версионируемые снимки ядра, обновляются штатным report и коммитятся; снимок соответствует DSH v0.3.0-alpha.1 (#693).

## [0.4.51] - 2026-12-12

### Added
- **Полная поддержка и локализация DSH `v0.3.0-alpha.1` (Gitea #688, PR #689)**:
  - Переведены **8 новых пространств имён ядра** (`appCast`, `execHost`, `inspectorLauncher`, `inspectorSettings`, `remoteDevices`, `sidebarSourcePreview`, `slotInspector`, `timeline`) и добавлены переводы всех новых/обновлённых ключей в `approval`, `connectors`, `cuaPermissions`, `deepseekChatImport`, `forgePanel` (плейсхолдеры `{forge}`/`{noun}`), `inspectorPanel`, `job`, `open-in-app`, `reference`, `remoteConnection`, `schedule.catalog`, `schedule.manager`, `sessionPanel`, `settings.agentPreset`, `settings.models`, `sidebarImage`, `sidebarPdf`, `sidebarTerminal`, `subagent`, `conversation`, `deliverables`, `liveshare`, `pluginManager`, `pluginMarket`, `settings.*` (`ru/26-030a1-new.json`, итого `5 935` ключей ядра / `25 617` ключей UI при сохранении совместимости с `0.2.x`).
  - Исправлены ошибки машинного перевода и нарушения глоссария во встроенных `ru`-словарях `0.3.0-alpha.1` (`schedule.catalog`/`schedule.manager`: `Солнце` → `Вс`, `второй` → `сек.`, `Срок оплаты сейчас` → `Сейчас`, `по адресу {time}` → `в {time}`; `timeline`: `Требует внимания` → `Ответ получен, состояние не изменилось`; `рабочее пространство`/`сеанс` → `рабочая область`/`сессия`).
  - Расширены `engines.dsh`, `dsh.compatibility.dsh` и `@deepseek-ai/dsh-*` до `<0.4.0`, `peerDependencies` под `cordis` `4.2.x`, `schemastery` `3.20.x` и `react` `^18.2.0 || ^19.0.0`, добавлен `dshReleases["0.3.0-alpha.1"] = "compatible"`.
  - Проверена runtime-совместимость с `@deepseek-ai/dsh-app-boot@0.3.0-alpha.1`, `cordis@4.2.0-alpha.4`, `schemastery@3.20.0-alpha.4`, `webServer` и React 19; обновлён баннер `docs/media/banner.jpg` (`DSH v0.3.0-ALPHA.1 · 25 617 КЛЮЧЕЙ`), улучшен `extract-dicts.py` и добавлен тест `test/test_dsh_030a1.mjs`.

## [0.4.50] - 2026-12-11

### Fixed
- **`@michengai/dsh-automation` (GH-59, Gitea #685, PR #686)**: добавлен DOM-перевод 29 захардкоженных китайских строк из host/инструментов плагина (`zh-refs/103-dsh-automation.zh.json`, `ru-plugins/103-dsh-automation.json`, `dsh-automation` в `ecosystem-plugins.json`), включая текст запроса подтверждения `此操作会创建或扩大无人值守的未来工作。请核对任务说明、计划、工作区和权限边界。` → `Эта операция создаст или расширит будущую автоматическую работу. Пожалуйста, ознакомьтесь с описанием задачи, планом, рабочей областью и границами полномочий.`, второе предупреждение при удалении, подписи вызовов `presentCall` и сообщения об ошибках; добавлен регрессионный тест `test/test_automation_gh59.mjs`.

---

> Более ранние релизы (`v0.1.1` — `v0.4.49`) перенесены в [docs/CHANGELOG-archive.md](docs/CHANGELOG-archive.md).
