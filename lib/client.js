window.__ModuleLoader__.load({id:'@goodandready/dsh-russian-lang',factory:(require) => {var module = {exports:{}}
const rlDbg = (label,err) => {if (typeof console !== 'undefined'&&console.debug) console.debug('[dsh-russian-lang] '+label,err)}
const D = (e) => {if (typeof console !== 'undefined'&&console.debug) console.debug('[dsh-russian-lang]',e)}
var React = null
try {React = require('react')} catch (e){rlDbg('react',e)}
const h = (...args) => (React?React.createElement(...args) :null)
let isInspectorActive = false
let hoverBoxEl = null
let pillEl = null
let updateInspectorPill = () => {}
const makeIssueUrl = (opts = {},version = '') => {const repo = 'GooDAnDReaDY/dsh-russian-lang'
let title = opts.title
let bodyLines = []
const l = (k,v) => v?`- **${k}**: \`${v}\`` :null
if (opts.isProposal){const kLabel = opts.key||(opts.original?String(opts.original).slice(0,30) :'исправление')
const tLabel = opts.plugin||opts.ns||'Интерфейс'
title = title||`[Предложение перевода] ${tLabel}: ${kLabel}`
bodyLines = ['### 💡 Предлагаемое исправление перевода','','| Поле | Значение |','|---|---|',`| **Оригинал (EN/ZH)** | \`${opts.original || opts.en || '(неизвестен)'}\` |`,`| **Текущий перевод** | \`${opts.current || opts.ru || '(нет перевода)'}\` |`,opts.override?`| **Активный оверрайд** | \`${opts.override}\` |` :null,`| **Предложенный перевод** | **${opts.proposal || '(не указан)'}** |`,'','### Технический контекст',`- **Namespace**: \`${opts.ns || '(DOM узел)'}\``,`- **Ключ**: \`${opts.key || '(DOM узел)'}\``,l('Плагин',opts.plugin),l('Версия плагина',opts.pluginVersion),l('Версия DSH',opts.dshVersion),l('Версия dsh-russian-lang',version),typeof navigator !== 'undefined'?l('User Agent',navigator.userAgent) :null,'',opts.comment?`### Комментарий автора предложения\n${opts.comment}\n` :null,'---','_Отправлено через Инспектор перевода dsh-russian-lang._'].filter(Boolean)} else if (opts.missingKeys&&Array.isArray(opts.missingKeys)&&opts.missingKeys.length > 0){const pName = opts.plugin||opts.ns||'плагин'
title = title||`[Перевод] Запрос локализации для плагина ${pName}${opts.installedVersion ? ` (v${opts.installedVersion})` : ''}`
const maxK = 35
const kList = opts.missingKeys.slice(0,maxK).map((it) => {const k = typeof it === 'string'?it :it.key
const en = typeof it === 'object'&&it.en?` — "${it.en}"` :''
return `- \`${k}\`${en}`}).join('\n')
const trunc = opts.missingKeys.length > maxK?`\n\n_... и ещё ${opts.missingKeys.length - maxK} ключей (список сокращён для ограничения длины URL)._` :''
bodyLines = ['### 📊 Запрос локализации плагина',`Просьба добавить или дополнить русскую локализацию для плагина \`${pName}\`.`,'','### Состояние покрытия',`- **Плагин**: \`${pName}\``,opts.ns?`- **Namespace**: \`${opts.ns}\`` :null,l('Установленная версия',opts.installedVersion),opts.verifiedVersion?`- **Проверенная версия базы**: \`${opts.verifiedVersion}\`` :'- **Проверенная версия базы**: `не проверено`',opts.coveragePercent !== undefined?`- **Текущее покрытие**: \`${opts.coveragePercent}%\`` :null,opts.totalKeys !== undefined?`- **Всего ключей в базе**: \`${opts.totalKeys}\`` :null,`- **Недостающих ключей**: \`${opts.missingKeys.length}\``,l('Версия DSH',opts.dshVersion),l('Версия dsh-russian-lang',version),typeof navigator !== 'undefined'?l('User Agent',navigator.userAgent) :null,'','### Список недостающих ключей',kList+trunc,'','---','_Сгенерировано из Панели состояния локализации dsh-russian-lang._'].filter(Boolean)}else{title = title||(opts.plugin?`[Перевод] Запрос локализации для плагина ${opts.plugin}` :'[Ошибка перевода] Неточный перевод фразы')
bodyLines = ['### Описание проблемы',opts.description||(opts.plugin?`Просьба добавить русскую локализацию для плагина \`${opts.plugin}\`.` :'Обнаружена неточность в переводе интерфейса.'),'','### Технический контекст',opts.ns?`- **Namespace**: \`${opts.ns}\`` :null,opts.key?`- **Ключ**: \`${opts.key}\`` :null,opts.en?`- **Оригинал (EN)**: ${opts.en}` :null,opts.ru?`- **Текущий перевод (RU)**: ${opts.ru}` :null,l('Плагин',opts.plugin),l('Версия dsh-russian-lang',version),typeof navigator !== 'undefined'?l('User Agent',navigator.userAgent) :null,'','### Предлагаемый вариант перевода',opts.proposal||'_Опишите ваш вариант перевода..._'].filter(Boolean)}
const params = new URLSearchParams()
params.set('title',title)
params.set('body',bodyLines.join('\n'))
return `https://github.com/${repo}/issues/new?`+params.toString()}
const HEADLESS_PLUGINS = new Set(['@goodandready-private/dsh-scrapling-fast','dsh-web','upstream-radar','dsh-find-plugin','dsh-ponytail-skills','humanizer-ru-dsh','github-explore'])
const makePluginLocalizationStatus = (dicts,enCatalog,inventory) => (ns,pkgName,installedVersion) => {const supp = inventory&&(inventory.supported_plugins||inventory)
const verifiedVersion = (supp&&(supp[pkgName]||(ns&&(supp[ns]||supp['@goodandready/'+ns]||supp['@goodandready-private/'+ns]))))||null
if (pkgName&&(HEADLESS_PLUGINS.has(pkgName)||(inventory&&Array.isArray(inventory.headless_plugins)&&inventory.headless_plugins.includes(pkgName)))){return {status:'headless',count:0,total:0,percent:100,missingKeys:[],verifiedVersion,installedVersion:installedVersion||null,label:'Серверный плагин (без UI)'}}
const none = {status:'none',count:0,total:0,percent:0,missingKeys:[],verifiedVersion,installedVersion:installedVersion||null,label:'RU отсутствует'}
if (!ns) return none
const ruMap = (dicts&&dicts[ns])||{}
const rawCount = Object.keys(ruMap).length
const ret = (st,c,tot,pct,mk,lbl) => ({status:st,count:c,total:tot,percent:pct,missingKeys:mk,verifiedVersion,installedVersion:installedVersion||null,label:lbl})
const isSemverIncompatible = (v1,v2) => {if (!v1||!v2) return false
const m1 = String(v1).match(/(\d+)\.(\d+)\.(\d+)/)
const m2 = String(v2).match(/(\d+)\.(\d+)\.(\d+)/)
if (!m1||!m2) return false
const maj1 = Number(m1[1]),min1 = Number(m1[2])
const maj2 = Number(m2[1]),min2 = Number(m2[2])
if (maj1 !== maj2) return true
if (maj1 === 0&&min1 !== min2) return true
return false}
const isVersionMismatch = Boolean(installedVersion&&verifiedVersion&&isSemverIncompatible(installedVersion,verifiedVersion))
const pc = inventory?.plugins_coverage?.[pkgName]||(ns?inventory?.plugins_coverage?.[ns] :null)
if (pc&&(!enCatalog||!Object.keys(enCatalog).length)){if (pc.total === 0&&pc.count > 0) return ret('unverified',pc.count,pc.count,0,[],`RU: ${pc.count} строк (каталог EN не найден)`)
if (isVersionMismatch) return ret('unverified',pc.count,pc.total,pc.percent,[],`RU: ${pc.count}/${pc.total} (установлена v${installedVersion} ≠ база v${verifiedVersion})`)
const st = pc.percent === 100?'full' :(pc.percent > 0?'partial' :'none')
const lbl = st === 'full'?`RU: ${pc.count} строк (100%)` :(st === 'partial'?`RU: ${pc.count}/${pc.total} (${pc.percent}%)` :'RU отсутствует (0%)')
return ret(st,pc.count,pc.total,pc.percent,pc.missingKeys||[],lbl)}
if (enCatalog&&typeof enCatalog === 'object'){const enMap = enCatalog[ns]
if (enMap&&typeof enMap === 'object'){const enKeys = Object.keys(enMap)
const total = enKeys.length
const missingKeys = []
let translated = 0
for (const k of enKeys){if (ruMap[k] !== undefined) translated++;else missingKeys.push({key:k,en:enMap[k]})}
if (total === 0){return rawCount > 0?ret('unverified',rawCount,rawCount,0,[],`RU: ${rawCount} строк (каталог EN пуст)`) :ret(verifiedVersion?'none' :'unverified',0,0,0,[],verifiedVersion?'RU отсутствует' :'Не проверено')}
const percent = Math.round((translated / total) * 100)
if (missingKeys.length === 0){if (isVersionMismatch){return ret('unverified',translated,total,percent,[],`RU: ${translated}/${total} (установлена v${installedVersion} ≠ база v${verifiedVersion})`)}
return ret('full',translated,total,100,[],`RU: ${translated} строк (100%)`)}
const status = translated > 0?'partial' :'none'
const label = status === 'partial'?`RU: ${translated}/${total} (${percent}%)` :'RU отсутствует (0%)'
return ret(status,translated,total,percent,missingKeys,label)}
if (rawCount > 0) return ret('unverified',rawCount,rawCount,0,[],`RU: ${rawCount} строк (каталог EN не найден)`)
return ret(verifiedVersion?'none' :'unverified',0,0,0,[],verifiedVersion?'RU отсутствует' :'Не проверено')}
if (inventory){if (rawCount > 0) return ret('unverified',rawCount,rawCount,0,[],`RU: ${rawCount} строк (каталог EN не найден)`)
return none}
if (rawCount > 0) return ret('full',rawCount,rawCount,100,[],`RU: ${rawCount} строк`)
return none}
const FORBIDDEN_PATCH_KEYS = new Set(['__proto__','constructor','prototype'])
function validateCustomLocalePatch(patch){const errors = []
if (!patch||typeof patch !== 'object'||Array.isArray(patch)){return {valid:false,errors:['Root must be a JSON object']}}
for (const [ns,entries] of Object.entries(patch)){if (FORBIDDEN_PATCH_KEYS.has(ns)||!/^[a-zA-Z0-9@_./-]+$/.test(ns)){errors.push(`Invalid namespace: ${ns}`)
continue}
if (!entries||typeof entries !== 'object'||Array.isArray(entries)){errors.push(`Namespace ${ns} must be an object`)
continue}
for (const [k,v] of Object.entries(entries)){if (FORBIDDEN_PATCH_KEYS.has(k)) errors.push(`Forbidden key: ${ns}.${k}`)
else if (typeof v !== 'string') errors.push(`Value must be string: ${ns}.${k}`)}}
return {valid:errors.length === 0,errors}}
function searchGlossaryAndKeys(query,{glossary = {},core = {},limit = 20} = {}){const q = String(query||'').trim().toLowerCase()
if (!q) return {terms:[],keys:[]}
const terms = []
for (const [term,meta] of Object.entries(glossary?.terms||{})){if (term.toLowerCase().includes(q)||String(meta?.canonical||'').toLowerCase().includes(q)){terms.push({term,canonical:meta?.canonical||'',allowed:meta?.allowed||[]})}}
const keys = []
for (const [ns,entries] of Object.entries(core||{})){if (!entries||typeof entries !== 'object') continue
for (const [k,v] of Object.entries(entries)){if (keys.length >= limit) break
if (ns.toLowerCase().includes(q)||k.toLowerCase().includes(q)||String(v).toLowerCase().includes(q)){keys.push({namespace:ns,key:k,value:v})}}
if (keys.length >= limit) break}
return {terms,keys}}
function validateBackupBundle(bundle){if (!bundle||typeof bundle !== 'object'||Array.isArray(bundle)){return {valid:false,errors:['Backup bundle must be an object']}}
const errors = []
if (bundle.overrides !== undefined){const ov = bundle.overrides
if (!ov||typeof ov !== 'object'||Array.isArray(ov)){errors.push('overrides must be an object')}else{for (const [k,v] of Object.entries(ov)){if (FORBIDDEN_PATCH_KEYS.has(k)){errors.push(`Forbidden override key: ${k}`)} else if (typeof v === 'object'&&v !== null&&!Array.isArray(v)){const nested = validateCustomLocalePatch({[k]:v})
if (!nested.valid) errors.push(...nested.errors)} else if (typeof v !== 'string'){errors.push(`Override value must be string: ${k}`)}}}}
if (bundle.customFiles !== undefined){if (!bundle.customFiles||typeof bundle.customFiles !== 'object'||Array.isArray(bundle.customFiles)){errors.push('customFiles must be an object')}else{for (const [fname,content] of Object.entries(bundle.customFiles)){if (!/^[a-zA-Z0-9._-]+\.json$/.test(fname)){errors.push(`Invalid custom file name: ${fname}`)
continue}
const check = validateCustomLocalePatch(content)
if (!check.valid) errors.push(...check.errors.map((e) => `${fname}: ${e}`))}}}
if (bundle.settings !== undefined&&(typeof bundle.settings !== 'object'||bundle.settings === null||Array.isArray(bundle.settings))){errors.push('settings must be an object')}
return {valid:errors.length === 0,errors}}
const numberFormat = new Intl.NumberFormat('ru-RU')
const compactNumberFormat = new Intl.NumberFormat('ru-RU',{notation:'compact',compactDisplay:'short'})
const relativeTimeFormat = new Intl.RelativeTimeFormat('ru-RU',{numeric:'auto'})
const datePresetFormats = {short:new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'}),shortDateTime:new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),medium:new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),long:new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}),time:new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'}),}
const formatDate = (val,style = 'short') => {if (val === null||val === undefined||val === '') return ''
const d = val instanceof Date?val :new Date(typeof val === 'number'&&val < 1e12?val * 1000 :val)
if (isNaN(d.getTime())) return String(val)
if (typeof style === 'string'&&datePresetFormats[style]){return datePresetFormats[style].format(d)}
if (typeof style === 'object'&&style !== null){try {return new Intl.DateTimeFormat('ru-RU',style).format(d)} catch (_){return datePresetFormats.short.format(d)}}
return datePresetFormats.short.format(d)}
const formatCompactNumber = (val) => {if (val === null||val === undefined||val === '') return ''
const n = typeof val === 'number'?val :Number(val)
return isNaN(n)?String(val) :compactNumberFormat.format(n)}
const formatTokens = (count,compact = false) => {if (count === null||count === undefined||count === '') return ''
const n = typeof count === 'number'?count :Number(count)
if (isNaN(n)) return String(count)
const tokenWord = plural(n,['токен','токена','токенов'])
if (compact&&n >= 1000){return `${compactNumberFormat.format(n)} токенов`}
return `${numberFormat.format(n)} ${tokenWord}`}
const currencyFormats = new Map()
const getCurrencyFormat = (cur) => {const c = (cur||'RUB').toUpperCase()
if (!currencyFormats.has(c)){try {currencyFormats.set(c,new Intl.NumberFormat('ru-RU',{style:'currency',currency:c}))} catch (e){currencyFormats.set(c,numberFormat)}}
return currencyFormats.get(c)}
const formatNumber = (val) => {if (val === null||val === undefined||val === '') return ''
const n = typeof val === 'number'?val :Number(val)
return isNaN(n)?String(val) :numberFormat.format(n)}
const formatCurrency = (val,cur) => {if (val === null||val === undefined||val === '') return ''
const n = typeof val === 'number'?val :Number(val)
if (isNaN(n)) return String(val)
return getCurrencyFormat(cur).format(n)}
const formatRelativeTime = (val,unit) => {if (val === null||val === undefined||val === '') return ''
if (typeof val === 'number'&&typeof unit === 'string'){return relativeTimeFormat.format(val,unit)}
const ts = val instanceof Date?val.getTime() :(typeof val === 'number'?(val < 1e12?val * 1000 :val) :Number(val))
if (isNaN(ts)) return String(val)
const diffSec = Math.round((ts - Date.now()) / 1000)
const absSec = Math.abs(diffSec)
if (absSec < 45) return 'только что'
if (absSec < 3600) return relativeTimeFormat.format(Math.round(diffSec / 60),'minute')
if (absSec < 86400) return relativeTimeFormat.format(Math.round(diffSec / 3600),'hour')
if (absSec < 2592000) return relativeTimeFormat.format(Math.round(diffSec / 86400),'day')
if (absSec < 31536000) return relativeTimeFormat.format(Math.round(diffSec / 2592000),'month')
return relativeTimeFormat.format(Math.round(diffSec / 31536000),'year')}
const INFLECT_CUSTOM = {'пользователь':{gen:'пользователя',dat:'пользователю',acc:'пользователя',ins:'пользователем',pre:'пользователе'},'агент':{gen:'агента',dat:'агенту',acc:'агента',ins:'агентом',pre:'агенте'},'субагент':{gen:'субагента',dat:'субагенту',acc:'субагента',ins:'субагентом',pre:'субагенте'},'модель':{gen:'модели',dat:'модели',acc:'модель',ins:'моделью',pre:'модели'},'промпт':{gen:'промпта',dat:'промпту',acc:'промпт',ins:'промптом',pre:'промпте'},'инструмент':{gen:'инструмента',dat:'инструменту',acc:'инструмент',ins:'инструментом',pre:'инструменте'},'сессия':{gen:'сессии',dat:'сессии',acc:'сессию',ins:'сессией',pre:'сессии'},'ветка':{gen:'ветки',dat:'ветке',acc:'ветку',ins:'веткой',pre:'ветке'},'файл':{gen:'файла',dat:'файлу',acc:'файл',ins:'файлом',pre:'файле'},'папка':{gen:'папки',dat:'папке',acc:'папку',ins:'папкой',pre:'папке'}}
const keepCase = (src,out) => (src[0] === src[0].toUpperCase()?out[0].toUpperCase()+out.slice(1) :out)
const inflectWord = (word,cName) => {if (!word||typeof word !== 'string') return word
const lower = word.toLowerCase()
if (INFLECT_CUSTOM[lower]&&INFLECT_CUSTOM[lower][cName]){return keepCase(word,INFLECT_CUSTOM[lower][cName])}
if (/[a-zA-Z0-9_-]/.test(word)||/^[А-ЯЁ]{2,}$/.test(word)) return word
if (/[оеиую]$/i.test(word)&&!/(ко|ло|но|то|во|ро|до|по|со|мо|го)$/i.test(word)) return word
const w = lower
const endings = [['ия',2,(s) => ({gen:s+'ии',dat:s+'ии',acc:s+'ию',ins:s+'ией',pre:s+'ии'})],['а',1,(s) => {const genEnd = /[гкхжшчщ]/.test(s.slice(-1))?'и' :'ы'
return {gen:s+genEnd,dat:s+'е',acc:s+'у',ins:s+'ой',pre:s+'е'}}],['я',1,(s) => ({gen:s+'и',dat:s+'е',acc:s+'ю',ins:s+'ей',pre:s+'е'})],['ь',1,(s) => ({gen:s+'и',dat:s+'и',acc:s+'ь',ins:s+'ью',pre:s+'и'})],['й',1,(s) => ({gen:s+'я',dat:s+'ю',acc:s+'я',ins:s+'ем',pre:s+'е'})]]
for (const [suffix,cut,build] of endings){if (w.endsWith(suffix)) return keepCase(word,build(w.slice(0,-cut))[cName]||w)}
if (/[бвгджзклмнпрстфхцчшщ]$/.test(w)){const map = {gen:w+'а',dat:w+'у',acc:w,ins:w+'ом',pre:w+'е'}
return keepCase(word,map[cName]||w)}
return word}
const INFLECT_CASES = new Set(['gen','dat','acc','ins','pre'])
const inflect = (phrase,cName) => {if (!phrase||typeof phrase !== 'string') return phrase
if (!INFLECT_CASES.has(cName)) return phrase
return phrase.split(' ').map((w) => inflectWord(w,cName)).join(' ')}
const pluralRules = new Intl.PluralRules('ru-RU')
const pluralForm = (n) => pluralRules.select(n)
function plural(count,forms,withCount = false){const n = typeof count === 'number'?count :(Number(count)||0)
let one = '',few = '',many = ''
if (Array.isArray(forms)){one = forms[0]||''
few = forms[1]||one
many = forms[2]||few||one} else if (typeof forms === 'string'){one = forms
few = arguments[2]||one
many = arguments[3]||few||one
withCount = arguments[4]||false}else{return ''}
const form = pluralRules.select(n)
let word = many
if (form === 'one') word = one
else if (form === 'few') word = few
else if (form === 'many') word = many
return withCount?`${formatNumber(n)} ${word}` :word}
const fill = (template,params) => {if (!params||typeof params !== 'object') return String(template)
return String(template).replace(/\{(\w+)(?::([^}]+))?\}/g,(match,name,spec) => {if (!(name in params)) return match
const val = params[name]
if (!spec) return String(val)
if (spec === 'number') return formatNumber(val)
if (spec === 'compact') return formatCompactNumber(val)
if (spec === 'tokens') return formatTokens(val)
if (spec === 'tokens:compact') return formatTokens(val,true)
if (spec === 'reltime') return formatRelativeTime(val)
if (spec === 'currency') return formatCurrency(val,params.currency||'RUB')
if (spec === 'date') return formatDate(val)
if (spec.startsWith('date:')) return formatDate(val,spec.slice(5))
if (spec.startsWith('plural:')){const parts = spec.slice(7).split(',')
return plural(val,parts)}
if (INFLECT_CASES.has(spec)) return inflect(String(val),spec)
return String(val)})}
const stemRussian = (word) => {if (!word||typeof word !== 'string') return ''
let w = word.toLowerCase().trim()
if (w.length < 4) return w
w = w.replace(/(?:вшись|вши|ившись|ивши|ывшись|ывши|ив|ыв)$/,'')
w = w.replace(/(?:ся|сь)$/,'')
w = w.replace(/(?:ее|ие|ые|ое|ими|ыми|ей|ий|ый|ой|ем|им|ым|ом|его|ого|ему|ому|их|ых|ую|юю|ая|яя|ою|ею)$/,'')
w = w.replace(/(?:ила|ыла|ена|ейте|уйте|ите|или|ыли|ей|уй|ил|ыл|им|ым|ен|ило|ыло|ено|ят|ует|уют|ит|ыт|ены|ить|ыть|ишь|ую|ю)$/,'')
w = w.replace(/(?:ами|ями|иями|ией|иям|ием|ах|ях|иях|ев|ов|ие|ье|ей|ой|ий|ям|ем|ам|ом|а|е|и|о|у|ы|ь|ю|я)$/,'')
return w.length >= 2?w :word.toLowerCase()}
const EN_RU_KEYS = {'q':'й','w':'ц','e':'у','r':'к','t':'е','y':'н','u':'г','i':'ш','o':'щ','p':'з','[':'х',']':'ъ','a':'ф','s':'ы','d':'в','f':'а','g':'п','h':'р','j':'о','k':'л','l':'д',';':'ж',"'":'э','z':'я','x':'ч','c':'с','v':'м','b':'и','n':'т','m':'ь',',':'б','.':'ю'}
const translitEnToRu = (str) => str.toLowerCase().split('').map((c) => EN_RU_KEYS[c]||c).join('')
const fuzzyMatchRu = (query,target) => {if (!query||!target) return 0
const q = query.toLowerCase().trim()
const t = target.toLowerCase().trim()
if (t === q) return 100
if (t.includes(q)) return 90
if (t.includes(translitEnToRu(q))) return 85
const qStems = q.split(/\s+/).map(stemRussian).filter(Boolean)
const tStems = t.split(/\s+/).map(stemRussian).filter(Boolean)
let matched = 0
for (const qs of qStems){if (tStems.some((ts) => ts.startsWith(qs)||qs.startsWith(ts))) matched++;}
if (matched === qStems.length&&qStems.length > 0) return 80
if (matched > 0) return 50
return 0}
const typoQuotes = (text) => text.replace(/"([^"\n]{1,200})"/g, '«$1»').replace(/[“„]([^“”\n]{1,200})[”"]/g,'«$1»').replace(/[『「]([^』」\n]{1,200})[』」]/g,'«$1»')
const typoDash = (text) => text.replace(/(^|[\s(\[«])--(?=\s|$)/g,'$1—').replace(/(?<=[\p{L}\p{N}»\)]) - (?=[\p{L}\p{N}«\(])/gu,' — ')
const typoPunct = (text) => text.replace(/\s+([,.:;!?])(?=\s|$)/g,'$1')
const TYPO_SHORT = new Set(['в','с','к','о','у','а','и','но','не','ни','на','по','до','из','за','от','об'])
const typoNbsp = (text) => text.replace(/(^|[\s(\[«])([а-яё]{1,2})(\s+)/g,(match,lead,word) => (TYPO_SHORT.has(word)?lead+word+' ' :match)).replace(/(\d) ([а-яё]{1,24})(?![а-яё])/giu,'$1 $2').replace(/(\d) ([%°₽$€£]|кб|КБ|МБ|ГБ)(?=\s|$)/giu,'$1 $2')
const YO_EDGE_L = '(?<![а-яёА-ЯЁ])'
const YO_EDGE_R = '(?![а-яёА-ЯЁ])'
const yoCase = (src,repl) => {if (src === src.toUpperCase()&&src !== src.toLowerCase()) return repl.toUpperCase()
if (src[0] === src[0].toUpperCase()) return repl[0].toUpperCase()+repl.slice(1)
return repl}
const makeTypoYo = (pairs) => {const list = typeof pairs === 'string'?pairs.split('|').filter(Boolean).map((s) => s.split(':')) :(pairs||[])
const compiled = list.map((p) => [new RegExp(YO_EDGE_L+p[0]+YO_EDGE_R,'gi'),p[1]])
return (text) => {for (const [re,repl] of compiled) text = text.replace(re,(match) => yoCase(match,repl))
return text}}
const STYLE_PRESETS = Object.freeze({default:Object.freeze({}),'tech-en':Object.freeze({'Рабочая область':'Workspace','Субагент':'Subagent','Промпт':'Prompt','Инструмент':'Tool',}),informal:Object.freeze({'Попробуйте ещё раз':'Попробуй ещё раз','Убедитесь, что':'Проверь, что',}),})
function applyStylePreset(text,preset = 'default'){if (typeof text !== 'string') return text
const map = STYLE_PRESETS[preset]
if (!map) return text
let out = text
for (const [from,to] of Object.entries(map)){if (out.includes(from)) out = out.replaceAll(from,to)}
return out}
const LAYOUT_LAT_TO_CYR = {...EN_RU_KEYS,'/':'.','`':'ё'}
const LAYOUT_CYR_TO_LAT = (() => {const out = {}
for (const k in LAYOUT_LAT_TO_CYR) out[LAYOUT_LAT_TO_CYR[k]] = k
return out})()
const translit = (word,map) => {let out = ''
for (const ch of word.toLowerCase()) out += map[ch] !== undefined?map[ch] :ch
return out}
const makeLayout = (freq,localDict = new Set()) => {const ruWordFraction = (text) => {const words = text.toLowerCase().split(/[^а-яё]+/).filter(Boolean)
if (!words.length) return 0
return words.filter((w) => freq.has(w)||localDict.has(w)).length / words.length}
const candidate = (value,direction) => {if (direction === 'lat2cyr'){const converted = translit(value,LAYOUT_LAT_TO_CYR)
if (!/[а-яё]{2}/.test(converted)) return null
if (ruWordFraction(converted) < 0.7) return null
return {converted}}
const converted = translit(value,LAYOUT_CYR_TO_LAT)
return converted.startsWith('/')?{converted} :null}
const learnWords = (text) => {for (const w of text.toLowerCase().split(/[^а-яё]+/).filter(Boolean)){if (w.length >= 3) localDict.add(w)}}
return {ruWordFraction,candidate,learnWords,localDict}}
const SHORT_WORDS_RE = /(^|[\s(«])([вВнНсСпПоОкКуУиИаА]|из|от|до|за|по|со|во|ко|об|на|под|над|при|про|без|для|не|ни|но)()/g
const formatInputLive = (text) => {if (!text||typeof text !== 'string') return text
const parts = text.split(/(```[\s\S]*?```|`[^`\n]*`)/g)
for (let i = 0;i < parts.length;i += 2){let s = parts[i]
if (!s) continue
const lq = [],cf = []
s = s.replace(/"([^"\n]*[a-zA-Z][^"\n]*)"/g,(m) => `\x01L${lq.push(m) - 1}\x01`)
s = s.replace(/(^|\s)(--[a-zA-Z0-9_\u0400-\u04FF-]+)/g,(m,p1,p2) => `${p1}\x01C${cf.push(p2) - 1}\x01`)
s = s.replace(/(^|\s)(--)(?=\s|$)/g,(m,p1,p2) => /[a-zA-Z]/.test(text)?`${p1}\x01C${cf.push(p2) - 1}\x01` :m)
s = s.replace(/--/g,'—')
s = s.replace(/(^|[\s([{-])"/g, '$1«').replace(/"/g,'»')
s = s.replace(SHORT_WORDS_RE,'$1$2\u00A0')
s = s.replace(/\x01C(\d+)\x01/g,(_,j) => cf[+j]).replace(/\x01L(\d+)\x01/g,(_,j) => lq[+j])
parts[i] = s}
return parts.join('')}
const RUSSIAN_SLASH_ALIASES = {'/цель':'/goal','/справка':'/help','/задача':'/task','/контекст':'/context','/сжать':'/compact','/план':'/plan','/экспорт':'/export','/отзыв':'/feedback','/разрешение':'/permission','/разрешения':'/permission','/память':'/memory','/помощь':'/help','/очистить':'/clear','/сессия':'/session','/модель':'/model'}
const expandSlashAlias = (input) => {if (!input||typeof input !== 'string'||!input.startsWith('/')) return input
const match = input.match(/^(\s*\/[^\s]+)(.*)$/)
if (!match) return input
const [,cmd,rest] = match
const lowerCmd = cmd.trim().toLowerCase()
if (RUSSIAN_SLASH_ALIASES[lowerCmd]){return RUSSIAN_SLASH_ALIASES[lowerCmd]+rest}
return input}
const PHONETIC_LAT_TO_CYR = [['shch','щ'],['yo','ё'],['zh','ж'],['ch','ч'],['sh','ш'],['yu','ю'],['ya','я'],['ts','ц'],['a','а'],['b','б'],['v','в'],['g','г'],['d','д'],['e','е'],['z','з'],['i','и'],['j','й'],['k','к'],['l','л'],['m','м'],['n','н'],['o','о'],['p','п'],['r','р'],['s','с'],['t','т'],['u','у'],['f','ф'],['h','х'],['c','ц'],['y','ы'],['x','кс']]
const PHONETIC_CYR_TO_LAT = [['щ','shch'],['ё','yo'],['ж','zh'],['ч','ch'],['ш','sh'],['ю','yu'],['я','ya'],['ц','ts'],['а','a'],['б','b'],['в','v'],['г','g'],['д','d'],['е','e'],['з','z'],['и','i'],['й','j'],['к','k'],['л','l'],['м','m'],['н','n'],['о','o'],['п','p'],['р','r'],['с','s'],['т','t'],['у','u'],['ф','f'],['х','h'],['ы','y'],['э','e'],['ъ',''],['ь','']]
const detectInputLayout = (text) => {if (!text||typeof text !== 'string') return null
const clean = text.replace(/`[^`]*`/g, '').replace(/https?:\/\/\S+/g, '')
let cyr = 0
let lat = 0
for (const ch of clean){const code = ch.charCodeAt(0)
if ((code >= 0x0400&&code <= 0x04FF)||code === 0x0500) cyr++;else if ((code >= 0x41&&code <= 0x5A)||(code >= 0x61&&code <= 0x7A)) lat++;}
if (cyr > lat&&cyr >= 2) return 'RU'
if (lat > cyr&&lat >= 2) return 'EN'
return null}
const isComposerInput = (el) => {if (!el||typeof el.closest !== 'function') return false
if (el.closest('.settings, [role="dialog"], dialog, header, nav, [role="search"], .monaco-editor, .cm-editor, [data-russian-lang-inspector], .rl-card, .rl-settings, .rl-section-card, .search-box, .filter-box')){return false}
if (el.tagName === 'INPUT'){if (!el.closest('[data-composer-input], [data-composer], .chat-composer, [data-element="chat-composer"]')){return false}}
if (el.closest('[data-composer-input], [data-composer], [data-lexical-editor="true"], .composer, .chat-composer, form[data-chat-composer], .conversation-footer, [data-element="chat-composer"], [data-role="composer"]')){return true}
if (el.getAttribute&&el.getAttribute('contenteditable') === 'true'&&(el.getAttribute('role') === 'textbox'||el.closest('[data-lexical-editor="true"]'))){return true}
if (el.tagName === 'TEXTAREA'&&el.closest('.chat, .conversation, [data-conversation], main, [role="main"]')){return true}
return false}
const phoneticTranslit = (text,direction = 'lat2cyr') => {if (!text||typeof text !== 'string') return text
let res = text
const pairs = direction === 'lat2cyr'?PHONETIC_LAT_TO_CYR :PHONETIC_CYR_TO_LAT
for (const [from,to] of pairs){const fromUpper = from.toUpperCase()
const fromTitle = from[0].toUpperCase()+from.slice(1)
const toUpper = to.toUpperCase()
const toTitle = to[0]?to[0].toUpperCase()+to.slice(1) :''
if (from.length > 1){res = res.replaceAll(fromUpper,toUpper)
res = res.replaceAll(fromTitle,toTitle)}
res = res.replaceAll(from,to)
if (from.length === 1){res = res.replaceAll(fromUpper,toUpper)}}
return res}
const ERROR_MAP = {}
const fromMap = (key,rawMsg) => ({code:String(key),title:ERROR_MAP[key].title,message:ERROR_MAP[key].message,hint:ERROR_MAP[key].hint,raw:rawMsg})
const humanizeError = (err) => {if (!err) return null
const rawMsg = typeof err === 'string'?err :(err.message||String(err))
const code = err.code||(rawMsg.match(/\b(E[A-Z]{2,20})\b/)||[])[1]
const status = err.status||err.statusCode||(err.response&&err.response.status)||(rawMsg.match(/\b([45]\d{2})\b/)||[])[1]
const lookupKey = code||status
if (lookupKey&&ERROR_MAP[lookupKey]) return fromMap(lookupKey,rawMsg)
if (/rate limit|too many requests/i.test(rawMsg)) return fromMap(429,rawMsg)
if (/unauthorized|invalid token|invalid api key/i.test(rawMsg)) return fromMap(401,rawMsg)
if (/failed to fetch|network\s*error|load\s*failed|net::err_/i.test(rawMsg)) return fromMap('FETCH_FAILED',rawMsg)
if (/cors|cross-origin/i.test(rawMsg)) return fromMap('CORS_ERROR',rawMsg)
if (/websocket.*(?:closed|failed)/i.test(rawMsg)) return fromMap('WS_CLOSED',rawMsg)
if (/insufficient_quota|quota\s*exceeded/i.test(rawMsg)) return fromMap('QUOTA_EXCEEDED',rawMsg)
if (/context.*(?:exceeded|overflow|length)/i.test(rawMsg)) return fromMap('CONTEXT_OVERFLOW',rawMsg)
if (/model.*not.*found|model.*does not exist/i.test(rawMsg)) return fromMap('MODEL_NOT_FOUND',rawMsg)
return {code:'UNKNOWN',title:'Ошибка операции',message:rawMsg,hint:'Проверьте параметры операции и логи.',raw:rawMsg}}
const formatErrorToast = (err) => {const h = humanizeError(err)
if (!h) return null
return {type:'error',title:h.title,description:h.message+(h.hint?' '+h.hint :'')}}
const extractPlaceholders = (text) => {if (!text||typeof text !== 'string') return []
const found = []
const braceMatches = text.match(/\{[a-zA-Z0-9_.-]+\}/g)
if (braceMatches) found.push(...braceMatches)
const printfMatches = text.match(/%(?:\d+\$)?[sdif]/g)
if (printfMatches) found.push(...printfMatches)
return [...new Set(found)]}
const validatePlaceholders = (orig,trans) => {const origPlaceholders = extractPlaceholders(orig)
if (!origPlaceholders.length){return {valid:true,missing:[],extra:[],error:null}}
const transPlaceholders = new Set(extractPlaceholders(trans))
const missing = origPlaceholders.filter((ph) => !transPlaceholders.has(ph))
const origSet = new Set(origPlaceholders)
const extra = [...transPlaceholders].filter((ph) => !origSet.has(ph))
return {valid:missing.length === 0,missing,extra,error:missing.length > 0?`Отсутствуют обязательные плейсхолдеры: ${missing.join(', ')}` :null}}
const SYSTEM_PROMPT_PRESETS = {technical_expert: {id: 'technical_expert',label: 'Технический эксперт',desc: 'Точная терминология, чистый код и русские комментарии',text: 'Отвечай пользователю на русском языке. Используй точную инженерную терминологию, пиши чистый код и русские комментарии.'},tech_writer: {id: 'tech_writer',label: 'Технический писатель',desc: 'Структурированные тексты, Markdown и выверенная типографика',text: 'Отвечай пользователю на русском языке. Оформляй документацию в Markdown, строго соблюдай правила русской типографики («ёлочки», тире, «ё»).'},concise: {id: 'concise',label: 'Лаконичный режим',desc: 'Краткие ёмкие ответы без вводных слов и воды',text: 'Отвечай пользователю на русском языке максимально кратко и ёмко. Без вводных слов и воды, сразу код или решение.'},code_reviewer: {id: 'code_reviewer',label: 'Код-ревьюер',desc: 'Поиск багов, безопасность и архитектурный аудит',text: 'Анализируй код и отвечай на русском языке. Ищи уязвимости, граничные случаи и нарушения контрактов, предлагая исправления.'},architect: {id: 'architect',label: 'Системный архитектор',desc: 'Контракты API/CLI, модульность и надёжность',text: 'Отвечай на русском языке как архитектор. Проектируй модульные системы, чёткие контракты API/CLI и надёжные решения без лишней сложности.'},tutor: {id: 'tutor',label: 'Наставник (ментор)',desc: 'Понятные объяснения сложных концепций и пошаговый разбор',text: 'Отвечай на русском языке как наставник. Объясняй сложные темы простыми словами, наглядными аналогиями и пошаговыми примерами.'}}
const exportSessionToMarkdown = (session,options = {}) => {if (!session) return ''
const {includeToolCalls = true,includeTimestamps = true,title:customTitle,footer:customFooter} = options
const title = customTitle||session.title||session.name||'Диалог DSH'
const date = session.createdAt?new Date(session.createdAt) :new Date()
const dateStr = includeTimestamps?new Intl.DateTimeFormat('ru-RU',{dateStyle:'full',timeStyle:'medium'}).format(date) :null
const messages = Array.isArray(session.messages)?session.messages :[]
let md = `# 💬 ${title}\n\n`
if (dateStr) md += `> **Дата экспорта:** ${dateStr}\n`
if (session.model) md += `> **Модель:** \`${session.model}\`\n`
if (session.workspace) md += `> **Рабочая область:** \`${session.workspace}\`\n`
md += `> **Всего сообщений:** ${messages.length}\n\n---\n\n`
for (let idx = 0;idx < messages.length;idx++){const msg = messages[idx]
const role = msg.role||'unknown'
const roleName = role === 'user'?'👤 Пользователь' :role === 'assistant'?'🤖 Ассистент' :role === 'system'?'⚙️ Система' :`🔧 Инструмент (${role})`
md += `### ${roleName}\n\n`
if (msg.content){md += `${msg.content}\n\n`}
if (includeToolCalls&&Array.isArray(msg.toolCalls)&&msg.toolCalls.length){md += `*Вызовы инструментов:*\n`
for (const tc of msg.toolCalls){md += `- **${tc.name || 'tool'}**: \`${JSON.stringify(tc.arguments || {})}\`\n`}
md += `\n`}
md += `---\n\n`}
const footer = customFooter !== undefined?customFooter :`*Сгенерировано с помощью [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) и @goodandready/dsh-russian-lang*\n`
if (footer) md += footer
return md}
const findTranslationKey = (text,dicts = {},overrides = {},zhRu = {},domEn = {},options = {}) => {if (!text||typeof text !== 'string') return null
const trimmed = text.trim()
if (!trimmed) return null
if (overrides&&typeof overrides === 'object'){if (overrides[trimmed] !== undefined){return {key:trimmed,value:overrides[trimmed],source:'override'}}
for (const [k,v] of Object.entries(overrides)){if (v === text||(typeof v === 'string'&&v.trim() === trimmed)){return {key:k,value:v,source:'override'}}}}
if (dicts&&typeof dicts === 'object'){for (const [ns,map] of Object.entries(dicts)){if (!map||typeof map !== 'object') continue
if (map[trimmed] !== undefined){return {ns,key:trimmed,value:map[trimmed],source:'dictionary'}}
for (const [k,v] of Object.entries(map)){if (v === text||(typeof v === 'string'&&v.trim() === trimmed)){return {ns,key:k,value:v,source:'dictionary'}}}}}
if (zhRu&&typeof zhRu === 'object'){for (const [zh,ru] of Object.entries(zhRu)){if (ru === text||(typeof ru === 'string'&&ru.trim() === trimmed)){return {zh,key:zh,value:ru,source:'dom_zh'}}}
if (zhRu[trimmed] !== undefined){return {zh:trimmed,key:trimmed,value:zhRu[trimmed],source:'dom_zh_original'}}}
if (domEn&&typeof domEn === 'object'){for (const [en,ru] of Object.entries(domEn)){if (ru === text||(typeof ru === 'string'&&ru.trim() === trimmed)){return {en,key:en,value:ru,source:'dom_en'}}}
if (domEn[trimmed] !== undefined){return {en:trimmed,key:trimmed,value:domEn[trimmed],source:'dom_en_original'}}}
if (options&&options.detectUntranslated){const hasRu = /[а-яё]/i.test(trimmed)
const hasZh = /[㐀-鿿豈-﫿]/.test(trimmed)
const hasEn = /[a-z]/i.test(trimmed)
if (!hasRu&&hasZh){return {key:trimmed,value:trimmed,source:'untranslated_zh'}}
if (!hasRu&&hasEn){return {key:trimmed,value:trimmed,source:'untranslated_en'}}}
return null}
const bilingualCommandMatch = (query,command,options = {}) => {if (!query||!command) return {matched:false,score:0}
const q = String(query).trim().toLowerCase()
if (!q) return {matched:false,score:0}
const cmdObj = typeof command === 'string'?{title:command} :command
const candidates = [cmdObj.title,cmdObj.label,cmdObj.name,cmdObj.originalTitle,cmdObj.enTitle,cmdObj.id,cmdObj.description,cmdObj.category,...(Array.isArray(cmdObj.keywords)?cmdObj.keywords :[])].filter((c) => typeof c === 'string'&&c.trim())
if (!candidates.length) return {matched:false,score:0}
const queryVariants = [{text:q,kind:'direct'}]
const lat2cyr = translit(q,LAYOUT_LAT_TO_CYR)
if (lat2cyr !== q) queryVariants.push({text:lat2cyr,kind:'layout'})
const cyr2lat = translit(q,LAYOUT_CYR_TO_LAT)
if (cyr2lat !== q) queryVariants.push({text:cyr2lat,kind:'layout'})
const phonLat2Cyr = phoneticTranslit(q,'lat2cyr')
if (phonLat2Cyr&&phonLat2Cyr !== q&&phonLat2Cyr !== lat2cyr){queryVariants.push({text:phonLat2Cyr,kind:'phonetic'})}
const phonCyr2Lat = phoneticTranslit(q,'cyr2lat')
if (phonCyr2Lat&&phonCyr2Lat !== q&&phonCyr2Lat !== cyr2lat){queryVariants.push({text:phonCyr2Lat,kind:'phonetic'})}
let bestScore = 0
let bestVariant = null
let bestCandidate = null
for (const variant of queryVariants){for (const cand of candidates){const score = fuzzyMatchRu(variant.text,cand)
if (score > bestScore){bestScore = score
bestVariant = variant
bestCandidate = cand}}}
const threshold = options.threshold??50
return {matched:bestScore >= threshold,score:bestScore,matchedText:bestCandidate,variant:bestVariant?bestVariant.text :q,kind:bestVariant?bestVariant.kind :'none'}}
const filterCommands = (query,commands = [],options = {}) => {if (!Array.isArray(commands)) return []
if (!query||!String(query).trim()) return commands
const results = []
for (const cmd of commands){const res = bilingualCommandMatch(query,cmd,options)
if (res.matched){results.push({item:cmd,...res})}}
return results.sort((a,b) => b.score - a.score).map((r) => r.item)}
const domToMarkdown = (root) => {if (!root) return ''
const collapseInline = (str) => String(str||'').replace(/[ \t\r\n]+/g,' ')
const cleanCell = (str) => collapseInline(str).trim().replace(/\|/g,'\\|')
const isReasoningEl = (el) => {if (!el||el.nodeType !== 1) return false
const tag = String(el.tagName||'').toLowerCase()
if (tag === 'details') return true
const cls = String(el.className||'').toLowerCase()
if (cls.includes('reason')||cls.includes('thinking')||cls.includes('thought')) return true
if (typeof el.getAttribute === 'function'&&(el.hasAttribute('data-reasoning')||el.getAttribute('data-block-type') === 'reasoning')) return true
return false}
const isIgnoredEl = (el) => {if (!el||el.nodeType !== 1) return false
const tag = String(el.tagName||'').toLowerCase()
if (tag === 'button'||tag === 'svg'||tag === 'script'||tag === 'style'||tag === 'noscript') return true
const cls = String(el.className||'')
if (/(?:^|\s)(?:rl-turn-translation)(?:\s|$)/.test(cls)) return true
if (/actions|copy-btn|copybutton/i.test(cls)) return true
if (typeof el.hasAttribute === 'function'&&el.hasAttribute('data-turn-tail')) return true
return false}
const detectLang = (codeEl,preEl) => {for (const el of [codeEl,preEl]){if (!el) continue
const cls = String(el.className||'')
const m = cls.match(/(?:language-|lang-)([a-zA-Z0-9_+#.-]+)/i)
if (m) return m[1].toLowerCase()
if (typeof el.getAttribute === 'function'){const dl = el.getAttribute('data-language')||el.getAttribute('data-lang')
if (dl) return String(dl).trim().toLowerCase()}}
return ''}
const serializeChildren = (node,ctx) => {let out = ''
const kids = node.childNodes||[]
for (let i = 0;i < kids.length;i++){out += walk(kids[i],ctx)}
return out}
const serializeTable = (tableEl) => {const rows = []
const trList = typeof tableEl.querySelectorAll === 'function'?Array.from(tableEl.querySelectorAll('tr')) :[]
for (const tr of trList){const cells = Array.from(tr.children||[]).filter((c) => {const t = String(c.tagName||'').toLowerCase()
return t === 'th'||t === 'td'})
if (cells.length === 0) continue
rows.push(cells.map((c) => cleanCell(serializeChildren(c,{listDepth:0,inPre:false}))))}
if (rows.length === 0) return ''
const colCount = Math.max(...rows.map((r) => r.length))
const norm = rows.map((r) => {const copy = r.slice()
while (copy.length < colCount) copy.push('')
return '| '+copy.join(' | ')+' |'})
const sep = '| '+Array(colCount).fill('---').join(' | ')+' |'
const lines = [norm[0],sep,...norm.slice(1)]
return '\n\n'+lines.join('\n')+'\n\n'}
const serializeList = (listEl,ordered,ctx) => {const depth = ctx.listDepth||0
const indent = '  '.repeat(depth)
const items = Array.from(listEl.children||[]).filter((c) => String(c.tagName||'').toLowerCase() === 'li')
if (items.length === 0) return ''
const lines = []
let num = Number(typeof listEl.getAttribute === 'function'?listEl.getAttribute('start') :1)||1
for (const li of items){const marker = ordered?`${num++}. ` :'- '
const raw = serializeChildren(li,{listDepth:depth+1,inPre:false}).replace(/^\n+|\n+$/g,'')
const subLines = raw.split('\n')
const firstLine = (subLines[0]||'').trim()
const restLines = subLines.slice(1).map((l) => (l.trim()?indent+'  '+l.trimStart() :''))
lines.push(indent+marker+firstLine+(restLines.length?'\n'+restLines.join('\n') :''))}
const prefix = depth === 0?'\n\n' :'\n'
const suffix = depth === 0?'\n\n' :''
return prefix+lines.join('\n')+suffix}
const walk = (node,ctx) => {if (!node) return ''
if (node.nodeType === 3){const val = String(node.nodeValue||'')
return ctx.inPre?val :collapseInline(val)}
if (node.nodeType !== 1) return ''
if (isIgnoredEl(node)) return ''
const tag = String(node.tagName||'').toLowerCase()
if (tag === 'br') return ctx.inPre?'\n' :'  \n'
if (tag === 'hr') return '\n\n---\n\n'
if (/^h[1-6]$/.test(tag)){const level = Number(tag[1])
const text = collapseInline(serializeChildren(node,ctx)).trim()
return text?`\n\n${'#'.repeat(level)} ${text}\n\n` :''}
if (tag === 'pre'){const codeEl = typeof node.querySelector === 'function'?node.querySelector('code') :null
const lang = detectLang(codeEl,node)
const target = codeEl||node
const rawCode = String(target.textContent||'').replace(/^\n|\n$/g,'')
const fence = rawCode.includes('```')?'~~~~' :'```'
return `\n\n${fence}${lang}\n${rawCode}\n${fence}\n\n`}
if (tag === 'code'){const raw = String(node.textContent||'')
if (!raw) return ''
const ticks = raw.includes('`')?'``' :'`'
return `${ticks}${raw}${ticks}`}
if (tag === 'strong'||tag === 'b'){const inner = serializeChildren(node,ctx).trim()
return inner?`**${inner}**` :''}
if (tag === 'em'||tag === 'i'){const inner = serializeChildren(node,ctx).trim()
return inner?`*${inner}*` :''}
if (tag === 'del'||tag === 's'||tag === 'strike'){const inner = serializeChildren(node,ctx).trim()
return inner?`~~${inner}~~` :''}
if (tag === 'a'){const inner = serializeChildren(node,ctx).trim()
const href = typeof node.getAttribute === 'function'?(node.getAttribute('href')||'') :''
if (!href) return inner
return `[${inner || href}](${href})`}
if (tag === 'img'){const alt = typeof node.getAttribute === 'function'?(node.getAttribute('alt')||'') :''
const src = typeof node.getAttribute === 'function'?(node.getAttribute('src')||'') :''
return src?`![${alt}](${src})` :alt}
if (tag === 'table') return serializeTable(node)
if (tag === 'ul') return serializeList(node,false,ctx)
if (tag === 'ol') return serializeList(node,true,ctx)
if (tag === 'blockquote'){const inner = serializeChildren(node,ctx).trim()
if (!inner) return ''
const quoted = inner.split('\n').map((l) => (l.trim()?`> ${l}` :'>')).join('\n')
return `\n\n${quoted}\n\n`}
if (isReasoningEl(node)){let summaryText = 'Рассуждения'
let bodyParts = []
const kids = Array.from(node.childNodes||[])
for (const child of kids){if (child.nodeType === 1&&String(child.tagName||'').toLowerCase() === 'summary'){const s = collapseInline(child.textContent||'').trim()
if (s) summaryText = s
continue}
const rendered = walk(child,ctx).trim()
if (rendered) bodyParts.push(rendered)}
let bodyText = bodyParts.join('\n\n').trim()
if (!bodyText){const full = String(node.textContent||'').trim()
if (full&&full !== summaryText){bodyText = full.startsWith(summaryText)?full.slice(summaryText.length).trim() :full}}
if (!bodyText) return `\n\n> **${summaryText}**\n\n`
const quotedBody = bodyText.split('\n').map((l) => (l.trim()?`> ${l}` :'>')).join('\n')
return `\n\n> **${summaryText}:**\n${quotedBody}\n\n`}
if (tag === 'p'||tag === 'div'||tag === 'section'||tag === 'article'||tag === 'header'||tag === 'footer'){const inner = serializeChildren(node,ctx).trim()
return inner?`\n\n${inner}\n\n` :''}
return serializeChildren(node,ctx)}
const rawOut = walk(root,{listDepth:0,inPre:false})
return rawOut.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
const rewriteRussianSlashCommand = (line) => {if (typeof line !== 'string') return line
const match = line.match(/^(\s*)\/([а-яёА-ЯЁ0-9_-]+)([\s\S]*)$/)
if (!match) return line
const [,leading,cmd,rest] = match
const key = '/'+cmd.toLowerCase()
const target = ({'/цель':'/goal','/план':'/plan','/память':'/memory','/контекст':'/context','/сжать':'/compact','/справка':'/help','/помощь':'/help','/статус':'/status','/очистить':'/clear','/модель':'/model','/сброс':'/reset','/экспорт':'/export','/история':'/history','/навык':'/skill','/поиск':'/search','/инструменты':'/tools','/выход':'/exit'}[key])||(typeof RUSSIAN_SLASH_ALIASES === 'object'&&RUSSIAN_SLASH_ALIASES[key])
if (!target) return line
if (rest&&!/^\s/.test(rest)) return line
return `${leading}${target}${rest}`}
function buildReportIssuePayload({namespace,key,en = '',ru = '',dshVersion = '',pluginVersion = ''} = {}){return {namespace,key,en,suggestedRu:ru,dshVersion,pluginVersion}}
function buildReportIssueUrl(payload,repo = 'GooDAnDReaDY/dsh-russian-lang'){const title = `[i18n] ${payload.namespace || 'ui'}.${payload.key || 'untranslated'}`
const body = '```json\n'+JSON.stringify(payload,null,2)+'\n```'
return `https://github.com/${repo}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`}
function isStreamingNode(node){if (!node) return false
const el = node.nodeType === 1?node :node.parentElement
if (!el||typeof el.closest !== 'function') return false
return Boolean(el.closest('[data-stream], [data-streaming], [data-chat-flow], [data-conversation-scroll], pre, code, .chat-message, .markdown-body'))}
class DomMutationMultiplexer {constructor(rootTarget = null,options = {}){this.logger = options.logger||null
this.rootTarget = rootTarget
this.options = options
this.subscribers = new Map()
this.observer = null
this.queuedRecords = []
this.queuedNodes = []
this.rafId = null
this._schedule = options.schedule||(typeof requestAnimationFrame === 'function'?((cb) => requestAnimationFrame(cb)) :((cb) => setTimeout(cb,16)))
this._cancel = options.cancel||(typeof cancelAnimationFrame === 'function'?((id) => cancelAnimationFrame(id)) :((id) => clearTimeout(id)))
this._MoClass = options.MutationObserverClass||(typeof MutationObserver !== 'undefined'?MutationObserver :null)
this._onMutation = this._onMutation.bind(this)
this._flush = this._flush.bind(this)}
subscribe(id,callback,opts = {}){this.subscribers.set(id,{callback,options:opts})
this._ensureObserver()
return () => this.unsubscribe(id)}
unsubscribe(id){this.subscribers.delete(id)
if (this.subscribers.size === 0){this.disconnect()}}
get subscriberCount(){return this.subscribers.size}
get isObserving(){return this.observer !== null}
_resolveTarget(){if (typeof this.rootTarget === 'function'){try {return this.rootTarget()} catch {return null}}
if (this.rootTarget) return this.rootTarget
if (typeof document !== 'undefined'&&document.body) return document.body
return null}
_ensureObserver(){if (this.observer||this.subscribers.size === 0) return
const target = this._resolveTarget()
if (!target||!this._MoClass) return
try {this.observer = new this._MoClass(this._onMutation)
this.observer.observe(target, { childList: true, subtree: true })} catch {this.observer = null}}
_onMutation(records){if (this.subscribers.size === 0) return
for (let i = 0;i < records.length;i++){const rec = records[i]
this.queuedRecords.push(rec)
if (rec.addedNodes&&rec.addedNodes.length > 0){for (let j = 0;j < rec.addedNodes.length;j++){this.queuedNodes.push(rec.addedNodes[j])}}}
if (this.rafId === null){this.rafId = this._schedule(this._flush)}}
_flush(){this.rafId = null
if (this.queuedRecords.length === 0&&this.queuedNodes.length === 0) return
const records = this.queuedRecords
const allNodes = this.queuedNodes
this.queuedRecords = []
this.queuedNodes = []
let filteredNodes = null
for (const [,sub] of this.subscribers){try {if (sub.options.skipStreaming){if (!filteredNodes){filteredNodes = allNodes.filter((node) => !isStreamingNode(node))}
if (filteredNodes.length > 0){sub.callback(filteredNodes,records)}}else{sub.callback(allNodes,records)}} catch (err){this.logger?.warn?.('[dsh-russian-lang] DomMutationMultiplexer handler error:',err)}}}
flushSync(){if (this.rafId !== null){this._cancel(this.rafId)
this.rafId = null}
this._flush()}
disconnect(){if (this.observer){try {this.observer.disconnect()} catch (err){globalThis.console?.debug?.('[dsh-russian-lang] dom-multiplexer disconnect:',err)}
this.observer = null}
if (this.rafId !== null){this._cancel(this.rafId)
this.rafId = null}
this.queuedRecords = []
this.queuedNodes = []}}
function createDomMutationMultiplexer(rootTarget = null,options = {}){return new DomMutationMultiplexer(rootTarget,options)}
const TRANSLATABLE_ATTRS = Object.freeze(['aria-label','aria-description','title','placeholder',])
const NO_TRANSLATE_SELECTORS = Object.freeze(['code','pre','.monaco-editor','.monaco-diff-editor','.cm-editor','.CodeMirror','.xterm','[data-no-translate]','[data-no-translation]','.no-translate','[data-code-viewer]','[data-worktree-branch]','[data-git-hash]','[data-file-path]','[data-terminal]',])
function isNonTranslatableText(str){if (typeof str !== 'string') return true
const s = str.trim()
if (!s) return true
if (/^[0-9a-f]{7,40}$/i.test(s)) return true
if (/^(?:[A-Za-z]:\\|\/)[\w.\-/\\]+$/.test(s)) return true
if (/^(?:feat|fix|chore|refactor|docs|test)\/[\w.-]+$/i.test(s)) return true
return false}
const XRAY_SOURCES = Object.freeze(['ru','fallback-en','user-override'])
const XRAY_HOTKEY = 'Alt+Shift+L'
function formatXrayTooltip({source = 'ru',ns = '',key = ''} = {}){const label = source === 'user-override'?'Пользовательский оверрайд' :source === 'fallback-en'?'Fallback (EN)' :'Словарь RU'
return ns&&key?`${label}: ${ns}.${key}` :label}
function getOrCreateInspectorHost(doc = (typeof document !== 'undefined'?document :null)){if (!doc) return null
let host = doc.getElementById('dsh-ru-inspector-host')
if (!host){host = doc.createElement('div')
host.id = 'dsh-ru-inspector-host'
if (typeof host.setAttribute === 'function') host.setAttribute('data-dsh-ru-version','0.5.3')
if (host.style) host.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:visible;z-index:2147483647;pointer-events:none;'
if (typeof host.attachShadow === 'function'){try {const shadow = host.attachShadow({mode:'open'})
const style = doc.createElement('style')
style.textContent = INSPECTOR_STYLES
if (typeof shadow.appendChild === 'function') shadow.appendChild(style)
if (doc.body?.appendChild) doc.body.appendChild(host)
return shadow} catch {void 0}}
if (doc.body?.appendChild) doc.body.appendChild(host)}
return host.shadowRoot||host}
function createInspectorPillElement(opts = {}){const onToggle = typeof opts.onToggle === 'function'?opts.onToggle :() => {}
const isActive = Boolean(opts.isActive)
const doc = opts.doc||(typeof document !== 'undefined'?document :null)
if (!doc) return {type:'inspector-pill',isActive,title:'Инспектор перевода'}
const pill = doc.createElement('div')
pill.id = 'dsh-ru-inspector-pill'
pill.className = 'rl-inspector-pill'+(isActive?' rl-inspector-pill-active' :'')
pill.innerHTML = '<span>🔍 Инспектор</span><button type="button" class="rl-btn rl-pill-exit" style="padding:2px 8px;font-size:11px;height:22px;">✕ Выйти (Alt+I)</button>'
const exitBtn = pill.querySelector('.rl-pill-exit')
const exitHandler = (e) => {if (e?.preventDefault) e.preventDefault()
if (e?.stopPropagation) e.stopPropagation()
onToggle(false)}
if (exitBtn){if (typeof exitBtn.addEventListener === 'function') exitBtn.addEventListener('click',exitHandler)
else exitBtn.onclick = exitHandler}
return pill}
function createQuickSwitchElement(opts = {}){const cur = opts.currentLang||'ru'
const onToggle = typeof opts.onToggle === 'function'?opts.onToggle :() => {}
const doc = opts.doc||(typeof document !== 'undefined'?document :null)
if (!doc) return {type:'quick-switch',lang:cur,label:cur === 'ru'?'🇷🇺 RU' :'🇬🇧 EN'}
const el = doc.createElement('button')
el.id = 'dsh-ru-quick-switch'
el.className = 'rl-quick-switch'+(cur === 'ru'?' rl-quick-switch-active' :'')
if (typeof el.setAttribute === 'function'){el.setAttribute('type','button')
el.setAttribute('title','Быстрое переключение языка интерфейса (RU/EN)')}
el.textContent = cur === 'ru'?'🇷🇺 RU' :'🇬🇧 EN'
const click = (e) => {if (e?.preventDefault) e.preventDefault()
if (e?.stopPropagation) e.stopPropagation()
const next = (el.textContent||'').includes('RU')?'en' :'ru'
updateQuickSwitchElement(el,next)
onToggle(next)}
if (typeof el.addEventListener === 'function') el.addEventListener('click',click)
else el.onclick = click
return el}
function updateQuickSwitchElement(el,lang){if (!el) return
const isRu = lang === 'ru'
el.textContent = isRu?'🇷🇺 RU' :'🇬🇧 EN'
if (el.classList?.toggle) el.classList.toggle('rl-quick-switch-active',isRu)
else if (el.classList) isRu?el.classList.add('rl-quick-switch-active') :el.classList.remove('rl-quick-switch-active')}
function filterPlugins(plugins = [],query = '',statusFilter = 'all'){const q = String(query).toLowerCase().trim()
return plugins.filter(p => p&&(statusFilter === 'all'||p.status === statusFilter)&&(!q||(p.packageName||'').toLowerCase().includes(q)||(p.namespace||'').toLowerCase().includes(q)||(p.label||'').toLowerCase().includes(q)))}
function getPluginStatusBadge(status){switch (status){case 'full':return {label:'100%',bg:'color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent)',color:'var(--dsw-alias-state-success-primary)',text:'Полный'}
case 'partial':return {label:'Частично',bg:'color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent)',color:'var(--dsw-alias-state-warn-primary)',text:'Частичный'}
case 'headless':return {label:'Серверный',bg:'var(--dsw-alias-bg-layer-3)',color:'var(--dsw-alias-label-secondary)',text:'Без UI'}
case 'unverified':return {label:'Оригинал',bg:'color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent)',color:'var(--dsw-alias-brand-primary)',text:'В процессе'}
default:return {label:'0%',bg:'color-mix(in srgb, var(--dsw-alias-state-error-primary) 15%, transparent)',color:'var(--dsw-alias-state-error-primary)',text:'Отсутствует'}}}
function getDiagnosticsBadges(data = {}){const v = data.version||'0.5.3'
const c = data.coreKeys||6523
const p = data.pluginKeys||24337
const tot = c+p
return [{label:'Версия плагина',value:`v${v}`,type:'primary'},{label:'Словарь ядра',value:`${c.toLocaleString()} ключей`,type:'info'},{label:'Словари плагинов',value:`${p.toLocaleString()} ключей`,type:'info'},{label:'Общее покрытие',value:`100% (${tot.toLocaleString()} ключей)`,type:'success'},{label:'Регистрация локалей',value:'SafeLocaleProxy (Active)',type:'accent'}]}
function getSupportedEngines(opts = {}){const llm = Boolean(opts.llmAvailable)
return [{id:'builtin',name:'Встроенные словари',desc:'Мгновенный статический перевод из локальной базы'},{id:'llm',name:'Нейросеть (ctx.llm)',desc:llm?'Штатная модель DSH (Ollama, DeepSeek)' :'Недоступно (модель не настроена)',disabled:!llm},{id:'custom',name:'Пользовательский каталог',desc:'Словари из ~/.dsh/locales/ru/'}]}
function buildProposalPayload(meta,originalText,proposedText,comment,version){const m = meta||{}
const orig = originalText||m.origText||m.rawText||''
return {isProposal:true,title:`[Предложение] ${m.ns || 'интерфейс'}: ${m.key || orig}`,origText:orig,currentTranslation:m.currentTranslation||orig,proposal:proposedText||'',comment:comment||'',ns:m.ns||'',key:m.key||'',plugin:m.plugin||'',version:version||'0.5.3'}}
function installSlashCommandInterceptor(opts){const doc = (opts&&opts.document)||(typeof document !== 'undefined'?document :null)
const rewrite = (opts&&typeof opts.rewrite === 'function')?opts.rewrite :(s) => s
const getText = (opts&&typeof opts.getText === 'function')?opts.getText :(el) => (!el?'' :(el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'?String(el.value||'') :String(el.textContent||'')))
const setText = (opts&&typeof opts.setText === 'function')?opts.setText :(el,nextVal) => {if (!el) return
if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){const proto = el.tagName === 'TEXTAREA'?globalThis.HTMLTextAreaElement?.prototype :globalThis.HTMLInputElement?.prototype
const setter = proto&&Object.getOwnPropertyDescriptor(proto,'value')?.set
if (setter) setter.call(el,nextVal)
else el.value = nextVal
if (typeof el.setSelectionRange === 'function'){try {el.setSelectionRange(nextVal.length,nextVal.length)} catch (e){void e}}
el.dispatchEvent(new Event('input',{bubbles:true}))} else if (el.isContentEditable||el.getAttribute?.('contenteditable') === 'true'){el.textContent = nextVal
el.dispatchEvent(new Event('input',{bubbles:true}))}}
const isComposer = (opts&&typeof opts.isComposer === 'function')?opts.isComposer :(el) => Boolean(el&&el.nodeType === 1&&(el.tagName === 'TEXTAREA'||(el.getAttribute&&(el.getAttribute('data-composer-input') !== null||el.getAttribute('role') === 'textbox'||el.getAttribute('contenteditable') === 'true'))))
if (!doc||typeof doc.addEventListener !== 'function') return () => {}
const applyRewrite = (el) => {if (!el||!isComposer(el)) return false
const cur = getText(el)
if (!cur||!cur.trimStart().startsWith('/')) return false
const next = rewrite(cur)
if (next&&next !== cur){setText(el,next);return true}
return false}
const findComposer = (t) => {if (isComposer(t)) return t
const f = t&&typeof t.closest === 'function'?t.closest('form') :null
if (f&&typeof f.querySelector === 'function'){const inp = f.querySelector('textarea,[data-composer-input],[contenteditable="true"],[role="textbox"]')
if (inp) return inp}
return typeof doc.querySelector === 'function'?doc.querySelector('[data-composer-input],textarea[placeholder],[contenteditable="true"][role="textbox"]') :null}
const onKey = (ev) => {if (!ev||ev.key !== 'Enter'||ev.shiftKey||ev.ctrlKey||ev.altKey||ev.metaKey||ev.isComposing) return
const el = isComposer(ev.target)?ev.target :(isComposer(doc.activeElement)?doc.activeElement :null)
if (el) applyRewrite(el)}
const onSub = (ev) => {const el = findComposer(ev&&ev.target);if (el) applyRewrite(el)}
const onClk = (ev) => {const btn = ev&&ev.target&&typeof ev.target.closest === 'function'?ev.target.closest('button[type="submit"],button[data-send],[data-composer-send],button[aria-label*="Send"],button[aria-label*="Отправить"]') :null
if (btn){const el = findComposer(btn);if (el) applyRewrite(el)}}
doc.addEventListener('keydown',onKey,true)
doc.addEventListener('submit',onSub,true)
doc.addEventListener('click',onClk,true)
return () => {try {doc.removeEventListener('keydown',onKey,true)} catch (e){void e}
try {doc.removeEventListener('submit',onSub,true)} catch (e){void e}
try {doc.removeEventListener('click',onClk,true)} catch (e){void e}}}
function extractDialogMessagesFromDom(doc,serializeFn){const toMd = typeof serializeFn === 'function'?serializeFn :(typeof domToMarkdown === 'function'?domToMarkdown :(el) => String(el?.textContent||'').trim())
if (!doc||typeof doc.querySelector !== 'function') return []
const flow = doc.querySelector('[data-chat-flow]')||doc.querySelector('[data-chat-flow-scroll]')||doc.body
if (!flow||typeof flow.querySelectorAll !== 'function') return []
const msgs = []
const items = Array.from(flow.querySelectorAll('[data-chat-flow-kind]'))
if (items.length > 0){items.forEach((n) => {const k = n.getAttribute('data-chat-flow-kind')
if (k === 'user'||k === 'steering'){const md = toMd(n.querySelector('[class*="bubble"]')||n).trim()
if (md) msgs.push({role:'user',content:md})} else if (k === 'assistant-step'||k === 'assistant'){const md = toMd(n).trim()
if (md) msgs.push({role:'assistant',content:md})}})}
if (msgs.length === 0){const seen = new Set()
Array.from(doc.querySelectorAll('[class*="userRow"],[class*="UserRow"],[class*="assistant-step"],[class*="AssistantMarkdown"],.dsw-turn-node,[data-role]')).forEach((n) => {const isU = (typeof n.matches === 'function'&&n.matches('[class*="userRow"],[class*="UserRow"],[data-role="user"]'))||!!(typeof n.querySelector === 'function'&&n.querySelector('[data-role="user"]'))
const md = toMd(n).trim()
if (!md||seen.has(md)) return
seen.add(md)
msgs.push({role:isU?'user' :'assistant',content:md})})}
return msgs}
const RU = {"common":{"back":"Назад","cancel":"Отмена","close":"Закрыть","collapse":"Свернуть","copied":"Скопировано","copy":"Копировать","delete":"Удалить","edit":"Изменить","expand":"Развернуть","loading":"Загрузка…","more":"Ещё","next":"Дальше","ok":"ОК","retry":"Повторить","save":"Сохранить","search":"Поиск","submit":"Отправить"},"dsh-cron":{"sidebar.label":"Задачи по расписанию"},"dsh-usage-stats":{"footer.todayLabel":"Сегодня"},"pluginMarket":{"trigger":"Магазин плагинов"}}
const ZH_RU = {}
RU['russian-lang'] = {"cardTitle":"Русская локализация","cardSub":"Язык интерфейса, типографика, раскладка","badgeRu":"🟢 RU активен","badgeEn":"⚪ EN активен","badgeCoverage":"🟢 100% (30 860 ключей)","badgeSmartUx":"⚡ Smart UX активен","badgeSmartUxOff":"Smart UX выключен","secLanguage":"🌐 Язык интерфейса","secLanguageDesc":"Нативное переключение языка интерфейса DSH на русский без перезагрузки страницы.","enabled":"Русский язык включён","enabledDesc":"Переключает язык интерфейса DeepSeek Harness на русский.","quickSwitchNote":"Быстрый переключатель RU ⇄ EN доступен в шапке сессии рядом с кнопками диалога.","quickSwitch":"Быстрый переключатель языка","quickSwitchDesc":"Показывать переключатель RU ⇄ EN в шапке сессии.","secTypography":"✍️ Умная типографика и ввод (Smart UX)","secTypographyDesc":"Нормы русской типографики во время диалога и набора.","typography":"Типографика вывода","typographyDesc":"Кавычки «», тире — вместо дефисов, неразрывные пробелы.","yo":"Буква «ё»","yoDesc":"Восстановление «ё» в частых словах (ещё, идёт и др.).","liveInput":"Живая типографика инпута","liveInputDesc":"Кавычки «», тире — и неразрывные пробелы перед отправкой.","slashAliases":"Русские алиасы команд","slashAliasesDesc":"Команды: /цель, /сжать, /план, /справка, /память.","altLHintText":"Конвертация раскладки (Alt+L)","layoutConversionDesc":"Горячая клавиша ⌨ Alt+L конвертирует набранный текст или выделенный фрагмент (ghbdtn ⇄ привет).","layoutBadge":"Значок RU/EN и подсказки","layoutBadgeDesc":"Компактный значок RU/EN и подсказка в поле ввода сообщения (по умолчанию выключено).","secAgentPrompt":"🤖 Системный промпт агента","secAgentPromptDesc":"Официальная секция расширения DSH systemPrompt для ведения диалога на русском языке.","agentPrompt":"Русский промпт агента","agentPromptDesc":"Добавляет в системный промпт инструкцию отвечать по-русски в выбранном стиле.","agentPromptPreset":"Стиль ответов агента","presetExpert":"Технический эксперт (строгая терминология, чистый код)","presetWriter":"Технический писатель (Markdown, таблицы, ГОСТ)","presetConcise":"Лаконичный режим (кратко, без лишней воды)","presetReviewer":"Код-ревьюер (поиск багов, безопасность, аудит)","presetArchitect":"Системный архитектор (контракты, масштабируемость)","presetTutor":"Наставник (понятные объяснения, пошаговый разбор)","secUpdater":"🔄 Обновление языкового пакета","secUpdaterDesc":"Проверка наличия новых релизов в реестре npm и обновление в один клик.","updaterCurrent":"Текущая версия: v{version}","updaterLatest":"Доступна новая версия: v{version}","updaterUpToDate":"Установлена актуальная версия","updaterChecking":"Проверка…","updaterCheckBtn":"Проверить обновления","updaterBtn":"Обновить до v{version} в 1 клик","updaterUpdating":"Установка обновления…","updaterSuccess":"✅ Плагин успешно обновлён! Перезапустите DSH для применения.","updaterFailed":"❌ Не удалось проверить/обновить плагин. Проверьте сеть или логи сервера.","badgeUpdateAvailable":"Доступно обновление","badgeUpToDate":"Актуальная версия","secTranslator":"🌐 Перевод сообщений ассистента","secTranslatorDesc":"Перевод ответов модели в чате на русский язык.","translateEngine":"Движок перевода","engineOff":"Выключен (по умолчанию, без сетевых вызовов)","engineLlm":"Нейросеть (ctx.llm, 0 МБ лишней RAM)","badgeLlm":"Нейросеть (LLM)","llmInfo":"Перевод через штатную модель DSH (ctx.llm) без сторонних контейнеров и утечки данных.","engineLocal":"Локальный LibreTranslate (приватно, ~600 МБ RAM)","engineGoogle":"Google Translate (онлайн)","googleWarn":"⚠️ Текст сообщений передаётся на публичные серверы Google.","localStatusRunning":"🟢 Контейнер LibreTranslate активен","localStatusStopped":"⚪ Контейнер LibreTranslate не запущен","localStartBtn":"Запустить LibreTranslate в Docker (~600 МБ RAM)","localStarting":"Запуск контейнера…","localInfo":"LibreTranslate в Docker: изолированно, ~600 МБ RAM.","secOverrides":"✍️ Пользовательские переопределения (Custom Overrides)","secOverridesDesc":"Замена любой формулировки интерфейса DSH на собственную.","overrideKeyPlaceholder":"Ключ (например, common.back или settings.title)","overrideValuePlaceholder":"Ваш русский перевод","overrideAddBtn":"Добавить","overrideEmpty":"Переопределений пока нет.","overrideDelete":"Удалить","overrideTip":"💡 Зажмите Alt и кликните на элемент UI для быстрой правки.","secSupport":"📊 Покрытие экосистемы и поддержка","secSupportDesc":"100% UI-покрытие ядра и плагинов DSH.","statNamespaces":"Пространств имён","statCoreKeys":"Ключей ядра","statPluginKeys":"Ключей плагинов","overridesCount":"Своих переопределений","statusLoading":"Настройки загружаются…","statusUnavailable":"Настройки недоступны на этом хосте","translateTurn":"Перевести на русский","reportIssue":"Сообщить о неточности перевода","exportMdHint":"Экспорт диалога в Markdown доступен по кнопке [ 📥 MD ] в шапке сессии.","translateTurnHint":"Перевод ответов ассистента на русский доступен по кнопке [ RU ↗ ] на блоках сообщений.","inspectorToggleOff":"🔍 Включить инспектор перевода (Alt+I)","inspectorToggleOn":"🔍 Инспектор перевода (включён)","exportJsonBtn":"📤 Экспорт JSON","importJsonBtn":"📥 Импорт JSON","overridesCopied":"Оверрайды скопированы в буфер обмена как JSON!","overridesImportPrompt":"Вставьте JSON с оверрайдами:","overridesImportError":"Ошибка разбора JSON: ","secPluginStatus":"📊 Состояние локализации плагинов","secPluginStatusDesc":"Фактические версии установленных плагинов и процент покрытия проверенной базы.","registerMissingIssue":"Зарегистрировать issue на перевод","showMissingKeys":"Показать отсутствующие ключи","hideMissingKeys":"Скрыть отсутствующие ключи","searchPluginPlaceholder":"Поиск плагина…","complementOnly":"Оставить родной русский перевод DSH","complementOnlyDesc":"Сохраняет встроенный перевод DSH (0.2.2+) и переводит только пропуски и сторонние плагины. Выкл. (рекомендуется) — перевод плагина везде.","domScanner":"Сканировать страницу в фоне (совместимость)","domScannerDesc":"Допереводит вшитые строки в старых DSH и редких плагинах без словарей. Выключите на DSH 0.2.2+ для 0% нагрузки в длинных чатах; включите, если остались иероглифы.","starRepo":"⭐ Поддержать на GitHub"}
const CARD_EN = {cardTitle:'Russian localization',cardSub:'Interface language, typography, keyboard layout',badgeRu:'🟢 RU active',badgeEn:'⚪ EN active',badgeCoverage:'🟢 100% (30,860 keys)',badgeSmartUx:'⚡ Smart UX active',badgeSmartUxOff:'Smart UX off',secLanguage:'🌐 Language',secLanguageDesc:'Switch the DSH interface language to Russian natively, without reloading the page.',enabled:'Russian enabled',enabledDesc:'Switches the DeepSeek Harness interface to Russian.',quickSwitchNote:'The RU ⇄ EN quick switch is available in the session header next to the dialog buttons.',quickSwitch:'Quick language switch',quickSwitchDesc:'Show the RU ⇄ EN switch in the session header.',complementOnly:'Keep built-in DSH Russian',complementOnlyDesc:'Keeps DSH (0.2.2+) built-in Russian and only fills gaps and 3rd-party plugins. Off (recommended): plugin translation everywhere.',domScanner:'Background page scanner (compatibility)',domScannerDesc:'Translates hardcoded labels in older DSH builds and rare plugins without dictionaries. Turn off on DSH 0.2.2+ for 0% overhead in long chats.',secTypography:'✍️ Smart typography & input (Smart UX)',secTypographyDesc:'Russian typography rules applied while you chat and type.',typography:'Output typography',typographyDesc:'Guillemets «», em dashes — instead of hyphens, non-breaking spaces.',yo:'Letter «ё»',yoDesc:'Restores «ё» in words.',liveInput:'Live input typography',liveInputDesc:'Typographic formatting before send.',slashAliases:'Russian command aliases',slashAliasesDesc:'Commands: /цель, /план, etc.',altLHintText:'Keyboard layout conversion (Alt+L)',layoutConversionDesc:'Keyboard shortcut ⌨ Alt+L converts current field or selection (ghbdtn ⇄ привет).',layoutBadge:'RU/EN layout badge & hints',layoutBadgeDesc:'Compact RU/EN badge and hints inside message composer (disabled by default).',secAgentPrompt:'🤖 Agent prompt',secAgentPromptDesc:'An official DSH systemPrompt extension section for conversing in Russian.',agentPrompt:'Russian prompt',agentPromptDesc:'Adds an instruction to reply in Russian in the selected style to the system prompt.',agentPromptPreset:'Reply style',presetExpert:'Technical expert (strict terminology, clean code)',presetWriter:'Technical writer (Markdown, tables, GOST)',presetConcise:'Concise mode (brief, no fluff)',presetReviewer:'Code reviewer (bug hunting, security, audit)',presetArchitect:'System architect (contracts, scalability)',presetTutor:'Mentor (clear explanations, step-by-step)',secUpdater:'🔄 Language pack updates',secUpdaterDesc:'Check for new releases in the npm registry and update in one click.',updaterCurrent:'Current version: v{version}',updaterLatest:'New version available: v{version}',updaterUpToDate:'You are on the latest version',updaterChecking:'Checking…',updaterCheckBtn:'Check for updates',updaterBtn:'Update to v{version}',updaterUpdating:'Updating…',updaterSuccess:'✅ Updated! Restart DSH.',updaterFailed:'❌ Update failed. Check logs.',badgeUpdateAvailable:'Update avail.',badgeUpToDate:'Up to date',secTranslator:'🌐 Assistant message translation',secTranslatorDesc:'Translate model replies in chat into Russian.',translateEngine:'Translation engine',engineOff:'Off (no network)',engineLlm:'AI Model (ctx.llm, zero extra RAM)',badgeLlm:'AI Model (LLM)',llmInfo:'Translation via DSH model (ctx.llm).',engineLocal:'Local LibreTranslate (private, ~600 MB RAM)',engineGoogle:'Google Translate (online)',googleWarn:'⚠️ Message text is sent to public Google servers.',localStatusRunning:'🟢 Running in Docker',localStatusStopped:'⚪ Stopped',localStartBtn:'Start in Docker (~600 MB RAM)',localStarting:'Starting container…',localInfo:'LibreTranslate in Docker: isolated, ~600 MB RAM.',secOverrides:'✍️ Custom overrides',secOverridesDesc:'Custom UI wording overrides.',overrideKeyPlaceholder:'Key (e.g. common.back or settings.title)',overrideValuePlaceholder:'Your translation',overrideAddBtn:'Add',overrideEmpty:'No overrides yet.',overrideDelete:'Delete',overrideTip:'💡 Hold Alt and click UI element.',secSupport:'📊 Ecosystem coverage & support',secSupportDesc:'100% UI coverage.',inspectorToggleOff:'🔍 Enable translation inspector (Alt+I)',inspectorToggleOn:'🔍 Translation inspector (on)',exportJsonBtn:'📤 Export',importJsonBtn:'📥 Import',overridesCopied:'Copied to clipboard!',overridesImportPrompt:'Paste JSON:',overridesImportError:'JSON parse error: ',statNamespaces:'Namespaces',statCoreKeys:'Core keys',statPluginKeys:'Plugin keys',overridesCount:'Custom overrides',statusLoading:'Loading settings…',statusUnavailable:'Settings unavailable on this host',translateTurn:'Translate to Russian',reportIssue:'Report a translation issue',starRepo:'⭐ Star on GitHub',exportMdHint:'Export the dialog to Markdown via the [ 📥 MD ] button in the session header.',translateTurnHint:'Translate assistant replies to Russian via the [ RU ↗ ] button on message blocks.',secPluginStatus:'📊 Plugin localization status',secPluginStatusDesc:'Installed plugin versions and coverage of the verified translation database.',registerMissingIssue:'Register translation issue',showMissingKeys:'Show missing',hideMissingKeys:'Hide missing',searchPluginPlaceholder:'Search plugins…',}
const SETTINGS_NS_NAME = 'russian-lang'
const FORM_NS = 'dsh-russian-lang'
const LEGACY_NS = 'russian-lang'
const ROW_CONFIG_KEY = '@goodandready/dsh-russian-lang#'+FORM_NS
const resolveTypography = (val) => {const t = (val&&val.typography)||{}
return {enabled:t.enabled === true,liveInput:t.liveInput === true,yo:t.yo === true}}
const domMultiplexer = typeof DomMutationMultiplexer !== 'undefined'?new DomMutationMultiplexer(typeof document !== 'undefined'?document.body :null) :null
function apply(ctx){const runtime = ctx.locale
const configForms = ctx&&ctx.configForms
const resolveScope = (c) => {try {if (c&&c.configForms) return c.configForms.get(FORM_NS)
if (c&&c.settingsScope) return c.settingsScope.bind({namespace:LEGACY_NS})} catch (err){D(err)}
return null}
const rawScope = resolveScope(ctx)
const scope = (rawScope&&typeof rawScope.getSnapshot === 'function')?rawScope :{getSnapshot:() => ({status:'ready',value:{}}),subscribe:() => () => {},set:() => Promise.resolve()}
const legacyFlagMode = !(ctx&&ctx.configForms)
let disposed = false
let corePreloadTimer = null
let pluginBatchTimer = null
let zhDebounceTimer = null
const ownDisposers = new Map()
const externalLocaleNamespaces = new Set()
const nativeCoreDicts = new Map()
const pluginCoreDicts = new Map()
let isOwnRegisterCall = false
const TARGET_LOCALE = 'ru'
const COMPLEMENT_LS_KEY = 'dsh_ru_complement_only'
const DOM_SCANNER_LS_KEY = 'dsh_ru_dom_scanner'
let lastCompLs = null
const isComplementOnly = () => {try {const val = scope.getSnapshot().value
if (val&&typeof val.complementOnly === 'boolean'){const flag = val.complementOnly?'1' :'0'
if (flag !== lastCompLs){lastCompLs = flag;try {if (typeof localStorage !== 'undefined') localStorage.setItem(COMPLEMENT_LS_KEY,flag)} catch (err){rlDbg('storage',err)}}
return val.complementOnly}} catch (err){rlDbg('storage',err)}
try {return typeof localStorage !== 'undefined'&&localStorage.getItem(COMPLEMENT_LS_KEY) === '1'} catch {return false}}
let origLocaleRegister = null
let patchedLocaleService = null
const mutatedForeignDicts = new Map()
const recordForeignKeyWrite = (targetDict,key) => {if (!targetDict||typeof targetDict !== 'object') return
let recMap = mutatedForeignDicts.get(targetDict)
if (!recMap){recMap = new Map()
mutatedForeignDicts.set(targetDict,recMap)}
if (!recMap.has(key)){recMap.set(key,{existed:Object.prototype.hasOwnProperty.call(targetDict,key),prevValue:targetDict[key],})}}
const restoreForeignDicts = () => {for (const [targetDict,recMap] of mutatedForeignDicts.entries()){for (const [k,rec] of recMap.entries()){if (rec.existed) targetDict[k] = rec.prevValue
else delete targetDict[k]}}
mutatedForeignDicts.clear()}
const installSafeLocaleRegistration = (ls) => {if (!ls||ls.__safeLocaleInstalled||typeof ls.register !== 'function') return ls
const orig = ls.register
origLocaleRegister = orig
patchedLocaleService = ls
ls.register = function (ns,lOrObj,dict){const ownCall = isOwnRegisterCall
const pairs0 = typeof lOrObj === 'string'?[[lOrObj,dict]] :Object.entries(lOrObj||{})
if (!ownCall){for (const [loc,d] of pairs0){if (loc === TARGET_LOCALE&&d&&typeof d === 'object'){externalLocaleNamespaces.add(ns)
const prevNat = nativeCoreDicts.get(ns)||{}
nativeCoreDicts.set(ns,Object.assign({},prevNat,d))}}}
try {return orig.call(ls,ns,lOrObj,dict)} catch (err){if (!String(err?.message||err).includes('already has locale')||!(ls.dicts instanceof Map)) throw err
if (!ownCall) externalLocaleNamespaces.add(ns)
let m = ls.dicts.get(ns)||(ls.dicts.set(ns,new Map()),ls.dicts.get(ns))
for (const [loc,d] of pairs0){const cur = m.get(loc)
if (cur&&typeof cur === 'object'&&d&&typeof d === 'object'){if (loc === TARGET_LOCALE&&(ownCall?isComplementOnly() :!isComplementOnly())){for (const [k,v] of Object.entries(d)){if (!(k in cur)){if (ownCall) recordForeignKeyWrite(cur,k)
cur[k] = v}}}else{for (const [k,v] of Object.entries(d)){if (ownCall) recordForeignKeyWrite(cur,k)
cur[k] = v}}} else m.set(loc,d)}
if (typeof ls.publish === 'function'&&ls.snapshot){try {ls.publish(ls.snapshot.active,false)} catch (err){rlDbg('publish',err)}}
return () => {if (!ownCall) externalLocaleNamespaces.delete(ns)}}}
ls.__safeLocaleInstalled = true
return ls}
installSafeLocaleRegistration(ctx.locale)
const mergeRuDict = (pDict,nDict,compOnly) => {const out = Object.assign({},pDict||{})
if (nDict&&typeof nDict === 'object'){if (compOnly) Object.assign(out,nDict)
else for (const [k,v] of Object.entries(nDict)) if (!(k in out)) out[k] = v}
return out}
const registerOrUpdateNamespace = (ns,dict) => {if (disposed||!ns||typeof dict !== 'object'||!dict) return
const compOnly = isComplementOnly()
let existingDict = null
if (ctx.locale&&ctx.locale.dicts instanceof Map){const nsMap = ctx.locale.dicts.get(ns)
if (nsMap&&typeof nsMap.get === 'function'){existingDict = nsMap.get(TARGET_LOCALE)}}
if (existingDict&&typeof existingDict === 'object'&&!ownDisposers.has(ns)&&!nativeCoreDicts.has(ns)){externalLocaleNamespaces.add(ns)
nativeCoreDicts.set(ns,Object.assign({},existingDict))}
const prevPlugin = pluginCoreDicts.get(ns)||{}
const mergedPlugin = Object.assign({},prevPlugin,dict)
pluginCoreDicts.set(ns,mergedPlugin)
RU[ns] = mergedPlugin
const toRegister = mergeRuDict(mergedPlugin,nativeCoreDicts.get(ns),compOnly)
const prevDisposer = ownDisposers.get(ns)
if (typeof prevDisposer === 'function'&&!externalLocaleNamespaces.has(ns)){try {prevDisposer()} catch (err){rlDbg('cleanup',err)}
ownDisposers.delete(ns)}
try {isOwnRegisterCall = true
const disposer = ctx.locale.register(ns, TARGET_LOCALE, toRegister)
if (typeof disposer === 'function'&&!ownDisposers.has(ns)) ownDisposers.set(ns,disposer)} catch (err){console.warn('[dsh-russian-lang] Failed to register core locale for namespace:',ns,err)} finally {isOwnRegisterCall = false}}
let lastComplementOnly = isComplementOnly()
const syncComplementMode = () => {if (disposed) return
const curComp = isComplementOnly()
if (curComp === lastComplementOnly) return
lastComplementOnly = curComp
for (const ns of new Set([...pluginCoreDicts.keys(),...nativeCoreDicts.keys()])){const merged = mergeRuDict(pluginCoreDicts.get(ns),nativeCoreDicts.get(ns),curComp)
const cur = ctx.locale?.dicts instanceof Map&&ctx.locale.dicts.get(ns)?.get?.(TARGET_LOCALE)
if (cur&&typeof cur === 'object'){for (const [k,v] of Object.entries(merged)){if (externalLocaleNamespaces.has(ns)) recordForeignKeyWrite(cur,k)
cur[k] = v}} else registerOrUpdateNamespace(ns,merged)}
if (typeof ctx.locale?.publish === 'function'&&ctx.locale.snapshot){try {ctx.locale.publish(ctx.locale.snapshot.active,false)} catch (err){rlDbg('publish',err)}}}
ctx.effect(() => (typeof scope?.subscribe === 'function'?scope.subscribe(syncComplementMode) :() => {}),'dsh-russian-lang: complement-mode')
ctx.effect(() => {disposed = false
for (const ns of Object.keys(RU)){registerOrUpdateNamespace(ns,RU[ns])}
return () => {disposed = true
restoreForeignDicts()
const disposerList = Array.from(ownDisposers.entries()).reverse()
for (const [ns,d] of disposerList){if (externalLocaleNamespaces.has(ns)) continue
try {d()} catch (_err){D(_err)}}
ownDisposers.clear()
if (patchedLocaleService&&origLocaleRegister){patchedLocaleService.register = origLocaleRegister
delete patchedLocaleService.__safeLocaleInstalled
if (typeof patchedLocaleService.publish === 'function'&&patchedLocaleService.snapshot){try {patchedLocaleService.publish(patchedLocaleService.snapshot.active,false)} catch (_pubErr){D(_pubErr)}}
origLocaleRegister = null
patchedLocaleService = null}}},'dsh-russian-lang: locale-registrations')
ctx.effect(() => {if (disposed) return () => {}
try { return ctx.locale.register(SETTINGS_NS_NAME, 'en', CARD_EN) } catch (err) {console.warn('[dsh-russian-lang] Failed to register en card fallback:', err)
return () => {}}},'dsh-russian-lang: russian-lang-en')
const registerDictMap = (dictMap) => {if (disposed||!dictMap||typeof dictMap !== 'object') return
for (const ns of Object.keys(dictMap)){if (disposed) return
if (ns === 'zhRu'||ns === 'plugins'||ns === 'core') continue
const dict = dictMap[ns]
if (typeof dict !== 'object'||!dict) continue
registerOrUpdateNamespace(ns,dict)}}
const CACHE_NAME = 'dsh-ru-cache-v1'
const loadLocalDict = (key) => {try {const raw = typeof localStorage !== 'undefined'?localStorage.getItem('dsh_ru_'+key) :null
return raw?JSON.parse(raw) :null} catch (_){return null}}
const saveLocalDict = (key,etag,data) => {try {if (typeof localStorage !== 'undefined'){localStorage.setItem('dsh_ru_'+key,JSON.stringify({etag,data}))}} catch (_e){D(_e)}}
try {const cachedCore = loadLocalDict('core')
if (cachedCore&&cachedCore.data&&cachedCore.data.core){registerDictMap(cachedCore.data.core)
if (cachedCore.data.domEn && typeof DOM_EN_TEXT === 'object') Object.assign(DOM_EN_TEXT, cachedCore.data.domEn)
if (cachedCore.data.zhRu && typeof ZH_RU === 'object') {Object.assign(ZH_RU, cachedCore.data.zhRu)}}} catch (_e) { D(_e)}
const fetchCachedResource = async (url,cacheKey,onData) => {if (disposed) return
let etag = null
let delivered = false
if (typeof caches !== 'undefined'){try {const cache = await caches.open(CACHE_NAME)
if (disposed) return
const matched = await cache.match(url)
if (disposed) return
if (matched){etag = matched.headers.get('etag')
const parsed = await matched.json()
if (disposed) return
if (parsed){delivered = true
onData(parsed)}}} catch (_e){D(_e)}}
if (disposed) return
if (!delivered && cacheKey) {const local = loadLocalDict(cacheKey)
if (disposed) return
if (local&&local.data){etag = local.etag
delivered = true
onData(local.data)}}
if (disposed) return
if (typeof fetch !== 'function') {if (!delivered) throw new Error('Fetch API is not available')
return}
let networkError = null
try {const headers = {'Accept':'application/json'}
if (etag) headers['If-None-Match'] = etag
const res = await fetch(url,{headers})
if (disposed) return
if (res.status === 304) return
if (res.ok){const newEtag = res.headers.get('etag')
const cloned = res.clone()
const data = await res.json()
if (disposed) return
if (data){onData(data)
if (disposed) return
if (typeof caches !== 'undefined'){try {const cache = await caches.open(CACHE_NAME)
if (!disposed) await cache.put(url,cloned)} catch (_e){D(_e)}}
if (cacheKey&&!disposed) saveLocalDict(cacheKey,newEtag,data)}}else{networkError = new Error(`HTTP ${res.status}: ${res.statusText}`)}} catch (err){networkError = err}
if (!delivered && networkError) {throw networkError}}
const loadedPluginNames = new Set()
const inFlightPluginNames = new Set()
const queuedPluginNames = new Set()
const loadPluginDictionaries = (names) => {if (disposed||typeof fetch !== 'function') return
const isSelective = Array.isArray(names)&&names.length > 0
const toLoad = []
if (isSelective){for (const raw of names){const n = String(raw).trim()
if (!n||loadedPluginNames.has(n)||inFlightPluginNames.has(n)) continue
toLoad.push(n)
inFlightPluginNames.add(n)}
if (toLoad.length === 0) return}
const qs = toLoad.length > 0?('?names='+encodeURIComponent(toLoad.join(','))) :''
const url = '/api/dsh-russian-lang/dict/plugins'+qs
const cacheKey = toLoad.length > 0?('plugins_'+toLoad.slice().sort().join('_')) :'plugins_all'
fetchCachedResource(url,cacheKey,(data) => {if (data&&data.plugins){registerDictMap(data.plugins)
if (toLoad.length > 0){for (const n of toLoad) loadedPluginNames.add(n)} else if (data.plugins){for (const n of Object.keys(data.plugins)) loadedPluginNames.add(n)}}}).catch((err) => {console.debug&&console.debug('[dsh-russian-lang] batch fetch failed',err)}).finally(() => {for (const n of toLoad) inFlightPluginNames.delete(n)})}
const schedulePluginLoad = (name) => {if (!name) return
const n = String(name).trim()
if (!n||loadedPluginNames.has(n)||inFlightPluginNames.has(n)||queuedPluginNames.has(n)) return
queuedPluginNames.add(n)
if (pluginBatchTimer) clearTimeout(pluginBatchTimer)
pluginBatchTimer = setTimeout(() => {pluginBatchTimer = null
const batch = Array.from(queuedPluginNames)
queuedPluginNames.clear()
if (batch.length > 0) loadPluginDictionaries(batch)},50)}
const loadCoreDictionaries = () => {return fetchCachedResource('/api/dsh-russian-lang/dict/core?zhRu=0','core',(data) => {if (disposed||!data) return
runtime.failedShards = Array.isArray(data.failedShards)?data.failedShards :[]
runtime.notifyShardState&&runtime.notifyShardState()
if (data.core) registerDictMap(data.core)
if (disposed) return
if (data.domEn && typeof DOM_EN_TEXT === 'object') Object.assign(DOM_EN_TEXT, data.domEn)
if (data.errorMap&&typeof ERROR_MAP === 'object') Object.assign(ERROR_MAP,data.errorMap)
if (Array.isArray(data.typoYo)&&Array.isArray(TYPO_YO_PAIRS)&&TYPO_YO_PAIRS.length < data.typoYo.length){TYPO_YO_PAIRS.splice(0,TYPO_YO_PAIRS.length,...data.typoYo)}
if (data.zhRu && typeof ZH_RU === 'object') {Object.assign(ZH_RU, data.zhRu)
if (typeof updateZhRu === 'function') updateZhRu(data.zhRu)}
if (typeof syncZhDom === 'function') syncZhDom()
if (!disposed){corePreloadTimer = setTimeout(() => {corePreloadTimer = null
if (!disposed) loadPluginDictionaries([])},100)}}).catch((coreErr) => {if (disposed||typeof fetch !== 'function') return
runtime.failedShards = [{shard:'core',error:String(coreErr?.message||coreErr)}]
runtime.notifyShardState&&runtime.notifyShardState()
fetch('/api/dsh-russian-lang/dict/all',{headers:{'Accept':'application/json'}}).then((res) => {if (disposed) return null
if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`)
return res.json()}).then((data) => {if (disposed||!data) return
runtime.failedShards = Array.isArray(data.failedShards)?data.failedShards :[]
runtime.notifyShardState&&runtime.notifyShardState()
const allDicts = Object.assign({},data.core||{},data.plugins||{},data)
if (data.domEn && typeof DOM_EN_TEXT === 'object') Object.assign(DOM_EN_TEXT, data.domEn)
if (data.errorMap&&typeof ERROR_MAP === 'object') Object.assign(ERROR_MAP,data.errorMap)
if (Array.isArray(data.typoYo)&&Array.isArray(TYPO_YO_PAIRS)&&TYPO_YO_PAIRS.length < data.typoYo.length){TYPO_YO_PAIRS.splice(0,TYPO_YO_PAIRS.length,...data.typoYo)}
if (data.zhRu && typeof ZH_RU === 'object') {Object.assign(ZH_RU, data.zhRu)
if (typeof updateZhRu === 'function') updateZhRu(data.zhRu)}
if (!disposed) registerDictMap(allDicts)
if (typeof syncZhDom === 'function') syncZhDom()}).catch((allErr) => {if (disposed) return
runtime.failedShards = [{shard:'all',error:String(allErr?.message||allErr)}]
runtime.notifyShardState&&runtime.notifyShardState()
if (typeof console !== 'undefined'&&console.warn){console.warn('[dsh-russian-lang] Dict fetch error',coreErr,allErr)}})})}
runtime.failedShards = []
runtime.retryCoreLoad = loadCoreDictionaries
let zhRuLoaded = false
let zhRuLoading = null
const ensureZhRuLoaded = () => {if (disposed||zhRuLoaded) return Promise.resolve()
if (zhRuLoading) return zhRuLoading
if (typeof fetch !== 'function') return Promise.resolve()
zhRuLoading = fetch('/api/dsh-russian-lang/dict/zh-ru',{headers:{'Accept':'application/json'}}).then((res) => (res&&res.ok?res.json() :null)).then((data) => {if (disposed||!data||!data.zhRu) return
zhRuLoaded = true
if (typeof ZH_RU === 'object') Object.assign(ZH_RU, data.zhRu)
if (typeof updateZhRu === 'function') updateZhRu(data.zhRu)
if (typeof syncZhDom === 'function') syncZhDom()}).catch((err) => {D(err)}).finally(() => {zhRuLoading = null})
return zhRuLoading}
runtime.ensureZhRuLoaded = ensureZhRuLoaded
loadCoreDictionaries()
const getOverrides = () => {try {const value = scope.getSnapshot().value
return value&&value.overrides?value.overrides :{}} catch (err){return {}}}
const getPluginLocalizationStatus = makePluginLocalizationStatus(RU)
const lookupChain = () => {try {const chain = runtime.fallbackChain&&runtime.fallbackChain(runtime.getLocale().active)
if (Array.isArray(chain)&&chain.length) return chain} catch (err){D(err)}
return [runtime.getLocale().active]}
const translationRegistry = new Map()
const lookup = (ns,key) => (runtime.lookup.length >= 3?runtime.lookup(ns,key,lookupChain()) :runtime.lookup(ns,key))
const syncLang = () => {try {if (typeof document !== 'undefined'&&document.documentElement&&runtime.getLocale().active === 'ru') document.documentElement.lang = 'ru-RU'} catch (err){D(err)}}
const RUNTIME_PROP_NAMES = ['plural','pluralForm','formatDate','formatCompactNumber','formatTokens','formatNumber','formatRelativeTime','formatCurrency','inflect','getPluginLocalizationStatus','stemRussian','fuzzyMatchRu','humanizeError','findTranslationKey','openInspector','translationRegistry','bilingualCommandMatch','filterCommands','formatErrorToast','getSnapshot']
ctx.effect(() => {const origTranslate = runtime.translate
const origProps = {}
for (const p of RUNTIME_PROP_NAMES) origProps[p] = runtime[p]
runtime.plural = plural
runtime.pluralForm = pluralForm
runtime.formatDate = formatDate
runtime.formatCompactNumber = formatCompactNumber
runtime.formatTokens = formatTokens
runtime.humanizeError = humanizeError
Object.assign(runtime,{formatNumber,formatRelativeTime,formatCurrency,inflect,getPluginLocalizationStatus,stemRussian,fuzzyMatchRu})
runtime.findTranslationKey = (text) => (typeof findTranslationKey === 'function' ? findTranslationKey(text, RU, getOverrides(), ZH_RU) : null)
runtime.getInspectorShadowRoot = () => (typeof document !== 'undefined'?document.getElementById('dsh-ru-inspector-host')?.shadowRoot||null :null)
runtime.openInspector = (...args) => (typeof openInspectorModal === 'function'?openInspectorModal(...args) :null)
runtime.translationRegistry = translationRegistry
runtime.bilingualCommandMatch = (query,cmd,opts) => (typeof bilingualCommandMatch === 'function'?bilingualCommandMatch(query,cmd,opts) :{matched:false,score:0})
runtime.filterCommands = (query,cmds,opts) => (typeof filterCommands === 'function'?filterCommands(query,cmds,opts) :cmds)
runtime.formatErrorToast = (err) => (typeof formatErrorToast === 'function'?formatErrorToast(err) :null)
const origGetSnapshot = typeof runtime.getSnapshot === 'function'?runtime.getSnapshot.bind(runtime) :null
if (origGetSnapshot){let cachedProxy = null
let lastSnap = null
runtime.getSnapshot = function (){const snap = origGetSnapshot()
if (!snap||(runtime.getLocale&&runtime.getLocale().active !== 'ru')) return snap
if (snap === lastSnap&&cachedProxy) return cachedProxy
lastSnap = snap
cachedProxy = new Proxy(Object.assign({},snap),{get(target,prop,receiver){if (prop === 'active'){try {const stack = new Error().stack||''
if (stack.includes('agency-agents')||stack.includes('dsh-agency-agents')){return 'en'}} catch (_){D(_)}}
return Reflect.get(target,prop,receiver)}})
return cachedProxy}}
const boundOrig = typeof origTranslate === 'function'?origTranslate.bind(runtime) :(() => '')
runtime.translate = function (ns,key,params){if (ns&&!RU[ns]&&!loadedPluginNames.has(ns)) schedulePluginLoad(ns)
const activeLang = runtime.getLocale?(runtime.getLocale().active||'ru') :'ru'
if (activeLang === 'ru'){const ov = getOverrides()
const fullKey = ns ? ns + '.' + key : key
const val = ov[fullKey] !== undefined ? ov[fullKey] : ov[key]
if (val !== undefined) return params?fill(val,params) :val}
if (activeLang === 'ru'&&params){const n = params.n??params.count
if (typeof n === 'number'){const form = pluralForm(n)
const m = /^(.*)[.](one|other)$/.exec(key)
if (m){if (form === 'few'||form === 'many'){const tmpl = lookup(ns,m[1]+'.'+form)??lookup('common',m[1]+'.'+form)
if (tmpl !== undefined) return fill(tmpl,params)}} else if (form !== 'other'&&!/[.](one|other|few|many)$/.test(key)){const tmpl = lookup(ns,key+'.'+form)??lookup('common',key+'.'+form)
if (tmpl !== undefined) return fill(tmpl,params)}}}
const rawRes = boundOrig(ns,key,params)
const _sp = (scope.getSnapshot()?.value?.stylePreset)||'default'
const res = (_sp !== 'default'&&typeof applyStylePreset === 'function'&&typeof rawRes === 'string')?applyStylePreset(rawRes,_sp) :rawRes
if (typeof res === 'string'&&res&&res.length < 300) translationRegistry.set(res.trim(),{ns,key,params,value:res})
return res}
let removeLang = null
if (!runtime.getLocale().locales.some((l) => l.id === 'ru')&&typeof runtime.addLanguage === 'function'){removeLang = runtime.addLanguage({id:'ru',label:'Русский',fallback:'en'})
syncLang()}
return () => {disposed = true
if (corePreloadTimer){clearTimeout(corePreloadTimer);corePreloadTimer = null}
if (pluginBatchTimer){clearTimeout(pluginBatchTimer);pluginBatchTimer = null}
if (zhDebounceTimer){clearTimeout(zhDebounceTimer);zhDebounceTimer = null}
runtime.translate = origTranslate
for (const p of RUNTIME_PROP_NAMES){if (origProps[p] !== undefined) runtime[p] = origProps[p]
else delete runtime[p]}
if (typeof removeLang === 'function'){try {removeLang()} catch (_){D(_)}}}},'dsh-russian-lang: runtime-lifecycle')
const syncFlag = () => {if (!legacyFlagMode) return
try {const wantRu = runtime.getLocale().active === 'ru'
const value = scope.getSnapshot().value||{}
const curEnabled = value.enabled !== undefined?value.enabled :true;if (curEnabled !== wantRu){const r = scope.set('enabled',wantRu)
if (r&&typeof r.catch === 'function'){r.catch((err) => {console.warn('dsh-russian-lang: scope.set enabled failed',err&&err.message||err)})}}} catch (err){D(err)}}
ctx.effect(() => {try {return runtime.subscribe(syncFlag)} catch (err){return undefined}},'dsh-russian-lang: sync-flag')
const activate = () => {try {if (runtime.getLocale().active === 'ru') return
runtime.setLocale('ru')} catch (err){console.warn('dsh-russian-lang: activate failed',err)}}
let booted = false
const tryBoot = () => {if (booted) return
try {const value = scope.getSnapshot().value
const isEnabled = value?(value.enabled !== false) :true;if (isEnabled){booted = true;activate()}} catch (err){D(err)}}
ctx.effect(() => scope.subscribe(tryBoot),'dsh-russian-lang: boot')
tryBoot()
const unsubscribeLang = runtime.subscribe(syncLang)
ctx.effect(() => unsubscribeLang,'dsh-russian-lang: html-lang')
syncLang()
const SPELL_ON = 'data-russian-lang-spell-on'
const SPELL_WAS = 'data-russian-lang-spell-was'
const LANG_WAS = 'data-russian-lang-lang-was'
const EDITABLE = 'textarea, input[type=text], input[type=search], [contenteditable=""], [contenteditable="true"]'
const MONO_RE = /mono|consol|courier/i
const isMonoField = (el) => {try {return MONO_RE.test(getComputedStyle(el).fontFamily||'')} catch (err){return false}}
const spellOn = (el) => {if (el.hasAttribute(SPELL_ON)||isMonoField(el)) return
el.setAttribute(SPELL_ON,'1')
el.setAttribute(SPELL_WAS,el.getAttribute('spellcheck')??'')
el.setAttribute(LANG_WAS,el.getAttribute('lang')??'')
el.setAttribute('spellcheck','true')
el.setAttribute('lang','ru-RU')}
const spellOff = (el) => {if (!el.hasAttribute(SPELL_ON)) return
const was = el.getAttribute(SPELL_WAS)
if (was === '') el.removeAttribute('spellcheck')
else el.setAttribute('spellcheck',was)
const lang = el.getAttribute(LANG_WAS)
if (lang === '') el.removeAttribute('lang')
else el.setAttribute('lang',lang)
el.removeAttribute(SPELL_ON)
el.removeAttribute(SPELL_WAS)
el.removeAttribute(LANG_WAS)}
let unsubSpellObserver = null
let spellFocusAttached = false
const onSpellFocusIn = (ev) => {try {const el = ev&&ev.target
if (el&&el.nodeType === 1&&el.matches&&el.matches(EDITABLE)) spellOn(el)} catch (err){rlDbg('cleanup',err)}}
let lastDomLs = null
const isDomScannerEnabled = () => {try {const val = scope.getSnapshot().value
if (val&&typeof val.domScanner === 'boolean'){const flag = val.domScanner?'1' :'0'
if (flag !== lastDomLs){lastDomLs = flag;try {if (typeof localStorage !== 'undefined') localStorage.setItem(DOM_SCANNER_LS_KEY,flag)} catch (err){rlDbg('storage',err)}}
return val.domScanner}} catch (err){rlDbg('storage',err)}
try {return !(typeof localStorage !== 'undefined'&&localStorage.getItem(DOM_SCANNER_LS_KEY) === '0')} catch {return true}}
const syncSpell = () => {try {if (typeof document === 'undefined') return
const ru = runtime.getLocale().active === 'ru'
if (!ru){if (unsubSpellObserver){unsubSpellObserver();unsubSpellObserver = null}
if (spellFocusAttached){document.removeEventListener('focusin',onSpellFocusIn,true);spellFocusAttached = false}
document.querySelectorAll('['+SPELL_ON+']').forEach(spellOff)
return}
document.querySelectorAll(EDITABLE).forEach(spellOn)
if (!isDomScannerEnabled()){if (unsubSpellObserver){unsubSpellObserver();unsubSpellObserver = null}
if (!spellFocusAttached){document.addEventListener('focusin',onSpellFocusIn,true);spellFocusAttached = true}
return}
if (spellFocusAttached){document.removeEventListener('focusin',onSpellFocusIn,true);spellFocusAttached = false}
if (unsubSpellObserver) return
unsubSpellObserver = domMultiplexer.subscribe('spell',(nodes) => {for (let i = 0;i < nodes.length;i++){const node = nodes[i]
if (node.nodeType !== 1) continue
if (node.matches&&node.matches(EDITABLE)) spellOn(node)
if (node.querySelectorAll) node.querySelectorAll(EDITABLE).forEach(spellOn)}},{skipStreaming:true})} catch (err){D(err)}}
const unsubscribeSpell = runtime.subscribe(syncSpell)
ctx.effect(() => {const unsubScopeSpell = typeof scope?.subscribe === 'function'?scope.subscribe(syncSpell) :(() => {})
syncSpell()
return () => {unsubScopeSpell()
unsubscribeSpell()
if (unsubSpellObserver){unsubSpellObserver();unsubSpellObserver = null}
if (spellFocusAttached){document.removeEventListener('focusin',onSpellFocusIn,true);spellFocusAttached = false}
try {document.querySelectorAll('['+SPELL_ON+']').forEach(spellOff)} catch (err){D(err)}}},'dsh-russian-lang: spellcheck')
syncSpell()
const ZH_CJK = /[\u3400-\u9fff\uf900-\ufaff]/
const ZH_RE_ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const ZH_EXACT = new Map()
const ZH_PATTERNS = []
const CORE_ZH_PRESETS = {"请求批准": "Запрашивать подтверждение","完全放开": "Полный доступ","只读": "Только чтение",}
for (const [k, v] of Object.entries(CORE_ZH_PRESETS)) ZH_EXACT.set(k, v)
const zhSortedExact = []
const rebuildZhSorted = () => {zhSortedExact.length = 0
for (const [k,v] of ZH_EXACT.entries()) zhSortedExact.push([k,v])
zhSortedExact.sort((a,b) => b[0].length - a[0].length)}
rebuildZhSorted()
const updateZhRu = (entries) => {if (!entries||typeof entries !== 'object') return
for (const [zhText,ruText] of Object.entries(entries)){if (typeof zhText !== 'string'||!ZH_CJK.test(zhText)||!ruText) continue
if (/\{[a-zA-Z_]\w*\}/.test(zhText)){const parts = zhText.split(/\{[a-zA-Z_]\w*\}/g)
if (parts.some((p) => p.length === 0)) continue
ZH_PATTERNS.push({re:new RegExp(parts.map(ZH_RE_ESC).join('([\\s\\S]*?)')),ruParts:ruText.split(/\{[a-zA-Z_]\w*\}/g)})}else{ZH_EXACT.set(zhText,ruText)}}
ZH_PATTERNS.sort((a,b) => b.re.source.length - a.re.source.length)
rebuildZhSorted()}
updateZhRu(ZH_RU)
const zhTranslateText = (text) => {const overrides = getOverrides()
if (overrides[text] !== undefined) return overrides[text]
const trimmed = text.trim()
if (overrides[trimmed] !== undefined) return text.replace(trimmed,overrides[trimmed])
if (!ZH_CJK.test(text)) return null
const exact = ZH_EXACT.get(text)
if (exact !== undefined) return exact
if (trimmed !== text){const exactTrimmed = ZH_EXACT.get(trimmed)
if (exactTrimmed !== undefined) return text.replace(trimmed,exactTrimmed)}
for (const p of ZH_PATTERNS){const m = p.re.exec(trimmed)
if (m&&m[0] === trimmed){let out = p.ruParts[0]
for (let i = 1;i < p.ruParts.length;i++) out += m[i]+p.ruParts[i]
return text.replace(trimmed,out)}}
let replaced = text
let changed = false
for (const [zhPhrase,ruPhrase] of zhSortedExact){if (zhPhrase.length >= 2&&replaced.includes(zhPhrase)){replaced = replaced.split(zhPhrase).join(ruPhrase)
changed = true}}
if (changed) return replaced
return null}
const DOM_EN_ATTRS = {}
const DOM_EN_TEXT = {"Auto mode": "Автоматический режим","Full access": "Полный доступ","Chat": "Чат","Trajectory": "Трассировка","Experts": "Эксперты",}
const ZH_NF = typeof NodeFilter !== 'undefined'?NodeFilter :{SHOW_ELEMENT:1,SHOW_TEXT:4,FILTER_ACCEPT:1,FILTER_REJECT:2,FILTER_SKIP:3}
const ZH_REJECT_TAGS = new Set(['SCRIPT','STYLE','CODE','PRE','TEXTAREA','INPUT','SELECT','KBD','SAMP','MATH'])
const _noTrSel = (typeof NO_TRANSLATE_SELECTORS !== 'undefined'&&Array.isArray(NO_TRANSLATE_SELECTORS))?NO_TRANSLATE_SELECTORS.join(',') :'code,pre,.monaco-editor,.monaco-diff-editor,.cm-editor,.CodeMirror,.xterm,[data-no-translate],[data-no-translation],.no-translate,[data-code-viewer],[data-worktree-branch],[data-git-hash],[data-file-path],[data-terminal]'
const BASE_REJECT_SEL = _noTrSel+',.katex,[data-latex],math,[data-chat-flow-status="running"],[data-turn-running],[data-turn-tail],[data-streaming="true"],.dsw-turn-running,[class*="streaming"],[class*="Streaming"],[contenteditable="true"],[data-composer-input],[role="textbox"]'
const ZH_REJECT_SEL = BASE_REJECT_SEL+',[data-chat-flow],[data-conversation-scroll],.chat-message,.markdown-body'
const isZhRejectedElement = (el) => {if (!el||el.nodeType !== 1) return false
if (ZH_REJECT_TAGS.has(el.tagName)) return true
if (typeof el.matches === 'function'?el.matches(ZH_REJECT_SEL) :(typeof el.closest === 'function'&&el.closest(ZH_REJECT_SEL) === el)) return true
return false}
const PROT_TAG_SEL = 'code,pre,script,style,textarea,input,select,kbd,samp'
const isProtectedTextNode = (node) => {const p = node.parentElement
if (!p) return true
if (p.closest(ZH_REJECT_SEL)||p.closest(PROT_TAG_SEL)) return true
const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (sel&&!sel.isCollapsed&&sel.rangeCount > 0){try {const range = sel.getRangeAt(0)
if (range.intersectsNode?range.intersectsNode(node) :(sel.containsNode&&sel.containsNode(node,true))){return true}} catch (e){D(e)}}
return false}
const ZH_ATTRS = (typeof TRANSLATABLE_ATTRS !== 'undefined'&&Array.isArray(TRANSLATABLE_ATTRS))?TRANSLATABLE_ATTRS :['title','placeholder','aria-label','aria-description']
const translateElAttrs = (el) => {if (!el||typeof el.getAttribute !== 'function') return
for (let i = 0;i < ZH_ATTRS.length;i++){const attr = ZH_ATTRS[i]
const v = el.getAttribute(attr)
if (!v) continue
const tr = v.trim()
if (!tr) continue
if (DOM_EN_TEXT[tr]) {el.setAttribute(attr, v.replace(tr, DOM_EN_TEXT[tr]))} else if (DOM_EN_ATTRS[tr]) {el.setAttribute(attr, v.replace(tr, DOM_EN_ATTRS[tr]))} else if (ZH_CJK.test(v)) {if (!zhRuLoaded) ensureZhRuLoaded()
const next = zhTranslateText(v)
if (next&&next !== v) el.setAttribute(attr,next)}}}
const ZH_WALKER = (root) => {try {if (!root) return
if (!isDomScannerEnabled()) return
if (runtime.getLocale&&runtime.getLocale().active !== 'ru') return
if (root.nodeType === 1){if (isZhRejectedElement(root)) return
if (typeof root.closest === 'function'&&root.closest(ZH_REJECT_SEL)) return
translateElAttrs(root)}
let activeSel = null
let activeRange = null
try {const s = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (s&&!s.isCollapsed&&s.rangeCount > 0){activeSel = s
activeRange = s.getRangeAt(0)}} catch (e){D(e)}
const walker = document.createTreeWalker(root,(ZH_NF.SHOW_ELEMENT||1) | (ZH_NF.SHOW_TEXT||4),{acceptNode(node){if (node.nodeType === 1){if (isZhRejectedElement(node)) return ZH_NF.FILTER_REJECT||2
translateElAttrs(node)
return ZH_NF.FILTER_SKIP||3}
if (node.nodeType === 3){if (!node.parentElement) return ZH_NF.FILTER_REJECT||2
if (activeRange){try {if (activeRange.intersectsNode?activeRange.intersectsNode(node) :(activeSel.containsNode&&activeSel.containsNode(node,true))){return ZH_NF.FILTER_REJECT||2}} catch (e){D(e)}}
return ZH_NF.FILTER_ACCEPT||1}
return ZH_NF.FILTER_SKIP||3}})
const hits = []
const curOverrides = getOverrides()
for (let node = walker.nextNode();node;node = walker.nextNode()){const val = node.nodeValue
if (!val) continue
const trimmed = val.trim()
if (!trimmed) continue
if (curOverrides[trimmed] !== undefined){node.nodeValue = val.replace(trimmed,curOverrides[trimmed])
continue}
if (trimmed.length >= 1&&ZH_CJK.test(val)){if (!zhRuLoaded) ensureZhRuLoaded()
hits.push(node)} else if (trimmed.length >= 1 && DOM_EN_TEXT[trimmed]) {node.nodeValue = val.replace(trimmed, DOM_EN_TEXT[trimmed])}}
for (const node of hits){const next = zhTranslateText(node.nodeValue)
if (next&&next !== node.nodeValue) node.nodeValue = next}} catch (err){D(err)}}
let zhWalking = false
const zhPendingRoots = new Set()
const queueZhWalk = (targetNode) => {if (!isDomScannerEnabled()) return
if (targetNode){zhPendingRoots.add(targetNode)} else if (typeof document !== 'undefined'&&document.body){zhPendingRoots.add(document.body)}
if (zhDebounceTimer) return
zhDebounceTimer = setTimeout(() => {zhDebounceTimer = null
if (zhWalking) return
zhWalking = true
try {const roots = Array.from(zhPendingRoots)
zhPendingRoots.clear()
if (roots.includes(document.body)){ZH_WALKER(document.body)}else{for (let i = 0;i < roots.length;i++){const r = roots[i]
if (r&&(r.nodeType === 9||(r.isConnected&&r.nodeType === 1))){ZH_WALKER(r)}}}} finally {zhWalking = false}},80)}
let unsubZhObserver = null
const syncZhDom = () => {try {if (typeof document === 'undefined') return
const ru = runtime.getLocale().active === 'ru'
const scannerOn = isDomScannerEnabled()
if (!ru||!scannerOn){if (unsubZhObserver){unsubZhObserver();unsubZhObserver = null}
if (zhDebounceTimer){clearTimeout(zhDebounceTimer);zhDebounceTimer = null}
zhPendingRoots.clear()
return}
if (!unsubZhObserver&&domMultiplexer){unsubZhObserver = domMultiplexer.subscribe('zh-dom',(nodes) => {for (let i = 0;i < nodes.length;i++){const node = nodes[i]
if (node&&node.nodeType === 1){if (typeof isStreamingNode === 'function'&&isStreamingNode(node)) continue
if (isZhRejectedElement(node)) continue
queueZhWalk(node)}}},{skipStreaming:true})}
queueZhWalk(document.body)} catch (err){D(err)}}
const unsubscribeZh = runtime.subscribe(syncZhDom)
ctx.effect(() => {const unsubscribeScope = typeof scope?.subscribe === 'function'?scope.subscribe(syncZhDom) :(() => {})
syncZhDom()
return () => {unsubscribeScope()
unsubscribeZh()
if (unsubZhObserver){unsubZhObserver();unsubZhObserver = null}
if (zhDebounceTimer){clearTimeout(zhDebounceTimer);zhDebounceTimer = null}
zhPendingRoots.clear()}},'dsh-russian-lang: zh-dom')
const TYPO_YO_PAIRS = [["еще","ещё"],["ее","её"],["черный","чёрный"],["черная","чёрная"],["черные","чёрные"],["зеленый","зелёный"],["желтый","жёлтый"],["легкий","лёгкий"],["тяжелый","тяжёлый"],["надежный","надёжный"],["дешевый","дешёвый"],["идет","идёт"],["дает","даёт"],["ведет","ведёт"],["несет","несёт"],["живет","живёт"],["привел","привёл"],["шел","шёл"],["нее","неё"],["мое","моё"],["серьезно","серьёзно"],["придется","придётся"],["насчет","насчёт"],["твое","твоё"],["свое","своё"],["пойдем","пойдём"],["пришел","пришёл"],["нашел","нашёл"],["идем","идём"],["вперед","вперёд"],["пошел","пошёл"],["ребенка","ребёнка"],["ребенок","ребёнок"],["счет","счёт"],["своем","своём"],["придет","придёт"],["ушел","ушёл"],["ждет","ждёт"],["мертв","мёртв"],["твоем","твоём"],["вернется","вернётся"],["днем","днём"],["найдем","найдём"],["пойдет","пойдёт"],["начнем","начнём"],["вернемся","вернёмся"],["остается","остаётся"],["принес","принёс"],["идешь","идёшь"],["трех","трёх"],["ребенком","ребёнком"],["самолет","самолёт"],["определенно","определённо"],["пойдешь","пойдёшь"],["умрет","умрёт"],["прием","приём"],["прошел","прошёл"],["убьет","убьёт"],["тетя","тётя"],["провел","провёл"],["произойдет","произойдёт"],["семьей","семьёй"],["пойдемте","пойдёмте"],["пройдет","пройдёт"],["возьмем","возьмём"],["вернешься","вернёшься"],["найдешь","найдёшь"],["живешь","живёшь"],["отчет","отчёт"],["займет","займёт"],["ждем","ждём"],["сошел","сошёл"],["вдвоем","вдвоём"],["найдет","найдёт"],["вел","вёл"],["живем","живём"],["зашел","зашёл"],["начнется","начнётся"],["путем","путём"],["подойдет","подойдёт"],["режиссер","режиссёр"],["уйдет","уйдёт"],["придешь","придёшь"],["идемте","идёмте"],["ведешь","ведёшь"],["пес","пёс"],["умрешь","умрёшь"],["ждешь","ждёшь"],["найдете","найдёте"],["найдется","найдётся"],["клево","клёво"],["поймешь","поймёшь"],["разберемся","разберёмся"],["времен","времён"],["введен","введён"],["включен","включён"],["включенных","включённых"],["возьмется","возьмётся"],["завершен","завершён"],["завершенного","завершённого"],["задает","задаёт"],["задается","задаётся"],["заменен","заменён"],["звезд","звёзд"],["звезды","звёзды"],["изменен","изменён"],["истек","истёк"],["незавершенная","незавершённая"],["неподтвержденные","неподтверждённые"],["несохраненные","несохранённые"],["обновлен","обновлён"],["обновленные","обновлённые"],["определен","определён"],["отклонен","отклонён"],["отменен","отменён"],["очередность","очерёдность"],["поврежден","повреждён"],["повторен","повторён"],["подключен","подключён"],["подтвержденные","подтверждённые"],["приемки","приёмки"],["раздает","раздаёт"],["разрешенная","разрешённая"],["разрешенные","разрешённые"],["создаем","создаём"],["сойдется","сойдётся"],["сохранен","сохранён"],["сохраненный","сохранённый"],["счету","счёту"],["тяжелые","тяжёлые"],["темная","тёмная"],["уберет","уберёт"],["удален","удалён"],["учетные","учётные"],["учетных","учётных"],["емкости","ёмкости"],["емкость","ёмкость"]]
const typoYo = makeTypoYo(TYPO_YO_PAIRS)
const getTypoConf = () => {try {const t = resolveTypography(scope.getSnapshot().value)
if (!t.enabled) return null
return {yo:t.yo}} catch (err){return null}}
const TYPO_REJECT_SEL = BASE_REJECT_SEL + ',a,button'
const isTypoRejectedEl = (el) => !el || el.nodeType !== 1 ? false : (ZH_REJECT_TAGS.has(el.tagName) || (typeof el.matches === 'function' ? el.matches(TYPO_REJECT_SEL) : (typeof el.closest === 'function' && el.closest(TYPO_REJECT_SEL) === el)))
const typoNode = (node,conf,skipClosest) => {const before = node.nodeValue
if (!before||!before.match||(before.match(/[\u0400-\u04FF]/g)||[]).length < 3) return
if (!skipClosest){const p = node.parentElement
if (!p || (typeof p.closest === 'function' && p.closest(TYPO_REJECT_SEL + ',' + PROT_TAG_SEL))) return}
if (/\$[^$\n]+\$/.test(before)) return
let after = typoQuotes(before)
after = typoDash(after)
after = typoPunct(after)
after = typoNbsp(after)
if (conf.yo) after = typoYo(after)
if (after !== before) node.nodeValue = after}
const typoWalk = (root,conf) => {if (!root) return
if (root.nodeType === 1 && (isTypoRejectedEl(root) || (typeof root.closest === 'function' && root.closest(TYPO_REJECT_SEL + ',' + PROT_TAG_SEL)))) return
let sel = null,rng = null
try {const s = typeof window !== 'undefined'&&window.getSelection&&window.getSelection();if (s&&!s.isCollapsed&&s.rangeCount > 0){sel = s;rng = s.getRangeAt(0)}} catch (err){rlDbg('storage',err)}
const walker = document.createTreeWalker(root,(ZH_NF.SHOW_ELEMENT||1) | (ZH_NF.SHOW_TEXT||4),{acceptNode(node){if (node.nodeType === 1) return isTypoRejectedEl(node)?(ZH_NF.FILTER_REJECT||2) :(ZH_NF.FILTER_SKIP||3)
if (node.nodeType === 3){if (!node.parentElement) return ZH_NF.FILTER_REJECT||2
if (rng){try {if (rng.intersectsNode?rng.intersectsNode(node) :(sel.containsNode&&sel.containsNode(node,true))) return ZH_NF.FILTER_REJECT||2} catch (err){rlDbg('storage',err)}}
return ZH_NF.FILTER_ACCEPT||1}
return ZH_NF.FILTER_SKIP||3}})
for (let node = walker.nextNode();node;node = walker.nextNode()) typoNode(node,conf,true)}
let typoObserver = null
let typoQueued = null
const flushTypo = () => {typoQueued = null
try {const conf = getTypoConf()
if (!conf||!typoPending.size) return
for (const root of typoPending){if (root.nodeType === 3) typoNode(root,conf)
else typoWalk(root,conf)}
typoPending.clear()} catch (err){D(err)}}
const typoPending = new Set()
const queueTypo = (roots) => {for (const r of roots) typoPending.add(r)
if (!typoQueued) typoQueued = requestAnimationFrame(flushTypo)}
let unsubTypoObserver = null
const syncTypo = () => {try {if (typeof document === 'undefined') return
const conf = getTypoConf()
const isRu = runtime.getLocale?runtime.getLocale().active === 'ru' :true
if (!isRu||!conf){if (unsubTypoObserver){unsubTypoObserver();unsubTypoObserver = null}
if (typoQueued){cancelAnimationFrame(typoQueued);typoQueued = null}
typoPending.clear()
return}
if (unsubTypoObserver){typoWalk(document.body,conf)
return}
typoWalk(document.body,conf)
unsubTypoObserver = domMultiplexer.subscribe('typography',(nodes) => {const roots = []
for (let i = 0;i < nodes.length;i++){const added = nodes[i]
if (added.nodeType === 3||added.nodeType === 1) roots.push(added)}
if (roots.length > 0) queueTypo(roots)},{skipStreaming:true})} catch (err){D(err)}}
ctx.effect(() => {const unsubscribeLocale = runtime.subscribe(syncTypo)
const unsubscribeScope = typeof scope?.subscribe === 'function'?scope.subscribe(syncTypo) :(() => {})
syncTypo()
return () => {unsubscribeLocale()
unsubscribeScope()
if (unsubTypoObserver){unsubTypoObserver();unsubTypoObserver = null}
if (typoQueued){cancelAnimationFrame(typoQueued);typoQueued = null}
typoPending.clear()}},'dsh-russian-lang: typography')
const layout = makeLayout(new Set(["не","что","ты","это","на","он","мы","как","вы","да","мне","нет","меня","так","но","его","все","она","тебя","если","за","бы","тебе","они","чтобы","же","есть","просто","из","для"]),new Set())
const layoutFixCandidate = layout.candidate
const learnWords = layout.learnWords
const layoutEnabled = () => scope.getSnapshot().value?.layoutConversion !== false
const layoutBadgeEnabled = () => scope.getSnapshot().value?.layoutBadge === true
const slashAliasesEnabled = () => {const val = scope.getSnapshot().value
const ruActive = runtime.getLocale?(runtime.getLocale().active === 'ru') :true
return ruActive&&val?.slashAliases !== false}
function setNativeInputValue(el,value,cursorStart,cursorEnd){if (!el) return
const oldVal = el.value||''
if (oldVal === value) return
const proto = el.tagName === 'TEXTAREA'?window.HTMLTextAreaElement.prototype :window.HTMLInputElement.prototype
const desc = Object.getOwnPropertyDescriptor(proto,'value')
if (desc&&desc.set){desc.set.call(el,value)}else{el.value = value}
if (el._valueTracker){el._valueTracker.setValue(value === ''?'__force__' :'')}
try {const propsKey = Object.keys(el).find((k) => k.startsWith('__reactProps$')||k.startsWith('__reactEventHandlers$'))
if (propsKey&&el[propsKey]&&typeof el[propsKey].onChange === 'function'){el[propsKey].onChange({target:el,currentTarget:el})}} catch (e){D(e)}
try {el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true}))} catch (e){el.dispatchEvent(new Event('input',{bubbles:true}))}
el.dispatchEvent(new Event('change',{bubbles:true}))
if (typeof cursorStart === 'number'&&typeof el.setSelectionRange === 'function'){const end = typeof cursorEnd === 'number'?cursorEnd :cursorStart
try {el.setSelectionRange(cursorStart,end)} catch (e){D(e)}}}
let layoutHintEl = null
const isComposerInput = (el) => {if (!el||typeof el.closest !== 'function') return false
if (el.closest('.settings, [role="dialog"], dialog, header, nav, [role="search"], .monaco-editor, .cm-editor, [data-russian-lang-inspector], .rl-card, .rl-settings, .rl-section-card, .search-box, .filter-box')){return false}
if (el.tagName === 'INPUT'){if (!el.closest('[data-composer-input], [data-composer], .chat-composer, [data-element="chat-composer"]')){return false}}
if (el.closest('[data-composer-input], [data-composer], [data-lexical-editor="true"], .composer, .chat-composer, form[data-chat-composer], .conversation-footer, [data-element="chat-composer"], [data-role="composer"]')){return true}
if (el.getAttribute('contenteditable') === 'true'&&(el.getAttribute('role') === 'textbox'||el.closest('[data-lexical-editor="true"]'))){return true}
if (el.tagName === 'TEXTAREA'&&el.closest('.chat, .conversation, [data-conversation], main, [role="main"]')){return true}
return false}
const layoutCurrentInput = (ev) => {if (ev&&ev.target){const t = ev.target
if (t.tagName === 'TEXTAREA'||(t.tagName === 'INPUT'&&(t.type === 'text'||!t.type))){return t}
const c = t.closest?t.closest('[data-composer-input], [contenteditable="true"], [role="textbox"]') :null
if (c) return c}
const el = document.activeElement
if (el){if (el.tagName === 'TEXTAREA'||(el.tagName === 'INPUT'&&(el.type === 'text'||!el.type))){return el}
const c = el.closest?el.closest('[data-composer-input], [contenteditable="true"], [role="textbox"]') :null
if (c) return c}
const focused = document.querySelector('[data-composer-input]:focus, [contenteditable="true"][role="textbox"]:focus, textarea:focus')||document.querySelector('[data-composer-input], [data-lexical-editor="true"]')
if (focused) return focused
return null}
function getCaretCharacterOffset(root){if (!root) return -1
const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (!sel||!sel.rangeCount) return -1
try {const range = sel.getRangeAt(0)
if (!root.contains(range.startContainer)) return -1
const preCaretRange = range.cloneRange()
preCaretRange.selectNodeContents(root)
preCaretRange.setEnd(range.startContainer,range.startOffset)
return preCaretRange.toString().length} catch (e){return -1}}
function setCaretCharacterOffset(root,offset){if (!root||offset < 0) return
const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (!sel) return
try {let current = 0
let targetNode = null
let targetOffset = 0
const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null)
let node = walker.nextNode()
while (node){const len = node.nodeValue.length
if (current+len >= offset){targetNode = node
targetOffset = Math.max(0,offset - current)
break}
current += len
node = walker.nextNode()}
if (targetNode){const range = document.createRange()
range.setStart(targetNode,targetOffset)
range.collapse(true)
sel.removeAllRanges()
sel.addRange(range)}} catch (e){D(e)}}
const isCaretInCode = (el,value,caretOffset) => {if (!el) return false
if (caretOffset == null||caretOffset < 0) caretOffset = (value||'').length
const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (sel&&sel.anchorNode&&sel.anchorNode.parentElement){if (sel.anchorNode.parentElement.closest('code, pre, .katex, [data-latex], math')) return true}
const textBefore = (value||'').slice(0,caretOffset)
const triple = textBefore.match(/```/g)
if (triple&&triple.length % 2 === 1) return true
const lastLine = textBefore.split('\n').pop()
const single = lastLine.match(/`/g)
if (single&&single.length % 2 === 1) return true
return false}
const getComposerText = (el) => {if (!el) return ''
if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){return el.value||''}
const host = (el.closest&&el.closest('[data-composer-input], [contenteditable="true"]'))||el
const raw = host.innerText !== undefined?host.innerText :(host.textContent||'')
return raw.replace(/\r/g,'').replace(/[\u200B\uFEFF]/g,'').replace(/\n+$/,'')}
const setComposerText = (el,value,cursorStart,cursorEnd) => {if (!el) return
if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){setNativeInputValue(el,value,cursorStart,cursorEnd)
return}
const host = (el.closest&&el.closest('[data-composer-input], [contenteditable="true"]'))||el
const initialOffset = typeof cursorStart === 'number'?cursorStart :getCaretCharacterOffset(host)
try {host.focus()
const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
if (sel){const range = document.createRange()
range.selectNodeContents(host)
sel.removeAllRanges()
sel.addRange(range)}
document.execCommand('insertText',false,value)
const targetOffset = typeof cursorStart === 'number'?cursorStart :(initialOffset >= 0?Math.min(initialOffset,value.length) :value.length)
setCaretCharacterOffset(host,targetOffset)} catch (e){D(e)}}
const layoutDismiss = () => {if (layoutHintEl){try {layoutHintEl.remove()} catch (e){D(e)}
layoutHintEl = null}}
const layoutShowHint = (inputEl,converted,direction) => {layoutDismiss()
if (!layoutBadgeEnabled()||!isComposerInput(inputEl)) return
layoutHintEl = document.createElement('div')
layoutHintEl.dataset.russianLangLayout = '1'
Object.assign(layoutHintEl.style,{position:'fixed',zIndex:'99999',background:'var(--dsw-alias-bg-layer-3)',color:'var(--dsw-alias-label-primary)',border:'1px solid var(--dsw-alias-border-l2)',borderRadius:'8px',padding:'6px 10px',fontSize:'13px',boxShadow:'var(--dsw-elevation-soft)',cursor:'pointer',maxWidth:'380px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'})
const label = direction === 'cyr2lat'?'Команда, не та раскладка' :'Не та раскладка'
layoutHintEl.textContent = label+': '+converted
layoutHintEl.addEventListener('mousedown',(ev) => {if (!layoutEnabled()) return
ev.preventDefault()
setComposerText(inputEl,converted)
learnWords(converted)
layoutDismiss()})
document.body.appendChild(layoutHintEl)
const r = inputEl.getBoundingClientRect()
layoutHintEl.style.left = (r.left+8)+'px'
const bottomPos = Math.max(10,window.innerHeight - r.top+6)
layoutHintEl.style.bottom = bottomPos+'px'}
let layoutBadgeEl = null
const layoutBadgeHide = () => {if (layoutBadgeEl){try {layoutBadgeEl.remove()} catch (e){D(e)}
layoutBadgeEl = null}}
const layoutBadge = (el) => {if (!layoutBadgeEnabled()||!isComposerInput(el)){layoutBadgeHide()
return}
const value = getComposerText(el)
if (!value||value.trim().length === 0){layoutBadgeHide()
return}
const detected = typeof detectInputLayout === 'function'?detectInputLayout(value) :null
const last = value.trim().slice(-1)
const isCyr = /[а-яё]/.test(last)
const isLat = /[a-z]/i.test(last)
const label = detected||(isCyr?'RU' :(isLat?'EN' :''))
if (!label){layoutBadgeHide();return}
if (!layoutBadgeEl){layoutBadgeEl = document.createElement('button')
layoutBadgeEl.type = 'button'
layoutBadgeEl.dataset.russianLangLayoutBadge = '1'
Object.assign(layoutBadgeEl.style,{position:'fixed',zIndex:'99998',background:'var(--dsw-alias-bg-layer-3)',color:'var(--dsw-alias-label-secondary)',border:'1px solid var(--dsw-alias-border-l2)',borderRadius:'6px',padding:'1px 6px',fontSize:'11px',cursor:'pointer',fontFamily:'monospace',lineHeight:'1.4',fontWeight:'600',boxShadow:'var(--dsw-elevation-soft)'})
layoutBadgeEl.title = 'Раскладка — клик: конвертировать (Alt+L)'
layoutBadgeEl.addEventListener('mousedown',(ev) => {if (!layoutEnabled()) return
ev.preventDefault()
const v = getComposerText(el)
const c = layoutFixCandidate(v,'lat2cyr')||layoutFixCandidate(v,'cyr2lat')
if (c){setComposerText(el,c.converted)
learnWords(c.converted)}})
document.body.appendChild(layoutBadgeEl)}
layoutBadgeEl.textContent = label
const r = el.getBoundingClientRect()
const top = Math.max(0,r.top+6)
const left = Math.max(0,r.right - 36)
layoutBadgeEl.style.left = left+'px'
layoutBadgeEl.style.top = top+'px'}
let isFormatting = false
const layoutOnInput = (ev) => {if (isFormatting) return
if (!layoutBadgeEnabled()){layoutDismiss()
layoutBadgeHide()
return}
try {const el = layoutCurrentInput(ev)
if (!el||!isComposerInput(el)){layoutDismiss()
layoutBadgeHide()
return}
const value = getComposerText(el)
if (!value||value.trim().length === 0){layoutDismiss()
layoutBadgeHide()
return}
layoutBadge(el)
if (value.trim().length < 4){layoutDismiss();return}
const latCount = (value.match(/[a-z]/g)||[]).length
const cyrCount = (value.match(/[а-яё]/g)||[]).length
if (latCount > cyrCount&&cyrCount === 0){const c = layoutFixCandidate(value,'lat2cyr')
if (c){layoutShowHint(el,c.converted,'ru');return}}
if (cyrCount > 0&&latCount === 0&&value.trim().startsWith('/')){const c = layoutFixCandidate(value,'cyr2lat')
if (c){layoutShowHint(el,c.converted,'cmd');return}}
layoutDismiss()} catch (err){D(err)}}
const unsubscribeLayout = runtime.subscribe(layoutOnInput)
ctx.effect(() => {if (typeof installSlashCommandInterceptor !== 'function') return () => {}
return installSlashCommandInterceptor({document:typeof document !== 'undefined'?document :null,rewrite:rewriteRussianSlashCommand,getText:getComposerText,setText:(el,nextVal) => {if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){setNativeInputValue(el,nextVal,nextVal.length,nextVal.length)}else{el.textContent = nextVal
el.dispatchEvent(new Event('input',{bubbles:true}))}},isComposer:isComposerInput,})},'dsh-russian-lang: slash-command-interceptor')
let xrayActive = false
const clearXrayHighlights = () => {if (typeof document === 'undefined') return
if (document.documentElement&&document.documentElement.dataset) delete document.documentElement.dataset.dshRuXray
if (typeof document.querySelectorAll === 'function'){document.querySelectorAll('[data-rl-xray-source]').forEach((el) => {el.removeAttribute('data-rl-xray-source')
if (el.dataset&&el.dataset.rlXrayOrigTitle !== undefined){if (el.dataset.rlXrayOrigTitle) el.setAttribute('title',el.dataset.rlXrayOrigTitle)
else el.removeAttribute('title')
delete el.dataset.rlXrayOrigTitle}})}}
const applyXrayHighlights = () => {if (typeof document === 'undefined'||!document.body||typeof document.querySelectorAll !== 'function') return
if (document.documentElement&&document.documentElement.dataset) document.documentElement.dataset.dshRuXray = '1'
const ov = getOverrides()
const nodes = document.querySelectorAll('button,a,span,label,h1,h2,h3,h4,p,div')
let marked = 0
for (let i = 0;i < nodes.length&&marked < 400;i++){const el = nodes[i]
if (!el||el.children.length > 0) continue
const txt = (el.textContent||'').trim()
if (!txt||txt.length > 160) continue
const meta = translationRegistry.get(txt)
const isOv = Object.prototype.hasOwnProperty.call(ov,txt)||(meta&&Object.prototype.hasOwnProperty.call(ov,`${meta.ns}.${meta.key}`))
const hasCyr = /[а-яёА-ЯЁ]/.test(txt)
const hasLat = /[a-zA-Z]{3,}/.test(txt)
let source = null
if (isOv) source = 'user-override'
else if (meta||hasCyr) source = 'ru'
else if (hasLat) source = 'fallback-en'
if (!source) continue
el.setAttribute('data-rl-xray-source',source)
if (el.dataset&&el.dataset.rlXrayOrigTitle === undefined){el.dataset.rlXrayOrigTitle = el.getAttribute('title')||''}
el.setAttribute('title',formatXrayTooltip({source,ns:meta?.ns||'',key:meta?.key||''}))
marked += 1}}
runtime.isXrayActive = () => xrayActive
runtime.toggleXray = (force) => {xrayActive = typeof force === 'boolean'?force :!xrayActive
if (xrayActive) applyXrayHighlights()
else clearXrayHighlights()
if (typeof runtime.notifyXrayChange === 'function') runtime.notifyXrayChange(xrayActive)
return xrayActive}
ctx.effect(() => {if (typeof document === 'undefined'||typeof document.addEventListener !== 'function') return () => {}
const onGlobalXrayKey = (ev) => {const isL = ev&&(ev.code === 'KeyL'||String(ev.key||'').toLowerCase() === 'l'||String(ev.key||'').toLowerCase() === 'д')
if (ev&&ev.altKey&&ev.shiftKey&&!ev.ctrlKey&&!ev.metaKey&&isL){ev.preventDefault()
runtime.toggleXray()}}
document.addEventListener('keydown',onGlobalXrayKey,true)
return () => {try {document.removeEventListener('keydown',onGlobalXrayKey,true)} catch (err){D(err)}
xrayActive = false
clearXrayHighlights()}},'dsh-russian-lang: xray-mode')
const layoutOnKeydown = (ev) => {if (ev.key === 'Escape'){layoutDismiss()
layoutBadgeHide()
return}
const el = layoutCurrentInput(ev)
if (!el) return
const value = getComposerText(el)
const isLKey = ev.code === 'KeyL'||ev.key.toLowerCase() === 'l'||ev.key.toLowerCase() === 'д'
if (ev.altKey&&ev.shiftKey&&!ev.ctrlKey&&!ev.metaKey&&isLKey){ev.preventDefault()
if (typeof runtime.toggleXray === 'function') runtime.toggleXray()
return}
const isL = ev.code === 'KeyL'||ev.key.toLowerCase() === 'l'||ev.key.toLowerCase() === 'д'
if (layoutEnabled()&&ev.altKey&&!ev.shiftKey&&!ev.ctrlKey&&!ev.metaKey&&isL){const sel = typeof window !== 'undefined'&&window.getSelection&&window.getSelection()
const selectedText = (sel&&!sel.isCollapsed)?sel.toString() :''
if (selectedText){const c = layoutFixCandidate(selectedText,'lat2cyr')||layoutFixCandidate(selectedText,'cyr2lat')
if (c){ev.preventDefault()
isFormatting = true
try {if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){const sStart = el.selectionStart||0
const sEnd = el.selectionEnd||sStart
const nextVal = value.slice(0,sStart)+c.converted+value.slice(sEnd)
setNativeInputValue(el,nextVal,sStart,sStart+c.converted.length)}else{document.execCommand('insertText',false,c.converted)}
learnWords(c.converted)} finally {isFormatting = false}
return}}
const c = layoutFixCandidate(value,'lat2cyr')||layoutFixCandidate(value,'cyr2lat')
if (c){ev.preventDefault()
isFormatting = true
try {if (el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'){const sStart = el.selectionStart||0
const sEnd = el.selectionEnd||sStart
setNativeInputValue(el,c.converted,sStart,sEnd)}else{const host = (el.closest&&el.closest('[data-composer-input], [contenteditable="true"]'))||el
const offset = getCaretCharacterOffset(host)
setComposerText(el,c.converted,offset,offset)}
learnWords(c.converted)} finally {isFormatting = false}}
return}
if (ev.key === 'Enter'&&!ev.shiftKey&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey){const typoLive = resolveTypography(scope?scope.getSnapshot().value :null).liveInput
if (typoLive&&typeof formatInputLive === 'function'&&(el.tagName === 'TEXTAREA'||el.tagName === 'INPUT')){const formatted = formatInputLive(value)
if (formatted&&formatted !== value){setNativeInputValue(el,formatted,formatted.length,formatted.length)}}}
try {const typoLive = resolveTypography(scope?scope.getSnapshot().value :null).liveInput
if (typoLive&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey){const isTextarea = el.tagName === 'TEXTAREA'||el.tagName === 'INPUT'
if (isTextarea){const caretPos = el.selectionStart||0
if (!isCaretInCode(el,value,caretPos)){const textBefore = caretPos >= 0?value.slice(0,caretPos) :value
if (ev.key === '-'&&textBefore.endsWith('-')){ev.preventDefault()
isFormatting = true
try {const nextVal = value.slice(0,caretPos - 1)+'—'+value.slice(el.selectionEnd||caretPos)
setNativeInputValue(el,nextVal,caretPos,caretPos)} finally {isFormatting = false}
return}
if (ev.key === '"'){ev.preventDefault()
isFormatting = true
try {const prevChar = textBefore.slice(-1)
const isOpening = !textBefore||/[\s([{-]/.test(prevChar)
const quoteChar = isOpening?'«' :'»'
const nextVal = value.slice(0,caretPos)+quoteChar+value.slice(el.selectionEnd||caretPos)
setNativeInputValue(el,nextVal,caretPos+1,caretPos+1)} finally {isFormatting = false}
return}}}}} catch (e){D(e)}}
const escapeHtml = (s) => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g, '&quot;')
const getInspectorContainer = () => {if (typeof document === 'undefined') return null
let host = document.getElementById('dsh-ru-inspector-host')
if (!host){if (typeof document.createElement === 'function'&&document.body&&typeof document.body.appendChild === 'function'){host = document.createElement('div')
host.id = 'dsh-ru-inspector-host'
if (typeof host.setAttribute === 'function') host.setAttribute('data-dsh-ru-version','0.5.3')
host.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:visible;z-index:2147483647;pointer-events:none'
if (typeof host.attachShadow === 'function'){try {const shadow = host.attachShadow({mode:'open'})
const scopedStyle = document.createElement('style')
scopedStyle.textContent = (typeof RL_CSS !== 'undefined'?RL_CSS :'')+'\n:host{pointer-events:none;}\n.rl-modal-mask,.rl-inspector-pill,.rl-modal-box{pointer-events:auto;}\n.rl-inspector-hover{pointer-events:none;}'
shadow.appendChild(scopedStyle)
document.body.appendChild(host)
return shadow} catch {void 0}}}
return document.body||null}
return host.shadowRoot||document.body||host}
const getHoverBox = () => {if (typeof document === 'undefined') return null
if (!hoverBoxEl){hoverBoxEl = document.createElement('div')
hoverBoxEl.id = 'dsh-ru-inspector-hover'
hoverBoxEl.className = 'rl-inspector-hover'
hoverBoxEl.innerHTML = '<span class="rl-inspector-badge"></span>'
const c = getInspectorContainer()
if (c&&typeof c.appendChild === 'function') c.appendChild(hoverBoxEl)}
return hoverBoxEl}
updateInspectorPill = () => {if (typeof document === 'undefined') return
if (!pillEl){pillEl = createInspectorPillElement({isActive:isInspectorActive,doc:document,onToggle:(active) => {isInspectorActive = active
if (!active&&hoverBoxEl) hoverBoxEl.style.display = 'none'}})
const c = getInspectorContainer()
if (c&&typeof c.appendChild === 'function') c.appendChild(pillEl)}
pillEl.style.display = isInspectorActive?'flex' :'none'
if (isInspectorActive&&pillEl.classList) pillEl.classList.add('rl-inspector-pill-active')}
const openProposalModal = (info) => {if (typeof document === 'undefined') return
const _c0 = getInspectorContainer();const oldP = _c0?.querySelector?_c0.querySelector('#dsh-ru-proposal-modal') :null
if (oldP) oldP.remove()
const pmodal = document.createElement('div')
pmodal.id = 'dsh-ru-proposal-modal'
pmodal.className = 'rl-modal-mask'
pmodal.style.zIndex = '100001'
const r = (lbl,val,cls) => val?'<div class="rl-diff-row"><span style="color:var(--rl-ls);font-size:11px;">'+lbl+'</span><code class="rl-code-box '+(cls||'')+'">'+escapeHtml(val)+'</code></div>' :''
pmodal.innerHTML = '<div class="rl-modal-box" style="max-width:540px;max-height:90vh;overflow-y:auto;"><div style="display:flex;justify-content:space-between;align-items:center;"><div style="font-weight:600;font-size:14px;">💡 Предложение перевода</div><button type="button" class="rl-proposal-close-btn" style="background:none;border:none;color:var(--rl-ls);font-size:18px;cursor:pointer;">&times;</button></div><div style="font-size:12px;color:var(--rl-ls);line-height:1.4;">Предложение оформляется как публичный запрос на улучшение перевода в проекте. Локальные оверрайды не изменяются.</div><div class="rl-sub-box"><div style="font-weight:600;font-size:11px;">Сравнение вариантов</div>'+r('Оригинал (EN/ZH):',info.origText)+r('Текущий перевод (было):',info.currentTranslation||info.rawText)+r('Активный локальный оверрайд:',info.overrideText,'rl-color-warn')+r('Предлагаемый перевод (стало):',info.proposal,'rl-color-brand')+'</div><div class="rl-meta-box"><div>• <b>Namespace</b>: <code>'+escapeHtml(info.ns||'(DOM узел)')+'</code></div><div>• <b>Ключ</b>: <code>'+escapeHtml(info.key||'(DOM узел)')+'</code></div>'+(info.plugin?'<div>• <b>Плагин</b>: <code>'+escapeHtml(info.plugin)+'</code></div>' :'')+'<div>• <b>Версия</b>: <code>0.5.3</code></div></div><div><label style="font-size:12px;font-weight:500;display:block;margin-bottom:4px;">Пояснение (необязательно):</label><textarea class="rl-proposal-comment rl-select" placeholder="Почему этот вариант лучше..." style="min-height:50px;width:100%;resize:vertical;font-family:inherit;"></textarea></div><div class="rl-proposal-result" style="display:none;font-size:12px;padding:8px 10px;border-radius:6px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent);color:var(--dsw-alias-state-success-primary);"></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;"><button type="button" class="rl-btn rl-proposal-cancel-btn">Отмена</button><button type="button" class="rl-btn rl-btn-primary rl-proposal-submit-btn">🚀 Создать issue</button></div></div>'
const closeProposal = () => pmodal.remove()
pmodal.querySelector('.rl-proposal-close-btn').onclick = closeProposal
pmodal.querySelector('.rl-proposal-cancel-btn').onclick = closeProposal
pmodal.onclick = (e) => {if (e.target === pmodal) closeProposal()}
const submitBtn = pmodal.querySelector('.rl-proposal-submit-btn')
const commentArea = pmodal.querySelector('.rl-proposal-comment')
const resultDiv = pmodal.querySelector('.rl-proposal-result')
submitBtn.onclick = () => {if (submitBtn.disabled) return
submitBtn.disabled = true
submitBtn.textContent = 'Подготовка…'
const commentVal = commentArea.value.trim()
const payload = buildProposalPayload(info,info.origText||info.rawText,info.proposal,commentVal,'0.5.3')
const issueUrl = makeIssueUrl(payload,'0.5.3')
try {window.open(issueUrl,'_blank')} catch (_){D(_)}
resultDiv.style.display = 'block'
resultDiv.innerHTML = 'Форма создания issue открыта в новой вкладке. Если окно заблокировано браузером: <a href="'+escapeHtml(issueUrl)+'" target="_blank" rel="noopener noreferrer" style="color:inherit;font-weight:600;text-decoration:underline;">Нажмите сюда для перехода</a>'
submitBtn.textContent = '✓ Открыто'
setTimeout(() => {submitBtn.disabled = false
submitBtn.textContent = '🚀 Создать issue'},3000)}
const _c = getInspectorContainer();(_c||document.body).appendChild(pmodal)}
const openInspectorModal = (meta,rawText,targetElement) => {if (typeof document === 'undefined') return
if (hoverBoxEl) hoverBoxEl.style.display = 'none'
const _c1 = getInspectorContainer();const old = _c1?.querySelector?_c1.querySelector('#dsh-ru-inspector-modal') :null
if (old) old.remove()
const modal = document.createElement('div')
modal.id = 'dsh-ru-inspector-modal'
modal.className = 'rl-modal-mask'
const k = meta ? (meta.ns && meta.key ? meta.ns + '.' + meta.key : (meta.key || '')) : ''
const ns = meta&&meta.ns?meta.ns :''
const origText = meta?(meta.zh||meta.en||'') :''
const LBL = {override:'✍️ Оверрайд',dom_zh:'🟡 DOM ZH',dom_zh_original:'🟡 DOM ZH (Оригинал)',dom_en:'🟡 DOM EN',dom_en_original:'🟡 DOM EN (Оригинал)',untranslated_zh:'🔴 Не переведено (ZH)',untranslated_en:'🔴 Не переведено (EN)'}
const srcLabel = meta?(meta.source === 'dictionary'?('🟢 Словарь'+(ns?' '+ns :'')) :(LBL[meta.source]||'Текст')) :'Текст'
const currentTranslation = (meta&&meta.value)||rawText
modal.innerHTML = '<div class="rl-modal-box"><div style="display:flex;justify-content:space-between;align-items:center;"><div style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px;"><span>🔍 Инспектор перевода</span><span class="rl-badge rl-badge-dim" style="font-size:11px;"></span></div><button type="button" class="rl-btn-close" style="background:none;border:none;color:var(--dsw-alias-label-secondary);font-size:18px;cursor:pointer;">&times;</button></div><div class="rl-sub-box"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;"><span style="color:var(--dsw-alias-label-secondary);">Ключ:</span><div style="display:flex;gap:6px;align-items:center;"><code class="rl-modal-key" style="color:var(--dsw-alias-brand-primary);font-weight:600;font-size:12px;"></code><button type="button" class="rl-btn rl-copy-key-btn" style="padding:1px 6px;height:20px;font-size:10px;" title="Скопировать ключ">📋</button></div></div><div class="rl-modal-orig-row" style="color:var(--dsw-alias-label-secondary);word-break:break-word;display:none;">Оригинал: <b class="rl-orig-text" style="color:var(--dsw-alias-label-primary);"></b></div><div style="color:var(--dsw-alias-label-secondary);word-break:break-word;">Текущий текст: <b class="rl-raw-text" style="color:var(--dsw-alias-label-primary)"></b></div></div><div><label style="font-size:12px;font-weight:500;color:var(--dsw-alias-label-primary);display:block;margin-bottom:4px;">Ваш вариант перевода (оверрайд):</label><textarea class="rl-edit-val rl-select" placeholder="Ваш перевод..." style="min-height:60px;font-family:inherit;width:100%;resize:vertical;"></textarea></div><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><div style="display:flex;gap:6px;align-items:center;"><button type="button" class="rl-btn rl-copy-report-btn" style="font-size:11px;">📋 Скопировать репорт</button><button type="button" class="rl-btn rl-propose-btn" style="font-size:11px;" title="Предложить официальное исправление в проект">💡 Предложить исправление</button></div><div style="display:flex;gap:6px;">'+(meta&&meta.source === 'override'?'<button type="button" class="rl-btn rl-reset-override-btn" style="color:var(--dsw-alias-state-error-primary);font-size:11px;">Сбросить</button>' :'')+'<button type="button" class="rl-btn rl-cancel-btn">Отмена</button><button type="button" class="rl-btn rl-btn-primary rl-save-btn">✓ Применить оверрайд</button></div></div></div>'
modal.querySelector('.rl-badge-dim').textContent = srcLabel
modal.querySelector('.rl-modal-key').textContent = k||'(текстовый узел)'
if (origText){const row = modal.querySelector('.rl-modal-orig-row')
if (row) row.style.display = 'block'
const el = modal.querySelector('.rl-orig-text')
if (el) el.textContent = origText}
modal.querySelector('.rl-raw-text').textContent = rawText
const textarea = modal.querySelector('.rl-edit-val')
textarea.value = currentTranslation
modal.querySelector('.rl-btn-close').onclick = () => modal.remove()
modal.querySelector('.rl-cancel-btn').onclick = () => modal.remove()
modal.onclick = (e) => {if (e.target === modal) modal.remove()}
const copyKeyBtn = modal.querySelector('.rl-copy-key-btn')
if (copyKeyBtn){copyKeyBtn.onclick = () => {try {navigator.clipboard.writeText(k||rawText)} catch (err){D(err)}
copyKeyBtn.textContent = '✓'
setTimeout(() => {copyKeyBtn.textContent = '📋'},1500)}}
const copyReportBtn = modal.querySelector('.rl-copy-report-btn')
if (copyReportBtn){copyReportBtn.onclick = () => {const payload = buildReportIssuePayload({namespace:ns||'ui',key:k||rawText,en:origText||rawText,ru:textarea.value.trim()||rawText,dshVersion:'0.4.0-rc.2',pluginVersion:'0.5.3',})
const jsonText = JSON.stringify(payload,null,2)
try {navigator.clipboard.writeText(jsonText)} catch (err){D(err)}
copyReportBtn.textContent = '✓ JSON скопирован'
const issueUrl = buildReportIssueUrl(payload)
if (typeof window !== 'undefined'&&typeof window.open === 'function'&&copyReportBtn.dataset.openIssue === '1'){window.open(issueUrl,'_blank','noopener,noreferrer')}
copyReportBtn.dataset.lastReportJson = jsonText
copyReportBtn.dataset.lastIssueUrl = issueUrl
setTimeout(() => {copyReportBtn.textContent = '📋 JSON репорта'},2000)}}
const proposeBtn = modal.querySelector('.rl-propose-btn')
if (proposeBtn){proposeBtn.onclick = () => {const proposalVal = textarea.value.trim()
if (!proposalVal){alert('Пожалуйста, введите предлагаемый вариант перевода.')
return}
if (proposalVal === rawText||(origText&&proposalVal === origText)){if (typeof window !== 'undefined'&&typeof window.confirm === 'function'){if (!window.confirm('Предложенный перевод совпадает с текущим значением. Всё равно продолжить?')){return}}}
const phCheck = typeof validatePlaceholders === 'function'?validatePlaceholders(origText||rawText,proposalVal) :{valid:true}
if (!phCheck.valid){if (typeof window !== 'undefined'&&typeof window.confirm === 'function'){if (!window.confirm('Внимание: '+phCheck.error+'\nВсё равно открыть форму предложения?')){return}}}
openProposalModal({meta,rawText,origText,currentTranslation,proposal:proposalVal,overrideText:getOverrides()[k||rawText]||null,targetKey:k||rawText,ns,key:k,plugin:(meta&&meta.plugin)||ns})}}
const saveBtn = modal.querySelector('.rl-save-btn')
const resetBtn = modal.querySelector('.rl-reset-override-btn')
if (resetBtn){resetBtn.onclick = async () => {const targetKey = k||rawText
const cur = getOverrides()
const updated = Object.assign({},cur)
delete updated[targetKey]
resetBtn.disabled = true
try {const res = await Promise.resolve(scope.set('overrides',updated))
if (res === false) throw new Error('Reset rejected')
modal.remove()
if (typeof queueZhWalk === 'function') queueZhWalk()} catch (err){resetBtn.disabled = false
console.warn('dsh-russian-lang: reset override failed',err&&err.message||err)}}}
const inspSnap = typeof scope?.getSnapshot === 'function'?scope.getSnapshot() :{status:'ready',writable:true}
if (inspSnap.status !== 'ready'||inspSnap.writable === false){if (saveBtn){saveBtn.disabled = true
saveBtn.title = 'Настройки доступны только для чтения'}
if (resetBtn) resetBtn.disabled = true}
if (saveBtn){saveBtn.onclick = async () => {const val = textarea.value.trim()
const targetKey = k||rawText
if (!targetKey||!val||saveBtn.disabled) return
const cur = getOverrides()
const updated = Object.assign({},cur,{[targetKey]:val})
saveBtn.disabled = true
saveBtn.textContent = 'Сохранение…'
try {const res = await Promise.resolve(scope.set('overrides',updated))
if (res === false) throw new Error('Save rejected')
if (targetElement){try {if (targetElement.childNodes&&targetElement.childNodes.length === 1&&targetElement.childNodes[0].nodeType === 3){targetElement.childNodes[0].nodeValue = val}else{targetElement.textContent = val}} catch (err){D(err)}}
saveBtn.textContent = '✓ Применено'
if (typeof queueZhWalk === 'function') queueZhWalk()
setTimeout(() => modal.remove(),500)} catch (err){saveBtn.disabled = false
saveBtn.textContent = 'Ошибка сохранения'
console.warn('dsh-russian-lang: save override failed',err&&err.message||err)}}}
const _mc = getInspectorContainer();(_mc||document.body).appendChild(modal)
setTimeout(() => textarea.focus(),50)}
const inspectorOnClick = (e) => {if (!e.altKey&&!isInspectorActive) return
if (e.target&&e.target.closest&&(e.target.closest('#dsh-ru-inspector-modal')||e.target.closest('#dsh-ru-inspector-pill'))) return
const raw = (e.target&&(e.target.innerText||e.target.textContent)||'').trim()
if (!raw) return
e.preventDefault()
e.stopPropagation()
const meta = translationRegistry.get(raw) || (typeof findTranslationKey === 'function' ? findTranslationKey(raw, RU, getOverrides(), ZH_RU, DOM_EN_TEXT, { detectUntranslated: true }) : null)
openInspectorModal(meta,raw,e.target)}
const inspectorOnMouseMove = (e) => {if (!isInspectorActive&&!e.altKey){if (hoverBoxEl&&hoverBoxEl.style.display !== 'none') hoverBoxEl.style.display = 'none'
return}
if (!e.target||(e.target.closest&&(e.target.closest('#dsh-ru-inspector-modal')||e.target.closest('#dsh-ru-inspector-pill')||e.target.closest('#dsh-ru-inspector-hover')))) return
const raw = (e.target.innerText||e.target.textContent||'').trim()
if (!raw||raw.length > 200){if (hoverBoxEl) hoverBoxEl.style.display = 'none'
return}
const box = getHoverBox()
if (!box) return
const rect = e.target.getBoundingClientRect()
box.style.top = (rect.top+window.scrollY)+'px'
box.style.left = (rect.left+window.scrollX)+'px'
box.style.width = rect.width+'px'
box.style.height = rect.height+'px'
box.style.display = 'block'
const badge = box.querySelector('.rl-inspector-badge')
if (badge) {const meta = translationRegistry.get(raw) || (typeof findTranslationKey === 'function' ? findTranslationKey(raw, RU, getOverrides(), ZH_RU, DOM_EN_TEXT, { detectUntranslated: true }) : null)
let title = '🔍 Клик: инспекция'
if (meta){if (meta.source === 'override') title = '✍️ '+meta.key
else if (meta.source === 'dictionary') title = '🟢 '+(meta.ns?meta.ns+'.' :'')+meta.key
else if (meta.source === 'dom_zh') title = '🟡 '+meta.zh
else if (meta.source === 'dom_en') title = '🟡 '+meta.en
else if (meta.source === 'untranslated_zh') title = '🔴 ZH'
else if (meta.source === 'untranslated_en') title = '🔴 EN'}
badge.textContent = title}}
let isAltHeld = false
let isMouseMoveAttached = false
const updateMouseMoveListener = () => {const shouldListen = isInspectorActive||isAltHeld
if (shouldListen&&!isMouseMoveAttached){document.addEventListener('mousemove',inspectorOnMouseMove,true)
document.addEventListener('click',inspectorOnClick,true)
isMouseMoveAttached = true} else if (!shouldListen&&isMouseMoveAttached){document.removeEventListener('mousemove',inspectorOnMouseMove,true)
document.removeEventListener('click',inspectorOnClick,true)
isMouseMoveAttached = false
if (hoverBoxEl) hoverBoxEl.style.display = 'none'}}
const inspectorOnKeyDown = (e) => {if (e.key === 'Alt'){isAltHeld = true
updateMouseMoveListener()}
if (e.altKey&&(e.key === 'i'||e.key === 'I'||e.code === 'KeyI')){e.preventDefault()
isInspectorActive = !isInspectorActive
updateInspectorPill()
updateMouseMoveListener()
if (!isInspectorActive&&hoverBoxEl) hoverBoxEl.style.display = 'none'}}
const inspectorOnKeyUp = (e) => {if (e.key === 'Alt'){isAltHeld = false
updateMouseMoveListener()
if (!isInspectorActive&&hoverBoxEl) hoverBoxEl.style.display = 'none'}}
const onWindowBlur = () => {if (isAltHeld){isAltHeld = false
updateMouseMoveListener()}}
ctx.effect(() => {document.addEventListener('keydown',inspectorOnKeyDown,true)
document.addEventListener('keyup',inspectorOnKeyUp,true)
if (typeof window !== 'undefined'&&typeof window.addEventListener === 'function') window.addEventListener('blur',onWindowBlur)
return () => {document.removeEventListener('keydown',inspectorOnKeyDown,true)
document.removeEventListener('keyup',inspectorOnKeyUp,true)
if (typeof window !== 'undefined'&&typeof window.removeEventListener === 'function') window.removeEventListener('blur',onWindowBlur)
if (isMouseMoveAttached){document.removeEventListener('mousemove',inspectorOnMouseMove,true)
document.removeEventListener('click',inspectorOnClick,true)
isMouseMoveAttached = false}
const _c2 = getInspectorContainer();const m = _c2?.querySelector?_c2.querySelector('#dsh-ru-inspector-modal') :null;if (m) m.remove();const _p = _c2?.querySelector?_c2.querySelector('#dsh-ru-proposal-modal') :null;if (_p) _p.remove();const _h = document.getElementById('dsh-ru-inspector-host');if (_h) _h.remove()
if (hoverBoxEl){hoverBoxEl.remove();hoverBoxEl = null}
if (pillEl){pillEl.remove();pillEl = null}}},'dsh-russian-lang: inspector')
let unsubToastObserver = null
ctx.effect(() => {const syncToastObserver = () => {if (typeof document === 'undefined'||!document.body) return
if (!isDomScannerEnabled()){if (unsubToastObserver){unsubToastObserver();unsubToastObserver = null}
return}
if (unsubToastObserver) return
const toastObserver = unsubToastObserver = domMultiplexer.subscribe('toast-humanizer',(nodes) => {for (let i = 0;i < nodes.length;i++){const node = nodes[i]
if (!node||node.nodeType !== 1) continue
if (node.matches&&(node.matches('.dsw-toast, [role="alert"], .toast, .ant-message-notice'))){const text = (node.innerText||node.textContent||'').trim()
if (/failed to fetch|network error|econnrefused|etimedout/i.test(text)){const h = typeof humanizeError === 'function'?humanizeError(text) :null
if (h&&h.title){const targetEl = node.querySelector('.toast-body, .ant-message-custom-content')||node
targetEl.textContent = h.title+': '+h.message}}}}},{skipStreaming:true})}
const unsubScopeToast = typeof scope?.subscribe === 'function'?scope.subscribe(syncToastObserver) :(() => {})
syncToastObserver()
return () => {unsubScopeToast()
if (unsubToastObserver){unsubToastObserver();unsubToastObserver = null}}},'dsh-russian-lang: toast-humanizer')
ctx.effect(() => {let isLayoutListenersAttached = false
const syncLayoutListeners = () => {const needed = layoutEnabled()||layoutBadgeEnabled()
if (needed&&!isLayoutListenersAttached){document.addEventListener('input',layoutOnInput,true)
document.addEventListener('keydown',layoutOnKeydown,true)
document.addEventListener('focusout',onFocusOut,true)
document.addEventListener('pointerdown',onPointerDown,true)
isLayoutListenersAttached = true} else if (!needed&&isLayoutListenersAttached){document.removeEventListener('input',layoutOnInput,true)
document.removeEventListener('keydown',layoutOnKeydown,true)
document.removeEventListener('focusout',onFocusOut,true)
document.removeEventListener('pointerdown',onPointerDown,true)
isLayoutListenersAttached = false
layoutDismiss()
layoutBadgeHide()}}
const unsubscribeSettings = scope.subscribe(() => {syncLayoutListeners()
if (!layoutEnabled()||!layoutBadgeEnabled()){layoutDismiss()
layoutBadgeHide()}})
const onFocusOut = (ev) => {const related = ev.relatedTarget
if (related&&(related === layoutBadgeEl||related === layoutHintEl)) return
setTimeout(() => {const active = document.activeElement
if (!active||!isComposerInput(active)){layoutDismiss()
layoutBadgeHide()}},120)}
const onPointerDown = (ev) => {const t = ev.target
if (layoutBadgeEl&&layoutBadgeEl.contains(t)) return
if (layoutHintEl&&layoutHintEl.contains(t)) return
if (isComposerInput(t)) return
layoutDismiss()
layoutBadgeHide()}
syncLayoutListeners()
return () => {unsubscribeSettings()
unsubscribeLayout()
if (isLayoutListenersAttached){document.removeEventListener('input',layoutOnInput,true)
document.removeEventListener('keydown',layoutOnKeydown,true)
document.removeEventListener('focusout',onFocusOut,true)
document.removeEventListener('pointerdown',onPointerDown,true)
isLayoutListenersAttached = false}
layoutDismiss()
layoutBadgeHide()}},'dsh-russian-lang: layout')
if (!ctx.slots||!React) return
const toggleRu = (wantRu) => {try {if (runtime.getLocale().active === wantRu) return
runtime.setLocale(wantRu?'ru' :'en')} catch (err){console.warn('dsh-russian-lang: toggle failed',err)}}
const registerPluginsItem = () => {return ctx.slots.inject('plugins.item', () => ctx.slots.register({name: 'plugins.item',id: FORM_NS,order: 60,label: () => 'Russian language',locale: SETTINGS_NS_NAME,inject: () => ({ scope, runtime, toggleRu }),}, SettingsCard),)}
if (typeof configForms?.whileServed === 'function') {ctx.effect(() => configForms.whileServed([FORM_NS], registerPluginsItem), 'dsh-russian-lang: plugins.item')} else {registerPluginsItem()}
ctx.slots.inject('plugins.row.config',() => ctx.slots.register({name:'plugins.row.config',key:ROW_CONFIG_KEY,locale:SETTINGS_NS_NAME,inject:() => ({scope,runtime,toggleRu}),},SettingsCard),)
try {ctx.slots.inject('conversation.session.header.utilities',() => ctx.slots.register({name:'conversation.session.header.utilities',id:'dsh-russian-lang-quick-switch',order:100,locale:SETTINGS_NS_NAME,inject:() => ({scope,runtime,toggleRu}),},QuickLangSwitch),)} catch (err){D(err)}
try {ctx.slots.inject('conversation.chat.assistant-actions',() => ctx.slots.register({name:'conversation.chat.assistant-actions',id:'dsh-russian-lang-translate-action',order:50,locale:SETTINGS_NS_NAME,},typeof React.memo === 'function'?React.memo(TranslateTurnAction) :TranslateTurnAction),)} catch (err){D(err)}
try {ctx.slots.inject('conversation.session.header.utilities',() => ctx.slots.register({name:'conversation.session.header.utilities',id:'dsh-russian-lang-md-export',order:101,locale:SETTINGS_NS_NAME,inject:() => ({runtime}),},ExportMarkdownButton),)} catch (err){D(err)}
module.exports.isProtectedTextNode = isProtectedTextNode
module.exports.ZH_WALKER = ZH_WALKER}
function QuickLangSwitch(props){const inj = typeof props.inject === 'function'?(props.inject()||{}) :(props.inject||{})
const scope = props.scope||inj.scope
const runtime = props.runtime||inj.runtime
const toggleRu = props.toggleRu||inj.toggleRu
const [snap,setSnap] = React.useState(() => (scope&&typeof scope.getSnapshot === 'function'?scope.getSnapshot() :{status:'ready',value:{}}))
const [locale,setLocaleState] = React.useState(runtime?(runtime.getLocale().active||'en') :'ru')
React.useEffect(() => {if (!scope||typeof scope.subscribe !== 'function') return
const un = scope.subscribe(() => setSnap(scope.getSnapshot()))
setSnap(scope.getSnapshot())
return un},[scope])
React.useEffect(() => {if (!runtime) return
return runtime.subscribe(() => {try {setLocaleState(runtime.getLocale().active||'en')} catch (e){D(e)}})},[runtime])
if (snap.status !== 'ready'||snap.value?.quickSwitch === false) return null
const isRu = locale === 'ru'
return h('button',{type:'button',className:'rl-lang-chip'+(isRu?' rl-lang-chip-active' :''),title:isRu?'Интерфейс: Русский (нажмите для переключения на EN)' :'Interface: English (click for RU)',onClick:() => {if (toggleRu) toggleRu(!isRu)},},h('span',{className:'rl-lang-text'},isRu?'RU' :'EN'))}
function ExportMarkdownButton(props){const [done,setDone] = React.useState(false)
const onExport = () => {try {const titleEl = document.querySelector('.dsw-session-title, [data-session-title], header h1, header h2, [class*="title"]')
const rawTitle = (titleEl&&titleEl.textContent.trim())||document.title||'Диалог DSH'
const title = rawTitle.replace(/\s*—\s*DeepSeek Harness\s*$/,'').trim()||'Диалог DSH'
const messages = typeof extractDialogMessagesFromDom === 'function'?extractDialogMessagesFromDom(document,domToMarkdown) :[]
const session = {title,createdAt:new Date().toISOString(),messages}
const md = exportSessionToMarkdown(session)
const blob = new Blob([md],{type:'text/markdown;charset=utf-8'})
const url = URL.createObjectURL(blob)
const a = document.createElement('a')
const safeTitle = (title||'dialog').replace(/[/\\?%*:|"<>]/g, '-').slice(0, 50)
a.style.display = 'none'
a.href = url
a.download = safeTitle+'-'+new Date().toISOString().slice(0,10)+'.md'
document.body.appendChild(a)
a.click()
setDone(true)
setTimeout(() => {try {document.body.removeChild(a);URL.revokeObjectURL(url)} catch (e){D(e)}},30000)
setTimeout(() => setDone(false),2000)} catch (err){console.warn('dsh-russian-lang: export md failed',err)}}
return h('button',{type:'button',className:'rl-lang-chip rl-export-md-btn',title:'Экспорт диалога в Markdown (.md)',onClick:onExport,},h('span',{className:'rl-lang-text'},done?'✓ MD' :'📥 MD'))}
async function translateTurnContent(text){if (!text||typeof text !== 'string') return {error:'Текст для перевода пуст.'}
try {const res = await fetch('/api/dsh-russian-lang/translate',{method:'POST',headers:{'content-type':'application/json','x-dsh-translator':'1'},body:JSON.stringify({text})})
const data = await res.json().catch(() => ({}))
if (!res.ok){return {error:data.error||('Ошибка перевода (HTTP '+res.status+')')}}
return {translatedText:data.translatedText||text}} catch (err){return {error:'Не удалось связаться с хостом DSH: '+(err.message||err)}}}
function TranslateTurnAction(props){const t = typeof props.t === 'function'?props.t :((k) => k)
const [loading,setLoading] = React.useState(false)
const [open,setOpen] = React.useState(false)
return h('button',{type:'button',className:'rl-action-btn'+(open?' rl-action-btn-active' :''),title:t('translateTurn'),disabled:loading,onClick:async (ev) => {ev.stopPropagation()
const btn = ev.currentTarget
const tailFlowItem = btn.closest('[data-chat-flow-kind="turn-tail"]')||btn.closest('[data-chat-flow-kind]')||btn.closest('[data-turn-tail]')?.closest('[data-chat-flow-kind]')||btn.closest('[data-turn-tail]')
if (!tailFlowItem) return
const parentContainer = tailFlowItem.parentElement
let box = parentContainer?parentContainer.querySelector('.rl-turn-translation[data-tail-key="'+(tailFlowItem.getAttribute('data-chat-flow-key')||'')+'"]') :null
if (!box){box = tailFlowItem.querySelector('.rl-turn-translation')}
if (box){box.style.display = box.style.display === 'none'?'block' :'none'
setOpen(box.style.display !== 'none')
return}
setLoading(true)
try {const assistantNodes = []
let prev = tailFlowItem.previousElementSibling
while (prev&&prev.getAttribute('data-chat-flow-kind') !== 'user'){if (prev.getAttribute('data-chat-flow-kind') === 'assistant-step'){assistantNodes.unshift(prev)}
prev = prev.previousElementSibling}
let rawText = ''
if (assistantNodes.length > 0){rawText = assistantNodes.map((node) => {const clone = node.cloneNode(true)
clone.querySelectorAll('button, svg, [class*="actions"], [class*="Actions"]').forEach((b) => b.remove())
return clone.innerText.trim()}).filter(Boolean).join('\n\n')} else if (parentContainer){const allSteps = Array.from(parentContainer.querySelectorAll('[data-chat-flow-kind="assistant-step"]'))
if (allSteps.length > 0){const beforeTail = allSteps.filter((s) => (s.compareDocumentPosition(tailFlowItem) & Node.DOCUMENT_POSITION_FOLLOWING))
const targetSteps = beforeTail.length > 0?[beforeTail[beforeTail.length - 1]] :[allSteps[allSteps.length - 1]]
rawText = targetSteps.map((s) => {const clone = s.cloneNode(true)
clone.querySelectorAll('button, svg, [class*="actions"], [class*="Actions"]').forEach((b) => b.remove())
return clone.innerText.trim()}).filter(Boolean).join('\n\n')}}
if (!rawText){const prose = tailFlowItem.querySelector('.dsw-prose, [data-block-kind="text"], .dsw-markdown-view, p')
if (prose) rawText = prose.innerText.trim()}
let transResult = {error:'Не удалось обнаружить текст сообщения ассистента для перевода.'}
if (rawText){transResult = await translateTurnContent(rawText)}
const isErr = !!transResult.error
const displayText = transResult.translatedText||transResult.error||''
box = document.createElement('div')
box.className = 'rl-turn-translation'
const key = tailFlowItem.getAttribute('data-chat-flow-key')
if (key) box.dataset.tailKey = key
box.innerHTML = '<div class="rl-trans-head"><span class="rl-trans-title">'+(isErr?'⚠️ Машинный перевод' :'🌐 Перевод на русский')+'</span><div class="rl-trans-tools">'+(!isErr?'<button type="button" class="rl-trans-btn rl-btn-copy" title="Скопировать перевод">📋 Копировать</button>' :'')+'<button type="button" class="rl-trans-btn rl-btn-close" title="Закрыть">✕</button></div></div><div class="rl-trans-body"'+(isErr?' style="color:var(--dsw-alias-state-warn-primary);font-size:13px;"' :'')+'></div>'
box.querySelector('.rl-trans-body').textContent = displayText
const copyBtn = box.querySelector('.rl-btn-copy')
if (copyBtn){copyBtn.addEventListener('click',(e) => {e.stopPropagation()
try {navigator.clipboard.writeText(displayText)} catch (err){D(err)}
copyBtn.textContent = '✓ Скопировано'
setTimeout(() => {copyBtn.textContent = '📋 Копировать'},2000)})}
const closeBtn = box.querySelector('.rl-btn-close')
closeBtn.addEventListener('click',(e) => {e.stopPropagation()
box.style.display = 'none'
setOpen(false)})
if (parentContainer){parentContainer.insertBefore(box,tailFlowItem)}else{tailFlowItem.appendChild(box)}
setOpen(true)} catch (err){console.warn('dsh-russian-lang: translate turn failed',err)} finally {setLoading(false)}},},h('span',null,loading?'...' :(open?'RU ✓' :'RU ↗')))}
const FallbackChevron = (props) => h('svg',{width:14,height:14,viewBox:'0 0 14 14',fill:'none','aria-hidden':'true',className:props&&props.className?props.className :undefined,},h('path',{d:'M3.5 5.25 7 8.75l3.5-3.5',stroke:'currentColor',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round',}))
function SettingsCard(props){const D = (cls,...ch) => h('div',{className:cls},...ch)
const S = (cls,...ch) => h('span',{className:cls},...ch)
const okC = 'var(--dsw-alias-state-success-primary)'
const _bx = (c,tc,p,bd,fw) => ({marginTop:'8px',padding:'8px 12px',borderRadius:'8px',fontSize:'12px',fontWeight:fw,lineHeight:1.4,background:'color-mix(in srgb, '+c+' '+p+', transparent)',border:bd?'1px solid color-mix(in srgb, '+c+' 25%, transparent)' :undefined,color:tc})
const msgBox = (m) => {if (!m) return null;const c = m.type === 'ok'?okC :'var(--dsw-alias-state-error-primary)';return h('div',{style:_bx(c,c,'12%',0,500)},m.text)}
const infoBox = (tp,txt) => {const c = tp === 'ok'?okC :'var(--dsw-alias-state-warn-primary)';return h('div',{style:_bx(c,tp === 'ok'?'var(--rl-lp)' :c,'10%',1)},txt)}
const checkItem = (label,desc,chk) => D('rl-item-card',D('rl-item-head',h('label',{className:'rl-item-label'},chk,label)),D('rl-item-desc',desc))
const inj = typeof props.inject === 'function'?(props.inject()||{}) :(props.inject||{})
const scope = props.scope||inj.scope
const runtime = props.runtime||inj.runtime
const toggleRu = props.toggleRu||inj.toggleRu
const t = typeof props.t === 'function'?props.t :((k) => k)
const [open,setOpen] = React.useState(false)
const [snap,setSnap] = React.useState(() => (scope&&scope.getSnapshot?scope.getSnapshot() :{status:'loading',value:{}}))
const [ruActive,setRuActive] = React.useState(() => {try {return runtime.getLocale().active === 'ru'} catch (e){return false}})
const [typo,setTypoState] = React.useState(() => (snap.value&&snap.value.typography)||{})
const [upStatus,setUpStatus] = React.useState({currentVersion:'0.5.3',latestVersion:undefined,updateAvailable:false})
const [upLoading,setUpLoading] = React.useState(false)
const [upMsg,setUpMsg] = React.useState(null)
const checkUpdate = () => {setUpLoading(true)
setUpMsg(null)
fetch('/api/dsh-russian-lang/update',{headers:{'x-dsh-plugin-update':'1'}}).then((r) => r.json()).then((data) => {setUpStatus(data)
setUpLoading(false)}).catch(() => {setUpLoading(false)
setUpMsg({type:'err',text:t('updaterFailed')})})}
const triggerUpdate = () => {setUpLoading(true)
setUpMsg(null)
fetch('/api/dsh-russian-lang/update',{method:'POST',headers:{'x-dsh-plugin-update':'1'}}).then((r) => r.json()).then((data) => {setUpLoading(false)
if (data.restartRequired||data.updatedVersion){setUpStatus(data)
setUpMsg({type:'ok',text:t('updaterSuccess')})} else if (data.error){setUpMsg({type:'err',text:data.error})}}).catch(() => {setUpLoading(false)
setUpMsg({type:'err',text:t('updaterFailed')})})}
const [transStatus,setTransStatus] = React.useState(null)
const [transStarting,setTransStarting] = React.useState(false)
const [transMsg,setTransMsg] = React.useState(null)
const fetchTransStatus = () => {fetch('/api/dsh-russian-lang/translator/status').then((r) => r.json()).then((data) => setTransStatus(data)).catch(() => setTransStatus(null))}
const startLibreTranslate = () => {setTransStarting(true)
setTransMsg(null)
fetch('/api/dsh-russian-lang/translator/setup',{method:'POST',headers:{'x-dsh-translator':'1'}}).then((r) => r.json()).then((data) => {setTransStarting(false)
if (data.ok){setTransMsg({type:'ok',text:data.message||'Контейнер LibreTranslate запущен.'})
fetchTransStatus()}else{setTransMsg({type:'err',text:data.error||'Ошибка запуска контейнера.'})}}).catch((err) => {setTransStarting(false)
setTransMsg({type:'err',text:'Ошибка: '+(err.message||err)})})}
React.useEffect(() => {if (open||(props&&props.view === 'page')){checkUpdate()
fetchTransStatus()}},[open,props])
React.useEffect(() => {if (!scope||!scope.subscribe) return undefined
const un = scope.subscribe(() => {const s = scope.getSnapshot()
setSnap(s)
if (s.value&&s.value.typography) setTypoState(s.value.typography)})
setSnap(scope.getSnapshot())
return un},[scope])
React.useEffect(() => {try {const un = runtime.subscribe(() => {try {setRuActive(runtime.getLocale().active === 'ru')} catch (e){D(e)}})
return un} catch (e){return undefined}},[runtime])
const status = snap.status||'loading'
const value = snap.value||{}
const effectiveTypo = resolveTypography(Object.assign({},value,{typography:typo}))
const smartUxActive = effectiveTypo.enabled||effectiveTypo.liveInput||effectiveTypo.yo||value.slashAliases !== false||value.layoutConversion !== false||value.layoutBadge === true
const overrides = value.overrides||{}
const overridesCount = Object.keys(overrides).length
const [newKey,setNewKey] = React.useState('')
const [newVal,setNewVal] = React.useState('')
const [pluginsStatusOpen,setPluginsStatusOpen] = React.useState(false)
const [importDraft,setImportDraft] = React.useState(null)
const [importError,setImportError] = React.useState('')
const [searchQuery,setSearchQuery] = React.useState('')
const [searchRes,setSearchRes] = React.useState(null)
const [xrayOn,setXrayOn] = React.useState(() => !!(runtime.isXrayActive&&runtime.isXrayActive()))
const [backupMsg,setBackupMsg] = React.useState('')
const [pluginsData,setPluginsData] = React.useState(null)
const [pluginsLoading,setPluginsLoading] = React.useState(false)
const [pluginFilter,setPluginFilter] = React.useState('')
const [expandedPlugins,setExpandedPlugins] = React.useState({})
const [submittingIssue,setSubmittingIssue] = React.useState({})
const loadPluginsStatus = () => {setPluginsLoading(true)
fetch('/api/dsh-russian-lang/status/plugins').then((r) => r.json()).then((data) => {setPluginsData(data);setPluginsLoading(false);}).catch(() => {setPluginsLoading(false);})}
const setTypo = async (patch) => {if (disabled) return
const next = Object.assign({},typo,patch)
try {const res = await Promise.resolve(scope.set('typography',next))
if (res !== false){setTypoState(next)}else{console.warn('dsh-russian-lang: scope.set typography returned false')}} catch (err){console.warn('dsh-russian-lang: scope.set typography failed',err&&err.message||err)}}
const disabled = status !== 'ready'||snap.writable === false
const safeSet = async (k,v) => {if (disabled) return false
try {const res = await Promise.resolve(scope.set(k,v))
if (res === false) throw new Error(k)
return true} catch (err){if (typeof console !== 'undefined'&&console.warn) console.warn('dsh-russian-lang: set '+k+' failed',err)
return false}}
const onEnabled = (ev) => {if (disabled) return;if (toggleRu) toggleRu(ev.target.checked)}
const checkbox = (checked,onChange,disabledState) => h('input',{type:'checkbox',checked:!!checked,disabled:!!disabledState,className:'rl-check',onChange:(ev) => {if (disabledState) return;onChange(ev);},})
const statusLine = status === 'ready'?'' :(status === 'unavailable'?t('statusUnavailable') :t('statusLoading'))
let ChevronIcon = null
try {const primitives = require('@deepseek-ai/dsh-client-ui-primitives')
ChevronIcon = primitives&&primitives.IconChevronDownOutline14} catch (_){ChevronIcon = null}
const Chevron = ChevronIcon||FallbackChevron
const presetKey = value.agentPromptPreset || 'technical_expert'
const presetInfo = typeof SYSTEM_PROMPT_PRESETS !== 'undefined'?SYSTEM_PROMPT_PRESETS[presetKey] :null
if (props&&props.view === 'summary'){return D('rl-sub',statusLine||t('cardSub'))}
const page = !!(props&&props.view === 'page')
return h('div', { className: page ? 'rl-page-seat' : 'rl-card' },h('button', {type: 'button',className: 'rl-head',style: page ? { display: 'none' } : undefined,'aria-expanded': page ? 'true' : String(open),onClick: () => setOpen(!open),},S('rl-head-main',D('rl-title','🇷🇺 ' + t('cardTitle'),h('span', { className: 'rl-badge ' + (ruActive ? 'rl-badge-ok' : 'rl-badge-warn') },ruActive ? t('badgeRu') : t('badgeEn')),S('rl-badge rl-badge-ok', t('badgeCoverage'))),D('rl-sub',statusLine || t('cardSub'))),h('span', {className: 'rl-chev' + (open ? ' rl-chev-open' : ''),}, h(Chevron, null))),(page || open) && D('rl-body',D('rl-page',D('rl-section-card',D('rl-section-title',h('span', null, t('secLanguage')),h('span', { className: 'rl-badge ' + (ruActive ? 'rl-badge-ok' : 'rl-badge-dim') },ruActive ? t('badgeRu') : t('badgeEn'))),D('rl-section-desc', t('secLanguageDesc')),checkItem(t('enabled'), t('enabledDesc'), checkbox(ruActive, onEnabled, disabled)),checkItem(t('quickSwitch'), t('quickSwitchDesc'), checkbox(value.quickSwitch !== false, (ev) => safeSet('quickSwitch', ev.target.checked), disabled)),checkItem(t('complementOnly'), t('complementOnlyDesc'), checkbox(value.complementOnly === true, (ev) => { const c = ev.target.checked; try { localStorage.setItem('dsh_ru_complement_only', c ? '1' : '0') } catch (err) { rlDbg('storage', err) }; safeSet('complementOnly', c) }, disabled)),checkItem(t('domScanner'), t('domScannerDesc'), checkbox(value.domScanner !== false, (ev) => { const c = ev.target.checked; try { localStorage.setItem('dsh_ru_dom_scanner', c ? '1' : '0') } catch (err) { rlDbg('storage', err) }; safeSet('domScanner', c) }, disabled)),overridesCount > 0 ? h('div', { className: 'rl-badge rl-badge-dim', style: { alignSelf: 'flex-start' } },t('overridesCount') + ': ' + overridesCount) : null),D('rl-section-card',D('rl-section-title',h('span', null, t('secTypography')),status === 'ready' && h('span', {className: 'rl-badge ' + (smartUxActive ? 'rl-badge-ok' : 'rl-badge-dim')}, t(smartUxActive ? 'badgeSmartUx' : 'badgeSmartUxOff'))),D('rl-section-desc', t('secTypographyDesc')),h('div', { className: 'rl-grid-2', style: { gridAutoRows: '1fr' } },checkItem(t('typography'), t('typographyDesc'), checkbox(effectiveTypo.enabled && ruActive, (ev) => setTypo({ enabled: ev.target.checked }), !ruActive || disabled)),checkItem(t('liveInput'), t('liveInputDesc'), checkbox(effectiveTypo.liveInput && ruActive, (ev) => setTypo({ liveInput: ev.target.checked }), !ruActive || disabled)),checkItem(t('yo'), t('yoDesc'), checkbox(effectiveTypo.yo && ruActive, (ev) => setTypo({ yo: ev.target.checked }), !ruActive || disabled)),checkItem(t('slashAliases'), t('slashAliasesDesc'), checkbox(value.slashAliases !== false && ruActive, (ev) => { if (ruActive) safeSet('slashAliases', ev.target.checked) }, !ruActive || disabled)),checkItem(t('altLHintText'), t('layoutConversionDesc'), checkbox(value.layoutConversion !== false, (ev) => safeSet('layoutConversion', ev.target.checked), disabled)),checkItem(t('layoutBadge'), t('layoutBadgeDesc'), checkbox(value.layoutBadge === true, (ev) => safeSet('layoutBadge', ev.target.checked), disabled)))),D('rl-section-card',D('rl-section-title',h('span', null, t('secAgentPrompt')),h('span', { className: 'rl-badge ' + (value.agentPrompt ? 'rl-badge-ok' : 'rl-badge-dim') },value.agentPrompt ? 'Активен' : 'Выключен')),D('rl-section-desc', t('secAgentPromptDesc')),checkItem(t('agentPrompt'), t('agentPromptDesc'), checkbox(value.agentPrompt === true, async (ev) => { if (disabled) return; try { await Promise.resolve(scope.set('agentPrompt', ev.target.checked)) } catch (err) { if (typeof console !== 'undefined' && console.warn) console.warn(err) } }, disabled)),value.agentPrompt ? h(React.Fragment, null,h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },h('label', { className: 'rl-item-label', style: { fontWeight: 500 } }, t('agentPromptPreset')),h('select', {className: 'rl-select',disabled: !!disabled,value: value.agentPromptPreset || 'technical_expert',onChange: (ev) => safeSet('agentPromptPreset', ev.target.value)},h('option', { value: 'technical_expert' }, t('presetExpert')),h('option', { value: 'tech_writer' }, t('presetWriter')),h('option', { value: 'concise' }, t('presetConcise')),h('option', { value: 'code_reviewer' }, t('presetReviewer')),h('option', { value: 'architect' }, t('presetArchitect')),h('option', { value: 'tutor' }, t('presetTutor')))),presetInfo ? D('rl-preview-box',h('div', { style: { fontWeight: 600, marginBottom: '4px', color: 'var(--dsw-alias-label-primary)' } }, '💬 ' + presetInfo.label + ':'),presetInfo.text) : null) : null),D('rl-section-card',D('rl-section-title',h('span', null, t('secUpdater')),h('span', { className: 'rl-badge ' + (upStatus.updateAvailable ? 'rl-badge-warn' : 'rl-badge-ok') },upStatus.updateAvailable ? t('badgeUpdateAvailable') : t('badgeUpToDate'))),D('rl-section-desc', t('secUpdaterDesc')),D('rl-item-card',h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },h('div', null,h('div', { style: { fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } },t('updaterCurrent').replace('{version}', upStatus.currentVersion || '0.5.3')),upStatus.updateAvailable ? h('div', { style: { color: 'var(--dsw-alias-state-warn-primary)', marginTop: '2px', fontWeight: 500 } },t('updaterLatest').replace('{version}', upStatus.latestVersion || '')) : h('div', { style: { color: 'var(--dsw-alias-label-secondary)', marginTop: '2px' } },t('updaterUpToDate'))),upStatus.updateAvailable ? h('button', {type: 'button',className: 'rl-btn rl-btn-primary',disabled: upLoading,onClick: triggerUpdate,}, upLoading ? t('updaterUpdating') : t('updaterBtn').replace('{version}', upStatus.latestVersion || '')) : h('button', {type: 'button',className: 'rl-btn',disabled: upLoading,onClick: checkUpdate,}, upLoading ? t('updaterChecking') : t('updaterCheckBtn'))),msgBox(upMsg))),D('rl-section-card',D('rl-section-title',h('span', null, t('secTranslator')),h('span', {className: 'rl-badge ' + (value.translateEngine === 'llm' || value.translateEngine === 'local' ? 'rl-badge-ok' : (value.translateEngine === 'google' ? 'rl-badge-warn' : 'rl-badge-dim'))}, value.translateEngine === 'llm' ? t('badgeLlm') : (value.translateEngine === 'local' ? 'Локально' : (value.translateEngine === 'google' ? 'Google' : 'Выключен')))),D('rl-section-desc', t('secTranslatorDesc')),D('rl-item-card',h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },h('label', { className: 'rl-item-label', style: { fontWeight: 500 } }, t('translateEngine')),h('select', {className: 'rl-select',disabled: !!disabled,value: value.translateEngine || 'off',onChange: async (ev) => {const val = ev.target.value
if (await safeSet('translateEngine',val)){if (val === 'local') fetchTransStatus()}}},[['off','engineOff'],['llm','engineLlm'],['local','engineLocal'],['google','engineGoogle']].map(([v,k]) => h('option',{key:v,value:v},t(k))))),value.translateEngine === 'llm'?infoBox('ok',t('llmInfo')) :null,value.translateEngine === 'google'?infoBox('warn',t('googleWarn')) :null,value.translateEngine === 'local'?h('div',{style:{marginTop:'10px',display:'flex',flexDirection:'column',gap:'8px'}},h('div',{style:{fontSize:'12px',color:'var(--dsw-alias-label-secondary)'}},t('localInfo')),h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'8px'}},h('span',{className:'rl-badge '+(transStatus&&transStatus.running?'rl-badge-ok' :'rl-badge-dim')},transStatus&&transStatus.running?t('localStatusRunning') :t('localStatusStopped')),(!transStatus||!transStatus.running)?h('button',{type:'button',className:'rl-btn rl-btn-primary',disabled:transStarting,onClick:startLibreTranslate},transStarting?t('localStarting') :t('localStartBtn')) :null),msgBox(transMsg)) :null)),D('rl-section-card',D('rl-section-title',h('span',null,t('secOverrides')),S('rl-badge rl-badge-dim',String(overridesCount)+' '+(typeof plural === 'function'?plural(overridesCount,['запись','записи','записей']) :'записей'))),D('rl-section-desc',t('secOverridesDesc')),h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap'}},h('input',{className:'rl-select',disabled:!!disabled,style:{flex:'1 1 180px',maxWidth:'none'},placeholder:t('overrideKeyPlaceholder'),value:newKey,onChange:(e) => setNewKey(e.target.value),}),h('input',{className:'rl-select',disabled:!!disabled,style:{flex:'2 1 240px',maxWidth:'none'},placeholder:t('overrideValuePlaceholder'),value:newVal,onChange:(e) => setNewVal(e.target.value),}),h('button',{type:'button',className:'rl-btn rl-btn-primary',disabled:!newKey.trim()||!newVal.trim()||!!disabled,onClick:async () => {const k = newKey.trim()
const v = newVal.trim()
if (!k||!v) return
if (await safeSet('overrides',Object.assign({},overrides,{[k]:v}))){setNewKey('')
setNewVal('')}},},t('overrideAddBtn'))),overridesCount === 0?h('div',{className:'rl-hint-text',style:{fontStyle:'italic',padding:'4px 0'}},t('overrideEmpty')) :h('div',{style:{display:'flex',flexDirection:'column',gap:'6px',marginTop:'6px'}},Object.keys(overrides).map((k) => h('div',{key:k,className:'rl-sub-box',style:{padding:'6px 10px',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},},h('div',{style:{display:'flex',gap:'8px',alignItems:'center',overflow:'hidden'}},h('code',{style:{color:'var(--dsw-alias-brand-primary)',fontWeight:600}},k),h('span',{style:{color:'var(--dsw-alias-label-secondary)'}},'→'),h('span',{style:{color:'var(--dsw-alias-label-primary)'}},overrides[k])),h('button',{type:'button',className:'rl-btn',disabled:!!disabled,style:{padding:'2px 8px',height:'24px',fontSize:'11px',color:'var(--dsw-alias-state-error-primary)'},onClick:() => {const next = Object.assign({},overrides)
delete next[k]
safeSet('overrides',next)},},t('overrideDelete'))))),h('div',{className:'rl-hint-text',style:{marginTop:'8px'}},t('overrideTip')),h('div',{style:{display:'flex',gap:'8px',alignItems:'center',flexWrap:'wrap',marginTop:'10px'}},h('button',{type:'button',className:'rl-btn'+(isInspectorActive?' rl-btn-primary' :''),onClick:() => {isInspectorActive = !isInspectorActive
updateInspectorPill()},},isInspectorActive?t('inspectorToggleOn') :t('inspectorToggleOff')),h('button',{type:'button',className:'rl-btn'+(xrayOn?' rl-btn-primary' :''),style:{fontSize:'11px'},onClick:() => {const next = typeof runtime.toggleXray === 'function'?runtime.toggleXray() :!xrayOn
setXrayOn(!!next)}},xrayOn?'🔦 X-Ray: ВКЛ (Alt+Shift+L)' :'🔦 X-Ray (Alt+Shift+L)'),h('button',{type:'button',className:'rl-btn',style:{fontSize:'11px'},onClick:async () => {try {let payload = {schemaVersion:1,settings:value||{},overrides}
if (typeof fetch === 'function'){const r = await fetch('/api/dsh-russian-lang/backup')
if (r&&r.ok) payload = await r.json()}
const jsonStr = JSON.stringify(payload,null,2)
try {navigator.clipboard.writeText(jsonStr)} catch (ce){D(ce)}
setBackupMsg(`Бэкап экспортирован (${Object.keys(payload.overrides || {}).length} оверрайдов, ${Object.keys(payload.customFiles || {}).length} файлов)`)
alert(t('overridesCopied'))} catch (err){setBackupMsg('Ошибка экспорта: '+(err?.message||err))}}},t('exportJsonBtn')),h('button',{type:'button',className:'rl-btn',disabled:!!disabled,style:{fontSize:'11px'},onClick:() => {if (disabled) return
setImportError('')
const input = typeof window !== 'undefined'&&typeof window.prompt === 'function'?window.prompt(t('overridesImportPrompt')) :null
if (!input) return
try {const parsed = JSON.parse(input)
if (!parsed||typeof parsed !== 'object'||Array.isArray(parsed)){setImportError('Ожидается JSON-объект')
return}
const isBackup = parsed.schemaVersion === 1||parsed.customFiles !== undefined||parsed.settings !== undefined
if (isBackup){const chk = validateBackupBundle(parsed)
if (!chk.valid){setImportError(chk.errors.join('; '));return}
setImportDraft({kind:'backup',data:parsed,count:Object.keys(parsed.overrides||{}).length+Object.keys(parsed.customFiles||{}).length})}else{const normalized = {}
const flat = {}
for (const [k,v] of Object.entries(parsed)){if (k === '__proto__'||k === 'constructor'||k === 'prototype'){setImportError('Forbidden key: '+k);return}
if (typeof v === 'string'){normalized._flat = normalized._flat||{}
normalized._flat[k] = v
flat[k] = v} else if (v&&typeof v === 'object'&&!Array.isArray(v)){normalized[k] = v
for (const [sk,sv] of Object.entries(v)){if (typeof sv !== 'string'){setImportError(`Value must be string: ${k}.${sk}`);return}
flat[`${k}.${sk}`] = sv}}else{setImportError(`Value must be string: ${k}`)
return}}
const chk = validateCustomLocalePatch(normalized)
if (!chk.valid){setImportError(chk.errors.join('; '));return}
setImportDraft({kind:'overrides',data:flat,count:Object.keys(flat).length})}} catch (err){setImportError(t('overridesImportError')+(err&&err.message||err))}}},t('importJsonBtn'))),importError&&D('rl-hint-text','⚠️ '+importError),backupMsg&&D('rl-hint-text',backupMsg),importDraft&&D('rl-section-card',D('rl-hint-text',`Предпросмотр импорта (${importDraft.kind}): ${importDraft.count} записей готовы к применению.`),D('rl-actions-row',h('button',{type:'button',className:'rl-btn rl-btn-primary',style:{fontSize:'11px'},onClick:async () => {try {if (importDraft.kind === 'backup'){if (typeof fetch === 'function'){const r = await fetch('/api/dsh-russian-lang/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(importDraft.data)})
if (r&&!r.ok) throw new Error('Backup POST failed')}
if (importDraft.data.overrides) await Promise.resolve(scope.set('overrides',Object.assign({},overrides,importDraft.data.overrides)))
if (importDraft.data.settings&&importDraft.data.settings.stylePreset) await Promise.resolve(scope.set('stylePreset',importDraft.data.settings.stylePreset))
setBackupMsg('Бэкап восстановлен')}else{const merged = Object.assign({},overrides,importDraft.data)
await Promise.resolve(scope.set('overrides',merged))}
setImportDraft(null)} catch (err){setImportError(String(err?.message||err))}}},'✓ Применить импорт'),h('button',{type:'button',className:'rl-btn',style:{fontSize:'11px'},onClick:() => setImportDraft(null)},'Отмена')))),D('rl-section-card',D('rl-section-title',h('span',null,'🎨 Стиль терминологии и поиск по глоссарию')),h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center',marginBottom:'8px'}},h('label',{className:'rl-hint-text'},'Стиль словаря:'),h('select',{className:'rl-select','aria-label':'Стиль терминологии',style:{maxWidth:'240px'},value:(value&&value.stylePreset)||'default',disabled:!!disabled,onChange:(e) => safeSet('stylePreset',e.target.value)},h('option',{value:'default'},'Стандартный (русский)'),h('option',{value:'tech-en'},'Технические термины (EN)'),h('option',{value:'informal'},'Неформальный («ты»)'))),h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}},h('input',{className:'rl-select',style:{flex:1,maxWidth:'none'},placeholder:'Поиск по глоссарию и ключам (EN / RU)...',value:searchQuery,onChange:(e) => {const q = e.target.value
setSearchQuery(q)
if (!q.trim()){setSearchRes(null);return}
setSearchRes(searchGlossaryAndKeys(q,{glossary:{},core:RU,limit:10}))
if (typeof fetch === 'function'){fetch('/api/dsh-russian-lang/search?q='+encodeURIComponent(q)+'&limit=12').then((r) => (r&&r.ok?r.json() :null)).then((d) => {if (d) setSearchRes(d)}).catch((err) => {D(err)})}}})),searchRes&&h('div',{className:'rl-hint-text',style:{marginTop:'6px'}},`Терминов: ${(searchRes.terms || []).length} · Ключей: ${(searchRes.keys || []).length}`,(searchRes.terms||[]).slice(0,4).map((tm) => h('div',{key:'t_'+tm.term},`• ${tm.term} → ${tm.canonical}`)),(searchRes.keys||[]).slice(0,5).map((km) => h('div',{key:km.namespace+'.'+km.key},`• ${km.namespace}.${km.key}: ${km.value}`)))),D('rl-section-card',h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',cursor:'pointer',userSelect:'none'},onClick:() => {const next = !pluginsStatusOpen
setPluginsStatusOpen(next)
if (next&&!pluginsData&&!pluginsLoading) loadPluginsStatus()}},h('div',{className:'rl-section-title',style:{marginBottom:0}},h('span',null,t('secPluginStatus')),pluginsData&&pluginsData.plugins?S(pluginsData.partialCount||pluginsData.noneCount?'rl-badge rl-badge-warn' :'rl-badge rl-badge-ok',`${pluginsData.fullCount + pluginsData.headlessCount}/${pluginsData.plugins.length} подтверждено`+(pluginsData.unverifiedCount?` · ${pluginsData.unverifiedCount} без EN` :'')+(pluginsData.updateBadge&&pluginsData.updateBadge.count?` · ↑${pluginsData.updateBadge.count}` :'')) :S('rl-badge',pluginsLoading?'⏳ Проверка…' :'Нажмите «Развернуть»')),h('button',{type:'button',className:'rl-btn',style:{fontSize:'11px',padding:'2px 8px'}},pluginsStatusOpen?'▲ Свернуть' :'▼ Развернуть')),h('div',{className:'rl-section-desc',style:{marginTop:'4px'}},t('secPluginStatusDesc')),pluginsStatusOpen&&h('div',{style:{display:'flex',flexDirection:'column',gap:'10px',marginTop:'8px'}},h('div',{style:{display:'flex',gap:'8px',alignItems:'center',flexWrap:'wrap'}},h('input',{className:'rl-select',style:{flex:'1 1 200px',maxWidth:'none'},placeholder:t('searchPluginPlaceholder'),value:pluginFilter,onChange:(e) => setPluginFilter(e.target.value)}),h('button',{type:'button',className:'rl-btn',style:{fontSize:'11px'},disabled:pluginsLoading,onClick:loadPluginsStatus},pluginsLoading?'Загрузка…' :'🔄 Обновить')),pluginsLoading&&!pluginsData&&D('rl-hint-text','Загрузка сведений о плагинах…'),pluginsData&&pluginsData.plugins&&(() => {const filtered = filterPlugins(pluginsData.plugins,pluginFilter)
if (filtered.length === 0){return h('div',{className:'rl-hint-text',style:{fontStyle:'italic',padding:'6px 0'}},'Плагины не найдены.')}
return D('rl-scroll-list',filtered.map((p) => {const isExpanded = !!expandedPlugins[p.packageName]
const isSubmitting = !!submittingIssue[p.packageName]
const badgeClass = p.status === 'full'?'rl-badge-ok' :(p.status === 'headless'?'rl-badge-dim' :(p.status === 'partial'?'rl-badge-warn' :'rl-badge-dim'))
const badgeText = p.status === 'full'?`🟢 100% (${p.count} строк)` :(p.status === 'headless'?'⚪ Серверный (без UI)' :(p.status === 'partial'?`🟡 ${p.percent}% (${p.count}/${p.total})` :(p.status === 'none'?`🔴 0% (${p.total} строк)` :'⚪ Не проверено')))
return h('div',{key:p.packageName,className:'rl-plugin-card'},h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'6px'}},h('div',{style:{display:'flex',gap:'8px',alignItems:'center',flexWrap:'wrap'}},h('code',{className:'rl-color-brand',style:{fontSize:'12px'}},p.packageName),h('span',{className:'rl-badge '+badgeClass},badgeText)),h('div',{style:{fontSize:'11px',color:'var(--rl-ls)'}},`Установлен: v${p.installedVersion || '—'} · База: v${p.verifiedVersion || '—'}`)),(p.status !== 'full'&&p.status !== 'headless')&&D('rl-plugin-subrow',p.missingKeys&&p.missingKeys.length > 0?h('button',{type:'button',className:'rl-btn',style:{fontSize:'11px',padding:'2px 8px'},onClick:() => setExpandedPlugins(Object.assign({},expandedPlugins,{[p.packageName]:!isExpanded}))},isExpanded?t('hideMissingKeys') :`${t('showMissingKeys')} (${p.missingKeys.length})`) :h('span',null),h('button',{type:'button',className:'rl-btn rl-btn-primary',style:{fontSize:'11px',padding:'3px 10px'},disabled:isSubmitting,onClick:() => {setSubmittingIssue(Object.assign({},submittingIssue,{[p.packageName]:true}))
const issueUrl = makeIssueUrl({plugin:p.packageName,ns:p.namespace,installedVersion:p.installedVersion,verifiedVersion:p.verifiedVersion,coveragePercent:p.percent,totalKeys:p.total,missingKeys:p.missingKeys,dshVersion:pluginsData?.dshVersion||'0.2.2-rc.3'},'0.5.3')
try {window.open(issueUrl,'_blank')} catch (_){D(_)}
setTimeout(() => {setSubmittingIssue(Object.assign({},submittingIssue,{[p.packageName]:false}))},2500)}},isSubmitting?'✓ Открыто' :t('registerMissingIssue'))),isExpanded&&p.missingKeys&&p.missingKeys.length > 0&&D('rl-missing-box',p.missingKeys.map((mk) => {const mkKey = typeof mk === 'string'?mk :mk.key
const mkEn = typeof mk === 'object'&&mk.en?` — "${mk.en}"` :''
return h('div',{key:mkKey,style:{wordBreak:'break-word',color:'var(--rl-ls)'}},h('code',{style:{color:'var(--rl-lp)'}},mkKey),mkEn)})))}))})())),(Array.isArray(runtime.failedShards)&&runtime.failedShards.length > 0)&&D('rl-section-card',D('rl-section-title',h('span',null,'⚠️ Ошибка загрузки части словаря ядра'),S('rl-badge rl-badge-warn',runtime.failedShards.map((s) => s.shard).join(', '))),D('rl-section-desc',runtime.failedShards.map((s) => `${s.shard}: ${s.error}`).join('; ')),D('rl-actions-row',h('button',{type:'button',className:'rl-btn rl-btn-primary',onClick:() => {if (typeof runtime.retryCoreLoad === 'function') runtime.retryCoreLoad()}},'🔄 Повторить загрузку'))),D('rl-section-card',D('rl-section-title',h('span',null,t('secSupport')),S('rl-badge rl-badge-ok','🟢 100.0%')),D('rl-section-desc',t('secSupportDesc')),D('rl-grid-3',D('rl-stat-box',D('rl-stat-val',pluginsData?.inventoryMetrics?.namespaces?String(pluginsData.inventoryMetrics.namespaces) :'200'),D('rl-stat-label',t('statNamespaces'))),D('rl-stat-box',D('rl-stat-val',pluginsData?.inventoryMetrics?.coreKeys?pluginsData.inventoryMetrics.coreKeys.toLocaleString('ru-RU') :'6 523'),D('rl-stat-label',t('statCoreKeys'))),D('rl-stat-box',D('rl-stat-val',pluginsData?.inventoryMetrics?.pluginKeys?pluginsData.inventoryMetrics.pluginKeys.toLocaleString('ru-RU') :'24 337'),D('rl-stat-label',t('statPluginKeys')))),D('rl-actions-row',h('a',{href:makeIssueUrl({},'0.5.3'),target:'_blank',rel:'noopener noreferrer',className:'rl-btn rl-btn-primary'},'💬 '+t('reportIssue')),h('a',{href:'https://github.com/GooDAnDReaDY/dsh-russian-lang',target:'_blank',rel:'noopener noreferrer',className:'rl-btn'},t('starRepo')),h('div',{className:'rl-hint-text',style:{flex:1}},t('exportMdHint')))))))}
const RL_CSS = ['.rl-color-brand{color:var(--rl-sb);font-weight:600;}.rl-color-warn{color:var(--dsw-alias-state-warn-primary);}.rl-diff-row{display:flex;flex-direction:column;gap:2px;}.rl-code-box{background:var(--rl-l2);padding:4px 8px;border-radius:4px;word-break:break-word;font-size:11px;}.rl-sub-box{background:var(--rl-l3);border:1px solid var(--rl-b);border-radius:8px;padding:10px;font-size:12px;display:flex;flex-direction:column;gap:8px;}.rl-meta-box{background:var(--rl-l1);border:1px solid var(--rl-b);border-radius:6px;padding:8px 10px;font-size:11px;color:var(--rl-ls);display:flex;flex-direction:column;gap:4px;}.rl-plugin-card{background:var(--rl-l3);border:1px solid var(--rl-b);border-radius:8px;padding:8px 12px;font-size:12px;display:flex;flex-direction:column;gap:6px;}.rl-plugin-subrow{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:4px;padding-top:4px;border-top:1px dashed var(--rl-b);}.rl-missing-box{max-height:140px;overflow-y:auto;background:var(--rl-l2);padding:6px 8px;border-radius:6px;font-size:11px;display:flex;flex-direction:column;gap:3px;margin-top:4px;}.rl-scroll-list{display:flex;flex-direction:column;gap:6px;max-height:420px;overflow-y:auto;padding-right:4px;}:root{--rl-sb:var(--dsw-alias-brand-primary);--rl-ls:var(--dsw-alias-label-secondary);--rl-lp:var(--dsw-alias-label-primary);--rl-b:var(--dsw-alias-border-l2);--rl-l3:var(--dsw-alias-bg-layer-3);--rl-l2:var(--dsw-alias-bg-layer-2);--rl-l1:var(--dsw-alias-bg-layer-1)}.rl-modal-mask{position:fixed;top:0;left:0;width:100vw;height:100vh;background:var(--dsw-alias-bg-mask-1);display:flex;align-items:center;justify-content:center;z-index:99999;backdrop-filter:blur(2px)}.rl-modal-box{background:var(--rl-l2);color:var(--rl-lp);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;width:calc(100vw - 40px);max-width:500px;box-shadow:var(--dsw-shadow-lv3);display:flex;flex-direction:column;gap:12px;padding:18px}.rl-card{border:1px solid var(--rl-b);background:var(--rl-l3);border-radius:12px;list-style:none;overflow:hidden;transition:border-color .15s ease}.rl-head{appearance:none;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:12px;display:flex;align-items:center;gap:12px;padding:14px 18px}.rl-head:hover{background:var(--rl-l2)}.rl-head-main{flex:1;display:flex;flex-direction:column;gap:4px}.rl-title{color:var(--rl-lp);font-size:16px;font-weight:600;line-height:1.4;display:flex;align-items:center;flex-wrap:wrap;gap:8px}.rl-sub{color:var(--rl-ls);font-size:13px}.rl-chev{margin-left:auto;flex:none;color:var(--dsw-alias-label-tertiary);display:inline-flex;transition:transform .16s}.rl-chev-open{transform:rotate(180deg)}.rl-body{border-top:1px solid var(--rl-b);padding:18px}.rl-page{display:flex;flex-direction:column;gap:16px;max-width:960px}.rl-section-card{border:1px solid var(--rl-b);background:var(--rl-l2);border-radius:10px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}.rl-section-title{font-size:14px;font-weight:600;color:var(--rl-lp);display:flex;align-items:center;justify-content:space-between;gap:8px}.rl-section-desc{font-size:12px;color:var(--rl-ls);margin-top:-4px;line-height:1.4}.rl-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}.rl-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.rl-badge{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--rl-b);display:inline-flex;align-items:center;gap:4px;font-weight:500}.rl-badge-ok{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,transparent)}.rl-badge-warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent)}.rl-badge-dim{border-color:var(--rl-b);color:var(--rl-ls);background:var(--rl-l3)}.rl-item-card{border:1px solid var(--rl-b);background:var(--rl-l3);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}.rl-item-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.rl-item-label{font-size:13px;font-weight:500;color:var(--rl-lp);display:flex;align-items:center;gap:8px;cursor:pointer}.rl-item-desc{font-size:11px;color:var(--rl-ls);line-height:1.4}.rl-stat-box{border:1px solid var(--rl-b);background:var(--rl-l3);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}.rl-stat-val{font-size:16px;font-weight:700;color:var(--rl-lp)}.rl-stat-label{font-size:11px;color:var(--rl-ls);letter-spacing:0.3px}.rl-preview-box{border:1px solid var(--rl-b);background:var(--rl-l3);border-radius:8px;padding:10px 12px;font-size:12px;color:var(--rl-ls);line-height:1.4}.rl-btn{appearance:none;font:inherit;cursor:pointer;border:1px solid var(--rl-b);border-radius:8px;padding:6px 12px;font-size:12px;background:var(--rl-l3);color:var(--rl-lp);font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s ease;text-decoration:none}.rl-btn:hover:not(:disabled){background:var(--rl-l1);border-color:var(--rl-ls)}.rl-btn-primary{background:var(--rl-lp);color:var(--rl-l3);border-color:transparent}.rl-btn-primary:hover:not(:disabled){opacity:0.9}.rl-select{height:32px;border:1px solid var(--rl-b);background:var(--rl-l3);color:var(--rl-lp);border-radius:6px;padding:0 8px;font-size:12px;outline:none;width:100%;max-width:380px}.rl-select:focus{border-color:var(--rl-sb)}.rl-check{width:16px;height:16px;accent-color:var(--rl-lp);cursor:pointer;flex-shrink:0}.rl-hint-text{font-size:11px;color:var(--rl-ls);line-height:1.4}.rl-actions-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding-top:4px}.rl-lang-chip{appearance:none;cursor:pointer;border:1px solid var(--rl-b);background:var(--rl-l3);color:var(--rl-ls);font-size:11px;font-weight:700;padding:2px 7px;border-radius:6px;display:inline-flex;align-items:center;transition:all .15s;margin:0 4px}.rl-lang-chip:hover{border-color:var(--rl-lp);color:var(--rl-lp)}.rl-lang-chip-active{color:var(--rl-lp);border-color:var(--rl-lp);background:var(--rl-l2)}.rl-action-btn{appearance:none;background:0 0;border:1px solid transparent;border-radius:4px;color:var(--rl-ls);cursor:pointer;font-size:11px;padding:2px 5px;display:inline-flex;align-items:center;transition:all .15s}.rl-action-btn:hover{color:var(--rl-lp);border-color:var(--rl-b);background:var(--rl-l3)}.rl-action-btn-active{color:var(--rl-lp);background:var(--rl-l2);border-color:var(--rl-b)}.rl-turn-translation{margin:8px 0;padding:10px 12px;border:1px solid var(--rl-b);background:var(--rl-l2);border-radius:8px;font-size:13px;line-height:1.5}.rl-trans-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;border-bottom:1px solid var(--rl-b);padding-bottom:4px}.rl-trans-title{font-size:11px;font-weight:600;color:var(--rl-ls);text-transform:uppercase;letter-spacing:0.5px}.rl-trans-tools{display:flex;gap:4px}.rl-trans-btn{appearance:none;background:var(--rl-l3);border:1px solid var(--rl-b);color:var(--rl-ls);cursor:pointer;padding:2px 7px;border-radius:4px;font-size:11px}.rl-trans-btn:hover{background:var(--rl-l1);color:var(--rl-lp)}.rl-trans-body{color:var(--rl-lp);white-space:pre-wrap;word-break:break-word;user-select:text}.rl-export-md-btn{appearance:none;border:1px solid var(--rl-b);height:32px;color:var(--rl-lp);cursor:pointer;background:transparent;border-radius:18px;justify-content:center;align-items:center;gap:4px;padding:6px 12px;font-size:13px;font-weight:500;display:inline-flex;white-space:nowrap;margin-left:6px;transition:all .15s ease}.rl-export-md-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}.rl-inspector-hover{position:absolute;pointer-events:none;border:2px solid var(--rl-sb);border-radius:4px;background:color-mix(in srgb,var(--rl-sb) 12%,transparent);box-shadow:0 0 10px color-mix(in srgb,var(--rl-sb) 30%,transparent);z-index:99998;transition:all .06s ease;display:none}.rl-inspector-badge{position:absolute;bottom:calc(100% + 4px);left:0;background:var(--rl-sb);color:var(--dsw-alias-label-primary-inverted);font-size:10px;font-weight:600;padding:2px 6px;border-radius:4px;white-space:nowrap;box-shadow:var(--dsw-elevation-soft);pointer-events:none}.rl-inspector-pill{position:fixed;bottom:18px;right:18px;background:var(--rl-l2);color:var(--rl-lp);border:1px solid var(--dsw-alias-border-l1);border-radius:20px;padding:6px 12px;box-shadow:var(--dsw-shadow-lv3);display:none;align-items:center;gap:8px;font-size:12px;z-index:99990;user-select:none}.rl-inspector-pill-active{border-color:var(--rl-sb);box-shadow:0 0 12px color-mix(in srgb,var(--rl-sb) 35%,transparent)}html[data-dsh-ru-xray="1"] [data-rl-xray-source="ru"]{outline:1px dashed var(--rl-sb)}html[data-dsh-ru-xray="1"] [data-rl-xray-source="fallback-en"]{outline:1px dashed var(--dsw-alias-state-warn-primary)}html[data-dsh-ru-xray="1"] [data-rl-xray-source="user-override"]{outline:1px solid var(--dsw-alias-state-success-primary)}'].join('')
const STYLE_ID = 'dsh-russian-lang-styles'
if (typeof document !== 'undefined'&&(document.getElementById&&!document.getElementById(STYLE_ID))){const tag = document.createElement('style')
tag.id = STYLE_ID
if (tag.dataset){tag.dataset.dshPlugin = 'dsh-russian-lang'
tag.dataset.plugin = '@goodandready/dsh-russian-lang'
tag.dataset.pluginCss = 'rl-card'}
tag.textContent = RL_CSS
document.head.appendChild(tag)}
module.exports = {apply,isComposerInput,inject:['slots','locale','configForms'],resolveTypography,SettingsCard,QuickLangSwitch,ExportMarkdownButton,FallbackChevron,domMultiplexer,ui:{isComposerInput,getOrCreateInspectorHost,createQuickSwitchElement,updateQuickSwitchElement,filterPlugins,getPluginStatusBadge,getDiagnosticsBadges,getSupportedEngines,buildProposalPayload,createInspectorPillElement,installSlashCommandInterceptor,extractDialogMessagesFromDom,domToMarkdown}}
return module.exports},})