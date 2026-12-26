/**
 * Единый фасад чистых функций @goodandready/dsh-russian-lang.
 * Декомпозирован на модули в lib/core/ в рамках #541.
 */

export * from './core/status.js'
export * from './core/format.js'
export * from './core/errors.js'
export * from './core/typography.js'
export * from './core/layout.js'
export * from './core/session.js'

export * from './core/dom-multiplexer.js'


/**
 * Выбрать форму русского множественного числа (one/few/many) (#733).
 */
export function pluralRu(n, one, few, many) {
  const abs = Math.abs(Math.trunc(Number(n) || 0))
  const mod100 = abs % 100
  const mod10 = abs % 10
  if (mod100 >= 11 && mod100 <= 14) return many
  if (mod10 === 1) return one
  if (mod10 >= 2 && mod10 <= 4) return few
  return many
}

/**
 * Форматирование размера файла по-русски (#748).
 */
export function formatBytesRu(bytes) {
  const n = Number(bytes) || 0
  if (n < 1024) return `${n} Б`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1).replace('.', ',')} КБ`
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`
  return `${(n / (1024 * 1024 * 1024)).toFixed(2).replace('.', ',')} ГБ`
}

/**
 * Форматирование даты и времени в русском формате (DD.MM.YYYY, 24ч) (#748).
 */
export function formatDateRu(value) {
  const d = value instanceof Date ? value : new Date(value)
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(d)
}


/**
 * Список переводимых атрибутов доступности и UI (#750).
 */
export const TRANSLATABLE_ATTRS = Object.freeze([
  'aria-label',
  'aria-description',
  'title',
  'placeholder',
])

/**
 * Селекторы, защищённые от случайного DOM-перевода (#751).
 */
export const NO_TRANSLATE_SELECTORS = Object.freeze([
  'code',
  'pre',
  '.monaco-editor',
  '[data-no-translate]',
  '[data-code-viewer]',
  '[data-worktree-branch]',
  '[data-git-hash]',
])

/**
 * Проверить, является ли строка кодом, путём, git-хешем или именем ветки (#751).
 */
export function isNonTranslatableText(str) {
  if (typeof str !== 'string') return true
  const s = str.trim()
  if (!s) return true
  if (/^[0-9a-f]{7,40}$/i.test(s)) return true
  if (/^(?:[A-Za-z]:\\|\/)[\w.\-/\\]+$/.test(s)) return true
  if (/^(?:feat|fix|chore|refactor|docs|test)\/[\w.-]+$/i.test(s)) return true
  return false
}


