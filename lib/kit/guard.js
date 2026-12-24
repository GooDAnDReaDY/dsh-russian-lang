const DEFAULT_ALLOW_CIDRS = ['127.0.0.0/8', '::1/128']

function ipv4ToInt(address) {
  const parts = String(address).split('.')
  if (parts.length !== 4) return null
  let value = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const octet = Number(part)
    if (octet < 0 || octet > 255) return null
    value = (value * 256) + octet
  }
  return value >>> 0
}

export function normalizeAddress(value) {
  let text = String(value ?? '').trim().toLowerCase()
  if (!text) return ''
  if (text.startsWith('[')) {
    const end = text.indexOf(']')
    if (end > 0) text = text.slice(1, end)
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(text)) {
    text = text.split(':')[0]
  }
  if (text.startsWith('::ffff:')) text = text.slice(7)
  return text
}

export function isLoopbackAddress(address) {
  const addr = normalizeAddress(address)
  if (!addr) return false
  if (addr === '::1') return true
  const v4 = ipv4ToInt(addr)
  return v4 !== null && (v4 >>> 24) === 127
}

export function isPrivateLanAddress(address) {
  const addr = normalizeAddress(address)
  if (!addr) return false
  if (/^f[cd][0-9a-f]{2}:/.test(addr) || /^fe[89ab][0-9a-f]:/.test(addr)) return true
  const v4 = ipv4ToInt(addr)
  if (v4 === null) return false
  const a = v4 >>> 24
  const b = (v4 >>> 16) & 0xff
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254)
}

export function ipMatchesCidr(address, cidr) {
  const addr = normalizeAddress(address)
  const raw = String(cidr ?? '').trim().toLowerCase()
  if (!addr || !raw) return false
  const slash = raw.indexOf('/')
  const base = normalizeAddress(slash === -1 ? raw : raw.slice(0, slash))
  const prefixRaw = slash === -1 ? undefined : raw.slice(slash + 1)
  const addr4 = ipv4ToInt(addr)
  const base4 = ipv4ToInt(base)
  if (addr4 !== null && base4 !== null) {
    const prefix = prefixRaw === undefined ? 32 : Number(prefixRaw)
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return false
    if (prefix === 0) return true
    const mask = prefix === 32 ? 0xffffffff : ((0xffffffff << (32 - prefix)) >>> 0)
    return ((addr4 & mask) >>> 0) === ((base4 & mask) >>> 0)
  }
  if (addr4 !== null || base4 !== null) return false
  if (prefixRaw === undefined || prefixRaw === '' || prefixRaw === '128') return addr === base
  return false
}

export function isAddressInCidrs(address, cidrs = []) {
  if (!Array.isArray(cidrs) || cidrs.length === 0) return false
  return cidrs.some((cidr) => ipMatchesCidr(address, cidr))
}

export function resolveClientAddress(req, { trustedProxyCidrs = [] } = {}) {
  const peerAddress = normalizeAddress(req?.socket?.remoteAddress || req?.connection?.remoteAddress || '')
  let address = peerAddress
  let trustedProxy = false
  if (peerAddress && isAddressInCidrs(peerAddress, trustedProxyCidrs)) {
    const rawHeader = req?.headers?.['x-forwarded-for']
    const raw = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader
    if (typeof raw === 'string' && raw.trim()) {
      const first = normalizeAddress(raw.split(',')[0])
      if (first) {
        address = first
        trustedProxy = true
      }
    }
  }
  return { address, peerAddress, trustedProxy }
}

export function createAddressGuard({ allowCidrs = DEFAULT_ALLOW_CIDRS, trustedProxyCidrs = [] } = {}) {
  const allowed = Array.isArray(allowCidrs) ? allowCidrs : DEFAULT_ALLOW_CIDRS
  return {
    check(req) {
      const info = resolveClientAddress(req, { trustedProxyCidrs })
      if (!info.address) return { allowed: false, reason: 'missing-address', ...info }
      if (!isAddressInCidrs(info.address, allowed)) return { allowed: false, reason: 'not-allowed', ...info }
      return { allowed: true, reason: 'allowed', ...info }
    },
  }
}

export function sanitizeHeaderValue(value, maxLength = 512) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, maxLength)
}

export function sanitizeUserAgent(userAgent, maxLength = 512) {
  return sanitizeHeaderValue(userAgent, maxLength)
}

export function redactSecrets(input) {
  let text = String(input ?? '')
  text = text.replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1[REDACTED]')
  text = text.replace(/\b(token|access_token|api[_-]?key|apikey|password|passwd|secret|authorization|cookie|dsh_token)=([^&\s;,"']+)/gi, '$1=[REDACTED]')
  text = text.replace(/\b(Authorization\s*[:=]\s*)([^\r\n,;]+)/gi, '$1[REDACTED]')
  text = text.replace(/(https?:\/\/)[^/@\s]+@/gi, '$1[REDACTED]@')
  text = text.replace(/\b\d{6,}:[A-Za-z0-9_-]{20,}\b/g, '[REDACTED]')
  return text
}

const SENSITIVE_KEY_RE = /token|secret|password|passwd|authorization|cookie|api[_-]?key/i

export function redactValue(value, depth = 0) {
  if (depth > 5) return '[TRUNCATED]'
  if (typeof value === 'string') return redactSecrets(value)
  if (Array.isArray(value)) return value.map((item) => redactValue(item, depth + 1))
  if (value instanceof Date) return value.toISOString()
  if (value instanceof Map) {
    const out = {}
    for (const [key, item] of value.entries()) out[String(key)] = SENSITIVE_KEY_RE.test(String(key)) ? '[REDACTED]' : redactValue(item, depth + 1)
    return out
  }
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, item] of Object.entries(value)) {
      out[key] = SENSITIVE_KEY_RE.test(key) ? '[REDACTED]' : redactValue(item, depth + 1)
    }
    return out
  }
  return value
}

export function createPeerAuthDecision({ connection, req, hasValidToken = false, standaloneTrusted = false } = {}) {
  if (hasValidToken) return { ok: true, reason: 'token' }
  if (connection && typeof connection.requestRejection === 'function') {
    try {
      const rejection = connection.requestRejection(req)
      if (rejection === undefined || rejection === null || rejection === false) return { ok: true, reason: 'peer' }
      return { ok: false, reason: 'rejected' }
    } catch (err) {
      return { ok: false, reason: 'error' }
    }
  }
  if (connection) return { ok: false, reason: 'unverifiable-connection' }
  return { ok: standaloneTrusted, reason: standaloneTrusted ? 'standalone' : 'no-auth' }
}

export function checkContentLength(req, maxBytes) {
  const raw = req?.headers?.['content-length']
  if (raw === undefined || raw === null || raw === '') return { allowed: true, length: null }
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!/^\d+$/.test(String(value))) return { allowed: false, reason: 'invalid-length', length: null }
  const length = Number(value)
  if (!Number.isFinite(length) || length > maxBytes) return { allowed: false, reason: 'too-large', length }
  return { allowed: true, length }
}
