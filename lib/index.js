import { noteSuppressed } from './note.js';
import crypto from 'node:crypto'
import zlib from 'node:zlib'
import { registerPluginUpdater } from './plugin-updater.js'
import { registerTranslator, isTrustedLocalRequest, isTrustedTranslatorRequest, isLoopback, readJsonBody } from './translator.js'
import { registerSlashAliases } from './commands.js'
import { createSafeLocaleProxy } from './safe-locale-proxy.js'
import { getCoreDictionaries, getCoreDictionariesReport, getCoreShardSafe, getCoreBaseDictionaries, getCoreExtraDictionaries, getCoreExtra2Dictionaries, getPluginDictionaries, getPluginDictionariesByNames, getAllDictionaries, getEnDictionaries, getZhRuMap, getDomEnMap, getErrorMap, getTypoYoPairs, getPluginsLocalizationOverview, watchUserCustomLocales, getLocaleRevision, runDoctor, getGlossary, exportBackupBundle, importBackupBundle } from './locales.js'
// dsh-russian-lang — серверная половина.
//
// Словари и переключатель живут в браузере (lib/client.js). Хосту переводить
// нечего, но у выбора языка есть сохраняемая настройка: регистрируем её схему
// в собственном namespace, чтобы запись переживала браузеры и машины череж
// штатный механизм настроек DSH.
import z from '@deepseek-ai/schemastery'
import { SYSTEM_PROMPT_PRESETS, STYLE_PRESETS, searchGlossaryAndKeys } from './pure.js'


/**
 * RFC 9110 Accept-Encoding negotiation with q=0 rejection (#741).
 * Returns 'br', 'gzip', or '' (identity).
 */
export function selectHttpEncoding(acceptEncodingHeader) {
  const raw = String(acceptEncodingHeader || '').trim()
  if (!raw) return ''
  const weights = new Map()
  for (const part of raw.split(',')) {
    const seg = part.trim()
    if (!seg) continue
    const [rawEnc, ...params] = seg.split(';')
    const enc = rawEnc.trim().toLowerCase()
    if (!enc) continue
    let q = 1
    for (const p of params) {
      const m = p.trim().match(/^q\s*=\s*([0-9.]+)$/i)
      if (m) {
        const parsed = Number(m[1])
        if (Number.isFinite(parsed)) q = Math.max(0, Math.min(1, parsed))
      }
    }
    const prev = weights.get(enc)
    if (prev === undefined || q > prev) weights.set(enc, q)
  }
  const wildcardQ = weights.has('*') ? weights.get('*') : 0
  const brQ = weights.has('br') ? weights.get('br') : wildcardQ
  const gzipQ = weights.has('gzip') ? weights.get('gzip') : (weights.has('x-gzip') ? weights.get('x-gzip') : wildcardQ)
  if (brQ <= 0 && gzipQ <= 0) return ''
  if (brQ >= gzipQ && brQ > 0) return 'br'
  if (gzipQ > 0) return 'gzip'
  return ''
}

const _compressedCache = new Map()
const _MAX_COMP_CACHE = 32

const sendJsonWithEtag = (request, response, obj, maxAge = 300) => {
  const body = Buffer.from(JSON.stringify(obj), 'utf-8')
  const etag = '"' + crypto.createHash('md5').update(body).digest('hex') + '"'
  const cacheControl = `public, max-age=${maxAge}, must-revalidate`
  const ifNoneMatch = request?.headers?.['if-none-match']
  if (ifNoneMatch && (ifNoneMatch === etag || ifNoneMatch === '*' || ifNoneMatch === `W/${etag}`)) {
    response.writeHead(304, {
      'etag': etag,
      'cache-control': cacheControl,
      'vary': 'Accept-Encoding',
    })
    response.end()
    return
  }
  const ae = String(request?.headers?.['accept-encoding'] || '')
  let encoding = body.length >= 1024 ? selectHttpEncoding(ae) : ''
  let payload = body
  if (encoding) {
    const ck = `${encoding}:${etag}`
    let cached = _compressedCache.get(ck)
    if (!cached) {
      cached = encoding === 'br'
        ? zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } })
        : zlib.gzipSync(body, { level: 6 })
      if (_compressedCache.size >= _MAX_COMP_CACHE) _compressedCache.delete(_compressedCache.keys().next().value)
      _compressedCache.set(ck, cached)
    }
    payload = cached
  }
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'etag': etag,
    'cache-control': cacheControl,
    'vary': 'Accept-Encoding',
    'content-length': payload.length,
  }
  if (encoding) headers['content-encoding'] = encoding
  response.writeHead(200, headers)
  if (request?.method === 'HEAD') {
    response.end()
  } else {
    response.end(payload)
  }
}

