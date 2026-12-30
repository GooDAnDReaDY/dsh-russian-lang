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

## [0.4.49] - 2026-12-11

### Fixed
- **`@goodandready/dsh-shadow-auditor` (GH-58, Gitea #682, PR #683)**: переведены 47 ключей с непереведённым китайским текстом в `ru-plugins/39-shadow-auditor.json` (`dsh-shadow-auditor`), включая `subtitle` (`Антиутечка ключей · перехват опасных команд · шлюз расхождений кода`, устранена смешанная DOM-строка `密钥防泄漏、高危Команда拦截与代码差异网关`), `title`, `enableSast*`, `sec.*`, `headerShield*`, `secretBlockCritical*`, `shellGuard.*`, `shield.*` и др.
- Восстановлены оригинальные 76 английских строк `dictionaries.en` в `plugins-en.json['dsh-shadow-auditor']`.
- Добавлена защита `lint_no_cjk` в `tools/lint_translations.py` и регрессионный тест `test/test_shadow_auditor_gh58.mjs`.

## [0.4.48] - 2026-12-09

### Added
- **Русский CLI для DSH Desktop (Windows, #678, PR #679)**: на базе аудита форка `alexey-marochkin/dsh-russian-lang` добавлены `bin/dsh-cli-ru.cjs` (ESM/CJS `node:module` `registerHooks` для `app.asar` и обычной Node-установки, сортировка ключей по убыванию длины), `bin/dsh-cli-ru.json` (словарь CLI для `0.2.2-rc.3`–`0.2.3-alpha.4` и `commander`, выровненный по `glossary.json`) и `bin/install-cli-ru.ps1` (UTF-8 BOM + CRLF для PowerShell 5.1, установка в `%LOCALAPPDATA%\dsh-russian-lang\dsh-cli-ru`, fallback поиска штатного `dsh.cmd`, `-Uninstall` с очисткой legacy `DevOS\dsh-cli-ru`).
- Обновлена документация CLI в `README.md`, `README.ru.md` и `docs/design/DESIGN.md`; добавлен набор тестов `test/test_cli_ru_678.mjs`.

## [0.4.47] - 2026-12-09

### Added
- **DSH `v0.2.3-alpha.4` core support (+498 keys)**: переведены новые пространства имён (`connectors`, `cuaActions`, `desktopOffice`, `environment`, `read-aloud`, `sessionAutoResume`) и пополнены существующие разделы ядра (`forgePanel` +103, `voice-input` +28, `conversation` +18, `trajectory` +13, `cuaPermissions` +13, `chat` +12, `settings` +11, `pluginManager` +10, `workspace` +7, `liveshare` +6, `pluginRecommendations` +6, `settings.models` +4, `settings.subagent` +3, `sessionPanel` +2, `stats` +1). Итого ядро: 5 135 ключей (89 пространств имён).
- **Updated ecosystem plugins (+932 EN / +934 RU keys across 48 bumped plugin versions in inventory)**: добавлены полные переводы для `settings.ourFreeModel` `3.0.1` (+347), `settings.pluginConsole` `0.5.124` (+149), `dsh-config-manager` `0.13.0` (`config-manager` +86, `config-manager-sync` +59), `dsh-skill-hub` `0.3.40` (+142), `dsh-market` `1.87.1` (+38), `dsh-context` `0.92.0` (+28), `settings.commandcode` / `panel.commandcode` `0.19.10` (+35), `dsh-key-rotation` `0.8.100` (+19), `agency` `1.4.5` (+8), `dsh-cron` `0.3.55` (+7), `ego-browser` `0.16.0` (+4), `dsh-vision-bridge` `0.6.27` (+3), `skills-manager` `1.5.8` (+3), `@goodandready/dsh-agent-loop-guard` `0.3.7` (+2, включая алиас), `dsh-cost-meter` `0.8.45` (+2), `dsh-context-lens` `0.1.38` (+1). Итого в каталоге: 24 817 ключей UI (184 пространства имён, 92 поддерживаемых плагина, 100% покрытие).
- Обновлён hero-баннер `docs/media/banner.jpg` под `DSH v0.2.3-alpha.4` и 24 817 ключей UI.

## [0.4.46] - 2026-12-04

- i18n: добавлены русские переводы `⭐ Поставить звезду на GitHub` для всех 8 плагинов 2-й волны Star CTA (`dsh-key-rotation`, `dsh-cron`, `dsh-voice`, `dsh-clinebot`, `dsh-vision-bridge`, `dsh-tts`, `dsh-model-sync`, `dsh-moa`). (Refs: #676)

## [0.4.45] - 2026-12-04

### Added
- Added GitHub Star + Issue CTA banner in `README.zh.md` (#666) and `⭐ Поддержать на GitHub` (`starRepo`) CTA button inside Settings Card Section 5 (`secSupport` -> `.rl-actions-row`) (#668).
- Translated Wave 1 GitHub Star CTA UI keys (`starRepo` / `settings.starRepo` / `star`) for `dsh-subscriptions`, `dsh-image-gen`, `dsh-kanban`, `dsh-task-tracker`, and `dsh-lanmode` (#670).

## [0.4.44] - 2026-11-30

### Fixed
- Запрошенные в #653–#658 ключи доходили до `ru-plugins/*.json`, но исчезали из пакета: `build.py` фильтрует плагинные словари по `plugins-en.json`, а в снимке этих ключей не было. Снимок дополнен английскими строками из соответствующих версий плагинов, ключи теперь попадают в `lib/locales/plugins/*.json`.

### Tests
- `test/plugin-keys-653-658.test.mjs`: сборка обязана сохранять все запрошенные ключи в обоих namespace для dsml-artifact-guard и в остальных затронутых плагинах.

## [0.4.43] - 2026-11-30

### Added (i18n, по заявкам плагинов)
- `dsh-dsml-artifact-guard` 0.2.20/0.2.21/0.2.22: `customTokens`, `customTokensPlaceholder`, `customTokensHint`, `salvageReasoning`, `salvageReasoningHint`, `saveRejected` — в оба namespace (`@goodandready/…` и короткий) (#653, #657, #658).
- `dsh-cost-meter` 0.8.44: новый `turn.turn_step`, уточнены `field.budgetHardBlock` и `hint.budgetHardBlock` (#654).
- `dsh-grok-xsearch` 0.3.34: `status_disabled`, `updater_available` (#655).
- `dsh-kanban` 0.2.47: `settings.subtitle`, `hint.workspaceClaimBoundaries`; обезличены `group.remote`, `hint.remoteMode`, `hint.remoteRoot`, `hint.remoteServerUrl`, `remote.ok` (#656).

### Changed
- Релизные тесты больше не прибиты к версии 0.4.41: проверяют текущую версию из `package.json` и число ключей из словарей.

## [0.4.41] - 2026-11-29

## 0.4.42

### Fixed
- Client storage and cleanup failures no longer disappear: the eight bare `catch {}` blocks and the four comment-only best-effort handlers call `rlDbg()`, which logs at debug. Comments were stripped by the bundler, so the built `client.js` carried twelve empty catches even though the source looked annotated (#659).
- `DomMutationMultiplexer` reports subscriber failures through an injected logger instead of `console.*` in the core half (#659).

### Tests
- `npm test`, bundle verification (207.9 KiB < 208 KiB limit) and preflight are green; preflight reports zero empty catches.

### Полная локализация плагина `ds-bot` (`0.4.2`, +2 901 ключ) (Fixes #56, GH-56)
- **Полный перевод `ds-bot@0.4.2` (пространство имён `ds-bot`, +2 901 ключ, 100% покрытие)**:
  - Переведены все строки интерфейса `DS Bot` (`src/client/i18n.js`): управление командой ботов и групповыми чатами, роли главного бота и админа, постановка целей и этапов, задачи по расписанию, память ботов/групп/команды, секреты и 1Password/временные файлы, коннекторы и почта (IMAP/SMTP), IM-боты (Telegram, WeChat, Feishu/Lark, DingTalk, WeCom, QQ, Discord, Slack), браузер и импорт cookie, управление компьютером, локальные агенты (ACP/CLI), провайдеры и модели, горячие клавиши, аналитика расхода, телеметрия и диагностика.
  - Словарь разделён на `ru-plugins/101-ds-bot.json` (1 450 ключей) и `ru-plugins/102-ds-bot-2.json` (1 451 ключ), чтобы оба собранных файла (`118 037` и `111 422` байт) уверенно укладывались в лимит DSH Store `256 KiB`.
  - В `plugins-en.json` добавлен полный эталонный словарь `ds-bot` (2 901 ключ), в `supported-inventory.json` добавлен `ds-bot@0.4.2` (92 поддерживаемых плагинов).
- **Обновление метрик и баннера**: итого **23 361** ключей (`4 637` ядро + `18 724` плагины, `92+` плагинов).

## [0.4.40] - 2026-11-29

### Полная локализация `@goodandready/dsh-clinebot` и исправление определения его namespace (Fixes #55, GH-55)
- **Полный перевод плагина `@goodandready/dsh-clinebot` (+260 ключей, итого 404/404 в каталоге EN и 467 с учётом обратной совместимости)**:
  - В `ru-plugins/40-clinebot.json` переведены все недостающие строки из `ClineBot` v0.6.51: стратегия пула аккаунтов и история событий, маршрутизация моделей по аккаунтам, прогноз исчерпания квот, видимость и расширенные параметры моделей, тепловая карта и аналитика использования, панель стоимости сессии, переопределение цен и настройки диагностики.
  - В `plugins-en.json` добавлен полный эталонный словарь `dsh-clinebot` (404 ключа), сгенерирован `lib/locales/plugins-en/40-clinebot.json`.
  - Удалён устаревший дублирующийся блок `@goodandready/dsh-clinebot` (33 ключа), полностью совпадавший с записями в `dsh-clinebot`.
- **Исправление алиаса `@goodandready/dsh-clinebot` -> `dsh-clinebot` (GH-55)**:
  - В `PACKAGE_ALIASES` (`lib/core/status.js`) и `ALIASES` (`build.py`) добавлено сопоставление `'@goodandready/dsh-clinebot': 'dsh-clinebot'`, благодаря чему инспектор статуса локализации теперь корректно определяет пространство имён `dsh-clinebot` со статусом **100% (404/404)** вместо ошибочного `unverified` (`@goodandready/dsh-clinebot`).
- **Обновление метрик и баннера**: итого **20 460** ключей (`4 637` ядро + `15 823` плагины).

## [0.4.39] - 2026-11-27

### Полная поддержка DSH `0.2.3-alpha.2`, перевод обновлений 11 плагинов, баланс шардов ядра и обновление баннера
- **Полная локализация ядра DeepSeek Harness `0.2.3-alpha.2` (+288 ключей, 20 пространств имён)**:
  - Переведены 5 новых пространств имён (`ru/24-alpha2-new.json`, +51 ключ): `remoteConnection` (30 — удалённое подключение и вход по QR-коду), `sessionPanel` (7 — панель сессии и рабочей папки), `inspectorPanel` (5 — инспектор Node.js), `connectorAccount` (5 — аккаунты коннекторов) и `claude-code-mods` (4 — панель модов Claude Code).
  - Дополнены 15 существующих пространств имён: `forgePanel` (+168 — ревью кода, линзы фильтров, диалоги веток worktree, цитирование в чат), `workspace` (+12), `conversation` (+8), `job` (+7), `agent-team` (+6), `pluginMarket` (+6), `chat` (+5), `actionCards` (+5), `subagent` (+5), `cuaPermissions` (+4), `pluginManager` (+4), `documentMarkdown` (+2), `reference` (+2), `voice-input` (+2), `liveshare` (+1).
  - Обновлён снапшот `upstream/core-en.json` и расширена матрица совместимости в `package.json` и `supported-inventory.json` (`0.2.3-alpha.2`, диапазон `dsh` и `peerDependencies` до `<0.3.0`).
- **Перевод обновлений плагинов экосистемы (+478 ключей в 11 пространствах имён, итого 20 056 ключей UI)**:
  - `dsh-market` (+210 — ИИ-поиск, персональные рекомендации, офлайн-пакеты, восстановление при запуске, каталоги организаций), `settings.subagentDirector` (+166 — библиотека карточек персонажей, импорт/экспорт, миграция ролей), `dsh-context` (+56 — шкала контекста, режим ДНК, события, баланс аккаунта и API), `betterSidebar` (+15 — вкладки бокового чата, описания новых плагинов `Session Sources`, `Zotero Workspace`, `PR Inbox`, `BioViewer`), `dsh-kanban` (+9), `skills-manager` (+9), `ego-browser` (+4), `settings.pluginConsole` (+4), `@goodandready/dsh-dsml-artifact-guard` (+3), `dsh-cost-meter` (+1), `dsh-model-sync` (+1).
  - Синхронизированы версии 30+ обновлённых плагинов в `supported-inventory.json` (91 поддерживаемых плагинов) и `plugins-en.json`.
- **Балансировка шардов ядра и обновление баннера**:
  - В `build.py` перенесены пространства `settings*` и `pluginManager` в `CORE_BASE_NAMESPACES`, благодаря чему оба шарда (`lib/locales/core-base.json` и `lib/locales/core-extra.json`) уверенно укладываются в жёсткий лимит DSH Store `256 KiB` (`262 144` байта).
  - Обновлён `docs/media/banner.jpg` под `DSH v0.2.3-ALPHA.2`, `91+` плагинов и актуальные метрики (`4 637` ключей ядра, `15 419` ключей плагинов, `20 056` всего).

## [0.4.38] - 2026-11-26

### Исправление загрузки словарей по сети на LAN-адресах (HTTP 403 на GET /dict/*) (Fixes #53, GH-53)
- **Исправлена проверка `isTrustedLocalRequest` для read-only `GET` / `HEAD` запросов в LAN (GH-53)**:
  - По спецификации Fetch браузеры не отправляют заголовок `Origin` на same-origin `GET`-запросы, из-за чего загрузка словарей (`/api/dsh-russian-lang/dict/core`, `/dict/plugins`, `/dict/all`, `/status`) с LAN-адресов (`http://192.168.x.x:3080`) возвращала `HTTP 403`.
  - Для `GET` / `HEAD` с доверенным `Host` и не-`cross-site` теперь выполняется проверка `Referer` (при наличии его `host` обязан совпадать с `Host`), без обязательного `Origin`.
  - Для мутирующих `POST`-запросов (`/translate`, `/update`) строгое требование `Origin` из `#639` полностью сохранено.

## [0.4.37] - 2026-11-25

### Исправление регрессии типографики `typoWalk`, оптимизация `TranslateTurnAction` / инспектора, понятные UX-подписи и перевод `dsh-plugin-notify-sounds` (Fixes #51, #52, GH-51, GH-52)
- **Исправление регрессии и оптимизация «Типографики вывода» (GH-51)**:
  - `typoWalk` переведён на `NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT` с O(1)-отсечением (`FILTER_REJECT`) только для `code, pre, script, style, .katex, textarea, input, [data-streaming="true"], [data-chat-flow-status="running"], a, button` — ответы в `[data-chat-flow]` снова корректно типографируются, а чтение `window.getSelection()` вынесено за цикл.
- **Оптимизация рендеринга и «нулевая нагрузка» (GH-51)**:
  - Кнопка перевода ответа `TranslateTurnAction` обёрнута в `React.memo`, удалён неиспользуемый `inject: () => ({ runtime })`.
  - В `isComplementOnly()` и `isDomScannerEnabled()` запись в `localStorage` выполняется только при фактическом изменении флага, а не при каждом чтении.
  - Глобальный слушатель `click` инспектора переводов (`inspectorOnClick`) переведён на ленивое подключение рядом с `mousemove` (только при активном инспекторе или зажатом `Alt`).
- **Понятные UX-подписи настроек (GH-51)**:
  - Обновлены заголовки и описания опций `complementOnly` («Оставить родной русский перевод DSH») и `domScanner` («Сканировать страницу в фоне (режим совместимости)») с чёткими рекомендациями, когда включать и выключать.
- **Локализация плагина `dsh-plugin-notify-sounds` (GH-52)**:
  - Добавлен полный перевод 93 ключей пространства имён `notify-sounds` (`ru-plugins/100-notify-sounds.json`).

## [0.4.36] - 2026-11-24

### Локализация 5 новых плагинов экосистемы и DOM-перевод китайских строк PRTS / интерфейса (Fixes #47, GH-47)
- **Добавлены переводы 5 новых плагинов (+993 ключа)**:
  - `better-model-provider` (0.0.8, пространство имён `better-model-provider`): полный перевод 50 ключей настроек возможностей моделей, уровней рассуждений и модальностей (`ru-plugins/95-better-model-provider.json`).
  - `dsh-undo-savepoint` (0.5.2, пространство имён `undo`): полный перевод 310 ключей менеджера снимков, отката файлов, безопасного режима, диагностики и расписания (`ru-plugins/96-undo-savepoint.json`).
  - `@kenz1117/dsh-ui-usage-billing` (1.8.9, пространство имён `usageBilling`): полный перевод 448 ключей дашборда расходов, тарифов пик/вне пика, квот релеев, подписок, тепловой карты и внепиковой очереди (`ru-plugins/97-usage-billing.json`).
  - `@liustack/modlens` (3.27.5): 32 DOM-пары `zh → ru` для настроек визуального движка (`ru-plugins/98-modlens.json`, `zh-refs/98-modlens.zh.json`).
  - `@ash-qw/dsh-theme-prts` (4.3.0): 153 DOM-пары `zh → ru` для темы P.R.T.S. и захардкоженных китайских строк интерфейса (`运行中的会话`, `会话`, `总览`, `设置`, `主机连接`, `明暗`, `切换到日间模式`, `切换到夜间模式`, `退出`, `返回`, `随对话滚动轮换阵营标识的粒子画布` и др.) (`ru-plugins/99-theme-prts.json`, `zh-refs/99-theme-prts.zh.json`).
- **Обновлён словарь DOM-перевода `lib/locales/zh-ru.json`**: расширен с 488 до 664 пар `zh → ru` без увеличения размера `lib/client.js`.

## [0.4.35] - 2026-11-24

### Исправление холодного старта `complementOnly`, отключения `MutationObserver`, локализации карточки и однопроходного `ZH_WALKER` (Fixes #49, GH-49)
- **Режим дополнения (`complementOnly`) на холодном старте и без F5 (GH-49)**:
  - Флаги `complementOnly` и `domScanner` зеркалируются в `localStorage` (`dsh_ru_complement_only`, `dsh_ru_dom_scanner`), чтобы на холодном старте (`F5`) режим применялся синхронно ещё до прихода снапшота настроек с хоста.
  - Исправлена логика в `installSafeLocaleRegistration`: разведены ветки регистрации нашего плагина (`ownCall`) и нативных модулей ядра DSH — в режиме `complementOnly` нативные строки ядра больше не затираются, а плагин дополняет только недостающие ключи.
  - Нативные словари ядра сохраняются отдельно (`nativeCoreDicts`), а подписка `syncComplementMode` мгновенно переприменяет словари при переключении галочки в настройках без перезагрузки страницы.
- **Истинные 0% DOM CPU при `domScanner: false` (GH-49)**:
  - `toast-humanizer` переведён на `skipStreaming: true` (не обрабатывает чанки стриминга ответа LLM) и отписывается от `domMultiplexer` при выключенном `domScanner`.
  - `syncSpell` при `domScanner: false` отписывается от `domMultiplexer` и использует пассивный обработчик `focusin` вместо `MutationObserver(document.body, { subtree: true })`, благодаря чему корневой `MutationObserver` полностью отключается (`disconnect()`).
- **Однопроходная оптимизация `ZH_WALKER` (GH-49)**:
  - Удалён повторный вызов `root.querySelectorAll('[title],[placeholder],[aria-label]')`: перевод атрибутов выполняется в том же проходе `TreeWalker` (`translateElAttrs`), поэтому `[data-chat-flow]` отсекается за O(1) и для атрибутов.
  - Вынесены за цикл проверка `root.closest(ZH_REJECT_SEL)` и чтение `window.getSelection()`, устранены повторные 4× `p.closest(...)` на каждом текстовом узле.
- **Русские подписи новых опций в карточке настроек (GH-49)**:
  - `build.py` теперь загружает `card_ru` напрямую из `ru/russian-lang.json`, благодаря чему ключи `complementOnly`, `complementOnlyDesc`, `domScanner`, `domScannerDesc` не отфильтровываются срезом `upstream/core-en.json` и корректно отображаются на русском в карточке настроек.

## [0.4.34] - 2026-11-24

### Оптимизация производительности DOM-обхода, O(1) пропуск чата и режимы дополнения/без сканера (Fixes #48, GH-48)
- **Устранение лагов в длинных диалогах и O(1) отсечение поддеревьев сообщений (Fixes #48, GH-48)**:
  - В `TreeWalker` (`ZH_WALKER`) включен фильтр `NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT` с возвратом `NodeFilter.FILTER_REJECT` для селекторов контейнеров чата и неизменяемого содержимого: `[data-chat-flow]`, `[data-conversation-scroll]`, `.chat-message`, `.markdown-body`, `code`, `pre`, `script`, `style`, `textarea`, `input`, `select`, `.katex`, `math`, `[data-no-translate]`, `[data-no-translation]`, `.no-translate`. Длинные диалоги пропускаются целиком в O(1) без рекурсивного обхода сотен тысяч узлов.
  - Удалены глобальные слушатели `pointerup` и `click`, вызывавшие полный обход `ZH_WALKER(document.body)` при каждом выделении текста или клике в интерфейсе.
  - Обработчик батчей мутаций `domMultiplexer.subscribe('zh-dom')` переведён на перевод исключительно добавленных узлов (`batch.addedNodes`) вместо повторного полного обхода `document.body`.
  - Ленивое подключение слушателей событий:
    - Слушатель `mousemove` инспектора перевода подключается только при активном режиме инспектора или зажатой клавише `Alt`.
    - Слушатели автоконвертации раскладки (`input`, `keydown`, `focusout`, `pointerdown`) подключаются только при включённом параметре `layoutConversion` или `layoutBadge`.
  - Исправлен `ownDisposers` в `installSafeLocaleRegistration`: при демонтировании плагина без перезагрузки страницы (F5) сохраняются нативные пространства имён ядра DSH `ru`.
- **Новые режимы работы плагина для DSH 0.2.2-rc.5+**:
  - **«Режим дополнения»** (`complementOnly: true`, по умолчанию `false`): предотвращает перезапись нативных официальных переводов ядра `ru`, переводя только отсутствующие ключи и сторонние плагины экосистемы.
  - **«Облегчённый режим (без DOM-обхода)»** (`domScanner: false`, по умолчанию `true`): отключает `ZH_WALKER` для нулевой нагрузки на процессор (0% DOM CPU overhead) при сохранении 100% словарного перевода.
  - В карточку настроек плагина добавлены интерактивные переключатели обоих режимов с описанием.

## [0.4.33] - 2026-11-19

### Поддержка DeepSeek Harness 0.2.2-rc.5, обновление экосистемы плагинов и актуализация баннера
- **Синхронизация с ядром DeepSeek Harness 0.2.2-rc.5**:
  - Добавлен перевод новой строки настроек поиска `settings.webSearch.searchAutoHint` («Определяется моделью беседы: модели DeepSeek используют серверный поиск DeepSeek без отдельной платы за поиск; другие модели используют DeepSeek Search API.»).
  - Обновлён статус совместимости ядра до `0.2.2-rc.5`.
- **Локализация обновлений экосистемы (171 новый ключ в 12 пространствах имён)**:
  - `@goodandready/dsh-dsml-artifact-guard` (0.2.19): перевод кнопок обновления и панели телеметрии/активности (12 ключей).
  - `dsh-messenger-gateway` (0.4.50): полный перевод команд бота, интерактивных подтверждений, переключателя персон и моделей, экспорта и задач cron (99 ключей).
  - `settings.pluginConsole` (0.5.113): перевод параметров защиты рантайма от зависаний, контрактов пресетов сессий и мониторинга циклов (24 ключа).
  - `dsh-context` (0.86.0): фильтры агентов, статистика токенов и нечитаемые сессии (11 ключей).
  - `settings.commandcode` / `panel.commandcode`: счетчики моделей, справка и обработка ошибок панели (8 ключей).
  - `dsh-session-control` (0.2.14): диалоги подтверждения и статус проверки обновлений (5 ключей).
  - `settings.opencode`: перевод параметров инструментов и тестовой модели (4 ключа).
  - `config-manager-sync`: уведомления о политиках хранения и конфликтах автосинхронизации (3 ключа).
  - `dsh-image-gen` (0.12.38): настройка лимита вызовов провайдера за ход (3 ключа).
  - `dsh-remote-workspace` (0.3.34): предупреждение о пропущенных файлах синхронизации (1 ключ).
  - `skills-manager` (1.5.0): метка «Официальный офис» (1 ключ).
- **Синхронизация метрик и баннера**:
  - Общий объём словарей: 19 284 ключа (4 349 ключей ядра + 14 935 ключей плагинов), 91 поддерживаемый плагин.
  - Актуализирован официальный баннер `docs/media/banner.jpg` (DSH v0.2.2-RC.5 · 19 284 КЛЮЧА, 91+ плагинов).

## [0.4.32] - 2026-11-19

### Комплексный аудит, безопасность, оптимизация бандла и расширение словарей экосистемы (Refs: #627-#648)
- **Безопасность сетевого слоя и SSRF-защита (Refs: #639)**:
  - Ужесточена валидация заголовка `Origin` в эндпоинте `/translate`: строгий запрет нелокальных и LAN-запросов без проверенного Origin.
  - Внедрено ограничение частоты запросов (rate limiting) для предотвращения флуда и исчерпания LLM-квот.
- **Оптимизация бандла и размер пакета (Refs: #629, #630, #638, #640, #641)**:
  - Размер клиентского бандла `lib/client.js` оптимизирован под Safe Limit 208 KiB (198.1 KiB, лимит Store 256 KiB).
  - Стили инспектора перевода (`styles.js`) интегрированы в бандл; устранена ошибка `no-undef INSPECTOR_STYLES`.
  - Режим `build.py --check` переведен в строго read-only режим без побочной перезаписи файлов.
  - Устранено дублирование `core-en.json` в корне в пользу канонического `upstream/core-en.json`.
  - Утилита `check_pack_size.py` адаптирована для кроссплатформенного выполнения на Windows/Linux с UTF-8 выводом.
  - Файл `README.ru.md` исключен из публикуемого npm-пакета для снижения размера архива.
- **Архитектура сборки и синхронизация словарей (Refs: #635, #636, #643)**:
  - Реализована фильтрация плагинных словарей по снапшоту экосистемы с реестром легаси-ключей (`plugin-legacy-allowlist.json`).
  - Строки карточки настроек плагина вынесены из кода `build.py` в словарь `ru/russian-lang.json`; бейдж количества переведенных плагинов динамизирован.
  - Удален устаревший код шардинга, синхронизированы версии ядра и экосистемы.
- **Инфраструктура тестов, CI и зависимостей (Refs: #632, #633, #637)**:
  - Добавлен `typescript` в `devDependencies` для надежного и воспроизводимого `npm run typecheck`.
  - Обновлен CI workflow на Node.js 22, `upload-artifact@v4`, унифицирован пайплайн проверок с `npm run check`.
  - Тесты бандла переведены на прямое тестирование без дублирования логики.
- **Локализация и глоссарий (Refs: #628, #631, #645, #648)**:
  - В глоссарий добавлены контекстные исключения для Windows Desktop («Разработчик», «Документы», «Рабочая область», «Терминал») и исправлены плейсхолдеры.
  - Полный перевод удаленного режима и настроек `dsh-llm-wiki` 0.1.16.
  - Локализация параметров, политик и статуса `healthUnprobed` плагина `dsh-subscriptions` 0.9.1/0.9.2.
  - Локализация параметров интервала, лимитов циклов и телеметрии плагина `dsh-agent-loop-guard` 0.3.6.
- **Документация и синхронизация метрик (Refs: #627, #634, #642, #644)**:
  - Удалены устаревшие файлы планирования из корня проекта.
  - Актуализирован `AGENTS.md` и удалены ссылки на устаревшие инструменты.
  - Синхронизированы метрики: 19 100 ключей (4 348 ядра + 14 752 плагинов), 91 поддерживаемый плагин.
  - Актуализирован отчёт дрейфа словарей ядра с DSH 0.2.2-rc.3.
- **Баннер и медиа**:
  - Обновлен официальный баннер `docs/media/banner.jpg` (19 100 ключей, 91+ плагинов).

## [0.4.31] - 2026-11-18

### Локализация плагина @nagi-ovo/dsh-visualize и метаданных экосистемы (Fixes: #646; GH-46)
- **Полная локализация плагина интерактивной визуализации `@nagi-ovo/dsh-visualize` (Fixes: #646, GH-46)**:
  - Добавлено каноническое пространство имён `@nagi-ovo/dsh-visualize` (47 ключей) и синхронизированы пространства `dsh-visualize` и `visualize`.
  - Переведены все параметры настройки стилей карточек (`styleHeading`, `styleIntro`, `style.whale`, `style.editorial`, `style.paper`, `style.sketch`, `style.terminal` и их описания).
  - Переведены элементы управления файлами стилей рабочей области (`filesHeading`, `filesIntro`, `globalFile`, `workspaceFile`, `bytes`, `tooLarge`, `placeholder`).
  - Добавлены 37 пар в `zh-ru.json` и `zh-refs/76-visualize.zh.json` для перевода динамических китайских строк в компонентах предпросмотра, карточках диалога (`在新窗口打开` -> «Открыть в новом окне», `正在载入图片…` -> «Загрузка изображений…») и настройках.
- **Синхронизация метаданных DSH Market для экосистемы плагинов**:
  - Добавлены метаданные `meta.title`, `meta.description`, `meta.detail` для 12 установленных плагинов:
    `@michengai/dsh-skills-manager`, `@wenaixi/dsh-superpower`, `dsh-context`, `@goodandready/dsh-voice`, `dsh-better-sidebar`, `@linxin666/dsh-client-ui-skill-explorer`, `clearai-dsh`, `@xfqz86/dsh-usage-stats`, `dsh-config-manager`, `@mars-sea/dsh-commandcode-provider`, `@ebony-vinyl/dsh-our-free-model`, `@morehao/dsh-github-trending`.
- **Поддержка инвентаря**:
  - Добавлены в `supported-inventory.json` плагины `@goodandready/dsh-task-tracker` (0.2.14) и `@txc2768651338/dsh-effort-slider` (0.5.2), актуализирована версия `@nagi-ovo/dsh-visualize` (0.1.9).
  - Общий объём словарей: **18 725 ключей** (100.0% покрытие runtime UI).

## [0.4.30] - 2026-11-16

### Изоляция индикатора раскладки, устранение перекрытия контента и opt-in бейджа (Fixes: #624; GH-45)
- **Строгая изоляция чат-композера (`isComposerInput`)**:
  - Значок активной раскладки RU/EN и всплывающая подсказка теперь разрешены исключительно для поля ввода сообщений (композера), исключая форму настроек, строку поиска, модальные диалоги, редакторы кода и сторонние поля.
  - Устранена проблема наложения значка на текст читаемых сообщений и поля интерфейса в WebView (включая Telegram Desktop WebView).
- **Разделение настроек конвертации раскладки и визуального индикатора (opt-in)**:
  - `layoutConversion` (`boolean`, по умолчанию `true`): горячая клавиша <kbd>Alt+L</kbd> конвертирует текст текущего поля или только выделенный фрагмент текста без появления навязчивых элементов интерфейса.
  - `layoutBadge` (`boolean`, по умолчанию `false` — opt-in): отдельная опция для включения компактного значка RU/EN и подсказок над полем ввода сообщения. Новые пользователи больше не получают всплывающий значок по умолчанию.
- **Корректный жизненный цикл и скрытие элементов**:
  - Значок и подсказка автоматически скрываются при потере фокуса (`focusout`), клике вне композера (`pointerdown`), нажатии <kbd>Escape</kbd> или очистке поля ввода.
  - Позиционирование значка перенесено внутрь правого верхнего угла поля ввода, предотвращая перекрытие предыдущих сообщений диалога.

## [0.4.29] - 2026-11-15

### Локализация @feng0531/dsh-code-review и синхронизация экосистемы (Fixes: #622; GH-40)
- **Полная локализация плагина проверки кода `@feng0531/dsh-code-review` (Fixes: #622, GH-40)**:
  - Устранены все оставшиеся англоязычные строки в пространстве имён `settings.autoReview` (71 ключ):
    - Статусы и индикаторы: «Проверка отключена» (`behaviorDisabled`), «В проверке отказано» (`denied`), «Включено» (`enabled`), «Выполняется проверка…» (`reviewing`), «Строгие типы» (`strongKinds`), «Снимок заблокирован» (`badgeCompatibility`).
    - Удалены повторяющиеся и устаревшие словарные ключи.
  - Добавлено пространство имён `dsh-code-review` (`meta.title`, `meta.description`) в русские и английские канонические словари, обеспечивающее 100% верификацию карточки плагина в DSH UI.
- **Синхронизация обновлений плагинов экосистемы DSH (Fix: #622)**:
  - `@goodandready/dsh-config-manager-sync`: добавлены 27 новых ключей (`addChannel.*`, `autosync.pendingMerge`, `channel.clearBusy`, `history.*`, `mode.*`, `syncflow.pushForce`, `toast.pushSkipped`).
  - `@goodandready/dsh-config-manager-recovery`: добавлены 2 ключа (`recovery.refresh`, `recovery.rescue.short`).
  - `dsh-test-pilot`: добавлены 4 ключа управления сетевыми запросами и индикатором шапки (`allowNetworkFetch`, `allowNetworkFetchHelp`, `showHeaderIndicator`, `showHeaderIndicatorHelp`).
  - `@michengai/dsh-skills-manager`: добавлен ключ отмены каталога (`error.catalog.cancelled`).
- **Актуализация инвентаря и watchdog ядра**:
  - `supported-inventory.json`: зафиксирована версия ядра `0.2.2-rc.3` для корректной работы монитора дрейфа upstream.
- **Обновление баннера проекта**:
  - Актуализирован `docs/media/banner.jpg`: отражены 18 501 ключ интерфейса, поддержка DSH v0.2.2-rc.3 и 89+ плагинов.
- **Итоговое покрытие интерфейса**:
  - Достигнуто **100.0% эффективное покрытие** UI (**18 501 ключ** переведён, 0 непереведённых, 0 расхождений плейсхолдеров).

## [0.4.28] - 2026-11-15

### Полная синхронизация ядра DSH 0.2.2-rc.3 и плагинов экосистемы, 100% покрытие UI (Fixes: #617, #618, #619)
- **Полная локализация ядра DSH 0.2.2-rc.3 (Fixes: #617, #618)**:
  - Добавлены 4 новых пространства имён ядра:
    - `cuaPermissions` (66 ключей): разрешения для Computer Use Agent (CUA), доступность интерфейса ОС (Accessibility), чтение элементов интерфейса, списки разрешённых/запрещённых приложений, риски автоматизации, режим выполнения PTC и поддержка рабочего стола Windows.
    - `deepseekChatImport` (31 ключ): мастер импорта истории диалогов из DeepSeek web/app в DSH (валидация ZIP-архивов, выбор рабочей области, отображение прогресса и результатов).
    - `contextMenu` (2 ключа): локализация контекстного меню (`back`, `failed`).
    - `account.notifications` (1 ключ): кнопка закрытия уведомлений аккаунта.
  - Масштабные обновления существующих пространств имён ядра:
    - `forgePanel` (+174 ключа): полноценная локализация компонентов Forge (ветки, rebase/merge, треды GitHub PR, проверки CI/CD, слои ревью, отметки просмотра файлов).
    - `settings.models` (+37 ключей): Gemini API протокол, параметры политик повторов (экспоненциальная задержка, джиттер, коды ошибок).
    - `sidebarFiles` (+32 ключа): полнотекстовый поиск по файлам проекта, исключение директорий, интеграция с `.gitignore`.
    - `settings.webSearch` (+23 ключа): провайдеры поиска и загрузки страниц (DeepSeek Search API, DeepSeek Fetch API, прямой фетч).
    - `settings` (+23 ключа): выбор канала обновлений десктопа (Nightly/Stable) и обработка ошибок загрузки.
    - `agent-team` (+18 ключей): переименование в Task board («Доска задач»), режим совместной работы агентов.
    - `chat` (+12 ключей) и `conversation` (+12 ключей): статусы субагентов, инструменты работы с офисными документами (конвертация, пересчёт, рендеринг), ветвление субагентов.
    - `liveshare` (+9 ключей), `subagent` (+7 ключей), `sidebarTerminal` (+5 ключей).
- **Синхронизация установленных плагинов экосистемы (Fix: #619)**:
  - `@michengai/dsh-skills-manager` v1.4.7: 12 новых ключей оценки и отображения расхода токенов навыков в системном промпте.
  - `@goodandready/dsh-agent-loop-guard` v0.3.0: 11 новых ключей умного перенаправления агента (`adaptiveSteering`), экспорта диагностического дампа (`copyDump`), детектора серии ошибок и пресетов безопасности.
  - `agency` (`@michengai/dsh-agency-agents`): локализация описания настроек.
  - `dsh-context`: добавлен ключ `ov.group.all`.
- **Итоговое покрытие интерфейса**:
  - Достигнуто **100.0% эффективное покрытие** UI (18 024 ключа переведено, 0 непереведённых, 0 расхождений плейсхолдеров).

## [0.4.27] - 2026-11-13

### Полная синхронизация ядра DSH 0.2.2-rc.2 и плагинов экосистемы, 100% покрытие UI (Fixes: #602, #603, #608, #609, #610, #611, #612, #613, #614, #615; GH-39)
- **Синхронизация словарей ядра DSH 0.2.2-rc.2 и поддержка template literals (Fix: #603)**:
  - Парсер `extract-dicts.py` адаптирован под esbuild ядра DSH 0.2.2-rc.2: добавлена поддержка обратных кавычек (backticks, template literals) и ссылок на объекты локалей.
  - Канонический снимок ядра `upstream/core-en.json` актуализирован (73 пространства имён, 3 821 ключ).
  - Обеспечено 100% покрытие всех ключей ядра (0 непереведённых).
- **Устранение дубликата core-en.json в репозитории (Fix: #612)**:
  - Каноническим источником истины для сборки и тестов зафиксирован `upstream/core-en.json`.
  - Корневой дубликат `core-en.json` (215 КБ) удалён из git tracking и добавлен в `.gitignore`.
- **Устранение 10 захардкоженных цветов в интерфейсе (Fix: #611)**:
  - В `lib/ui/status-table.js` все шестнадцатеричные цветовые литералы (`#4ade80`, `#facc15`, `#818cf8`, `#f87171`, `#94a3b8`) заменены на нативные CSS-переменные темы DSH (`--dsw-alias-state-*`, `--dsw-alias-brand-*`, `--dsw-alias-bg-*`).
  - Проверка `preflight.sh` подтверждает чистоту тем оформления (`хардкода цветов нет`).
- **Исключение внутреннего DESIGN.md из дистрибутива (Fix: #610)**:
  - `DESIGN.md` удалён из поля `"files"` в `package.json` и добавлен в список `FORBIDDEN` в `scripts/publish-github.sh`.
  - Внутренний контракт дизайна больше не попадает в npm-пакет и в открытое GitHub-зеркало.
- **Очистка репозитория от мусора и архивов (Fix: #608, #609)**:
  - Удалены 18 старых и влитых worktree, освобождено рабочее пространство.
  - Удалены 13 релизных архивов `.tgz` из корня репозитория (7,7 МБ).
- **Локализация плагина @michengai/dsh-skills-manager v1.4.3 (Fix: GH-39)**:
  - Переведено более 100 новых UI-строк: категории навыков, пользовательские заметки, источники репозиториев, управление порядком и фильтрация.
- **Локализация dsh-approval-gate, dsh-session-control, dsh-context-lens и dsh-moa (Fix: #602, #613, #614, #615)**:
  - `#615`: Переведены 5 новых настроек инструмента агента `session_search` (SQLite FTS5).
  - `#614`: Добавлен перевод 4 новых UI-ключей `dsh-context-lens` (`loading`, `unavailable`, `errorTitle`, `retry`).
  - `#613`: В словарь `dsh-approval-gate` добавлены 48 UI-ключей (шлюз безопасности, выученные правила, таймлайн аудита, белые списки).
  - `#602`: Подтверждено и актуализировано 100% покрытие WebUI компонентов `dsh-moa` v0.2.86+ (Human Jury Battle Arena, Block Mixer, Decision Timeline, Pareto, Budget Guard).
- **Комплексная актуализация установленных плагинов экосистемы**:
  - Добавлены переводы для `clearai`, `dsh-context`, `dsh-cost-meter`, `dsh-cron`, `dsh-live-canvas`, `dsh-shadow-auditor`, `dsh-usage-stats`, `betterSidebar`, `agency`, `ego-browser`, `config-manager-sync`, `config-manager-history`, `dsh-image-gen`, `settings.commandcode`, `settings.ollama`, `settings.opencode`, `settings.pluginConsole`.
  - Достигнуто **100.0% эффективное покрытие** UI (14 244 ключа переведено, 0 непереведённых, 0 расхождений плейсхолдеров).

## [0.4.26] - 2026-11-10

### Расширение диапазона cordis и изоляция тестов (Fixes: #604, #605, #606)
- **Расширение диапазона peer cordis под DSH 0.2.2-rc.1 (Fix: #604)**:
  - В `peerDependencies` диапазон `@deepseek-ai/cordis` расширен до `~4.0.4 || ~4.0.5 || ~4.0.6-alpha.1 || ~4.1.0`.
  - В `devDependencies` cordis обновлён до `~4.1.0`, устраняя конфликт `ERESOLVE` с `dsh-client-locale@0.2.2-rc.1`.
- **Восстановление чистого npm ci и актуализация зависимостей (Fix: #605)**:
  - Пакеты `react` и `react-dom` (`^18.2.0`) явно добавлены в `devDependencies` для тестов рендеринга.
  - Актуализирован `package-lock.json` со всеми `devDependencies` проекта; `npm ci` и `npm test` успешно проходят с чистого клона.
  - Добавлены `overrides` для уязвимостей `zod` (>=4.6.6) и `fast-uri` (>=3.1.9); `npm audit --omit=dev` показывает 0 уязвимостей.
- **Изоляция тестовой среды и устранение сайд-эффектов на диске (Fix: #606)**:
  - `getPluginsLocalizationOverview` поддерживает опции и переменные окружения для путей (`pluginsEnFile`, `inventoryFile`).
  - Устранено переименование корневого файла `plugins-en.json` на диске в тесте v0.3.45.
  - Обеспечена полная параллельная воспроизводимость тестов в конкурентных запусках.

## [0.4.25] - 2026-11-09

### Повышение надёжности транслятора и обработка исключений (Fixes: #597, #598, #599, #600)
- **Устранение 403 Forbidden на маршрутах транслятора за reverse proxy (Fix: #597)**:
  - Маршруты `/api/dsh-russian-lang/translator/setup` и `/translate` теперь передают контекст `wctx` в `isTrustedTranslatorRequest(request, wctx)`.
  - Запросы через доверенные хосты и публичные URL (`trustedHosts` / `publicUrl`) успешно проходят проверку авторизации шлюза перевода.
- **Безопасная обработка пользовательских словарей и команд (Fix: #598)**:
  - В `loadUserOverrides` ошибки парсинга повреждённых JSON в `~/.dsh/locales/ru/*.json` больше не гасятся скрытно, а выводят диагностическое предупреждение `UserLocaleWarning` через `process.emitWarning`.
  - В `commands.view` изолирован поиск команды от исполнения: исключения обработчика целевой команды (`targetCmd.definition.handler`) больше не подавляются, а корректно всплывают.
  - Устранены пустые `catch` блоки согласно стандарту устойчивости DSH-плагинов.
- **Удаление мёртвого кода (Fix: #599, Ponytail)**:
  - Удалена неиспользуемая легаси-функция `_legacyIsTrustedTranslatorRequest` (-47 строк чистого сокращения кода).
- **Соответствие стандартам документации и toolkit doctor (Fix: #600)**:
  - Обезличен локальный IP в `DESIGN.md` (заменён на `<LAN_IP>`).
  - Добавлен раздел `## Requirements` в `README.md`, `README.ru.md` и `README.zh.md` с явным указанием диапазона совместимости `engines.dsh`.
  - Проверка `dsh-plugin doctor` и `preflight.sh` проходит с 0 замечаний и 0 ошибок (`FAIL=0`).

## [0.4.24] - 2026-11-09

### Доверенные хосты и публичные URL (PR #37 / Gitea #595)
- **Доверие хостам, объявленным харнессом (`webStartup`)**: при развёртывании за публичным reverse proxy (`dsh web --trusted-host ... --public-url https://host/`) запросы к словарям и API локализации теперь разрешаются без ошибки 403 Forbidden.
- Реализованы хелперы `normalizeTrustedHostname` и `trustedHostnames(ctx)` с поддержкой `ctx.get('webStartup')` / `ctx.webStartup`.
- Сохранена строгая защита от DNS Rebinding и Cross-Origin атак: внешние кросс-доменные запросы (`sec-fetch-site: cross-site`) и поддельные Origin по-прежнему блокируются.
- Спасибо контрибьютору [@unera (Dmitry E. Oboukhov)](https://github.com/unera) за ценный вклад!

### Полный перенос пространства имён `schedule.catalog` (Issue #38 / Gitea #594)
- **Устранено выпадение перевода страницы «Задачи автоматизации»**: ядро DSH регистрирует экран как `schedule.catalog` (143 ключа), тогда как ранее часть переводов находилась под старым именем `schedule.manager`.
- В пространство `schedule.catalog` объединены все 143 ключа расписания и каталога задач.
- Пространство имён `schedule.manager` (134 ключа) полностью сохранено для обратной совместимости со старыми версиями ядра DSH.
- Размер шардов ядра остаётся в строгих пределах DSH Store (< 241 KiB из лимита 256 KiB).
- Общий объём словарей: **15,673 ключа** (100.0% покрытие, 0 непереведённых, 0 черновиков).

## [0.4.23] - 2026-11-07

### Комплексная локализация экосистемы плагинов и новых релизов (Fixes: #578, #579, #581, #582, #583, #584, #585, #586, #587, #588, #589, #590, #591, #592)
- **Полная локализация новых версий Mixture-of-Agents (`@goodandready/dsh-moa` v0.2.73-v0.2.86, +144 ключа, всего 386)**:
  - Пакетно переведены и выверены все ключи UI и параметров моделей для 12 последовательных релизов MoA (Fixes: #578, #582, #583, #584, #585, #586, #587, #588, #589, #590, #591, #592).
  - Локализованы: адаптивная валидация синтаксиса, настраиваемые пороги схожести, динамическое распределение весов, телеметрия сессий арбитража, детализация расхождений ответов, матрица консенсуса моделей.
- **Интеграция новых плагинов экосистемы DSH (+1 563 ключа, общее число поддерживаемых плагинов достигло 89)**:
  - `@ebony-vinyl/dsh-our-free-model` v2.8.0 (+775 ключей, неймспейс `settings.ourFreeModel`): полный перевод параметров бесплатного пула моделей, управление локальным портом OpenAI, мониторинг квот, расписания доступности, расширенная маршрутизация.
  - `@morehao/dsh-github-trending` v0.9.15 (+570 ключей, неймспейсы `dsh-github-trending` и `@morehao/dsh-github-trending`): дайджест трендов GitHub, фильтрация по языкам, звёздам и периодам, аналитические карточки репозиториев, уведомления и автосводки.
  - `@nanmicoder/dsh-agent-teams` v0.1.29 (+218 ключей, неймспейсы `agentTeams`, `@nanmicoder/dsh-agent-teams`, `dsh-agent-teams`): полная локализация рабочего пространства команд агентов, визуализация графа зависимостей задач, входящие капитана, статусы исполнителей и сводки активности.
- **Контроль совместимости и качества**:
  - Подтверждена стабильность и актуальность `@goodandready/dsh-image-gen` v0.12.26 (Fixes: #579) и устойчивость конфигурации ядра DSH 0.2.2-rc.1 (Fixes: #581).
  - Соблюдена 100% точность плейсхолдеров (0 bad PH) и отсутствие непроверенного машинного перевода (0 MT).
- **Метрики и визуальное оформление**:
  - Общий объём переведённых ключей UI вырос с 13 270 до **15 546** ключей (3 659 ключей ядра + 11 887 ключей плагинов) в 133 пространствах имён при **100.0%** покрытии UI и 0 непереведённых ключей.
  - Поддерживается **89** плагинов экосистемы DSH.
  - Обновлены заглавный баннер `docs/media/banner.jpg` и информационные бейджи в документации.

## [0.4.22] - 2026-11-05

### Пакетная синхронизация экосистемы плагинов и апстрима ядра (Fixes: #568, #572, #577)
- **Синхронизация и перевод плагинов экосистемы DSH (+215 ключей)**:
  - `@goodandready/dsh-plugin-notify` v0.4.8: добавлен перевод уведомления `toast.question` («Вопрос / Ревью плана») (Fixes: #568).
  - `@goodandready/dsh-moa` v0.2.72: добавлены 6 ключей синтаксического гейта и раннего консенсуса (`syntaxGateEnabled`, `syntaxGateFallback`, `syntaxGateStrict`, `earlyConsensus`, `earlyConsensusRounds`, `earlyConsensusMinAgreed`) (Fixes: #577).
  - Пакетный перевод 187 отсутствовавших ключей экосистемы плагинов на стенде MiniPC (10 неймспейсов):
    - `settings.ollama` (+61 ключ): расширенные настройки GPU, квантования, параллелизма и контекста.
    - `dsh-cost-meter` (+47 ключей): аналитика расходов, фильтрация по провайдерам и экспорт метрик.
    - `settings.opencode` (+38 ключей): квоты моделей, таймауты и параметры стриминга.
    - `dsh-dsml-artifact-guard` (+13 ключей): верификация артефактов и безопасность выполнения.
    - `dsh-model-sync` (+12 ключей): синхронизация моделей и пресетов между инстансами.
    - `dsh-key-rotation` (+9 ключей): статусная плашка, быстрое переключение и кэш ключей.
    - `dsh-vision-bridge` (+3 ключа), `dsh-github-ops` (+2 ключа), `dsh-image-gen` (+2 ключа), `dsh-remote-workspace` (+2 ключа).
  - Добавлена поддержка нового плагина `dsh-plugin-toolkit` v0.20.3 (+22 ключа), общее число поддерживаемых плагинов достигло 86.
- **Синхронизация апстрима ядра DSH 0.2.2-rc.1 и сохранение совместимости (Fixes: #572)**:
  - Актуализирован снэпшот `core-en.json` относительно апстрима DSH 0.2.2-rc.1.
  - Сохранена полная обратная совместимость со всеми версиями DSH 0.2.1 и 0.2.2 (3 659 ключей ядра).
  - Исправлен `tools/upstream_check.py` для корректного отслеживания и синхронизации `core-en.json`.
- **Метрики и визуальное оформление**:
  - Общий объём переведённых ключей UI вырос до **13 270** (3 659 ключей ядра + 9 611 ключей плагинов) в 129 пространствах имён при **100.0%** выверенном покрытии без машинного перевода (0 MT).
  - Поддерживается **86** плагинов экосистемы DSH.
  - Обновлены заглавный баннер `docs/media/banner.jpg` и информационные бейджи в документации.

## [0.4.21] - 2026-11-05

### Поддержка DSH 0.2.2-rc.1 и локализация новых компонентов (Fixes: #575)
- **Поддержка DeepSeek Harness 0.2.2-rc.1 без исключений совместимости (Fixes: #575)**:
  - Расширен диапазон совместимости engines.dsh и dsh.compatibility.dsh до 0.2.0-rc.2 || >=0.2.1-rc.2 <0.2.2-0 || >=0.2.2-0 <0.2.3-0.
  - Зафиксирован статус "0.2.2-rc.1": "compatible" в блоке dsh.compatibility.dshReleases манифеста package.json.
  - Расширен верхний диапазон peer-зависимостей @deepseek-ai/* до <0.2.3-0.
  - Устранена необходимость выполнения dsh plugin allow-version при установке и обновлении на DSH 0.2.2-rc.1.
  - Безопасная интеграция со встроенным addLanguage({ id: "ru" }) ядра DSH 0.2.2-rc.1 без дублирования записей в селекторе языков.
- **Полная локализация новых пространств имён ядра DSH 0.2.2-rc.1 (+904 ключа)**:
  - forgePanel (261 ключ): Cordis Forge / среда разработки расширений, инспекция компонентов, управление слотами, интерактивный редактор манифестов, логирование и отладка патчей.
  - liveshare (282 ключа): совместный доступ и сессии реального времени, статусы участников, синхронизация терминалов, передача прав управления, управление релеями и пирингом.
  - stats (177 ключей): аналитическая панель расхода токенов и производительности моделей, графики времени ответа, распределение затрат по агентам и сессиям.
  - creationRecommendations (55 ключей) и pluginRecommendations (25 ключей): рекомендации пресетов, шаблонов и плагинов в пустых диалогах и каталоге.
  - actionCards, fileActions, fileDrag, messageQuotes: интерактивные карточки действий с файлами, drag-and-drop файлов в чат, контекстное цитирование сообщений.
  - Дополнительно переведены новые ключи в существующих пространствах имён (conversation, models-workspace, plugins-subagent, voice-input, discover-market).
- **Синхронизация и перевод плагинов экосистемы DSH (+252 ключа)**:
  - settings.pluginConsole (+77 ключей): расширенное управление индексами, аутентификация git, ветки и аннотации плагинов.
  - dsh-image-gen (+33 ключа): новые генераторы, параметры семплирования, пресеты стилей.
  - settings.opencode (+28 ключей): квоты моделей, окна ограничения частоты запросов, reasoning tokens.
  - dsh-market (+27 ключей): фильтрация витрины, миграция тем оформления, статусы каталогов.
  - config-manager (+19 ключей), config-manager-history (+10 ключей), dsh-key-rotation (+18 ключей), settings.ollama (+14 ключей), betterSidebar (+15 ключей), bili (+8 ключей), settings.commandcode (+2 ключа), @goodandready/dsh-plugin-notify (+1 ключ).
- **Соблюдение лимита DSH Store (256 KiB) и оптимизация структуры пакета**:
  - Обновлён механизм шардинга ядра: словарь conversation перенесён в lib/locales/core-base.json (60 KiB), lib/locales/core-extra.json составляет 231 KiB (оба строго укладываются в лимит 262 144 байт).
  - Исключён монолитный lib/locales/core.json из упаковываемых файлов package.json (!lib/locales/core.json), сохраняя его генерацию на диске для обратной совместимости юнит-тестов.
- **Обновление метрик и заглавного баннера**:
  - Общий объём переведённых ключей UI вырос до **13 055** (3 659 ключей ядра + 9 396 ключей плагинов) при **100.0%** выверенном покрытии без машинного перевода (0 MT).
  - Обновлены заглавный баннер docs/media/banner.jpg и информационные бейджи в документации.

## [0.4.20] - 2026-11-04

### Исправления (Hotfix)
- **Устранение нарушения инварианта ECMAScript Proxy на замороженном снапшоте локали в `getSnapshot` (Fixes: #573, Refs: GH-36)**:
  - В хуке `runtime.getSnapshot` (`lib/client.template.js` и скомпилированном `lib/client.js`) целью `new Proxy` теперь выступает не замороженный исходный объект, а поверхностная копия `Object.assign({}, snap)`.
  - Устранено падение подписчика локали в Chromium/V8 с фатальным `TypeError: 'get' on proxy: property 'active' is a read-only and non-configurable data property on the proxy target but the proxy did not return its actual value (expected 'ru' but got 'en')`, возникавшее из-за того, что DSH (`@deepseek-ai/dsh-client-locale`) замораживает объект снапшота через `Object.freeze`.
  - Восстановлена бесшовная инициализация плагина `@michengai/dsh-agency-agents` при активной русской локализации: плагин больше не зависает в фазе `loading` со статусом `web boot: 1 entry did not activate`.
  - Сохранена ссылочная стабильность снапшота для `useSyncExternalStore` при неизменном `snap === lastSnap`.
  - Добавлен регрессионный юнит-тест `test/test_v0420_release.mjs` с проверкой соблюдения инвариантов Proxy на замороженном объекте снапшота.

## [0.4.19] - 2026-11-02

### Исправления (Hotfix)
- **Устранение `Uncaught TypeError: Illegal invocation` в `DomMutationMultiplexer` (Fixes: #569, Refs: GH-33)**:
  - Функции планировщика `requestAnimationFrame` и `cancelAnimationFrame` в конструкторе `DomMutationMultiplexer` (`lib/core/dom-multiplexer.js` и скомпилированном `lib/client.js`) обёрнуты в стрелочные замыкания `(cb) => requestAnimationFrame(cb)` и `(id) => cancelAnimationFrame(id)`.
  - Устранена потеря контекста `window` при вызове нативных браузерных таймеров через методы экземпляра `this._schedule` / `this._cancel` в Chromium/Electron.
  - Восстановлена работа очереди `_flush` при динамических мутациях DOM-дерева WebUI, гарантируя своевременный перевод асинхронно монтируемых компонентов интерфейса.
  - Добавлен регрессионный юнит-тест со строгой проверкой контекста вызова в `test/dom-multiplexer.test.mjs` и `test/test_v0419_release.mjs`.
- **Полная локализация справочника пресетов агента `settings.agentPreset` для DSH 0.2.1-rc.5 (Fixes: #570, Refs: GH-34, GH-35)**:
  - Добавлены 19 ключей руководства пресетов (`PresetGuideKey`) в `ru/04-preset-cordis.json` и синхронизированы в `upstream/core-en.json` / `core-en.json`:
    - `guideStandardIntro` (GH-34): вводный текст выбора стандартного режима;
    - `guideStandardExplanation` (GH-35): разделы «Как это работает» и «Когда его выбрать»;
    - `guideStandardUsage`: примеры задач («Исправление бага», «Систематизация заметок проекта»);
    - `guidePtcIntro`, `guidePtcExplanation`, `guidePtcUsage`: руководство по режиму программного вызова инструментов (PTC);
    - `guideMinimalIntro`, `guideMinimalExplanation`, `guideMinimalUsage`: руководство по минимальному режиму;
    - `guideCordisIntro`, `guideCordisExplanation`, `guideCordisUsage`: руководство по режиму «Конструктор» (создание плагинов Cordis и пресетов);
    - Вспомогательные элементы интерфейса: `modeExplanation`, `howToUse`, `guideSections`, `guideExampleTask`, `guideCopy`, `guideCopied`, `guideFootnotes`.
  - В манифесте `package.json` зафиксирована явная совместимость с версией DSH `"0.2.1-rc.5": "compatible"` в блоке `dsh.compatibility.dshReleases`.

## [0.4.18] - 2026-11-01

### Исправления (Hotfix)
- **Восстановление обязательных точек входа в карте `exports` манифеста `package.json` (Fixes: #566, Refs: GH-31)**:
  - Добавлен экспорт `"./client": "./lib/client.js"`: восстанавливает загрузку клиентской половины плагина загрузчиком DSH WebUI (`import.meta.resolve('@goodandready/dsh-russian-lang/client')`), предотвращая выпадение интерфейса на английский язык (`ERR_PACKAGE_PATH_NOT_EXPORTED`).
  - Добавлены служебные точки входа `"./package.json": "./package.json"` (для функции ядра `resolveMeta`) и `"./cordis.patch.yml": "./cordis.patch.yml"`.
  - Добавлен регрессионный тест `test/test_v0418_hotfix_exports.mjs`, валидирующий соответствие карты `exports` спецификации плагинов DSH и физическое существование всех целей экспорта на диске.

## [0.4.17] - 2026-10-30

### Исправления и модернизация ядра сборки (Release 5)
- **Точное соответствие официальному API `@deepseek-ai/dsh-commands` (Refs: #548)**:
  - Исправлена сигнатура вызова `commands.execute(agent, line, attachments, signal)`: передаются валидные типы аргументов (экземпляр `agent`, строка полной команды `line`, массив вложений `attachments`, `AbortSignal`).
  - Устранена ошибка передачи объекта invocation вместо командной строки, предотвращены исключения `TypeError` при делегировании слэш-команд.
  - Сохранена полная обратная совместимость со стендовыми моками.
- **Полная изоляция элементов инспектора в Shadow DOM (Refs: #552)**:
  - Элементы подсветки (`#dsh-ru-inspector-hover`) и плавающей плашки управления (`#dsh-ru-inspector-pill`) теперь монтируются строго внутри `#dsh-ru-inspector-host.shadowRoot`.
  - Устранены любые утечки DOM-узлов в глобальный `document.body`.
  - Настроены свойства `pointer-events: none` для подсветки и `pointer-events: auto` для интерактивных плашек и модальных окон.
- **Подключение модулей UI в рабочий клиент и экспорт (Refs: #533)**:
  - Вынесенные модули `lib/ui/` (`styles.js`, `inspector.js`, `quick-switch.js`, `status-table.js`, `settings-card.js`, `inspector-modal.js`) подключены напрямую в сборочный шаблон и скомпилированный бандл `lib/client.js`.
  - В `client.js` добавлен экспорт пространства `ui` со всеми вспомогательными генераторами и хелперами.
- **Модернизация сборочного конвейера через `esbuild` (Refs: #534)**:
  - В процесс сборки интегрирован трансформер `esbuild` с поддержкой `charset: 'utf8'` и оптимизацией синтаксиса.
  - Добавлен валидатор бандлов `tools/verify_bundle.mjs`, проверяющий AST, синтаксис и строгие лимиты DSH Store (< 256 KiB) и безопасной зоны (< 192 KiB).
  - Бандл `lib/client.js` оптимизирован до 181.4 KiB (запас более 14 KiB до safe target).
- **Подтверждение Tree-Shaking для чистых модулей ядра и UI (Refs: #541)**:
  - Добавлен регрессионный тест `test/test_tree_shaking.mjs`, подтверждающий через `esbuild.buildSync` исключение неиспользуемых символов ядра (`detectInputLayout`, `exportSessionToMarkdown`, `DomMutationMultiplexer`, `makePluginLocalizationStatus`, `formatTokens`) при точечном импорте.
  - Подтверждена независимая изолированная сборка модулей `lib/core/*.js` и `lib/ui/index.js` без циклических зависимостей.

## [0.4.16] - 2026-10-30

### Клиентская часть и модернизация сборки (Release 4)
- **Декомпозиция клиентского монолита на модульные компоненты UI (Refs: #533)**:
  - Выделены независимые модули интерфейса в `lib/ui/`:
    - `quick-switch.js`: быстрый переключатель RU/EN (`createQuickSwitchElement`, `updateQuickSwitchElement`).
    - `status-table.js`: модуль фильтрации плагинов и бейджей покрытия (`filterPlugins`, `getPluginStatusBadge`).
    - `settings-card.js`: генераторы метаданных карточки настроек, диагностических бейджей и конфигурации движков перевода (`getDiagnosticsBadges`, `getSupportedEngines`).
    - `inspector-modal.js`: логика предложений перевода и плавающей пилюли инспектора (`buildProposalPayload`, `createInspectorPillElement`).
    - `styles.js`: изолированные CSS-стили интерфейса (`INSPECTOR_STYLES`, `QUICK_SWITCH_STYLES`, `STATUS_TABLE_STYLES`).
  - Все UI-модули реэкспортированы через `lib/ui/index.js` с полными `.d.ts` декларациями типов.
- **Декомпозиция `pure.js` и подтверждение Tree-Shaking (Refs: #541)**:
  - В `package.json` зафиксировано `"sideEffects": false`, разрешающее современным сборщикам (Vite, Rollup, Webpack, esbuild) полное исключение неиспользуемых экспортов.
  - Подтверждена возможность изолированного импорта тематических модулей ядра (`lib/core/typography.js`, `lib/core/format.js`, `lib/core/layout.js`, `lib/core/status.js`) без транзитивной подгрузки тяжелых зависимостей.
- **Модернизация процесса сборки и типизация (Refs: #534)**:
  - Добавлен корневой `tsconfig.json` для строгой проверки типов TypeScript.
  - В `package.json` добавлена команда `npm run typecheck` (`tsc --noEmit`), которая интегрирована в общий пайплайн верификации `npm run check`.
  - Все интерфейсы, сигнатуры и модули пакета валидируются компилятором TypeScript без ошибок.

## [0.4.15] - 2026-10-30

### Словари и изоляция интерфейса (Release 3)
- **Изоляция Инспектора через Shadow DOM (Refs: #552)**:
  - Хост инспектора `#dsh-ru-inspector-host` изолирован в Shadow DOM (`attachShadow({ mode: 'open' })`), инкапсулируя все стили инспектора, тултипов, модальных окон и бейджей.
  - Устранено взаимовлияние глобальных стилей DSH и темы оформления на оверлей инспектора.
  - Реализована безопасная диспетчеризация событий через `composedPath()` и вспомогательный селектор `isInspEl`, обеспечивающий корректный выбор элементов сквозь границы теневого дерева.
  - Доступ к теневому корню для тестов и интроспекции предоставлен через `window.__DSH_RU_RUNTIME__.getInspectorShadowRoot()`.
- **Шардинг словарей и разделение тяжелых файлов (Refs: #538)**:
  - Реализован автоматический шардинг словарей ядра на `core-base.json` (критические UI неймспейсы) и `core-extra.json` (расширенные экраны) с экспортом `getCoreBaseDictionaries()` и `getCoreExtraDictionaries()`.
  - HTTP-эндпоинт `/api/dsh-russian-lang/dict/core` поддерживает составную загрузку по требованию через параметры `?shard=base` и `?shard=extra` с сохранением полной обратной совместимости при запросе без параметров.
  - Тяжёлый словарь плагина `42-plugin-console.json` (>160 KiB) автоматически разделен в `build.py` на базовый `42-plugin-console.json` и дополнительный `42-plugin-console-extra.json`, соблюдая лимит 160 KiB на все файлы в `lib/locales/plugins/`.
- **Предрасчёт покрытия и исключение каталога plugins-en из дистрибутива (Refs: #537)**:
  - Сборщик `build.py` предрассчитывает статистику покрытия (`plugins_coverage`) для всех плагинов экосистемы непосредственно в `supported-inventory.json`.
  - Механизм `makePluginLocalizationStatus` и `getPluginsLocalizationOverview()` в рантайме использует предрассчитанные метаданные покрытия без необходимости хранения и анализа исходных каталогов `lib/locales/plugins-en/` (50+ файлов) в продакшене.
  - Существенно снижен размер npm-пакета и потребление памяти при инициализации обзора локализации.

## [0.4.14] - 2026-10-30

### Архитектура и среда исполнения (Release 2)
- **Переход на официальный SDK путей `@deepseek-ai/dsh-home-paths` (Refs: #549)**:
  - В `lib/locales.js` и `lib/plugin-updater.js` внедрены официальные резолверы путей DSH: `resolveDshHome()`, `dshHomePath()`, `canonicalizeWatchPath()`.
  - Устранена прямая зависимость от `process.env.HOME`, обеспечена бесшовная кроссплатформенная работа на Windows, Linux и macOS, а также корректный учёт переменной `$DSH_HOME`.
- **Нативные русские слэш-команды через `@deepseek-ai/dsh-commands` (Refs: #548)**:
  - Регистрация русских слэш-команд переведена на уровень Cordis-сервиса `commands` ядра DSH (`registerSlashAliases`).
  - Команды `/цель`, `/план`, `/память`, `/контекст`, `/сжать`, `/очистить`, `/команда`, `/справка`, `/задача`, `/экспорт`, `/отзыв`, `/разрешение`, `/сессия`, `/модель` получили нативные описания, подсказки аргументов (`input.hint`) и делегирование в целевые команды.
  - Удалён хрупкий эвристический перехватчик `keydown` на `<textarea>` из клиентского бандла, исключая конфликты с выпадающим меню автодополнения и повреждение текстового AST.
- **Штатный перевод сообщений через сервис `ctx.llm` (Refs: #547)**:
  - В `lib/translator.js` реализован перевод через встроенный Cordis-сервис `ctx.llm` (`translateLLM`) с поддержкой `generate`, `stream`, `prepareCall` и `chat`.
  - Перевод выполняется напрямую через настроенную пользователем модель DSH (Ollama, DeepSeek, OpenCode и др.) с нулевым расходом оперативной памяти и без необходимости запуска Docker-контейнера LibreTranslate (~600 МБ RAM).
  - В карточке настроек добавлен выбор движка `Нейросеть (ctx.llm)` и поясняющий информационный блок.
- **Рантайм-безопасный `SafeLocaleProxy` и отказ от статического `self-ru.json` (Refs: #550)**:
  - В `lib/safe-locale-proxy.js` реализован `installSafeLocaleRegistration(ctx.locale)` и `safeRegisterLocale`, перехватывающие конфликты `already has locale "ru"` в `@deepseek-ai/dsh-client-locale` и выполняющие слияние словарей в рантайме.
  - Устранена зависимость от предварительного сборочного сканирования профиля: статический файл `self-ru.json` полностью удалён из репозитория. Сторонние плагины с собственным `ru` больше не приводят к падению хоста.

## [0.4.13] - 2026-10-30

### Безопасность
- **Устранение уязвимости Prototype Pollution в пользовательских словарях (Refs: #558)**:
  - Функция `loadUserCustomLocales` в `lib/locales.js` переведена на безопасные словари `Object.create(null)` и строгую фильтрацию специальных ключей (`__proto__`, `constructor`, `prototype`).
  - Добавлена валидация структуры и имён пространств имён (`^[a-zA-Z0-9@_./-]+$`), исключающая загрязнение глобального прототипа `Object.prototype` хост-процесса DSH.
- **Усиление защиты серверных HTTP-маршрутов от DNS Rebinding и Cross-Origin (Refs: #536)**:
  - В `lib/translator.js` реализован строгий валидатор доверенных хостов `isAllowedLocalOrLanHost` с поддержкой loopback, локальных доменов `.local`/`.localhost`, приватных диапазонов IPv4 (RFC 1918: 10/8, 172.16/12, 192.168/16, RFC 3927: 169.254/16) и Tailscale CGNAT (RFC 6598: 100.64.0.0/10).
  - Устранена уязвимость обхода Same-Origin через совпадающие произвольные Host/Origin (`example.invalid`).
  - Проверка `isTrustedLocalRequest` подключена ко всем эндпоинтам плагина, включая `/translator/status`, `/translator/setup`, `/translate` и `/update` (GET/HEAD).

### Исправлено
- **Применение пользовательских словарей к ядру во всех сценариях (Refs: #551)**:
  - В `getCoreDictionaries()` наложение пользовательских словарей из `~/.dsh/locales/ru/` теперь выполняется как при наличии монолитного `core.json`, так и при загрузке из шардов `core-base.json` + `core-extra.json`.
- **Корректное отображение статуса неустановленных плагинов (Refs: #543)**:
  - Функция `getInstalledPluginVersion` теперь возвращает `null`, если пакет физически отсутствует в `node_modules` выбранного профиля, исключая выдачу спецификации зависимости (`^1.0.0`) за фактически установленную версию.
- **Честный расчёт базы покрытия и статуса плагинов (Refs: #544)**:
  - В `makePluginLocalizationStatus` (`lib/core/status.js`) исключено ложное присвоение `100% full` при отсутствии или пустоте оригинального EN-каталога — возвращается статус `unverified` ("Не проверено").
  - При несовпадении установленной версии с проверенной базой инвентаря плагин помечается как `unverified` с сохранением доступности кнопки «Запросить перевод».

## [0.4.12] - 2026-10-29

### Производительность
- **Единый батч-мультиплексор MutationObserver (Refs: #540)**:
  - Реализован `DomMutationMultiplexer` (`lib/core/dom-multiplexer.js`), объединяющий ранее независимые слушатели мутаций (`spellObserver`, `zhObserver`, `typoObserver`, `toastObserver`) в один корневой `MutationObserver` на `document.body`.
  - Устранена перегрузка главного потока браузера при SSE-стриминге вывода LLM благодаря фильтрации контейнеров потокового вывода (`[data-stream]`, `[data-streaming]`, `pre`, `code`, `.chat-message`, `.markdown-body`) через `isStreamingNode`.
  - Добавлен батчинг добавленных узлов с отложенным диспетчеризатором через `requestAnimationFrame` / таймер.
  - Автоматическое отключение корневого наблюдателя при отписке всех слушателей.

### Тестирование
- **Headless рендер-тесты React-компонентов через react-dom/server (Refs: #535)**:
  - Внедрены headless тесты интерфейса `test/client-render.test.mjs` по эталону `dsh-opencode-provider` с использованием `renderToStaticMarkup`.
  - Покрыты рендеринг карточки настроек `SettingsCard` (состояния готовности, только для чтения, загрузки), быстрый переключатель `QuickLangSwitch`, кнопка экспорта диалога `ExportMarkdownButton` и SVG-иконка `FallbackChevron` в Node.js без эмуляции браузера.
  - Реализован защитный тест песочницы `test/protective-sandbox.test.mjs` по эталону `dsh-clinebot`, гарантирующий, что тестовые прогоны изолированы через `DSH_HOME` и не модифицируют файлы пользовательского каталога `~/.dsh`.

## [0.4.11] - 2026-10-29

### Добавлено
- **Изоляция интерфейса инспектора переводов через Shadow DOM (Refs: #552)**:
  - Элементы инспектора (`#dsh-ru-inspector-modal`, модальное окно предложений) монтируются в изолированный корень `ShadowRoot` хост-контейнера `#dsh-ru-inspector-host`.
  - Устранено влияние глобальных CSS-правил сторонних плагинов и тем оформления DSH на внешний вид инспектора, а также предотвращена утечка внутренних стилей инспектора в основной DOM приложения.
- **Декомпозиция клиентской UI-архитектуры (Refs: #533)**:
  - Создан модульный пакет `lib/ui/` с выделением стилей (`lib/ui/styles.js`) и инспектора (`lib/ui/inspector.js`).
  - Экспортирован субпакет `./ui` с декларациями типов `lib/ui/index.d.ts`.

## [0.4.10] - 2026-10-29

### Изменено
- **Архитектурная декомпозиция pure.js на тематические модули (Refs: #541)**:
  - Монолитный файл `lib/pure.js` декомпозирован на 6 специализированных модулей в `lib/core/`:
    - `lib/core/status.js` — сопоставление плагинов, алиасы, расчет статуса локализации и генерация Issue URL;
    - `lib/core/format.js` — форматирование дат, чисел, токенов, валют, склонение и плюрализация;
    - `lib/core/errors.js` — карта человекопонятных системных ошибок и валидация плейсхолдеров;
    - `lib/core/typography.js` — правила русской типографики (кавычки-ёлочки, длинные тире, неразрывные пробелы, буква ё);
    - `lib/core/layout.js` — преобразование раскладок клавиатуры, live-исправление и фонетический транслит;
    - `lib/core/session.js` — пресеты системных промптов, экспорт сессий в Markdown и двуязычный поиск команд.
  - Сохранён 100% совместимый фасад `lib/pure.js`, реэкспортирующий все функции для внешних потребителей.
- **Внедрение TypeScript деклараций типов (.d.ts) и стандартизация экспортов (Refs: #534)**:
  - Добавлены декларации типов `lib/index.d.ts`, `lib/pure.d.ts`, `lib/commands.d.ts`, `lib/safe-locale-proxy.d.ts`.
  - В `package.json` задекларированы поля `types` и современная карта экспортов `exports` с поддержкой TypeScript.
- **Аудит безопасности и анализ транзитивных peer-advisory (Refs: #545)**:
  - Проведён анализ предупреждений безопасности `zod 4.6.5` и `fast-uri 3.1.8`.
  - Зафиксировано подтверждение нулевого риска: пакет не имеет собственных рантайм-зависимостей (`dependencies: {}`), не обращается к уязвимым путям, а в хосте используется безопасная версия `zod 3.25.76`.
  - Опубликован отчет `docs/audit/SECURITY-ADVISORY-AUDIT.md`.

## [0.4.9] - 2026-10-29

### Добавлено
- **Интеграция со штатным LLM-сервисом ctx.llm (Refs: #547)**:
  - Реализован прямой перевод через встроенный сервис `ctx.llm` DSH вместо зависимости от внешнего Docker-контейнера с LibreTranslate.
  - В роут `/api/dsh-russian-lang/translate` добавлена поддержка движка `llm` с автоопределением наличия активной модели.
- **Нативные русские слэш-команды через @deepseek-ai/dsh-commands (Refs: #548)**:
  - Добавлен модуль `lib/commands.js` с регистрацией алиасов: `/цель` -> `/goal`, `/план` -> `/plan`, `/память` -> `/memory`, `/контекст` -> `/context`, `/очистить` -> `/clear`, `/команда` -> `/teamwork`.
- **Унификация безопасности HTTP-маршрутов и защита от DNS Rebinding (Refs: #536)**:
  - Все серверные endpoints (`/api/dsh-russian-lang/dict/*`, `/status/*`, `/translate/*`) защищены функцией `isTrustedLocalRequest`: валидация Host-заголовка, отклонение cross-site запросов с недоверенных Origin и блокировка DNS rebinding атак.
- **Рантайм-безопасный SafeLocaleProxy (Refs: #550)**:
  - Внедрён `createSafeLocaleProxy` в `lib/safe-locale-proxy.js` для защиты компонентов от `TypeError: Cannot read properties of undefined` при глубоком доступе к отсутствующим ключам словарей.
- **Поддержка внешних пользовательских словарей из ~/.dsh/locales/ru/ (Refs: #551)**:
  - Добавлена функция `loadUserCustomLocales`, автоматически загружающая и накладывающая пользовательские `.json` словари поверх базовых без риска их перезаписи при обновлениях пакета.

## [0.4.8] - 2026-10-29

### Изменено
- **Нормализация метаданных package.json и совместимость с DSH rc.4 (Refs: #532)**:
  - Установлены требования `engines`: Node.js `>=22`, DeepSeek Harness `0.2.0-rc.2 || >=0.2.1-rc.2 <0.2.2-0`.
  - Задекларирован блок `dsh.compatibility` с `minVersion: 0.2.0-rc.2` и `targetVersion: 0.2.1-rc.4`.
  - Очищен список `dependencies` (0 рантайм-зависимостей), необходимые системные модули Cordis и DSH вынесены в `peerDependencies`.
  - Добавлены файлы `NOTICE`, `DESIGN.md`, `README.ru.md`, `README.zh.md` и мультиязычный переключатель в `README.md`.
- **Исключение plugins-en из npm-пакета и оптимизация размера (Refs: #537)**:
  - Директория `lib/locales/plugins-en` (50 файлов) и шаблон `client.template.js` исключены из публикации пакета (`package.json.files`).
  - Размер упакованного npm-пакета снижен с 732 кБ до 602 кБ, количество файлов в дистрибутиве уменьшено со 169 до 118.
- **Шардинг словарей ядра для защиты от лимита DSH Store 256 KiB (Refs: #538)**:
  - Реализован автоматический шардинг словарей ядра в сборщике `build.py` на `core-base.json` (36 кБ) и `core-extra.json` (170 кБ).
  - В `lib/locales.js` добавлен отказоустойчивый загрузчик `getCoreDictionaries()`, прозрачно объединяющий шарды при отсутствии монолитного `core.json`.
  - Ни один файл в дистрибутиве не превышает 206 кБ (порог хранилища 262 144 байт).
- **Кроссплатформенный резолвер профиля DSH (Refs: #539, #549)**:
  - Функция `resolveProfileDir()` переведена на `os.homedir()`, `process.env.DSH_HOME` и `process.env.DSH_PROFILE`, исключён хардкод `/home/vadim`.
  - Подготовлен переход на нативный API путей профиля DSH.
- **Точное определение версий установленных плагинов (Refs: #543)**:
  - Реализовано прямое чтение `package.json` из `node_modules/<pkg>/package.json` внутри активного профиля с сохранением точных пререлизных SemVer-суффиксов.
  - Улучшен fallback для ненайденных модулей с возвратом `null` вместо эвристических подстановок.
- **Честный статус локализации для плагинов без эталонного каталога EN (Refs: #544)**:
  - Функция `makePluginLocalizationStatus` в `lib/pure.js` возвращает статус `unverified` («не проверено») вместо ложного `full 100%`, если эталонный английский словарь пуст или не найден.
  - В интерфейсе `client.template.js` обеспечено отображение кнопки запроса перевода для непроверенных плагинов.
- **Защита от непреднамеренной перезаписи словарей в CLI dsh-i18n (Refs: #546)**:
  - В команду `scaffold` утилиты `bin/dsh-i18n.mjs` добавлен флаг `-f, --force` с защитой от перезаписи существующих файлов.
- **Ротация истории изменений и санитарная чистка репозитория (Refs: #542)**:
  - `CHANGELOG.md` ротирован с 265 кБ до компактного рабочего размера, исторический архив до версии 0.3.49 сохранён в `docs/CHANGELOG-archive.md`.
  - Из корня репозитория удалены устаревшие архивы `.tgz`.

## [0.4.7] - 2026-10-28

### Добавлено
- **Поддержка ядра DeepSeek Harness v0.2.1-rc.4 (+8 ключей, Refs: #530)**:
  - Добавлено новое пространство имён ядра `entryCustomization` (`ru/16-entry-customization.json`): настройка и создание плагинов с пунктами в левой и правой боковой панели, представления диалогов (`create`, `createPrompt.sidebar`, `createPrompt.conversation`, `createPrompt.rightbar`, `install`).
  - Добавлены новые системные ключи ядра: `conversation.session.moreViews` («Другие представления диалога»), `sidebar.panels.more` («Ещё»), `sidebarRight.tab.guide.more` («Ещё инструменты»).
  - Ядро в `supported-inventory.json` обновлено до `v0.2.1-rc.4` (2736 ключей, 64 пространства имён).
- **Масштабное обновление экосистемы плагинов (+274 ключа, Refs: #530)**:
  - `dsh-config-manager` (v0.1.86):
    - `config-manager-sync` (+90 ключей): трехстороннее слияние конфигураций (`merge.*`), политики автоприменения (`autosync.*`), тесты подключения WebDAV/облака (`probe.*`), принятие удалённой истории (`workdir.*`).
    - `config-manager-recovery` (+11 ключей): инциденты восстановления, снимки отката (`rollback.*`), статистика сессий.
    - `config-manager`, `config-manager-history`, `config-manager-market` (+5 ключей).
  - `@noob-stupid/dsh-plugin-console` (v0.5.94, +74 ключа): массовая проверка обновлений плагинов (`checkAllUpdates*`), пользовательские заметки, метки и группы (`annotations*`, `badge*`, `group*`).
  - `dshmarket` (v1.73.1, +19 ключей): миграция переименованных npm-пакетов (`rename*`), задержка обновлений свежих релизов (`updateHeldTarget`), библиотека общих модулей (`stateLibrary`).
  - `dsh-better-sidebar` (v0.28.2, +11 ключей): автосворачивание веток и участников команды (`settingsTasksAutoFold*`, `settingsJobsAutoCollapse*`), линейный список истории (`graphLinearFallback`).
  - `billion-context` (v0.1.208, +9 ключей): статус удалённого loopback-прокси (`remote_blocked`), автозамена устаревшего прокси (`stale`), вкладки контекста и версий.
  - `dsh-ego-browser` (v0.9.5, +6 ключей): постоянный процесс резидентного исполнителя (`residentExecutor*`).
  - `@opencode2dsh/dsh-plugin` (v0.3.14, +3 ключа): статус и диагностика сбоев проверок пула (`exitProbeFailure`, `stateProbeFailed`).
  - `@goodandready/dsh-plugin-notify` (v0.4.7, +1 ключ): делегированные ходы субагентов.
- **Синхронизация инвентаря и поддержка экосистемы**:
  - `supported-inventory.json`: 11,880 ключей UI, 118 пространств имён, 85 поддерживаемых плагинов экосистемы, 100% ручная вычитка и отсутствие машинно-переводных артефактов.
  - Обновлены версии 44 установленных плагинов профиля до актуальных релизов.
  - Исправлены расхождения плейсхолдеров в 10 устаревших формулировках (`commitPlaceholder`, `tasksFoldIdleGroup`, `about.update.available`, `transferFailed`, `transferSuccess`, `hostFilterActive`, `syncflow.bulkHint`, `profiles.launch.managed`).

## [0.4.6] - 2026-10-26

### Добавлено
- **Интеграция словаря dsh-voice 0.9.44 (+130 ключей, Refs: GH-30, #524)**:
  - 382 ключа в словаре (321 ключ версии 0.9.44 + 61 легаси-ключ): карточки статуса и оборудования, режимы диктовки, шаблоны промптов, голосовые макросы, редактор сленга, бенчмарк, мастер первой настройки.
  - Переведены 64 плейсхолдера, остававшиеся копиями английского источника.
  - Исправлена обрезка `voiceActionsLabel` и вложенные кавычки в `wizardHintPermission`.
  - `@goodandready/dsh-voice` в инвентаре обновлён до 0.9.44.
- **Пакетное обновление локализации плагинов экосистемы**:
  - `@goodandready/dsh-plugin-notify` (v0.4.7, #523): добавлен перевод `field.notifySubagents` («Ходы субагентов (делегированные)»).
  - `@goodandready/dsh-key-rotation` (v0.8.70, #514): полная локализация диалогового окна интерактивного симулятора маршрутизации (13 ключей `simulator*`).
  - `@goodandready/dsh-web-gateway` (v0.2.3, #511, #512): строки free-tier UI (квоты, бесключевой поиск/извлечение Firecrawl и Keenable, дедлайны) и настройки v0.2.3 (`circuitBreakerCooldownMs`, `duckduckgoEnabled`, `dailyCapJina`, `dailyCapReadability`, `header_desc`).
  - Словарь DOM-перевода `zh_ru` расширен до 449 пар (+84 пары).

### Исправлено
- **Устранение перехода @michengai/dsh-agency-agents на китайский при активном русском языке (GH-29, #525)**:
  - Плагин проверял `e.locale.getSnapshot().active === 'en' ? 'en' : 'zh'`. При `'ru' !== 'en'` плагин ошибочно переходил на `zh`.
  - Реализован uSES-безопасный перехват `runtime.getSnapshot().active`, возвращающий `'en'` для вызовов из `agency-agents` при активном `'ru'`, сохраняя `'ru'` для ядра DSH и селектора языков.
  - Добавлен файл сопоставлений `zh-refs/85-agency-agents.zh.json` (102 ключа).
  - Добавлены переводы категорий и пресетов в `DOM_EN_TEXT` и `CORE_ZH_PRESETS`.
- **Устранение замечаний аудита (#519, #520, #521)**:
  - Изоляция проверок целостности от внешнего профиля хоста без флага `--check-installed` (#519).
  - Устранение фонового загрязнения рабочего каталога таймером `upstream_check` (#520).
  - Унификация логирования серверной части через логгер плагина (#521).

## [0.4.5] - 2026-10-22

### Исправлено
- Русские подписи статуса: `subsLogged`, `connected` и кнопка `runSmoke` для панели подписок 0.7.17.

## [0.4.4] - 2026-10-22

### Исправлено
- Дозаполнены ранее оставшиеся английскими строки панели подписок: каталог моделей, диагностика, телеметрия, вход по устройству, импорт токена, прокси, квоты композера, лимиты сброса и уведомления.
- `ru-plugins/65-subscriptions.json` и собранный словарь синхронизированы с 426 ключами.

## [0.4.3] - 2026-10-22

### Добавлено
- **Полная локализация панели подписок 0.7.16 (+192 ключа)**:
  - `@goodandready/dsh-subscriptions`: вкладки Overview/Accounts/Routing/Models/Vault/Notifications/Advanced, группы Display & quota, Sources, Provider packs, Vault snapshots, Notifications, очередь запросов, аналитика, диагностика, вебхуки и снимки хранилища.
  - Устранены английские подписи в русском UI после редизайна настроек 0.7.14–0.7.15.

### Исправлено
- Словарь подписок синхронизирован с 426 ключами плагина; новые ключи добавлены в `ru-plugins/65-subscriptions.json` и собранный `lib/locales/plugins/65-subscriptions.json`.
- `supported-inventory.json`: актуализированы версии установленных плагинов, чтобы `npm run check` проходил без дрейфа.

## [0.4.1] - 2026-10-21

### Добавлено
- **Поддержка DSH Desktop провайдеров OpenCode и Ollama Cloud (+340 ключей)**:
  - `@goodandready/dsh-opencode-provider` (`settings.opencode`, 183 ключа): полная русская локализация панели управления OpenCode, квот, биллинга, моделей, пресетов токенов рассуждений и балансировки.
  - `@goodandready/dsh-ollama-cloud-provider` (`settings.ollama`, 157 ключей): полная локализация облачных аккаунтов Ollama, импорта профилей, фильтрации моделей по тарифным планам и управления квотами.
- **Масштабное расширение и актуализация словарей экосистемы плагинов (+360 новых ключей по 12 плагинам)**:
  - `@goodandready/dsh-kanban` (+69 ключей): генератор PR и спецификаций, машина времени истории карточек, поиск дубликатов, гейты верификации (npm test), push- и аудио-уведомления.
  - `@mars-sea/dsh-commandcode-provider` (`settings.commandcode`, +52 ключа): селектор моделей, интеграция с новыми параметрами провайдера, управление токенами и квотами.
  - `@goodandready/dsh-key-rotation` (+41 ключ): форматированный баланс ключей с валютой, отображение лимитов апстрима RPM/TPM, применение пресетов лимитов провайдеров.
  - `@linxin666/dsh-client-ui-skill-explorer` (+38 ключей): фильтрация навыков по тегам и категориям, улучшенная навигация и возврат к диалогу.
  - `@goodandready/dsh-github-ops` (+37 ключей): управление репозиториями, синхронизация PR, коммитов и веток, автоматизация операций GitHub.
  - `@goodandready/dsh-model-sync` (+28 ключей): подтверждение удаления моделей Ollama, улучшенные плашки обновления и синхронизации контекста.
  - `@goodandready/dsh-smart-restart` / `goodandready-smart-restart` (+24 ключа): отмена планового перезапуска, тайм-ауты сброса очередей (drain), индикация деградации контура.
  - `@goodandready/dsh-web-gateway` (+22 ключа): управление шлюзом веб-доступа, проксирование и мониторинг подключений.
  - `@goodandready/dsh-image-gen` (+18 ключей): генерация изображений, выбор моделей, кадрирование и параметры провайдеров.
  - `@goodandready/dsh-remote-workspace` (+16 ключей): подтверждение удаления кластера, мониторинг здоровья узлов, диагностика задержек и авторизации.
  - `@goodandready/dsh-cost-meter` (+10 ключей): учёт расходов и детализация затрат по моделям и сессиям.
  - `dsh-market` (+5 ключей): пагинация каталога, принудительное применение патчей и восстановление.

### Исправлено
- **Активация плагина по умолчанию на чистых профилях (Refs: #510)**:
  - Параметр `enabled` в схеме плагина (`lib/index.js`) теперь по умолчанию имеет значение `true` (`vol(z.boolean().default(true))`), что устраняет необходимость ручного создания `settings.yaml` при первой установке на свежих профилях (включая Desktop app).
  - В клиентском бандле (`lib/client.template.js`) `tryBoot` и `syncFlag` теперь трактуют `value.enabled !== false` как включённое состояние при отсутствии явной записи в конфигурации.
- **Корректный перевод действия ветвления диалога (Refs: GitHub #27)**:
  - Тултип `message.branch` в `ru/02-conversation.json` заменён с «Ответвить ветку диалога» на точный и естественный «Создать ветку в новом диалоге».
  - Действие `action.fork` уточнено до «Создать ветку диалога с этой реплики».

### Метрики
- Всего переведено **11 598** ключей интерфейса (2 728 ядро + 8 870 плагины) по 117 пространствам имён (63 ядро + 54 плагины) для 85 поддерживаемых плагинов экосистемы.
- 100.0% подтверждённое покрытие всей экосистемы DSH.
- Обновлён заглавный баннер `docs/media/banner.jpg` (11 598 КЛЮЧЕЙ).

## [0.4.0] - 2026-10-18

### Добавлено
- **Поддержка официального релиза ядра DeepSeek Harness v0.2.1-rc.2 (Refs: #508)**:
  - Полная поддержка и 100% локализация всех новых возможностей DSH v0.2.1-rc.2 (+109 новых ключей ядра, итого 2 728 ключей ядра по 63 пространствам имён).
  - Интегрирована новая встроенная витрина ядра **Discover / pluginMarket** (78 ключей): каталог плагинов, добавление и управление пользовательскими индексами (`https://awesome-dsh-plugin.com/index.json`), синхронизация с инструментом агента `plugin_market`.
  - Добавлены настройки **Web Search API** (`settings.webSearch`): выбор поискового движка, параметры лимитов результатов поиска (`count`), валидация конфигурации.
  - Добавлены настройки **мышления моделей** (`settings.models.modelReasoning`): управление включением reasoning, лимиты токенов рассуждений, конфигурация пресетов.
  - Добавлена индикация динамического обновления рантайма (`settings.hostRelease`): оповещение о смене версии хоста и безопасная перезагрузка интерфейса.
  - Добавлена плашка модели `deepseek-model-label-1017` и обновлены элементы управления `pluginManager`.
- **Локализация и синхронизация экосистемы плагинов (+357 новых ключей, итого 8 170 ключей плагинов по 52 пространствам имён)**:
  - `@goodandready/dsh-key-rotation` (+16 ключей): плашка состояния пула в заголовке чата, матрица параллельного тестирования ключей, автоматический 1-клик импорт нераспределённых ключей из окружения, статус паузы авторизации (401/403).
  - `@mars-sea/dsh-commandcode-provider` (`settings.commandcode`, +48 ключей): переопределение контекстного окна для конкретных моделей, лимиты генерации на ход (`maxOutputTokens`), интерактивный пошаговый мастер авторизации аккаунтов.
  - `@noob-stupid/dsh-plugin-console` (`settings.pluginConsole`, +68 ключей): аудит дискового пространства, безопасная очистка логов и кэша без риска для точек отката, аудит dev-links и корней разработки.
  - `betterSidebar` (+33 ключа): интеграция с Git (ветки, коммиты, diff, граф истории, синхронизация), диагностика контекста `dsh-context`.
  - `config-manager` & `config-manager-recovery` (+31 ключ): древовидная группировка настроек по плагинам с подсветкой владельца, предпросмотр и выборочное объединение конфликтующих изменений при откатах.
  - `skinCenter` (+94 ключа): центр управления темами и фоновыми обоями, поддержка интеграции с Wallpaper Engine, размытие карточки ввода и кастомные цветовые палитры.
  - `dsh-web-ui-market` (+54 ключа) & `dsh-market` (+10 ключей): интерфейс Мастерской Workshop, установка в один клик, интеграция ярлыка в боковую панель и каталога Discover.
  - `settings.ip-pool` (+3 ключа): настройка User-Agent для получения подписок (Clash / v2ray).
- **Метрики релиза v0.4.0**:
  - Всего переведено **10 898** ключей интерфейса (2 728 ядро + 8 170 плагины) по 115 пространствам имён.
  - 100.0% подтверждённое покрытие всей экосистемы DSH.
  - Сгенерирован обновлённый заглавный баннер `docs/media/banner.jpg` (10 898 КЛЮЧЕЙ).


---

*Архив предыдущих версий (v0.1.1 — v0.3.49) перенесён в [docs/CHANGELOG-archive.md](docs/CHANGELOG-archive.md).*
