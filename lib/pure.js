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

export const generateBugReportSnippet = (info = {}) => {
  const { key, ns, original, current, override, pkgVersion = '0.3.1' } = info
  const lines = [
    '### 🌐 Неточность перевода / Пользовательское предложение',
    '- **Пакет:** `@goodandready/dsh-russian-lang@v' + pkgVersion + '`',
    ns ? '- **Пространство имён:** `' + ns + '`' : null,
    key ? '- **Ключ:** `' + key + '`' : null,
    original ? '- **Оригинальный текст:** `' + original + '`' : null,
    current ? '- **Текущий перевод:** `' + current + '`' : null,
    override ? '- **Предлагаемый перевод:** `' + override + '`' : null,
  ].filter(Boolean)
  return lines.join('\n')
}


