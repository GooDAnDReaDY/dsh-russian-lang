import { noteSuppressed, getSuppressedErrors } from './note.js';
import { makePluginLocalizationStatus, HEADLESS_PLUGINS, PACKAGE_ALIASES, resolvePluginNamespace, validateBackupBundle, computeUpdateBadge } from "./pure.js"
import { readFileSync, readdirSync, existsSync, watch, writeFileSync, mkdirSync, statSync } from "node:fs"
import { join, dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { resolveDshHome, dshHomePath, canonicalizeWatchPath } from "@deepseek-ai/dsh-home-paths"
export { resolveDshHome, dshHomePath, canonicalizeWatchPath }

const __dirname = dirname(fileURLToPath(import.meta.url))
const CORE_FILE = join(__dirname, "locales", "core.json")
const CORE_BASE_FILE = join(__dirname, "locales", "core-base.json")
const CORE_EXTRA_FILE = join(__dirname, "locales", "core-extra.json")
const CORE_EXTRA2_FILE = join(__dirname, "locales", "core-extra2.json")
const PLUGINS_DIR = join(__dirname, "locales", "plugins")

export const DEFAULT_LOCALE = "ru"

export function getUserLocalesDir(customHome, locale = DEFAULT_LOCALE) {
  const locCode = String(locale || DEFAULT_LOCALE).replace(/[^a-zA-Z0-9_-]/g, "") || DEFAULT_LOCALE
  return customHome ? join(customHome, "locales", locCode) : dshHomePath("locales", locCode)
}

export function loadUserCustomLocales(customHome, locale = DEFAULT_LOCALE) {
  const userLocalesDir = getUserLocalesDir(customHome, locale)
  if (!existsSync(userLocalesDir)) return Object.create(null)
  const result = Object.create(null)
  try {
    for (const file of readdirSync(userLocalesDir).sort()) {
      if (!file.endsWith(".json")) continue
      try {
        const data = JSON.parse(readFileSync(join(userLocalesDir, file), "utf8"))
        if (!data || typeof data !== "object") continue
        for (const [ns, entries] of Object.entries(data)) {
          // #558: Защита от Prototype Pollution
          if (!ns || ns === "__proto__" || ns === "constructor" || ns === "prototype") continue
          if (typeof ns !== "string" || !/^[a-zA-Z0-9@_./-]+$/.test(ns)) continue
          if (!entries || typeof entries !== "object" || Array.isArray(entries)) continue

          if (!result[ns]) {
            result[ns] = Object.create(null)
          }
          for (const [k, v] of Object.entries(entries)) {
            if (!k || k === "__proto__" || k === "constructor" || k === "prototype") continue
            if (typeof v === "string") {
              result[ns][k] = v
            }
          }
        }
      } catch (err) {
        if (typeof process !== "undefined" && typeof process.emitWarning === "function") { process.emitWarning(`[dsh-russian-lang] Не удалось загрузить пользовательский словарь ${file}: ${err?.message || err}`, "UserLocaleWarning") }
      }
    }
  } catch (err) {
    if (typeof process !== "undefined" && typeof process.emitWarning === "function") { process.emitWarning(`[dsh-russian-lang] Не удалось прочитать каталог пользовательских словарей: ${err?.message || err}`, "UserLocaleWarning") }
  }
  return result
}

const ZH_RU_FILE = join(__dirname, "locales", "zh-ru.json")
const DOM_EN_FILE = join(__dirname, "locales", "dom-en.json")
const CORE_ZH_PRESETS_FILE = join(__dirname, "locales", "core-zh-presets.json")
const ERROR_MAP_FILE = join(__dirname, "locales", "error-map.json")
const TYPO_YO_FILE = join(__dirname, "locales", "typo-yo.json")

let _pluginCache = null
let _pluginIndex = null
let _localeRevision = 1

export function getLocaleRevision() {
  return _localeRevision
}

export function invalidateLocaleCaches() {
  _pluginCache = null
  _pluginIndex = null
  _localeRevision += 1
  return _localeRevision
}

function ensurePluginCache() {
  if (_pluginCache && _pluginIndex) return
  _pluginCache = {}
  _pluginIndex = new Map()
  if (existsSync(PLUGINS_DIR)) {
    for (const file of readdirSync(PLUGINS_DIR).sort()) {
      if (!file.endsWith(".json")) continue
      try {
        const data = JSON.parse(readFileSync(join(PLUGINS_DIR, file), "utf8"))
        for (const [ns, entries] of Object.entries(data)) {
          _pluginCache[ns] = Object.assign(_pluginCache[ns] || {}, entries)
          _pluginIndex.set(ns.toLowerCase(), ns)
          const baseName = ns.replace(/^@[^/]+\//, "")
          _pluginIndex.set(baseName.toLowerCase(), ns)
        }
      } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
    }
  }
  for (const [pkg, targetNs] of Object.entries(PACKAGE_ALIASES)) {
    if (_pluginCache[targetNs]) {
      _pluginIndex.set(pkg.toLowerCase(), targetNs)
      _pluginIndex.set(pkg.replace(/^@[^/]+\//, "").toLowerCase(), targetNs)
    }
  }
  // Наложение пользовательских словарей для плагинов (#551, #558)
  const userLocales = loadUserCustomLocales()
  for (const [ns, dict] of Object.entries(userLocales)) {
    if (!ns || ns === "__proto__" || ns === "constructor" || ns === "prototype") continue
    if (!_pluginCache[ns]) {
      _pluginCache[ns] = {}
    }
    for (const [k, v] of Object.entries(dict)) {
      if (!k || k === "__proto__" || k === "constructor" || k === "prototype") continue
      if (typeof v === "string") {
        _pluginCache[ns][k] = v
      }
    }
    _pluginIndex.set(ns.toLowerCase(), ns)
    _pluginIndex.set(ns.replace(/^@[^/]+\//, "").toLowerCase(), ns)
  }
}

const CORE_SHARD_FILES = Object.freeze({
  base: CORE_BASE_FILE,
  extra: CORE_EXTRA_FILE,
  extra2: CORE_EXTRA2_FILE,
})

function applyUserLocalesToDict(target) {
  const userLocales = loadUserCustomLocales()
  for (const [ns, dict] of Object.entries(userLocales)) {
    if (!ns || ns === "__proto__" || ns === "constructor" || ns === "prototype") continue
    if (target[ns]) {
      for (const [k, v] of Object.entries(dict)) {
        if (!k || k === "__proto__" || k === "constructor" || k === "prototype") continue
        if (typeof v === "string") {
          target[ns][k] = v
        }
      }
    }
  }
  return target
}

function readCoreShardRaw(shard) {
  const filePath = CORE_SHARD_FILES[shard]
  if (!filePath) {
    return { ok: false, shard, error: `Unknown shard: ${shard}`, data: {} }
  }
  if (!existsSync(filePath)) {
    return { ok: false, shard, error: `Missing core shard file: core-${shard}.json`, data: {} }
  }
  try {
    const parsed = JSON.parse(readFileSync(filePath, "utf8"))
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, shard, error: `Invalid JSON root in core-${shard}.json`, data: {} }
    }
    return { ok: true, shard, data: applyUserLocalesToDict(parsed) }
  } catch (err) {
    return { ok: false, shard, error: err?.message || String(err), data: {} }
  }
}

export function getCoreBaseDictionaries() {
  return readCoreShardRaw("base").data
}

export function getCoreExtraDictionaries() {
  return readCoreShardRaw("extra").data
}

export function getCoreExtra2Dictionaries() {
  return readCoreShardRaw("extra2").data
}

export function getCoreDictionariesReport() {
  const merged = {}
  const loadedShards = []
  const failedShards = []
  for (const shard of ["base", "extra", "extra2"]) {
    const res = readCoreShardRaw(shard)
    if (res.ok) {
      loadedShards.push(shard)
      Object.assign(merged, res.data)
    } else {
      failedShards.push({ shard, error: res.error })
    }
  }
  if (loadedShards.length === 0 && existsSync(CORE_FILE)) {
    try {
      const legacy = JSON.parse(readFileSync(CORE_FILE, "utf8"))
      if (legacy && typeof legacy === "object" && !Array.isArray(legacy)) {
        Object.assign(merged, applyUserLocalesToDict(legacy))
        loadedShards.push("core")
      }
    } catch (err) {
      failedShards.push({ shard: "core", error: err?.message || String(err) })
    }
  }
  return { data: merged, loadedShards, failedShards }
}

export function getCoreDictionaries() {
  return getCoreDictionariesReport().data
}

export function getPluginDictionaries() {
  ensurePluginCache()
  return Object.assign(
    {},
    _pluginCache
  )
}

export function getPluginDictionariesByNames(names) {
  ensurePluginCache()
  if (!names || (Array.isArray(names) && names.length === 0)) {
    return Object.assign(
      {},
      _pluginCache
    )
  }
  const nameList = Array.isArray(names) ? names : String(names).split(",")
  const result = {}
  for (const rawName of nameList) {
    const trimmed = String(rawName).trim()
    if (!trimmed) continue
    const targetNs = _pluginIndex.get(trimmed.toLowerCase())
    if (targetNs && _pluginCache[targetNs]) {
      result[targetNs] = _pluginCache[targetNs]
    } else if (_pluginCache[trimmed]) {
      result[trimmed] = _pluginCache[trimmed]
    }
  }
  return result
}

export function getAllDictionaries() {
  const core = getCoreDictionaries()
  const plugins = getPluginDictionaries()
  return Object.assign({}, core, plugins)
}

export function getErrorMap() {
  if (existsSync(ERROR_MAP_FILE)) {
    try { return JSON.parse(readFileSync(ERROR_MAP_FILE, "utf8")) } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return {}
}

export function getTypoYoPairs() {
  if (existsSync(TYPO_YO_FILE)) {
    try { return JSON.parse(readFileSync(TYPO_YO_FILE, "utf8")) } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return []
}

export function getDomEnMap() {
  if (existsSync(DOM_EN_FILE)) {
    try {
      return JSON.parse(readFileSync(DOM_EN_FILE, "utf8"))
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return {}
}

export function getZhRuMap() {
  const out = {}
  if (existsSync(CORE_ZH_PRESETS_FILE)) {
    try {
      Object.assign(out, JSON.parse(readFileSync(CORE_ZH_PRESETS_FILE, "utf8")))
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  if (existsSync(ZH_RU_FILE)) {
    try {
      Object.assign(out, JSON.parse(readFileSync(ZH_RU_FILE, "utf8")))
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return out
}

const INVENTORY_FILE = join(__dirname, "..", "supported-inventory.json")
const PLUGINS_EN_FILE = join(__dirname, "..", "plugins-en.json")
const PLUGINS_EN_DIR = join(__dirname, "locales", "plugins-en")
const PKG_FILE = join(__dirname, "..", "package.json")

export function resolveProfileDir() {
  if (process.env.DSH_PROFILE_DIR && String(process.env.DSH_PROFILE_DIR).trim()) {
    return resolve(String(process.env.DSH_PROFILE_DIR).trim())
  }
  const profileName = process.env.DSH_PROFILE || "web"
  return dshHomePath("profiles", profileName)
}

export function getInstalledPluginVersion(profileDir, pkgName, declaredSpec) {
  // 1. Попытка прочесть точный package.json из node_modules/<pkgName>/package.json (#543)
  if (!profileDir || !pkgName) return null
  const parts = pkgName.split("/")
  const nmPkgPath = join(profileDir, "node_modules", ...parts, "package.json")
  if (existsSync(nmPkgPath)) {
    try {
      const pdata = JSON.parse(readFileSync(nmPkgPath, "utf8"))
      if (pdata && pdata.version) {
        return String(pdata.version).trim()
      }
    } catch (err) {
      noteSuppressed('lib/locales.js', err)
    }
  }

  // 2. Если в node_modules пакета нет — пакет не установлен на диске (#543).
  // Не выдаём спецификацию или версию inventory за установленную версию.
  return null
}

export function getPluginsLocalizationOverview(options = {}) {
  ensurePluginCache()
  let inventory = null
  let pluginsEn = null
  let pkg = null

  const invFile = options.inventoryFile || process.env.DSH_INVENTORY_FILE || INVENTORY_FILE
  const enFile = options.pluginsEnFile || process.env.DSH_PLUGINS_EN_FILE || PLUGINS_EN_FILE
  const enDir = options.pluginsEnDir || process.env.DSH_PLUGINS_EN_DIR || PLUGINS_EN_DIR
  const pkgFile = options.pkgFile || PKG_FILE

  if (existsSync(invFile)) {
    try { inventory = JSON.parse(readFileSync(invFile, "utf8")) } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
  }
  // #537: Если в inventory есть plugins_coverage, исключаем чтение каталога с 50 JSON-файлами
  if (!inventory || !inventory.plugins_coverage) {
    if (existsSync(enFile)) {
      try { pluginsEn = JSON.parse(readFileSync(enFile, "utf8")) } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
    } else if (existsSync(enDir)) {
      pluginsEn = {}
      try {
        for (const file of readdirSync(enDir).sort()) {
          if (!file.endsWith(".json")) continue
          try {
            const data = JSON.parse(readFileSync(join(enDir, file), "utf8"))
            Object.assign(pluginsEn, data)
          } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
        }
      } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
    }
  }
  if (existsSync(pkgFile)) {
    try { pkg = JSON.parse(readFileSync(pkgFile, "utf8")) } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }
  }

  const getStatus = makePluginLocalizationStatus(_pluginCache, pluginsEn, inventory)
  const supportedPlugins = (inventory && inventory.supported_plugins) || {}

  const profileDir = resolveProfileDir()
  let installedDeps = {}
  try {
    const webPkgPath = join(profileDir, "package.json")
    if (existsSync(webPkgPath)) {
      const wp = JSON.parse(readFileSync(webPkgPath, "utf8"))
      installedDeps = wp.dependencies || {}
    }
  } catch (_) { /* bestEffort */ noteSuppressed('lib/locales.js', _) }

  const pluginsList = []

  for (const [pkgName, ver] of Object.entries(supportedPlugins)) {
    const declared = installedDeps[pkgName] || null
    const installedVer = getInstalledPluginVersion(profileDir, pkgName, declared)
    const cleanVer = String(ver).replace(/^(\^|~|>=)?(file:[^#]+#?)?/, "").replace(/^.*-(\d+\.\d+\.\d+).tgz$/, "$1")

    if (HEADLESS_PLUGINS.has(pkgName) || (inventory && Array.isArray(inventory.headless_plugins) && inventory.headless_plugins.includes(pkgName))) {
      pluginsList.push({
        packageName: pkgName,
        namespace: null,
        installedVersion: installedVer,
        verifiedVersion: cleanVer,
        status: "headless",
        count: 0,
        total: 0,
        percent: 100,
        label: "Серверный плагин (без UI)",
        missingKeys: []
      })
      continue
    }

    const resolvedNs = resolvePluginNamespace(pkgName, _pluginCache)
    const ns = resolvedNs || _pluginIndex.get(pkgName.replace(/^@[^/]+\//, "").toLowerCase()) || pkgName
    const stat = getStatus(ns, pkgName, installedVer)

    pluginsList.push({
      packageName: pkgName,
      namespace: ns,
      installedVersion: installedVer,
      verifiedVersion: cleanVer,
      status: stat.status,
      count: stat.count,
      total: stat.total,
      percent: stat.percent,
      label: stat.label,
      missingKeys: stat.missingKeys
    })
  }

  pluginsList.sort((a, b) => a.packageName.localeCompare(b.packageName))

  const updateBadge = computeUpdateBadge(inventory || {}, installedDeps || {})
  const coreDicts = getCoreDictionaries()
  const invMetrics = (inventory && inventory.metrics) || {}
  return {
    plugins: pluginsList,
    totalPlugins: pluginsList.length,
    fullCount: pluginsList.filter((p) => p.status === "full").length,
    headlessCount: pluginsList.filter((p) => p.status === "headless").length,
    partialCount: pluginsList.filter((p) => p.status === "partial").length,
    noneCount: pluginsList.filter((p) => p.status === "none").length,
    unverifiedCount: pluginsList.filter((p) => p.status === "unverified").length,
    updateBadge,
    inventoryMetrics: {
      namespaces: invMetrics.total_namespaces || (Object.keys(coreDicts).length + Object.keys(_pluginCache || {}).length),
      coreKeys: invMetrics.core_keys || Object.values(coreDicts).reduce((a, d) => a + Object.keys(d || {}).length, 0),
      pluginKeys: invMetrics.plugin_keys || Object.values(_pluginCache || {}).reduce((a, d) => a + Object.keys(d || {}).length, 0),
      totalKeys: invMetrics.total_keys || 0,
      totalPlugins: pluginsList.length,
    },
    profileDir,
    revision: _localeRevision,
    dshVersion: (inventory && inventory.core && inventory.core.supported_version) || "0.4.0-rc.2",
    dshRussianLangVersion: (pkg && pkg.version) || "__PKG_VERSION__"
  }
}


/**
 * Безопасное чтение одного шарда ядра с возвратом статуса вместо падения (#766).
 */
export function getCoreShardSafe(shard) {
  const res = readCoreShardRaw(shard)
  if (!res.ok) {
    return { ok: false, shard, error: res.error }
  }
  return { ok: true, shard, data: res.data }
}

/**
 * Загрузить EN-оригиналы словарей для поиска (#736).
 * В DEV-репозитории использует upstream/core-en.json и plugins-en.json;
 * в поставляемом npm-пакете дополняет обратным индексом lib/locales/dom-en.json.
 */
let _enCache = null
export function getEnDictionaries() {
  if (_enCache) return _enCache
  const out = {}
  for (const rel of ['upstream/core-en.json', 'plugins-en.json']) {
    const p = join(__dirname, '..', rel)
    if (existsSync(p)) {
      try {
        const data = JSON.parse(readFileSync(p, 'utf8'))
        for (const [ns, entries] of Object.entries(data || {})) {
          if (entries && typeof entries === 'object') {
            out[ns] = Object.assign(out[ns] || {}, entries)
          }
        }
      } catch (err) { noteSuppressed('lib/locales.js', err) }
    }
  }
  if (Object.keys(out).length === 0) {
    const domEn = getDomEnMap()
    if (domEn && typeof domEn === 'object') {
      const domNs = {}
      for (const [enText, ruText] of Object.entries(domEn)) {
        if (typeof enText === 'string' && typeof ruText === 'string') {
          domNs[enText] = enText
        }
      }
      if (Object.keys(domNs).length > 0) out._domEn = domNs
    }
  }
  _enCache = out
  return _enCache
}

function parseSemverParts(v) {
  const m = String(v || '').trim().replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/)
  if (!m) return null
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] || '' }
}

function compareSemver(a, b) {
  const pa = parseSemverParts(a)
  const pb = parseSemverParts(b)
  if (!pa || !pb) return 0
  for (const k of ['major', 'minor', 'patch']) {
    if (pa[k] !== pb[k]) return pa[k] - pb[k]
  }
  if (!pa.pre && !pb.pre) return 0
  if (!pa.pre) return 1
  if (!pb.pre) return -1
  const sa = pa.pre.split('.')
  const sb = pb.pre.split('.')
  for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
    if (sa[i] === undefined) return -1
    if (sb[i] === undefined) return 1
    const na = /^\d+$/.test(sa[i]) ? Number(sa[i]) : sa[i]
    const nb = /^\d+$/.test(sb[i]) ? Number(sb[i]) : sb[i]
    if (na !== nb) return na > nb ? 1 : -1
  }
  return 0
}

function checkSemverRange(version, rangeExpr) {
  if (!version || !rangeExpr) return null
  if (!parseSemverParts(version)) return false
  const clauses = String(rangeExpr).trim().split(/\s+/).filter(Boolean)
  for (const cl of clauses) {
    const m = cl.match(/^(>=|<=|>|<|=|\^|~)?(.+)$/)
    if (!m) continue
    const op = m[1] || '='
    const target = m[2]
    const cmp = compareSemver(version, target)
    if (op === '>=' && cmp < 0) return false
    if (op === '>' && cmp <= 0) return false
    if (op === '<=' && cmp > 0) return false
    if (op === '<' && cmp >= 0) return false
    if (op === '=' && cmp !== 0) return false
    if (op === '^') {
      const pt = parseSemverParts(target)
      const pv = parseSemverParts(version)
      if (!pt || !pv || cmp < 0) return false
      if (pt.major > 0 && pv.major !== pt.major) return false
      if (pt.major === 0 && (pv.major !== 0 || pv.minor !== pt.minor)) return false
    }
  }
  return true
}

function detectActiveDshVersion(profileDir) {
  if (!profileDir || !existsSync(profileDir)) return null
  const nmPkg = join(profileDir, 'node_modules', '@deepseek-ai', 'dsh', 'package.json')
  if (existsSync(nmPkg)) {
    try {
      const ver = JSON.parse(readFileSync(nmPkg, 'utf8')).version
      if (ver) return String(ver)
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  const profPkg = join(profileDir, 'package.json')
  if (existsSync(profPkg)) {
    try {
      const deps = JSON.parse(readFileSync(profPkg, 'utf8')).dependencies || {}
      const raw = deps['@deepseek-ai/dsh']
      if (raw) {
        const clean = String(raw).replace(/^[\^~>=<\s]+/, '')
        if (parseSemverParts(clean)) return clean
      }
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return null
}

/**
 * Горячая перезагрузка пользовательских словарей из ~/.dsh/locales/<locale>/ (#747).
 * Поддерживает наблюдение родительского каталога, если ~/.dsh/locales/<locale>/
 * ещё не создан на момент старта, и мгновенно переключается на него при создании.
 */
export function watchUserCustomLocales(onChange, customHome, debounceMs = 250, locale = DEFAULT_LOCALE, invalidateFn = invalidateLocaleCaches) {
  const dir = getUserLocalesDir(customHome, locale)
  let closed = false
  let timer = null
  let dirWatcher = null
  let parentWatcher = null
  let pollTimer = null

  const trigger = () => {
    if (closed) return
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      if (closed) return
      const rev = typeof invalidateFn === 'function' ? invalidateFn() : invalidateLocaleCaches()
      if (typeof onChange === 'function') onChange(dir, rev)
    }, debounceMs)
  }

  const attachDirWatcher = () => {
    if (closed || dirWatcher || !existsSync(dir)) return false
    try {
      dirWatcher = watch(dir, { persistent: false }, () => trigger())
      if (parentWatcher) {
        try { parentWatcher.close() } catch (err) { noteSuppressed('lib/locales.js', err) }
        parentWatcher = null
      }
      if (pollTimer) {
        clearInterval(pollTimer)
        pollTimer = null
      }
      return true
    } catch (err) {
      noteSuppressed('lib/locales.js', err)
      return false
    }
  }

  if (!attachDirWatcher()) {
    // Находим ближайший существующий родительский каталог, чтобы поймать первое создание dir (#747)
    let ancestor = dirname(dir)
    while (ancestor && ancestor !== dirname(ancestor) && !existsSync(ancestor)) {
      ancestor = dirname(ancestor)
    }
    const checkCreated = () => {
      if (closed) return
      if (existsSync(dir) && attachDirWatcher()) {
        trigger()
      }
    }
    if (ancestor && existsSync(ancestor)) {
      try {
        parentWatcher = watch(ancestor, { persistent: false }, () => checkCreated())
      } catch (err) { noteSuppressed('lib/locales.js', err) }
    }
    pollTimer = setInterval(checkCreated, Math.max(150, Math.min(debounceMs, 500)))
    if (typeof pollTimer.unref === 'function') pollTimer.unref()
  }

  return () => {
    closed = true
    if (timer) clearTimeout(timer)
    if (pollTimer) clearInterval(pollTimer)
    if (dirWatcher) { try { dirWatcher.close() } catch (err) { noteSuppressed('lib/locales.js', err) } }
    if (parentWatcher) { try { parentWatcher.close() } catch (err) { noteSuppressed('lib/locales.js', err) } }
  }
}

/**
 * Загрузить глоссарий проекта (#736).
 */
export function getGlossary() {
  const gPath = join(__dirname, "..", "glossary.json")
  if (existsSync(gPath)) {
    try {
      return JSON.parse(readFileSync(gPath, "utf8"))
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  return { terms: {} }
}

/**
 * Экспорт резервной копии настроек, overrides и файлов ~/.dsh/locales/<locale>/*.json (#752).
 */
export function exportBackupBundle({ settings = {}, overrides = {}, customHome, locale = DEFAULT_LOCALE } = {}) {
  const dir = getUserLocalesDir(customHome, locale)
  const customFiles = {}
  if (existsSync(dir)) {
    try {
      for (const file of readdirSync(dir).sort()) {
        if (!file.endsWith(".json")) continue
        try {
          customFiles[file] = JSON.parse(readFileSync(join(dir, file), "utf8"))
        } catch (err) { noteSuppressed('lib/locales.js', err) }
      }
    } catch (err) { noteSuppressed('lib/locales.js', err) }
  }
  let pkgVer = "0.5.6"
  try { pkgVer = JSON.parse(readFileSync(PKG_FILE, "utf8")).version || pkgVer } catch (err) { noteSuppressed('lib/locales.js', err) }
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    pluginVersion: pkgVer,
    locale,
    settings: settings && typeof settings === "object" ? settings : {},
    overrides: overrides && typeof overrides === "object" ? overrides : {},
    customFiles,
  }
}

/**
 * Импорт и валидация резервной копии настроек и пользовательских словарей (#752).
 */
export function importBackupBundle(bundle, { customHome, locale = DEFAULT_LOCALE, dryRun = false } = {}) {
  const check = validateBackupBundle(bundle)
  if (!check.valid) {
    return { ok: false, errors: check.errors }
  }
  const customFiles = bundle.customFiles || {}
  const writtenFiles = []
  const dir = getUserLocalesDir(customHome, locale)
  if (!dryRun && Object.keys(customFiles).length > 0) {
    mkdirSync(dir, { recursive: true })
    for (const [fname, content] of Object.entries(customFiles)) {
      if (!/^[a-zA-Z0-9._-]+\.json$/.test(fname)) continue
      writeFileSync(join(dir, fname), JSON.stringify(content, null, 2) + "\n", "utf8")
      writtenFiles.push(fname)
    }
    invalidateLocaleCaches()
  }
  return {
    ok: true,
    dryRun,
    writtenFiles,
    settings: bundle.settings || {},
    overrides: bundle.overrides || {},
    fileCount: Object.keys(customFiles).length,
    overrideCount: Object.keys(bundle.overrides || {}).length,
  }
}

/**
 * Комплексная диагностика плагина (CLI `dsh-i18n doctor` и API `/api/dsh-russian-lang/doctor`) (#743).
 */
export function runDoctor({ customHome, profileDir, locale = DEFAULT_LOCALE, activeOverrides = {}, activeDshVersion } = {}) {
  const pkg = existsSync(PKG_FILE) ? JSON.parse(readFileSync(PKG_FILE, "utf8")) : {}
  const inv = existsSync(INVENTORY_FILE) ? JSON.parse(readFileSync(INVENTORY_FILE, "utf8")) : {}
  const resolvedProfile = resolveProfileDir(profileDir)
  const shards = {}
  let coreNamespaces = 0
  let coreKeys = 0
  for (const s of ["base", "extra", "extra2"]) {
    const filePath = CORE_SHARD_FILES[s]
    const res = getCoreShardSafe(s)
    const bytes = existsSync(filePath) ? statSync(filePath).size : 0
    const nsCount = res.ok ? Object.keys(res.data).length : 0
    const keyCount = res.ok ? Object.values(res.data).reduce((a, d) => a + Object.keys(d || {}).length, 0) : 0
    coreNamespaces += nsCount
    coreKeys += keyCount
    shards[s] = res.ok
      ? { ok: true, bytes, namespaces: nsCount, keys: keyCount }
      : { ok: false, bytes, error: res.error }
  }
  const overview = getPluginsLocalizationOverview(resolvedProfile)
  const userDir = getUserLocalesDir(customHome, locale)
  const userCustom = loadUserCustomLocales(customHome, locale)
  const userKeys = Object.values(userCustom).reduce((a, d) => a + Object.keys(d || {}).length, 0)
  const missingPlugins = overview.plugins
    .filter((p) => p.status === "partial" || p.status === "none" || p.status === "unverified")
    .slice(0, 20)
    .map((p) => ({ packageName: p.packageName, status: p.status, missingCount: (p.missingKeys || []).length }))

  const supportedDsh = inv.core?.supported_version || "0.4.0-rc.2"
  const dshReleases = (pkg.dsh?.compatibility?.dshReleases && typeof pkg.dsh.compatibility.dshReleases === "object")
    ? pkg.dsh.compatibility.dshReleases
    : {}
  const compatibleRange = inv.core?.compatible_range || pkg.engines?.dsh || ">=0.2.0-rc.1 <0.5.0"
  const detectedActiveDsh = activeDshVersion !== undefined
    ? activeDshVersion
    : detectActiveDshVersion(resolvedProfile)
  let compatibilityStatus = "unknown"
  if (detectedActiveDsh) {
    if (Object.prototype.hasOwnProperty.call(dshReleases, detectedActiveDsh)) {
      compatibilityStatus = String(dshReleases[detectedActiveDsh])
    } else {
      compatibilityStatus = checkSemverRange(detectedActiveDsh, compatibleRange) ? "compatible" : "incompatible"
    }
  }

  const allShardsOk = Object.values(shards).every((s) => s.ok)
  return {
    ok: allShardsOk,
    version: pkg.version || "0.5.6",
    pluginVersion: pkg.version || "0.5.6",
    supportedDsh,
    activeDshVersion: detectedActiveDsh || null,
    dshCompatibility: {
      status: compatibilityStatus,
      activeVersion: detectedActiveDsh || null,
      supportedVersion: supportedDsh,
      compatibleRange,
      dshReleases,
    },
    locale,
    profileDir: resolvedProfile,
    revision: _localeRevision,
    shards,
    core: { namespaces: coreNamespaces, keys: coreKeys },
    plugins: {
      total: overview.totalPlugins,
      full: overview.fullCount,
      headless: overview.headlessCount,
      partial: overview.partialCount,
      none: overview.noneCount,
      unverified: overview.unverifiedCount,
      driftedCount: overview.updateBadge?.count || 0,
      attention: missingPlugins,
    },
    userCustomLocales: {
      dir: userDir,
      exists: existsSync(userDir),
      namespaces: Object.keys(userCustom).length,
      keys: userKeys,
    },
    activeOverridesCount: Object.keys(activeOverrides || {}).length,
    suppressedErrors: getSuppressedErrors(),
  }
}

/**
 * Языконезависимая изолированная фабрика движка локализации (#772).
 * Каждый экземпляр держит собственный кеш и ревизию и никогда не смешивает
 * нерусский язык с глобальным RU-кешем.
 */
export function createLocaleEngine({ locale = DEFAULT_LOCALE, customHome, baseDir } = {}) {
  const loc = String(locale || DEFAULT_LOCALE)
  let _engCoreCache = null
  let _engPluginCache = null
  let _engRevision = 1

  const readBasePack = (sub) => {
    const dir = baseDir ? join(baseDir, sub) : join(__dirname, 'locales', loc, sub)
    const out = {}
    if (existsSync(dir)) {
      try {
        for (const f of readdirSync(dir).sort()) {
          if (!f.endsWith('.json')) continue
          const data = JSON.parse(readFileSync(join(dir, f), 'utf8'))
          for (const [ns, entries] of Object.entries(data || {})) {
            if (entries && typeof entries === 'object') {
              out[ns] = Object.assign(out[ns] || {}, entries)
            }
          }
        }
      } catch (err) { noteSuppressed('lib/locales.js', err) }
    }
    return out
  }

  const mergeDicts = (base, overlay) => {
    const out = {}
    for (const [ns, entries] of Object.entries(base || {})) {
      out[ns] = Object.assign({}, entries)
    }
    for (const [ns, entries] of Object.entries(overlay || {})) {
      if (entries && typeof entries === 'object') {
        out[ns] = Object.assign(out[ns] || {}, entries)
      }
    }
    return out
  }

  const invalidate = () => {
    _engCoreCache = null
    _engPluginCache = null
    _engRevision += 1
    return _engRevision
  }

  const loadCustom = () => loadUserCustomLocales(customHome, loc)

  const getEngCore = () => {
    if (_engCoreCache) return _engCoreCache
    const base = (loc === DEFAULT_LOCALE && !baseDir) ? getCoreDictionariesReport().core : readBasePack('core')
    _engCoreCache = mergeDicts(base, loadCustom())
    return _engCoreCache
  }

  const getEngPlugins = () => {
    if (_engPluginCache) return _engPluginCache
    const base = (loc === DEFAULT_LOCALE && !baseDir) ? getPluginDictionaries() : readBasePack('plugins')
    _engPluginCache = mergeDicts(base, loadCustom())
    return _engPluginCache
  }

  const getEngAll = () => mergeDicts(mergeDicts(getEngCore(), getEngPlugins()), loadCustom())

  return {
    locale: loc,
    getUserLocalesDir: () => getUserLocalesDir(customHome, loc),
    getRevision: () => _engRevision,
    invalidate,
    loadUserCustomLocales: loadCustom,
    watchUserCustomLocales: (onChange, debounceMs) => watchUserCustomLocales(onChange, customHome, debounceMs, loc, invalidate),
    getCoreDictionaries: getEngCore,
    getCoreDictionariesReport: () => ({ core: getEngCore(), failedShards: [] }),
    getCoreShardSafe: (shard) => (loc === DEFAULT_LOCALE && !baseDir) ? getCoreShardSafe(shard) : { ok: true, shard, data: getEngCore() },
    getPluginDictionaries: getEngPlugins,
    getAllDictionaries: getEngAll,
    runDoctor: (opts = {}) => runDoctor({ ...opts, customHome, locale: loc }),
  }
}
