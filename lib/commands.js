import { noteSuppressed } from './note.js'
/**
 * Русские слэш-команды для DeepSeek Harness (#548).
 *
 * SDK @deepseek-ai/dsh-commands отклоняет кириллические имена команд на этапе
 * регистрации (разрешён только ASCII-идентификатор). Поэтому русские алиасы
 * перехватываются и переписываются на клиенте перед отправкой из композера
 * (например, `/цель задача` -> `/goal задача`) без невалидных вызовов
 * `ctx.command.register()` на сервере.
 */

export const SLASH_ALIASES = [
  { name: 'цель', target: 'goal', desc: 'Автономный режим целей и задач', hint: '<цель>' },
  { name: 'план', target: 'plan', desc: 'Планирование и декомпозиция задач', hint: '<план>' },
  { name: 'память', target: 'memory', desc: 'Управление долговременной памятью', hint: '<действие>' },
  { name: 'контекст', target: 'context', desc: 'Анализ и сжатие контекста' },
  { name: 'сжать', target: 'compact', desc: 'Сжать историю текущего диалога' },
  { name: 'справка', target: 'help', desc: 'Показать список доступных команд' },
  { name: 'помощь', target: 'help', desc: 'Показать список доступных команд' },
  { name: 'статус', target: 'status', desc: 'Состояние сессии, модели и подключений' },
  { name: 'очистить', target: 'clear', desc: 'Очистить текущий диалог' },
  { name: 'модель', target: 'model', desc: 'Выбрать или переключить модель LLM', hint: '<модель>' },
  { name: 'сброс', target: 'reset', desc: 'Сбросить текущее состояние сессии' },
  { name: 'экспорт', target: 'export', desc: 'Экспортировать сессию или журнал' },
  { name: 'история', target: 'history', desc: 'Показать историю диалога' },
  { name: 'навык', target: 'skill', desc: 'Вызвать или перечислить навыки (skills)', hint: '<навык>' },
  { name: 'поиск', target: 'search', desc: 'Поиск по истории и файлам проекта', hint: '<запрос>' },
  { name: 'инструменты', target: 'tools', desc: 'Список доступных инструментов агента' },
  { name: 'выход', target: 'exit', desc: 'Завершить текущую сессию' },
]

const ALIAS_MAP = new Map(SLASH_ALIASES.map((a) => [a.name.toLowerCase(), a.target]))

/**
 * Переписать русскую слэш-команду в каноническую ASCII-команду DSH.
 * Пример: `/цель сделай отчёт` -> `/goal сделай отчёт`.
 */
export function rewriteRussianSlashCommand(line) {
  if (typeof line !== 'string') return line
  const match = line.match(/^(\s*)\/([а-яёА-ЯЁ0-9_-]+)([\s\S]*)$/)
  if (!match) return line
  const [, leading, cmd, rest] = match
  const target = ALIAS_MAP.get(cmd.toLowerCase())
  if (!target) return line
  if (rest && !/^\s/.test(rest)) return line
  return `${leading}/${target}${rest}`
}

/**
 * Инициализация поддержки русских слэш-команд (#548).
 * Серверная регистрация кириллицы в `ctx.command.register` намеренно не выполняется,
 * поскольку CommandRuntime DSH требует ASCII-имена. Перехват выполняется на клиенте
 * в композере (`lib/client.js`).
 */
export function registerSlashAliases(ctx) {
  try {
    if (ctx && typeof ctx.logger === 'function') {
      const log = ctx.logger('dsh-russian-lang')
      if (typeof log?.debug === 'function') {
        log.debug(`Russian slash aliases active via client composer interception (${SLASH_ALIASES.length} aliases)`)
      }
    }
  } catch (err) {
    noteSuppressed('lib/commands.js', err)
  }
  return {
    mode: 'client-composer-intercept',
    aliases: SLASH_ALIASES,
    rewrite: rewriteRussianSlashCommand,
    dispose() {},
  }
}