const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Сформировать JSON-фрагмент и ссылку на предзаполненный GitHub Issue (#729).
 */
export function buildReportIssuePayload({ namespace, key, en = '', ru = '', dshVersion = '', pluginVersion = '' } = {}) {
  return { namespace, key, en, suggestedRu: ru, dshVersion, pluginVersion }
}

export function buildReportIssueUrl(payload, repo = 'GooDAnDReaDY/dsh-russian-lang') {
  const title = `[i18n] ${payload.namespace}.${payload.key}`
  const body = '```json\n' + JSON.stringify(payload, null, 2) + '\n```'
  return `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

/**
 * Валидация пользовательского JSON-патча локализации (#735).
 */
export function validateCustomLocalePatch(patch) {
  const errors = []
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return { valid: false, errors: ['Root must be a JSON object'] }
  }
  for (const [ns, entries] of Object.entries(patch)) {
    if (FORBIDDEN_KEYS.has(ns) || !/^[a-zA-Z0-9@_./-]+$/.test(ns)) {
      errors.push(`Invalid namespace: ${ns}`)
      continue
    }
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
      errors.push(`Namespace ${ns} must be an object`)
      continue
    }
    for (const [k, v] of Object.entries(entries)) {
      if (FORBIDDEN_KEYS.has(k)) errors.push(`Forbidden key: ${ns}.${k}`)
      else if (typeof v !== 'string') errors.push(`Value must be string: ${ns}.${k}`)
    }
  }
  return { valid: errors.length === 0, errors }
}

/**
 * Поиск по глоссарию и словарям ключей (#736).
 */
export function searchGlossaryAndKeys(query, { glossary = {}, core = {}, limit = 20 } = {}) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return { terms: [], keys: [] }
  const terms = []
  for (const [term, meta] of Object.entries(glossary?.terms || {})) {
    if (term.toLowerCase().includes(q) || String(meta?.canonical || '').toLowerCase().includes(q)) {
      terms.push({ term, canonical: meta?.canonical || '', allowed: meta?.allowed || [] })
    }
  }
  const keys = []
  for (const [ns, entries] of Object.entries(core || {})) {
    if (!entries || typeof entries !== 'object') continue
    for (const [k, v] of Object.entries(entries)) {
      if (keys.length >= limit) break
      if (ns.toLowerCase().includes(q) || k.toLowerCase().includes(q) || String(v).toLowerCase().includes(q)) {
        keys.push({ namespace: ns, key: k, value: v })
      }
    }
    if (keys.length >= limit) break
  }
  return { terms, keys }
}

/**
 * Вычислить бейдж устаревших/новых плагинов для UI (#739).
 */
export function computeUpdateBadge(inventory, installedDeps = {}) {
  const supported = inventory?.supported_plugins || {}
  const drifted = []
  for (const [pkg, ver] of Object.entries(installedDeps || {})) {
    const clean = String(ver).replace(/^[~^]/, '')
    if (supported[pkg] && supported[pkg] !== clean && !clean.startsWith('file:') && !clean.startsWith('link:')) {
      drifted.push({ pkg, supported: supported[pkg], installed: clean })
    }
  }
  return { count: drifted.length, drifted }
}

/**
 * Валидация резервной копии пользовательских настроек и словарей (#752).
 */
export function validateBackupBundle(bundle) {
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) {
    return { valid: false, errors: ['Backup bundle must be an object'] }
  }
  const overrides = bundle.overrides || {}
  const check = validateCustomLocalePatch(overrides)
  return { valid: check.valid, errors: check.errors }
}


/**
 * Проверить, относится ли namespace к встроенным русским локалям ядра DSH (#728).
 */
export function isNativeRuNamespace(ns, inventory) {
  const list = inventory?.native_ru_exempt_namespaces || []
  return Array.isArray(list) && list.includes(ns)
}

/**
 * Пресеты стиля локализации (#744).
 */
export const STYLE_PRESETS = Object.freeze({
  default: Object.freeze({}),
  'tech-en': Object.freeze({
    'Рабочая область': 'Workspace',
    'Субагент': 'Subagent',
    'Промпт': 'Prompt',
    'Инструмент': 'Tool',
  }),
  informal: Object.freeze({
    'Попробуйте ещё раз': 'Попробуй ещё раз',
    'Убедитесь, что': 'Проверь, что',
  }),
})

export function applyStylePreset(text, preset = 'default') {
  if (typeof text !== 'string') return text
  const map = STYLE_PRESETS[preset]
  if (!map) return text
  let out = text
  for (const [from, to] of Object.entries(map)) {
    if (out.includes(from)) out = out.replaceAll(from, to)
  }
  return out
}


/**
 * Режимы X-Ray подсветки происхождения строк в UI (#768).
 */
export const XRAY_SOURCES = Object.freeze(['ru', 'fallback-en', 'user-override'])
export const XRAY_HOTKEY = 'Alt+Shift+L'

export function formatXrayTooltip({ source = 'ru', ns = '', key = '' } = {}) {
  const label = source === 'user-override'
    ? 'Пользовательский оверрайд'
    : source === 'fallback-en'
      ? 'Fallback (EN)'
      : 'Словарь RU'
  return ns && key ? `${label}: ${ns}.${key}` : label
}
