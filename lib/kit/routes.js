export function anonymousRoute(route) {
  if (!route || typeof route !== 'object') throw new TypeError('route must be an object')
  return { ...route, auth: 'anonymous' }
}

export function routeAuth(route) {
  return route && route.auth === 'anonymous' ? 'anonymous' : 'required'
}

export function isMutatingMethod(method) {
  return !['GET', 'HEAD', 'OPTIONS'].includes(String(method || 'GET').toUpperCase())
}

export function isTrustedOrigin(req, { allowMissingOrigin = true } = {}) {
  const headers = req?.headers || {}
  const site = String(headers['sec-fetch-site'] || '').toLowerCase()
  if (site === 'cross-site') return false
  const origin = headers.origin
  if (!origin) return allowMissingOrigin
  const host = headers.host || headers[':authority']
  try {
    const parsed = new URL(String(origin))
    if (!host) return false
    return parsed.host.toLowerCase() === String(host).toLowerCase()
  } catch (err) {
    return false
  }
}

export function listAnonymousRoutes(routes = []) {
  if (!Array.isArray(routes)) return []
  return routes
    .filter((route) => route && route.auth === 'anonymous')
    .map((route) => route.path)
    .filter((path) => typeof path === 'string')
    .sort()
}

export function assertAnonymousAllowlist(routes, allowedPaths = []) {
  const actual = listAnonymousRoutes(routes)
  const allowed = [...new Set((Array.isArray(allowedPaths) ? allowedPaths : []).filter((p) => typeof p === 'string'))].sort()
  const unexpected = actual.filter((path) => !allowed.includes(path))
  const missing = allowed.filter((path) => !actual.includes(path))
  if (unexpected.length || missing.length) {
    const parts = []
    if (unexpected.length) parts.push(`unexpected anonymous routes: ${unexpected.join(', ')}`)
    if (missing.length) parts.push(`missing anonymous routes: ${missing.join(', ')}`)
    throw new Error(parts.join('; '))
  }
  return { ok: true, routes: actual }
}