const logError = (ctx, msg, err) => {
  const l = typeof ctx?.logger === 'function' ? ctx.logger('dsh-russian-lang') : ctx?.logger
  if (typeof l?.error === 'function') {
    l.error(msg, err)
  }
}

export const name = '@goodandready/dsh-russian-lang'

// Легаси-namespace настроек (DSH <= 0.1.6). Namespace форм на 0.1.7+ —
// id записи загрузчика ('dsh-russian-lang' из cordis.patch.yml), схема
// попадает туда через экспортированный Config ниже.
const NS = 'russian-lang'

// `.volatile()` есть только в новом schemastery; на старом его вызов
// бросает TypeError на уровне модуля — поэтому только feature-detect.
const vol = (s) => (typeof s?.volatile === 'function' ? s.volatile() : s)

// Unwrap Volatile boxes before any caller reads a value. A volatile field holds a box
// rather than its value, and the Loader mutates those boxes in place.
export function plainConfig(value) {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(plainConfig)
  if (typeof value.get === 'function') return plainConfig(value.get())
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, plainConfig(v)]))
}

export const Config = z.object({
  enabled: vol(z.boolean().default(true)),
  overrides: vol(z.dict(z.string()).required(false)),
  typography: vol(z.object({
    enabled: z.boolean().required(false),
    yo: z.boolean().required(false),
    liveInput: z.boolean().required(false)
  }).required(false)),
  agentPrompt: vol(z.boolean().required(false)),
  agentPromptPreset: vol(z.string().required(false)),
  slashAliases: vol(z.boolean().required(false)),
  layoutConversion: vol(z.boolean().required(false)),
  layoutBadge: vol(z.boolean().required(false)),
  quickSwitch: vol(z.boolean().required(false)),
  complementOnly: vol(z.boolean().required(false)),
  stylePreset: vol(z.union(Object.keys(STYLE_PRESETS)).default('default')),
  domScanner: vol(z.boolean().required(false)),
  translateEngine: vol(z.string().required(false)),
  localApiUrl: vol(z.string().required(false))
})

// Историческое имя схемы; сама схема — Config выше.
const RussianLangSettingsSchema = Config

// Plain-схема для легаси-ветки register(): старый провайдер ждёт schemastery-схему,
// поэтому сериализуем, рекурсивно снимаем meta.volatile и рехидрируем обратно
// в схему — иначе volatile-поля остались бы рефами и сломали бы старое хранилище.
// Любая ошибка — возвращаем исходную схему, наружу не бросаем.
function plainSchema(schema) {
  try {
    const json = (schema && typeof schema.toJSON === 'function') ? schema.toJSON() : schema
    const clone = JSON.parse(JSON.stringify(json))
    const seen = new Set()
    const strip = (node) => {
      if (!node || typeof node !== 'object' || seen.has(node)) return
      seen.add(node)
      if (node.meta && typeof node.meta === 'object') {
        try { delete node.meta.volatile } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
      }
      for (const key of Object.keys(node)) strip(node[key])
    }
    strip(clone)
    return new z(clone)
  } catch (_) {
    return schema
  }
}

