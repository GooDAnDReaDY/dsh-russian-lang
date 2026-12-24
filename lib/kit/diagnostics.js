import { redactSecrets, redactValue } from './guard.js'

export function createDiagnostics({
  plugin = 'unknown',
  version = '0.0.0',
  logger = null,
  maxErrors = 50,
  now = () => new Date().toISOString(),
  onSuppressed = null,
} = {}) {
  const counters = new Map()
  const recent = []
  let loggingFailures = 0
  const limit = Number.isInteger(maxErrors) && maxErrors > 0 ? maxErrors : 50

  const wrapLogger = (base = logger) => {
    if (!base || typeof base !== 'object') return null
    const wrapped = {}
    for (const level of ['debug', 'info', 'warn', 'error', 'log']) {
      if (typeof base[level] !== 'function') continue
      wrapped[level] = (...args) => {
        try {
          base[level](...args.map((arg) => (typeof arg === 'string' ? redactSecrets(arg) : redactValue(arg))))
        } catch (err) {
          loggingFailures += 1
        }
      }
    }
    return wrapped
  }

  const log = wrapLogger(logger)
  const write = (level, message, ...args) => {
    if (log && typeof log[level] === 'function') {
      log[level](message, ...args)
      return
    }
    if (log && typeof log.info === 'function') log.info(message, ...args)
  }

  const recordError = (label, err) => {
    const key = String(label || 'unknown')
    counters.set(key, (counters.get(key) || 0) + 1)
    const message = redactSecrets(err && err.message ? err.message : String(err))
    const entry = { at: now(), label: key, message }
    recent.push(entry)
    if (recent.length > limit) recent.shift()
    if (typeof onSuppressed === 'function') {
      try {
        onSuppressed(key, err)
      } catch (cbErr) {
        loggingFailures += 1
      }
    }
    return entry
  }

  const bestEffort = (label, fn, fallbackValue) => {
    try {
      return fn()
    } catch (err) {
      recordError(label, err)
      return fallbackValue
    }
  }

  const bestEffortAsync = async (label, fn, fallbackValue) => {
    try {
      return await fn()
    } catch (err) {
      recordError(label, err)
      return fallbackValue
    }
  }

  const snapshot = (extra = {}) => {
    const errors = Object.fromEntries(counters)
    const errorCount = Object.values(errors).reduce((sum, count) => sum + count, 0)
    return {
      plugin,
      version,
      generatedAt: now(),
      errorCount,
      errors,
      recentErrors: recent.slice(),
      loggingFailures,
      ...(extra && typeof extra === 'object' ? redactValue(extra) : {}),
    }
  }

  return {
    recordError,
    bestEffort,
    bestEffortAsync,
    snapshot,
    wrapLogger,
    log: write,
    counters,
    recent,
    get loggingFailures() {
      return loggingFailures
    },
  }
}
