const DEFAULT_TTL_MS = 2000

function unwrapVolatileValue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  if (value instanceof Map || value instanceof Set || value instanceof Date) return value
  if (typeof value.get !== 'function' || typeof value.then === 'function') return value
  const keys = Object.keys(value)
  if (keys.length === 0 || (keys.length === 1 && keys[0] === 'get')) return unwrapVolatileValue(value.get())
  return value
}

export function unwrapConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return config
  const out = {}
  for (const [key, value] of Object.entries(config)) out[key] = unwrapVolatileValue(value)
  return out
}

export function createCachedSettingsFallback({
  ctx,
  settings,
  entryId,
  namespace = entryId,
  initialConfig = {},
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now,
  onSuppressed = () => {},
} = {}) {
  if (typeof entryId !== 'string' || !entryId) throw new TypeError('entryId must be a non-empty string')
  const safeTtl = Number.isFinite(ttlMs) && ttlMs >= 0 ? ttlMs : DEFAULT_TTL_MS
  let currentRow = null
  let loaded = false
  let loadedAt = 0
  let describeCalls = 0

  const listRows = () => {
    if (typeof settings?.describe !== 'function') return []
    describeCalls += 1
    const rows = settings.describe()
    return Array.isArray(rows) ? rows : []
  }
  const findRow = () => listRows().find((row) => row && (row.ns === entryId || row.ns === namespace))
  const load = (force = false) => {
    if (!force && loaded && safeTtl > 0 && now() - loadedAt < safeTtl) return currentRow
    try {
      const next = findRow()
      if (next) currentRow = next
    } catch (err) {
      onSuppressed('settings.describe', err)
    }
    loaded = true
    loadedAt = now()
    return currentRow
  }
  const invalidate = () => {
    loaded = false
    loadedAt = 0
  }
  const refresh = () => {
    invalidate()
    load(true)
  }
  load(true)

  const disposers = []
  const addListener = (register) => {
    try {
      const dispose = register()
      if (typeof dispose === 'function') disposers.push(dispose)
      else if (dispose && typeof dispose.dispose === 'function') disposers.push(() => dispose.dispose())
    } catch (err) {
      onSuppressed('settings.on', err)
    }
  }
  if (typeof ctx?.on === 'function') {
    addListener(() => ctx.on('settings/document-updated', refresh))
    addListener(() => ctx.on('loader/volatile-update', refresh))
  }
  if (typeof settings?.on === 'function') {
    addListener(() => settings.on('update', refresh))
  }
  const dispose = () => {
    for (const disposer of disposers.splice(0)) {
      try {
        disposer()
      } catch (err) {
        onSuppressed('settings.dispose', err)
      }
    }
  }

  return {
    mode: 'fallback',
    get() {
      load()
      return currentRow?.value ?? initialConfig
    },
    async replace(next) {
      try {
        refresh()
        const rows = listRows()
        const targetNs = rows.some((row) => row && row.ns === entryId) ? entryId : namespace
        const result = await settings?.replace?.(targetNs, next, currentRow?.revision)
        refresh()
        return result
      } catch (err) {
        onSuppressed('settings.replace', err)
        throw err
      }
    },
    invalidate: refresh,
    dispose,
    stats() {
      return {
        mode: 'fallback',
        loaded,
        ageMs: loaded ? now() - loadedAt : null,
        describeCalls,
        ttlMs: safeTtl,
      }
    },
  }
}

export function createSettingsAdapter({
  ctx,
  settings,
  entryId,
  namespace = entryId,
  schema,
  initialConfig = {},
  ttlMs = DEFAULT_TTL_MS,
  now = Date.now,
  onSuppressed = () => {},
} = {}) {
  if (typeof entryId !== 'string' || !entryId) throw new TypeError('entryId must be a non-empty string')
  let fallback = null
  const getFallback = () => {
    if (!fallback) {
      fallback = createCachedSettingsFallback({ ctx, settings, entryId, namespace, initialConfig, ttlMs, now, onSuppressed })
    }
    return fallback
  }

  if (typeof settings?.register === 'function' && schema) {
    try {
      const scope = settings.register(entryId, schema, { base: initialConfig })
      const getConfig = () => unwrapConfig(scope?.get?.() ?? initialConfig)
      return {
        mode: 'register',
        getConfig,
        async replaceConfig(next) {
          if (typeof scope?.replace === 'function') return scope.replace(next)
          return getFallback().replace(next)
        },
        invalidate() {
          if (fallback) fallback.invalidate()
        },
        dispose() {
          if (fallback) fallback.dispose()
        },
        stats() {
          return { ...(fallback ? fallback.stats() : { ttlMs: 0, describeCalls: 0 }), mode: 'register', registered: true }
        },
      }
    } catch (err) {
      onSuppressed('settings.register', err)
    }
  }

  const fb = getFallback()
  return {
    mode: 'fallback',
    getConfig: () => unwrapConfig(fb.get()),
    replaceConfig: (next) => fb.replace(next),
    invalidate: fb.invalidate,
    dispose: fb.dispose,
    stats: fb.stats,
  }
}