export function apply(ctx, config) {
  // Живой провайдер настроек; на 0.1.7+ у него есть configure(),
  // на старых — register()/get(). Пусто до первого inject.
  let settingsProvider = null

  // Единый снимок значений: на 0.1.7+ разворачиваем volatile-рефы второго
  // аргумента (ссылки стабильны — загрузчик обновляет их на месте),
  // на старой ветке читаем документ провайдера. Никогда не бросает.
  const readSettings = () => {
    try {
      const unwrap = (src) => {
        if (!src || typeof src !== 'object') return {}
        const out = {}
        for (const key of Object.keys(src)) {
          const v = src[key]
          out[key] = (v && typeof v.get === 'function') ? v.get() : v
        }
        return out
      }
      if (settingsProvider && typeof settingsProvider.configure === 'function') {
        return unwrap(config)
      }
      if (settingsProvider && typeof settingsProvider.get === 'function') {
        return settingsProvider.get(NS) || {}
      }
      return unwrap(config)
    } catch (_) {
      return {}
    }
  }

  ctx.inject(['settings'], (settingsCtx) => {
    let provider = null
    try {
      provider = settingsCtx?.settings
        ?? (typeof settingsCtx?.get === 'function' ? settingsCtx.get('settings') : null)
        ?? null
    } catch (_) { provider = null }
    settingsProvider = provider
    if (!provider) return
    try {
      if (typeof provider.configure === 'function') {
        // 0.1.7+: схема уже у загрузчика через экспортированный Config;
        // отключаем автогенерацию страницы (карточка у нас кастомная).
        if (typeof settingsCtx?.effect === 'function') {
          settingsCtx.effect(() => provider.configure({ auto: false }, ctx.fiber))
        } else {
          provider.configure({ auto: false }, ctx.fiber)
        }
      } else if (typeof provider.register === 'function') {
        // Легаси: plain-схема без volatile-мета.
        try {
          provider.register(NS, plainSchema(RussianLangSettingsSchema))
        } catch (_) {
          provider.register(NS, RussianLangSettingsSchema)
        }
      }
      // Иначе тихая деградация: readSettings вернёт {} / развернёт рефы.
    } catch (_) { /* never throw outwards */ noteSuppressed('lib/index.js', _)}
  })

  // #68: русский системный промпт агента (опционально). Регистрируем секцию
  // промпта, которая задёт стиль ответов по-русски, когда включён флаг
  // russian-lang.agentPrompt. Секция — официальная точка расширения ядра.
  // Значения — через readSettings() (volatile-рефы на 0.1.7+, документ
  // провайдера на легаси). Пересинхронизация: loader/volatile-update
  // (свой ctx, 0.1.7) и settings/updated (старые ядра).
  // #548: нативные русские слэш-команды через Cordis-сервис commands (@deepseek-ai/dsh-commands)
  if (typeof ctx.inject === 'function') {
    ctx.inject(['commands'], (cmdCtx) => {
      const dispose = registerSlashAliases(cmdCtx, readSettings)
      if (typeof cmdCtx?.effect === 'function' && typeof dispose === 'function') {
        cmdCtx.effect(() => dispose, 'russian-lang: slash commands')
      }
    })
  } else {
    registerSlashAliases(ctx, readSettings)
  }

  ctx.inject(['systemPrompt'], (promptCtx) => {
    let prompt = promptCtx?.systemPrompt
    try {
      if (!prompt && typeof promptCtx?.get === 'function') prompt = promptCtx.get('systemPrompt')
    } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
    if (!prompt || typeof prompt.section !== 'function') return
    const RU_SECTION = 'dsh-russian-lang-agent-prompt'
    const DEFAULT_RU_TEXT = 'Отвечай пользователю на русском языке. Если пользователь пишет на другом языке, отвечай на его языке.'
    let unregisterSection = null
    let currentText = ''
    const sync = () => {
      try {
        const value = readSettings()
        const want = !!(value && value.agentPrompt)
        const presetKey = value && value.agentPromptPreset
        const preset = SYSTEM_PROMPT_PRESETS[presetKey]
        const text = want ? (preset ? preset.text : DEFAULT_RU_TEXT) : ''
        if (text === currentText) return
        // section() не идемпотентен: повторная регистрация того же имени
        // бросает, поэтому сначала снимаем прежнюю секцию через disposer.
        if (typeof unregisterSection === 'function') {
          try { unregisterSection() } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
        }
        unregisterSection = null
        currentText = text
        // Выключение флага снимает секцию, а не пушит пустой текст.
        if (!text) return
        const dispose = prompt.section({ name: RU_SECTION, order: 1000, text })
        unregisterSection = typeof dispose === 'function' ? dispose : null
      } catch (_) { /* never throw outwards */ noteSuppressed('lib/index.js', _)}
    }
    try { ctx.on('loader/volatile-update', sync) } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
    try {
      ctx.on('settings/document-updated', (id) => {
        if (!id || id === NS || id === 'dsh-russian-lang') sync()
      })
    } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
    try {
      ctx.on('settings/updated', (ns) => {
        if (!ns || ns === NS || ns === 'dsh-russian-lang') sync()
      })
    } catch (_) { /* bestEffort */ noteSuppressed('lib/index.js', _)}
    sync()
  })

  // Web endpoints: One-click plugin updater, modular lazy-plugin dictionary serving, & translator gateway
  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (wctx) => {
      try {
        const mount = () => {
          const unregUpdater = registerPluginUpdater(wctx, {
            endpoint: '/api/dsh-russian-lang/update',
            packageName: '@goodandready/dsh-russian-lang',
            manifestUrl: new URL('../package.json', import.meta.url),
          })

          const unregTranslator = registerTranslator(wctx, readSettings, () => ctx.get('llm') || ctx.llm)

          let ws = null
          try { ws = wctx?.webServer } catch (_) { ws = null }

          const unregsDict = []
          if (ws && typeof ws.register === 'function') {
            // 1. Core dictionary only (fast-boot, ~135 KB)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/dict/core',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const url = new URL(request.url, 'http://localhost')
                  const shard = url.searchParams.get('shard')
                  const includeZh = url.searchParams.get('zhRu') !== '0'
                  if (shard === 'base' || shard === 'extra' || shard === 'extra2') {
                    const res = getCoreShardSafe(shard)
                    if (!res.ok) {
                      response.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
                      response.end(JSON.stringify({ ok: false, shard, error: res.error }))
                      return
                    }
                    const shardPayload = shard === 'base' && includeZh
                      ? { core: res.data, zhRu: getZhRuMap(), shard }
                      : { core: res.data, shard }
                    sendJsonWithEtag(request, response, shardPayload)
                    return
                  }
                  const report = getCoreDictionariesReport()
                  const payload = includeZh
                    ? { core: report.data, zhRu: getZhRuMap(), domEn: getDomEnMap(), errorMap: getErrorMap(), typoYo: getTypoYoPairs(), shards: report.loadedShards, failedShards: report.failedShards, revision: getLocaleRevision() }
                    : { core: report.data, domEn: getDomEnMap(), errorMap: getErrorMap(), typoYo: getTypoYoPairs(), shards: report.loadedShards, failedShards: report.failedShards, revision: getLocaleRevision() }
                  sendJsonWithEtag(request, response, payload)
                } catch (err) {
                  logError(wctx, 'Failed to serve core dictionaries:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))


            // 1b. Lazy-loaded zh->ru map endpoint (#767)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/dict/zh-ru',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  sendJsonWithEtag(request, response, { zhRu: getZhRuMap() }, 600)
                } catch (err) {
                  logError(wctx, 'Failed to serve zh-ru map:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))

            // 2. On-demand plugins dictionary serving (query: ?names=p1,p2...)
            unregsDict.push(ws.register({
              kind: 'prefix',
              path: '/api/dsh-russian-lang/dict/plugins',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const url = new URL(request.url, 'http://localhost')
                  const namesParam = url.searchParams.get('names') || url.searchParams.get('list') || ''
                  const names = namesParam ? namesParam.split(',').map((s) => s.trim()).filter(Boolean) : null
                  const plugins = getPluginDictionariesByNames(names)
                  sendJsonWithEtag(request, response, { plugins })
                } catch (err) {
                  logError(wctx, 'Failed to serve plugin dictionaries:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))

            // 3. Backward compatibility all-dictionaries endpoint
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/dict/all',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const all = getAllDictionaries()
                  const zhRu = getZhRuMap()
                  sendJsonWithEtag(request, response, Object.assign({}, all, { core: getCoreDictionaries(), plugins: getPluginDictionaries(), zhRu, domEn: getDomEnMap(), errorMap: getErrorMap(), typoYo: getTypoYoPairs() }))
                } catch (err) {
                  logError(wctx, 'Failed to serve all dictionaries:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))

            // 3b. Hot-reload watcher for ~/.dsh/locales/ru/ (#747)
            const sseClients = new Set()
            const broadcastLocaleRevision = (rev) => {
              const payload = `event: locale-updated\ndata: ${JSON.stringify({ revision: rev })}\n\n`
              for (const res of Array.from(sseClients)) {
                try { res.write(payload) } catch (err) { noteSuppressed('lib/index.js', err); sseClients.delete(res) }
              }
            }
            const stopCustomWatch = watchUserCustomLocales((_dir, rev) => {
              _compressedCache.clear()
              broadcastLocaleRevision(rev)
            })
            unregsDict.push(() => {
              stopCustomWatch()
              for (const res of Array.from(sseClients)) {
                try { res.end() } catch (err) { noteSuppressed('lib/index.js', err) }
              }
              sseClients.clear()
            })

            // 3b2. SSE-поток и ревизия словарей для мгновенного hot-reload в открытом браузере (#747)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/events',
              handler: async (request, response) => {
                if (request.method !== 'GET') {
                  response.writeHead(405, { allow: 'GET', 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Method not allowed' }))
                  return
                }
                if (!isTrustedLocalRequest(request, wctx)) {
                  response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                  return
                }
                response.writeHead(200, {
                  'content-type': 'text/event-stream; charset=utf-8',
                  'cache-control': 'no-cache, no-store',
                  'connection': 'keep-alive',
                })
                response.write(`event: ready\ndata: ${JSON.stringify({ revision: getLocaleRevision() })}\n\n`)
                sseClients.add(response)
                if (typeof request.on === 'function') {
                  request.on('close', () => { sseClients.delete(response) })
                }
              },
            }))
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/revision',
              handler: async (request, response) => {
                if (request.method !== 'GET' && request.method !== 'HEAD') {
                  response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Method not allowed' }))
                  return
                }
                if (!isTrustedLocalRequest(request, wctx)) {
                  response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                  return
                }
                response.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
                response.end(JSON.stringify({ revision: getLocaleRevision() }))
              },
            }))

            // 3c. Doctor diagnostic endpoint (#743)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/doctor',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const activeOverrides = plainConfig(config)?.overrides || {}
                  sendJsonWithEtag(request, response, runDoctor({ activeOverrides }), 10)
                } catch (err) {
                  logError(wctx, 'Failed to run doctor:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))

            // 3d. Glossary & key search endpoint (#736)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/search',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const url = new URL(request.url || '/', 'http://127.0.0.1')
                  const q = url.searchParams.get('q') || ''
                  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 30)))
                  const glossary = getGlossary()
                  const all = getAllDictionaries()
                  const enAll = getEnDictionaries()
                  const result = q
                    ? searchGlossaryAndKeys(q, { glossary, core: all, enCore: enAll, limit })
                    : { terms: Object.entries(glossary.terms || {}).map(([term, meta]) => ({ term, canonical: meta?.canonical || '', allowed: meta?.allowed || [], forbidden: meta?.forbidden || [], status: 'canonical', matchedVariant: meta?.canonical || term })), keys: [] }
                  sendJsonWithEtag(request, response, result, 30)
                } catch (err) {
                  logError(wctx, 'Failed to search glossary/keys:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))

            // 3e. Full backup export/import endpoint (#752)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/backup',
              handler: async (request, response) => {
                try {
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  if (request.method === 'GET' || request.method === 'HEAD') {
                    const cfg = plainConfig(config) || {}
                    const bundle = exportBackupBundle({ settings: cfg, overrides: cfg.overrides || {} })
                    sendJsonWithEtag(request, response, bundle, 0)
                    return
                  }
                  if (request.method === 'POST') {
                    const remote = request?.socket?.remoteAddress || ''
                    if (!isTrustedTranslatorRequest(request, wctx) || !isLoopback(remote)) {
                      response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                      response.end(JSON.stringify({ error: 'Backup restore requires trusted loopback request with x-dsh-translator header.' }))
                      return
                    }
                    const body = await readJsonBody(request, 500_000)
                    const url = new URL(request.url || '/', 'http://127.0.0.1')
                    const dryRun = url.searchParams.get('dryRun') === '1'
                    const res = importBackupBundle(body, { dryRun })
                    if (res.ok && !dryRun) { _compressedCache.clear(); broadcastLocaleRevision(getLocaleRevision()) }
                    response.writeHead(res.ok ? 200 : 400, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify(res))
                    return
                  }
                  response.writeHead(405, { allow: 'GET, HEAD, POST', 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Method not allowed' }))
                } catch (err) {
                  logError(wctx, 'Backup endpoint failed:', err)
                  response.writeHead(err?.statusCode || 500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: err?.message || 'Internal server error' }))
                }
              },
            }))

            // 4. Localization status overview endpoint (#484)
            unregsDict.push(ws.register({
              kind: 'exact',
              path: '/api/dsh-russian-lang/status/plugins',
              handler: async (request, response) => {
                try {
                  if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Method not allowed' }))
                    return
                  }
                  if (!isTrustedLocalRequest(request, wctx)) {
                    response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
                    response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
                    return
                  }
                  const overview = getPluginsLocalizationOverview()
                  sendJsonWithEtag(request, response, overview, 60)
                } catch (err) {
                  logError(wctx, 'Failed to serve plugin localization status:', err)
                  response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
                  response.end(JSON.stringify({ error: 'Internal server error' }))
                }
              },
            }))
          }

          return () => {
            if (typeof unregUpdater === 'function') unregUpdater()
            if (typeof unregTranslator === 'function') unregTranslator()
            for (const u of unregsDict) {
              if (typeof u === 'function') u()
            }
          }
        }
        if (typeof wctx.effect === 'function') wctx.effect(mount, 'russian-lang: web routes')
        else mount()
      } catch (err) {
        if (typeof wctx.logger?.warn === 'function') {
          wctx.logger.warn('Failed to mount web routes:', err)
        }
      }
    })
  }
}

export { createSafeLocaleProxy }
