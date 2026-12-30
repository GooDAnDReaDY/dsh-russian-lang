const MAX_SUPPRESSED = 25
const suppressedRing = []

function sanitizeDiagnosticText(text) {
  return String(text || '')
    .replace(/[A-Za-z]:\\Users\\[^\\\s]+/gi, '<HOME>')
    .replace(/\/(?:home|Users)\/[^/\s]+/g, '<HOME>')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '<EMAIL>')
    .replace(/(?:Bearer|token|sk-|ghp_|gho_)[A-Za-z0-9._\-]{8,}/gi, '<REDACTED>')
    .slice(0, 200)
}

export function noteSuppressed(tag, err) {
  const entry = {
    at: new Date().toISOString(),
    tag: String(tag || 'unknown').slice(0, 80),
    code: err && typeof err === 'object' && err.code ? String(err.code).slice(0, 40) : undefined,
    message: sanitizeDiagnosticText(err && err.message ? err.message : String(err || '')),
  }
  suppressedRing.push(entry)
  if (suppressedRing.length > MAX_SUPPRESSED) {
    suppressedRing.splice(0, suppressedRing.length - MAX_SUPPRESSED)
  }
  if (typeof process !== 'undefined' && process.env && process.env.DSH_DEBUG) {
    process.stderr && process.stderr.write('[dsh-russian-lang] ' + entry.tag + ' ' + entry.message + '\n')
  }
}

export function getSuppressedErrors() {
  return suppressedRing.map((e) => ({ ...e }))
}

export function clearSuppressedErrors() {
  suppressedRing.length = 0
}
