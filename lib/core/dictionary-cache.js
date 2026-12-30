/**
 * Клиентский кеш словарей (Cache API + localStorage + ETag/304 + AbortSignal.timeout) (#533, #747, #814).
 */
export function createDictionaryCache({
  cacheName = 'dsh-ru-cache-v1',
  lsPrefix = 'dsh_ru_',
  isDisposed = () => false,
  debug = () => {},
} = {}) {
  const loadLocalDict = (key) => {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(lsPrefix + key)
        if (raw) return JSON.parse(raw)
      }
    } catch (_e) { debug(_e) }
    return null
  }

  const saveLocalDict = (key, etag, data) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(lsPrefix + key, JSON.stringify({ etag, data }))
      }
    } catch (_e) { debug(_e) }
  }

  const fetchCachedResource = async (url, cacheKey, onData, opts = {}) => {
    if (isDisposed()) return
    const bypassCache = Boolean(opts && opts.bypassCache)
    let etag = null
    let delivered = false

    if (!bypassCache && typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(cacheName)
        if (isDisposed()) return
        const matched = await cache.match(url)
        if (isDisposed()) return
        if (matched) {
          etag = matched.headers.get('etag')
          const parsed = await matched.json()
          if (isDisposed()) return
          if (parsed) {
            delivered = true
            onData(parsed)
          }
        }
      } catch (_e) { debug(_e) }
    }

    if (isDisposed()) return
    if (!bypassCache && !delivered && cacheKey) {
      const local = loadLocalDict(cacheKey)
      if (isDisposed()) return
      if (local && local.data) {
        etag = local.etag
        delivered = true
        onData(local.data)
      }
    }

    if (isDisposed()) return
    if (typeof fetch !== 'function') {
      if (!delivered) throw new Error('Fetch API is not available')
      return
    }

    let networkError = null
    try {
      const headers = { 'Accept': 'application/json' }
      if (etag && !bypassCache) headers['If-None-Match'] = etag
      const res = await fetch(url, {
        headers,
        signal: (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function')
          ? AbortSignal.timeout(15000)
          : undefined,
      })
      if (isDisposed()) return
      if (res.status === 304) return
      if (res.ok) {
        const newEtag = res.headers.get('etag')
        const cloned = res.clone()
        const data = await res.json()
        if (isDisposed()) return
        if (data) {
          onData(data)
          if (isDisposed()) return
          if (typeof caches !== 'undefined') {
            try {
              const cache = await caches.open(cacheName)
              if (!isDisposed()) await cache.put(url, cloned)
            } catch (_e) { debug(_e) }
          }
          if (cacheKey && !isDisposed()) saveLocalDict(cacheKey, newEtag, data)
        }
      } else {
        networkError = new Error(`HTTP ${res.status}: ${res.statusText}`)
      }
    } catch (err) {
      networkError = err
    }

    if (!delivered && networkError) {
      throw networkError
    }
  }

  return { loadLocalDict, saveLocalDict, fetchCachedResource }
}
