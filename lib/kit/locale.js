export const FALLBACK_LOCALE = 'en'
export const REQUIRED_LOCALES = ['en', 'zh']

function isExpectedStrictError(err) {
  return Boolean(err && typeof err.message === 'string' && err.message.includes('without inject'))
}

function optionalService(ctx, name, onSuppressed) {
  if (!ctx) return undefined
  if (typeof ctx.get === 'function') {
    try {
      const value = ctx.get(name, false)
      if (value !== undefined) return value
    } catch (err) {
      if (!isExpectedStrictError(err) && typeof onSuppressed === 'function') onSuppressed('locale.get', err)
    }
  }
  try {
    return ctx[name]
  } catch (err) {
    if (!isExpectedStrictError(err) && typeof onSuppressed === 'function') onSuppressed('locale.proxy', err)
    return undefined
  }
}

export function validateLocaleDictionaries(dictionaries) {
  const errors = []
  if (!dictionaries || typeof dictionaries !== 'object') {
    return { ok: false, errors: ['dictionaries must be an object'] }
  }
  const en = dictionaries.en
  const zh = dictionaries.zh
  if (!en || typeof en !== 'object') errors.push('missing en dictionary')
  if (!zh || typeof zh !== 'object') errors.push('missing zh dictionary')
  if (errors.length) return { ok: false, errors }

  const enKeys = Object.keys(en).sort()
  const zhKeys = Object.keys(zh).sort()
  for (const key of enKeys) if (!Object.prototype.hasOwnProperty.call(zh, key)) errors.push(`zh missing key: ${key}`)
  for (const key of zhKeys) if (!Object.prototype.hasOwnProperty.call(en, key)) errors.push(`en missing key: ${key}`)
  for (const [locale, dict] of [['en', en], ['zh', zh]]) {
    for (const [key, value] of Object.entries(dict)) {
      if (typeof value !== 'string' || !value.trim()) {
        errors.push(`${locale}.${key} must be a non-empty string`)
        continue
      }
      if (locale === 'zh' && !/[\u4e00-\u9fff]/.test(value)) errors.push(`zh.${key} must contain Chinese text`)
      if (locale === 'en' && /[\u4e00-\u9fff]/.test(value)) errors.push(`en.${key} must not contain Chinese text`)
    }
  }
  return { ok: errors.length === 0, errors }
}

export function assertLocaleDictionaries(dictionaries) {
  const result = validateLocaleDictionaries(dictionaries)
  if (!result.ok) throw new Error(`Invalid locale dictionaries: ${result.errors.join('; ')}`)
  return dictionaries
}

export function translate(dictionaries, locale, key, vars = {}) {
  const dicts = dictionaries || {}
  const primary = dicts[locale] || {}
  const fallback = dicts[FALLBACK_LOCALE] || {}
  const template = primary[key] ?? fallback[key] ?? key
  return String(template).replace(/\{(\w+)\}/g, (match, name) => (
    vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  ))
}

export function registerLocale({ ctx, namespace, dictionaries, onSuppressed } = {}) {
  if (typeof namespace !== 'string' || !namespace) throw new TypeError('namespace must be a non-empty string')
  assertLocaleDictionaries(dictionaries)
  const doRegister = () => {
    const locale = optionalService(ctx, 'locale', onSuppressed)
    if (!locale || typeof locale.register !== 'function') return undefined
    try {
      return locale.register(namespace, dictionaries)
    } catch (err) {
      if (typeof onSuppressed === 'function') onSuppressed('locale.register', err)
      return undefined
    }
  }
  if (ctx && typeof ctx.effect === 'function') return ctx.effect(() => doRegister(), `locale:${namespace}`)
  return doRegister()
}
