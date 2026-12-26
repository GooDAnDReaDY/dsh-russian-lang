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
