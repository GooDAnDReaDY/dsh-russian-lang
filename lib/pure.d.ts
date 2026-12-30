/**
 * Complete TypeScript declarations for @goodandready/dsh-russian-lang/pure (#534).
 */

export declare const HEADLESS_PLUGINS: ReadonlySet<string>
export declare const PACKAGE_ALIASES: Readonly<Record<string, string>>
export declare const EN_RU_KEYS: Readonly<Record<string, string>>
export declare const ERROR_MAP: ReadonlyArray<readonly [RegExp, string]>
export declare const INFLECT_CUSTOM: Readonly<Record<string, readonly string[]>>
export declare const LAYOUT_CYR_TO_LAT: Readonly<Record<string, string>>
export declare const LAYOUT_LAT_TO_CYR: Readonly<Record<string, string>>
export declare const NO_TRANSLATE_SELECTORS: readonly string[]
export declare const RUSSIAN_SLASH_ALIASES: Readonly<Record<string, string>>
export declare const STYLE_PRESETS: Readonly<Record<string, Readonly<Record<string, string>>>>
export declare const SYSTEM_PROMPT_PRESETS: Readonly<Record<string, { id: string; label: string; desc: string; text: string }>>
export declare const TRANSLATABLE_ATTRS: readonly string[]
export declare const TYPO_SHORT: ReadonlySet<string>
export declare const XRAY_HOTKEY: string
export declare const XRAY_SOURCES: readonly string[]
export declare const YO_EDGE_L: RegExp
export declare const YO_EDGE_R: RegExp

export declare class DomMutationMultiplexer {
  constructor(options?: { root?: any; debounceMs?: number; [key: string]: any })
  subscribe(cb: (records: any[]) => void): () => void
  start(target?: any): void
  stop(): void
  dispose(): void
}
export declare function createDomMutationMultiplexer(options?: { root?: any; debounceMs?: number; [key: string]: any }): DomMutationMultiplexer

export declare function applyStylePreset(text: string, preset?: string): string
export declare function bilingualCommandMatch(query: string, cmd: any): boolean
export declare function buildReportIssuePayload(opts?: {
  namespace?: string
  key?: string
  en?: string
  ru?: string
  dshVersion?: string
  pluginVersion?: string
}): {
  namespace?: string
  key?: string
  en: string
  suggestedRu: string
  dshVersion: string
  pluginVersion: string
}
export declare function buildReportIssueUrl(payload: Record<string, any>, repo?: string): string
export declare function computeUpdateBadge(inventory: any, installedDeps?: Record<string, string>): {
  count: number
  drifted: Array<{ pkg: string; supported: string; installed: string }>
}
export declare function detectInputLayout(text: string): 'ru' | 'en' | 'mixed' | 'unknown'
export declare function domToMarkdown(root: any): string
export declare function expandSlashAlias(input: string): string
export declare function exportSessionToMarkdown(session: any, options?: Record<string, any>): string
export declare function extractPlaceholders(str: string): string[]
export declare function fill(template: string, params?: Record<string, any>): string
export declare function filterCommands(commands: any[], query: string): any[]
export declare function findTranslationKey(dict: Record<string, any>, text: string): { ns: string; key: string } | null
export declare function formatBytesRu(bytes: number): string
export declare function formatCompactNumber(num: number): string
export declare function formatCurrency(amount: number, currency?: string): string
export declare function formatDate(value: Date | string | number, options?: Intl.DateTimeFormatOptions): string
export declare function formatDateRu(value: Date | string | number): string
export declare function formatErrorToast(err: any): { title: string; detail: string; original: string }
export declare function formatInputLive(text: string, options?: Record<string, any>): string
export declare function formatNumber(num: number, options?: Intl.DateTimeFormatOptions): string
export declare function formatRelativeTime(value: Date | string | number, now?: Date | string | number): string
export declare function formatTokens(count: number): string
export declare function formatXrayTooltip(opts?: { source?: string; ns?: string; key?: string }): string
export declare function fuzzyMatchRu(query: string, target: string): boolean
export declare function generateBugReportSnippet(opts?: Record<string, any>): string
export declare function humanizeError(err: any): string
export declare function inflect(word: string, grammaticalCase: string): string
export declare function inflectWord(word: string, grammaticalCase: string): string
export declare function isComposerInput(el: any): boolean
export declare function isNativeRuNamespace(ns: string, inventory: any): boolean
export declare function isNonTranslatableText(str: string): boolean
export declare function isStreamingNode(node: any): boolean
export declare function makeIssueUrl(opts?: Record<string, any>): string
export declare function makeLayout(map?: Record<string, string>): (text: string) => string
export declare function makePluginLocalizationStatus(opts?: {
  count?: number
  total?: number
  installedVersion?: string | null
  verifiedVersion?: string | null
  isHeadless?: boolean
  missingKeys?: string[]
  [key: string]: any
}): {
  status: string
  count: number
  total: number
  percent: number
  label: string
  missingKeys: string[]
  [key: string]: any
}
export declare function makeTypoYo(pairs?: ReadonlyArray<readonly [string, string]>): (text: string) => string
export declare function phoneticTranslit(text: string): string
export declare function plural(n: number, one: string, few?: string, many?: string): string
export declare function pluralForm(n: number): 'one' | 'few' | 'many'
export declare function pluralRu(n: number, one: string, few: string, many: string): string
export declare function resolvePluginNamespace(pkgName: string, pluginCache?: Record<string, any>): string | null
export declare function rewriteRussianSlashCommand(line: string): string
export declare function searchGlossaryAndKeys(query: string, opts?: { glossary?: Record<string, any>; core?: Record<string, Record<string, string>>; enCore?: Record<string, Record<string, string>>; limit?: number }): { terms: Array<{ term: string; canonical: string; allowed: string[]; forbidden: string[]; status: string; matchedVariant: string }>; keys: Array<{ namespace: string; key: string; value: string; en?: string }> }
export declare function stemRussian(word: string): string
export declare function translit(text: string, direction?: string): string
export declare function translitEnToRu(text: string): string
export declare function typoDash(text: string): string
export declare function typoNbsp(text: string): string
export declare function typoPunct(text: string): string
export declare function typoQuotes(text: string): string
export declare function validateBackupBundle(bundle: any): { valid: boolean; errors: string[] }
export declare function validateCustomLocalePatch(patch: any): { valid: boolean; errors: string[] }
export declare function validatePlaceholders(src: string, dst: string): { ok: boolean; missing: string[]; extra: string[] }
export declare function yoCase(sample: string, target: string): string
