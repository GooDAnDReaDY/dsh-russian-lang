export const PACKAGE_ALIASES = {
  '@goodandready/dsh-clinebot': 'dsh-clinebot',
  '@goodandready/dsh-opencode-provider': 'settings.opencode',
  '@goodandready/dsh-ollama-cloud-provider': 'settings.ollama',
  '@feng0531/dsh-code-review': 'settings.autoReview',
  '@linxin666/dsh-client-ui-skill-explorer': 'dsh-skill-explorer',
  '@liustack/modsearch': 'modsearch',
  '@log.li/dsh-automode': 'dsh-auto-mode.permission',
  '@mars-sea/dsh-commandcode-provider': 'settings.commandcode',
  '@michengai/dsh-agency-agents': 'agency',
  '@michengai/dsh-skills-manager': 'skills-manager',
  '@opencode2dsh/dsh-plugin': 'settings.ip-pool',
  '@vlln/dsh-navbar': 'pin',
  'billion-context': 'bili',
  'clearai-dsh': 'clearai',
  'dsh-opencode-session': 'dsh-session-control',
  'dsh-plugin-subagent-director': 'subagent-director',
  'dsh-plugin-market': 'pluginMarket',
  'dsh-plugins-store': 'plugin-store',
  'dshmarket': 'dsh-market',
  'superpowers-dsh': 'dsh-superpower'
}



export const resolvePluginNamespace = (pkgName, dicts) => {
  if (!pkgName) return null
  if (PACKAGE_ALIASES[pkgName]) return PACKAGE_ALIASES[pkgName]
  if (dicts && dicts[pkgName]) return pkgName
  const base = pkgName.replace(/^@[^/]+\//, '')
  if (PACKAGE_ALIASES[base]) return PACKAGE_ALIASES[base]
  if (!dicts) return base
  const candidates = [
    base,
    base.replace(/^dsh-/, ''),
    'dsh-' + base,
    base.replace(/-/g, '.'),
    'settings.' + base.replace(/^dsh-/, ''),
    'plugin.' + base.replace(/^dsh-/, '')
  ]
  for (const c of candidates) {
    if (dicts[c]) return c
  }
  return base
}

// dsh-russian-lang — чистая половина: всё, что не трогает DOM, cordis и сеть.
//
// ФАЙЛ ПРАВИТСЯ РУКАМИ. build.py читает его целиком, снимает `export ` и
// вставляет тело в бандл (lib/client.js) на месте маркера. Тесты импортируют
// этот же файл напрямую.
//
// Смысл разделения — в том, что тесты и бандл едят один исходник. Раньше
// 1069 строк JavaScript лежали внутри питоновского литерала в build.py,
// импортировать оттуда было нечего, и тесты копировали функции к себе. Копии
// расходились с оригиналом молча: правка регулярки в build.py тест не ронял
// (#133). Всё, что сюда переехало, проверяется на том коде, который уезжает
// пользователю.
//
// Правило для новых функций: если функция не обращается к document, ctx,
// runtime или сети — её место здесь, а не в шаблоне.








export { HEADLESS_PLUGINS, makeIssueUrl, makePluginLocalizationStatus, validateCustomLocalePatch, searchGlossaryAndKeys, validateBackupBundle } from './client-utils.js'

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

export function isNativeRuNamespace(ns, inventory) {
  const list = inventory?.native_ru_exempt_namespaces || []
  return Array.isArray(list) && list.includes(ns)
}
