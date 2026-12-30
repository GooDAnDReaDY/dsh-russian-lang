import { noteSuppressed } from './note.js';
import { execFile } from 'node:child_process'
import { StringDecoder } from 'node:string_decoder'

/**
 * Host-side translation services & LibreTranslate integration
 * for @goodandready/dsh-russian-lang.
 */

function execPromise(cmd, args, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: timeoutMs }, (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr?.trim() || err.message))
      resolve(stdout?.trim() || '')
    })
  })
}

export function readJsonBody(request, limit = 500_000) {
  return new Promise((resolve, reject) => {
    // 1. Ранняя проверка Content-Length
    const contentLength = request?.headers?.['content-length']
    if (contentLength && parseInt(contentLength, 10) > limit) {
      const err = new Error('Payload too large')
      err.statusCode = 413
      return reject(err)
    }

    const decoder = new StringDecoder('utf8')
    let body = ''
    let bytesReceived = 0
    let settled = false

    const onData = (chunk) => {
      if (settled) return
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
      bytesReceived += buf.length
      if (bytesReceived > limit) {
        settled = true
        if (typeof request.removeListener === 'function') request.removeListener('data', onData)
        if (typeof request.destroy === 'function') request.destroy()
        const err = new Error('Payload too large')
        err.statusCode = 413
        return reject(err)
      }
      body += decoder.write(buf)
    }

    request.on('data', onData)

    request.on('end', () => {
      if (settled) return
      settled = true
      body += decoder.end()
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch (err) {
        err.statusCode = 400
        reject(err)
      }
    })

    request.on('error', (err) => {
      if (settled) return
      settled = true
      reject(err)
    })
  })
}

function header(request, name) {
  const value = request?.headers?.[name]
  return Array.isArray(value) ? value[0] : value
}

export function isIPv4Loopback(v4) {
  if (typeof v4 !== 'string') return false
  const parts = v4.split('.')
  return (
    parts.length === 4 &&
    parts[0] === '127' &&
    parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255)
  )
}

export function isLoopbackAddress(address) {
  if (address === undefined || typeof address !== 'string') return false
  const normalized = address.toLowerCase().replace(/^\[|\]$/g, '')
  if (normalized === 'localhost' || normalized === 'localhost.' || normalized === '::1') return true
  if (normalized.startsWith('::ffff:')) {
    const rest = normalized.slice('::ffff:'.length)
    return isIPv4Loopback(rest)
  }
  return isIPv4Loopback(normalized)
}

export function isLoopbackHostname(hostname) {
  if (typeof hostname !== 'string') return false
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (normalized === 'localhost' || normalized === 'localhost.' || normalized === '::1') return true
  return isIPv4Loopback(normalized)
}

export function isLoopback(value) {
  return isLoopbackAddress(value)
}

export function isAllowedLocalOrLanHost(hostname, extraHosts = []) {
  if (!hostname || typeof hostname !== 'string') return false
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '').trim()
  if (isLoopbackHostname(h)) return true
  if (h === '0.0.0.0') return true
  if (h.endsWith('.local') || h.endsWith('.localhost')) return true

  // IPv4 private ranges (RFC 1918 & RFC 3927)
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (m) {
    const a = Number(m[1])
    const b = Number(m[2])
    const c = Number(m[3])
    const d = Number(m[4])
    if (a >= 0 && a <= 255 && b >= 0 && b <= 255 && c >= 0 && c <= 255 && d >= 0 && d <= 255) {
      if (a === 127) return true
      if (a === 10) return true
      if (a === 172 && b >= 16 && b <= 31) return true
      if (a === 192 && b === 168) return true
      if (a === 169 && b === 254) return true
      // Tailscale / CGNAT (RFC 6598: 100.64.0.0/10)
      if (a === 100 && b >= 64 && b <= 127) return true
    }
  }

  // Trusted host overrides (from env or DSH configuration)
  if (process.env.DSH_TRUSTED_HOSTS) {
    const list = process.env.DSH_TRUSTED_HOSTS.split(',').map((s) => s.trim().toLowerCase())
    if (list.includes(h)) return true
  }

  // Hosts this deployment declares trustworthy (DSH --trusted-host / --public-url).
  for (const entry of extraHosts) {
    if (normalizeTrustedHostname(entry) === h) return true
  }
  return false
}

/**
 * Hostname part of a trusted-host entry: accepts a bare `host`, `host:port`,
 * `[v6]`, `[v6]:port`, or a full URL; returns '' when nothing usable is left.
 */
export function normalizeTrustedHostname(entry) {
  if (typeof entry !== 'string') return ''
  const raw = entry.trim()
  if (raw === '') return ''
  let hostname = raw
  if (raw.includes('://')) {
    try {
      hostname = new URL(raw).hostname
    } catch {
      return ''
    }
  } else if (raw.startsWith('[')) {
    hostname = raw.slice(0, raw.indexOf(']') + 1 || undefined)
  } else if (raw.split(':').length === 2) {
    hostname = raw.slice(0, raw.indexOf(':'))
  }
  return hostname.toLowerCase().replace(/^\[|\]$/g, '').trim()
}

/**
 * Extra trusted hostnames supplied by the harness itself: the listener's
 * declared `trustedHosts` authorities and the hostname of `publicUrl`. A
 * deployment served through a public reverse proxy (the normal `dsh web
 * --public-url https://host/` setup) reaches the plugin with that public Host
 * header, which is not loopback/LAN and would otherwise be rejected — the
 * dictionaries then never load and the UI stays untranslated.
 * @param ctx - host plugin context; `webStartup` is absent on non-web builds.
 * @returns lowercased hostnames; empty when the service is unavailable.
 */
export function trustedHostnames(ctx) {
  const out = new Set()
  let startup = null
  try {
    startup = typeof ctx?.get === 'function' ? ctx.get('webStartup') : ctx?.webStartup
  } catch {
    startup = null
  }
  if (!startup || typeof startup !== 'object') return []
  const declared = Array.isArray(startup.trustedHosts) ? startup.trustedHosts : []
  for (const entry of declared) {
    const hostname = normalizeTrustedHostname(entry)
    if (hostname) out.add(hostname)
  }
  const publicHostname = normalizeTrustedHostname(startup.publicUrl)
  if (publicHostname) out.add(publicHostname)
  return [...out]
}

export function isTrustedLocalRequest(request, ctx) {
  const host = header(request, 'host')
  if (typeof host !== 'string' || host === '') return false
  let hostUrl
  try {
    hostUrl = new URL('http://' + host)
  } catch {
    return false
  }

  const extraHosts = trustedHostnames(ctx)

  // 1. Host hostname MUST be allowed loopback or LAN host (DNS Rebinding protection: #536)
  //    or a host this deployment explicitly declared trustworthy.
  if (!isAllowedLocalOrLanHost(hostUrl.hostname, extraHosts)) {
    return false
  }



  // 3. Защита от межсайтовых запросов (Same-Origin / Cross-Site)
  const site = header(request, 'sec-fetch-site')
  const origin = header(request, 'origin')

  if (site === 'cross-site') {
    return false
  }

  const method = String(request?.method || '').toUpperCase()
  const isSafeRead = method === 'GET' || method === 'HEAD'

  // #639 / GH-53: Для мутирующих (POST и др.) запросов из LAN Origin обязателен.
  // Для read-only GET/HEAD браузеры по спецификации Fetch не шлют Origin на same-origin запросах:
  // проверяем Referer (если присутствует) и допускаем same-origin чтение словарей.
  const remoteAddr = request?.socket?.remoteAddress
  if (remoteAddr && !isLoopback(remoteAddr)) {
    if (origin === undefined || origin === 'null') {
      if (!isSafeRead) {
        return false
      }
      const referer = header(request, 'referer')
      if (typeof referer === 'string' && referer !== '') {
        try {
          const refUrl = new URL(referer)
          if (refUrl.protocol !== 'http:' && refUrl.protocol !== 'https:') return false
          if (!isAllowedLocalOrLanHost(refUrl.hostname, extraHosts)) return false
          if (refUrl.host !== hostUrl.host) return false
        } catch {
          return false
        }
      }
      return true
    }
  }

  if (origin === undefined || origin === 'null') {
    if (isSafeRead) {
      const referer = header(request, 'referer')
      if (typeof referer === 'string' && referer !== '') {
        try {
          const refUrl = new URL(referer)
          if ((refUrl.protocol === 'http:' || refUrl.protocol === 'https:') && refUrl.host !== hostUrl.host) {
            return false
          }
        } catch {
          return false
        }
      }
    }
    return true
  }

  try {
    const url = new URL(origin)
    if (
      url.protocol === 'file:' ||
      url.protocol === 'vscode-file:' ||
      url.protocol === 'dsh:' ||
      url.protocol === 'app:'
    ) {
      return true
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false

    // Origin hostname также обязан быть в доверенном local/LAN списке
    if (!isAllowedLocalOrLanHost(url.hostname, extraHosts)) {
      return false
    }

    if (url.host === hostUrl.host) return true

    if (isLoopbackHostname(url.hostname) && isLoopbackHostname(hostUrl.hostname)) {
      const urlPort = url.port || (url.protocol === 'https:' ? '443' : '80')
      const hostPort = hostUrl.port || '80'
      if (urlPort === hostPort) return true
    }
    return false
  } catch {
    return false
  }
}

/**
 * Разрешить пару `{ provider, model }` для контракта `@deepseek-ai/dsh-llm` (#547).
 */
export async function resolveLlmRoute(ctx, llm, options = {}) {
  let provider = options.provider || options.defaultProvider || ''
  let model = options.model || options.defaultModel || ''

  if ((!provider || !model) && ctx) {
    const aux = ctx.auxiliaryModel || (typeof ctx.get === 'function' ? ctx.get('auxiliaryModel') : null)
    if (aux && typeof aux.prepare === 'function') {
      try {
        const prepared = await aux.prepare({ signal: options.signal })
        if (prepared?.config?.provider && !provider) provider = prepared.config.provider
        if (prepared?.config?.model && !model) model = prepared.config.model
        if (prepared?.provider && !provider) provider = prepared.provider
        if (prepared?.model && !model) model = typeof prepared.model === 'string' ? prepared.model : prepared.model?.id || ''
      } catch (err) {
        noteSuppressed('lib/translator.js', err)
      }
    }
  }

  const candidateProviders = []
  if (provider) candidateProviders.push(provider)

  if ((!provider || !model) && llm && typeof llm.listProviders === 'function') {
    try {
      const providers = await Promise.resolve(llm.listProviders())
      if (Array.isArray(providers)) {
        for (const p of providers) {
          if (!p || typeof p !== 'object') continue
          const pid = p.provider || p.id || p.name || ''
          if (!pid) continue
          if (provider && pid !== provider) continue
          if (!candidateProviders.includes(pid)) candidateProviders.push(pid)
          const candidateModel =
            p.defaultModel ||
            p.model ||
            (Array.isArray(p.models) && p.models.length > 0
              ? (typeof p.models[0] === 'string' ? p.models[0] : (p.models[0]?.id || p.models[0]?.model || ''))
              : '')
          if (!provider) provider = pid
          if (!model && candidateModel) model = candidateModel
          if (provider && model) break
        }
      }
    } catch (err) {
      noteSuppressed('lib/translator.js', err)
    }
  }

  // @deepseek-ai/dsh-llm 0.4.0-rc.2 SDK contract: listModels(provider: string) requires provider (#547)
  if (!model && llm && typeof llm.listModels === 'function') {
    for (const pid of candidateProviders) {
      try {
        const models = await Promise.resolve(llm.listModels(pid))
        if (Array.isArray(models) && models.length > 0) {
          const first = models[0]
          const mid = typeof first === 'string' ? first : (first?.id || first?.model || first?.name || '')
          if (mid) {
            provider = first?.provider || pid
            model = mid
            break
          }
        }
      } catch (err) {
        noteSuppressed('lib/translator.js', err)
      }
    }
    if ((!provider || !model) && candidateProviders.length === 0) {
      try {
        const models = await Promise.resolve(llm.listModels())
        if (Array.isArray(models) && models.length > 0) {
          const first = models[0]
          if (!provider && first?.provider) provider = first.provider
          if (!model) model = typeof first === 'string' ? first : (first?.id || first?.model || first?.name || '')
        }
      } catch (err) {
        noteSuppressed('lib/translator.js', err)
      }
    }
  }

  if ((!provider || !model) && ctx?.settings && typeof ctx.settings.get === 'function') {
    try {
      const llmCfg = ctx.settings.get('llm') || ctx.settings.get('model') || null
      if (llmCfg && typeof llmCfg === 'object') {
        if (!provider && llmCfg.provider) provider = String(llmCfg.provider)
        if (!model && llmCfg.model) model = String(llmCfg.model)
      }
    } catch (err) {
      noteSuppressed('lib/translator.js', err)
    }
  }

  return { provider: provider || undefined, model: model || undefined }
}

async function readLlmStream(iterable) {
  let out = ''
  for await (const chunk of iterable) {
    if (!chunk) continue
    if (chunk.type === 'failure' || chunk.type === 'error') {
      const msg = chunk.error?.message || chunk.message || 'LLM stream returned failure chunk'
      throw new Error(msg)
    }
    if (chunk.type === 'text-delta' && typeof chunk.text === 'string') {
      out += chunk.text
    } else if (chunk.type === 'block-end' && chunk.block?.text) {
      out += chunk.block.text
    } else if (typeof chunk === 'string') {
      out += chunk
    } else if (typeof chunk.content === 'string') {
      out += chunk.content
    }
  }
  return out.trim()
}

export async function translateLLM(ctx, text, options = {}) {
  const opts = typeof options === 'string' ? { target: options } : (options || {})
  const isDirectLlm = ctx && (typeof ctx.generate === 'function' || typeof ctx.chat === 'function' || typeof ctx.stream === 'function' || typeof ctx.prepareCall === 'function')
  const llm = isDirectLlm ? ctx : (ctx?.llm || (typeof ctx?.get === 'function' ? ctx.get('llm') : null))
  const aux = isDirectLlm ? null : (ctx?.auxiliaryModel || (typeof ctx?.get === 'function' ? ctx.get('auxiliaryModel') : null))
  if (!llm && !aux) {
    throw new Error('Сервис ctx.llm недоступен в текущем окружении DSH')
  }

  const targetLang = opts.target || 'ru'
  const langName = targetLang === 'ru' ? 'русский' : (targetLang === 'en' ? 'английский' : targetLang)
  const sysPrompt = `Ты — профессиональный переводчик технической документации и интерфейсов. Переведи текст на ${langName} язык. Сохраняй форматирование Markdown, блоки кода (\`...\`), переменные ({name}, %s) и технические термины (API, Git, JSON, CLI, SSH). Верни ТОЛЬКО переведённый текст без пояснений и кавычек.`

  const plainMessages = [
    { role: 'system', content: sysPrompt },
    { role: 'user', content: text }
  ]
  const dshMessages = [
    { role: 'user', content: [{ type: 'text', text }] }
  ]

  const signal = opts.signal || AbortSignal.timeout(30000)

  // 0. Preferred DSH 0.4+ auxiliaryModel route when available
  if (aux && typeof aux.prepare === 'function') {
    try {
      const prepared = await aux.prepare({ signal })
      if (prepared && typeof prepared.stream === 'function') {
        const out = await readLlmStream(prepared.stream({
          ...(prepared.config || {}),
          system: sysPrompt,
          messages: dshMessages,
          signal
        }))
        if (out) return out
      }
    } catch (err) {
      if (!llm) throw err
      noteSuppressed('lib/translator.js', err)
    }
  }

  if (!llm) {
    throw new Error('Сервис ctx.llm недоступен в текущем окружении DSH')
  }

  const route = await resolveLlmRoute(isDirectLlm ? null : ctx, llm, opts)

  // 1. Direct llm.generate if available (legacy/custom adapters)
  if (typeof llm.generate === 'function') {
    try {
      const res = await llm.generate({
        ...(route.provider ? { provider: route.provider } : {}),
        ...(route.model ? { model: route.model } : {}),
        messages: plainMessages,
        temperature: 0.2,
        signal
      })
      const out = typeof res === 'string' ? res : (res?.text || res?.content || '')
      if (out && out.trim()) return out.trim()
    } catch (_) {
      try {
        const prompt = `${sysPrompt}\n\n${text}`
        const res = await llm.generate(prompt)
        const out = typeof res === 'string' ? res : (res?.text || res?.content || '')
        if (out && out.trim()) return out.trim()
      } catch (err) {
        if (typeof llm.chat !== 'function' && typeof llm.stream !== 'function') throw err
      }
    }
  }

  // 2. Direct llm.chat if available
  if (typeof llm.chat === 'function') {
    const response = await llm.chat({
      ...(route.provider ? { provider: route.provider } : {}),
      ...(route.model ? { model: route.model } : {}),
      messages: plainMessages,
      temperature: 0.1,
      max_tokens: 1500,
      signal
    })
    const content = response?.content || response?.message?.content || response?.choices?.[0]?.message?.content || ''
    if (content && String(content).trim()) return String(content).trim()
  }

  // 3. Official @deepseek-ai/dsh-llm LlmRuntime.stream({ provider, model, system, messages, ... }) (#547)
  if (typeof llm.stream === 'function') {
    if (!route.provider || !route.model) {
      throw new Error('LLM сервис требует указания provider и model (настройте провайдер LLM в DSH или передайте provider/model)')
    }
    const streamOpts = {
      provider: route.provider,
      model: route.model,
      system: sysPrompt,
      messages: dshMessages,
      maxTokens: 1500,
      temperature: 0.2,
      signal
    }
    const out = await readLlmStream(llm.stream(streamOpts))
    if (out) return out
  }

  // 4. llm.prepareCall(provider, model, signal) if available
  if (typeof llm.prepareCall === 'function') {
    if (!route.provider || !route.model) {
      throw new Error('LLM сервис prepareCall требует provider и model')
    }
    const prep = await llm.prepareCall(route.provider, route.model, signal)
    if (prep && typeof prep.stream === 'function') {
      const out = await readLlmStream(prep.stream({
        provider: route.provider,
        model: route.model,
        system: sysPrompt,
        messages: dshMessages,
        temperature: 0.2,
        signal
      }))
      if (out) return out
    }
  }

  throw new Error('LLM сервис не предоставил поддерживаемого метода вызова (auxiliaryModel/generate/chat/stream/prepareCall)')
}

export const TRANSLATOR_HEADER = 'x-dsh-translator'

// #639: In-memory sliding-window rate limiting for /translate (60 req/min per IP)
const translateRateLimit = new Map()

export function checkTranslateRateLimit(ip, maxReqs = 60, windowMs = 60000) {
  const now = Date.now()
  let timestamps = translateRateLimit.get(ip) || []
  timestamps = timestamps.filter((t) => now - t < windowMs)
  if (timestamps.length >= maxReqs) return false
  timestamps.push(now)
  translateRateLimit.set(ip, timestamps)
  return true
}


export function isTrustedTranslatorRequest(request, ctx) {
  if (header(request, TRANSLATOR_HEADER) !== '1') return false
  return isTrustedLocalRequest(request, ctx)
}


/**
 * Нормализует источник настроек к plain-объекту: принимает либо готовый
 * объект, либо функцию-ридер (как readSettings из lib/index.js), либо —
 * для обратной совместимости — легаси settings-контекст с settings.get().
 */
function resolveTranslatorSettings(source) {
  try {
    if (typeof source === 'function') return source() || {}
    if (source && typeof source === 'object') {
      if (source.settings && typeof source.settings.get === 'function') {
        return source.settings.get('russian-lang') || {}
      }
      if (typeof source.translateEngine === 'string' || typeof source.localApiUrl === 'string'
        || typeof source.agentPrompt !== 'undefined' || typeof source.enabled !== 'undefined') {
        return source
      }
    }
  } catch (_) { /* bestEffort */ noteSuppressed('lib/translator.js', _)}
  return {}
}


export async function getTranslatorStatus(settingsSource, getLlm) {
  const currentSettings = resolveTranslatorSettings(settingsSource)
  const engine = currentSettings.translateEngine || 'off'
  const localUrl = (currentSettings.localApiUrl || 'http://127.0.0.1:5000').replace(/\/+$/, '')

  let dockerAvailable = false
  let installed = false
  let running = false
  let responsive = false

  try {
    const statusOut = await execPromise('docker', [
      'ps', '-a', '--filter', 'name=^libretranslate$', '--format', '{{.Status}}'
    ], 3000)
    dockerAvailable = true
    if (statusOut) {
      installed = true
      running = statusOut.toLowerCase().startsWith('up')
    }
  } catch (_) {
    dockerAvailable = false
  }

  // Ping HTTP endpoint if running or local
  try {
    const res = await fetch(`${localUrl}/languages`, { signal: AbortSignal.timeout(1500) })
    if (res.ok) responsive = true
  } catch (_) { /* bestEffort */ noteSuppressed('lib/translator.js', _) }

  const llm = typeof getLlm === 'function' ? getLlm() : null
  return {
    engine,
    localUrl,
    llmAvailable: !!llm,
    dockerAvailable,
    installed,
    running,
    responsive,
    memory: '~500–700 МБ RAM',
    recommended: 'libretranslate (CTranslate2 / int8)'
  }
}

export async function setupLibreTranslateContainer() {
  // Check if container exists
  try {
    const nameOut = await execPromise('docker', [
      'ps', '-a', '--filter', 'name=^libretranslate$', '--format', '{{.Names}}'
    ], 3000)
    if (nameOut && nameOut.trim() === 'libretranslate') {
      // Start stopped container
      await execPromise('docker', ['start', 'libretranslate'], 10000)
      return { ok: true, action: 'started', message: 'Контейнер libretranslate запущен.' }
    }
  } catch (err) {
    throw new Error('Docker недоступен или нет прав на выполнение: ' + err.message)
  }

  // Run new container
  try {
    await execPromise('docker', [
      'run', '-d',
      '--name', 'libretranslate',
      '--restart', 'unless-stopped',
      '-p', '127.0.0.1:5000:5000',
      'libretranslate/libretranslate:v1.5.3',
      '--load-only', 'en,ru,zh'
    ], 30000)
    return { ok: true, action: 'created', message: 'Контейнер libretranslate создан и запускается (~600 МБ RAM).' }
  } catch (err) {
    throw new Error('Ошибка запуска контейнера libretranslate: ' + err.message)
  }
}

async function translateGoogle(text, targetLang = 'ru') {
  const parts = text.split(/(```[\s\S]*?```)/g)
  const resultParts = []
  let totalRequests = 0
  const MAX_REQUESTS = 40
  const MAX_CHUNK_LEN = 1200

  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      resultParts.push(parts[i])
      continue
    }
    const chunk = parts[i]
    if (!chunk.trim()) {
      resultParts.push(chunk)
      continue
    }
    const paragraphs = chunk.split(/\n\n+/)
    const transParas = []
    for (const para of paragraphs) {
      const pTrim = para.trim()
      if (!pTrim) continue
      const sentences = pTrim.match(/[^.!?\n]+[.!?\n]*/g) || [pTrim]
      const batches = []
      let currentBatch = ''
      for (const s of sentences) {
        if (!s.trim()) continue
        if (currentBatch && (currentBatch.length + s.length > MAX_CHUNK_LEN)) {
          batches.push(currentBatch)
          currentBatch = s
        } else {
          currentBatch += s
        }
      }
      if (currentBatch) batches.push(currentBatch)

      const transSents = []
      for (const batch of batches) {
        if (!batch.trim()) continue
        if (totalRequests >= MAX_REQUESTS) {
          transSents.push(batch)
          continue
        }
        totalRequests++
        const gurl = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' + encodeURIComponent(targetLang) + '&dt=t&q=' + encodeURIComponent(batch)
        try {
          const res = await fetch(gurl, { signal: AbortSignal.timeout(6000) })
          if (res.ok) {
            const data = await res.json()
            if (Array.isArray(data) && Array.isArray(data[0])) {
              transSents.push(data[0].map((it) => it[0]).join(''))
              continue
            }
          }
        } catch (_) { /* bestEffort */ noteSuppressed('lib/translator.js', _) }
        transSents.push(batch)
      }
      transParas.push(transSents.join(''))
    }
    resultParts.push(transParas.join('\n\n'))
  }
  return resultParts.join('')
}

async function translateLibre(text, targetLang = 'ru', localUrl = 'http://127.0.0.1:5000') {
  const endpoint = localUrl.replace(/\/+$/, '') + '/translate'
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      q: text,
      source: 'auto',
      target: targetLang,
      format: 'text'
    }),
    signal: AbortSignal.timeout(15000)
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`LibreTranslate HTTP ${res.status}: ${errText}`)
  }
  const data = await res.json()
  return data.translatedText || text
}

const logError = (ctx, msg, err) => {
  const l = typeof ctx?.logger === 'function' ? ctx.logger('dsh-russian-lang') : ctx?.logger
  if (typeof l?.error === 'function') {
    l.error(msg, err)
  }
}


export function registerTranslator(wctx, settingsSource, getLlm) {
  let ws = null
  try { ws = wctx?.webServer } catch (_) { ws = null }
  if (!ws || typeof ws.register !== 'function') return () => {}

  const unregs = []

  // 1. Status endpoint: GET /api/dsh-russian-lang/translator/status
  unregs.push(
    ws.register({
      kind: 'exact',
      path: '/api/dsh-russian-lang/translator/status',
      handler: async (request, response) => {
        try {
          if (request.method !== 'GET') {
            response.writeHead(405, { 'content-type': 'application/json' })
            response.end(JSON.stringify({ error: 'Method not allowed' }))
            return
          }
          if (!isTrustedLocalRequest(request, wctx)) {
            response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
            response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
            return
          }
          const status = await getTranslatorStatus(settingsSource, getLlm)
          response.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store'
          })
          response.end(JSON.stringify(status))
        } catch (err) {
          logError(wctx, 'Translator status failed:', err)
          const status = err && err.statusCode ? err.statusCode : 500
          response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
          response.end(JSON.stringify({ error: 'Translator setup failed' }))
        }
      }
    })
  )

  // 2. Setup endpoint: POST /api/dsh-russian-lang/translator/setup
  unregs.push(
    ws.register({
      kind: 'exact',
      path: '/api/dsh-russian-lang/translator/setup',
      handler: async (request, response) => {
        try {
          if (request.method !== 'POST') {
            response.writeHead(405, { 'content-type': 'application/json' })
            response.end(JSON.stringify({ error: 'Method not allowed' }))
            return
          }
          if (!isTrustedTranslatorRequest(request, wctx) || !isLoopback(request?.socket?.remoteAddress)) {
            response.writeHead(403, {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store'
            })
            response.end(JSON.stringify({ error: 'Rejected non-local or cross-origin translator setup request.' }))
            return
          }
          const result = await setupLibreTranslateContainer()
          response.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store'
          })
          response.end(JSON.stringify(result))
        } catch (err) {
          logError(wctx, 'Translator container setup failed:', err)
          const status = err && err.statusCode ? err.statusCode : 500
          response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
          response.end(JSON.stringify({ error: 'Translator setup failed' }))
        }
      }
    })
  )

// 3. Translation gateway: POST /api/dsh-russian-lang/translate
  unregs.push(
    ws.register({
      kind: 'exact',
      path: '/api/dsh-russian-lang/translate',
      handler: async (request, response) => {
        try {
          if (request.method !== 'POST') {
            response.writeHead(405, { 'content-type': 'application/json' })
            response.end(JSON.stringify({ error: 'Method not allowed' }))
            return
          }
          const clientIp = request?.socket?.remoteAddress || '127.0.0.1'
          if (!checkTranslateRateLimit(clientIp)) {
            response.writeHead(429, {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store'
            })
            response.end(JSON.stringify({ error: 'Too many translation requests. Rate limit is 60 req/min.' }))
            return
          }
          if (!isTrustedTranslatorRequest(request, wctx)) {
            response.writeHead(403, {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store'
            })
            response.end(JSON.stringify({ error: 'Rejected non-local or cross-origin translation request.' }))
            return
          }

          const body = await readJsonBody(request)
          const text = body.text
          const target = body.target || 'ru'

          if (!text || typeof text !== 'string') {
            response.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
            response.end(JSON.stringify({ error: 'Параметр "text" обязателен для перевода.' }))
            return
          }

          const settings = resolveTranslatorSettings(settingsSource)
          const engine = settings.translateEngine || 'off'
          const localUrl = settings.localApiUrl || 'http://127.0.0.1:5000'

          if (engine === 'off') {
            response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
            response.end(JSON.stringify({
              error: 'Машинный перевод отключен в настройках плагина. Включите локальный сервер (LibreTranslate) или Google Translate в настройках dsh-russian-lang.'
            }))
            return
          }

          let translatedText = ''
          const currentLlm = (typeof getLlm === 'function' ? getLlm() : null) || wctx?.llm
          if (engine === 'llm' || (engine === 'auto' && currentLlm)) {
            if (!currentLlm) {
              response.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
              response.end(JSON.stringify({
                error: 'Сервис ctx.llm в данный момент недоступен. Проверьте настройку провайдера моделей в DSH.'
              }))
              return
            }
            try {
              const llmCtx = {
                  llm: currentLlm,
                  auxiliaryModel: wctx?.auxiliaryModel || (typeof wctx?.get === 'function' ? wctx.get('auxiliaryModel') : null),
                  settings: wctx?.settings,
                  get: typeof wctx?.get === 'function' ? wctx.get.bind(wctx) : undefined,
                }
                translatedText = await translateLLM(llmCtx, text, {
                  target,
                  provider: typeof body?.provider === 'string' ? body.provider : undefined,
                  model: typeof body?.model === 'string' ? body.model : undefined,
                })
            } catch (err) {
              response.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
              response.end(JSON.stringify({
                error: 'Перевод через ctx.llm завершился ошибкой: ' + err.message
              }))
              return
            }
          } else if (engine === 'local') {
            try {
              translatedText = await translateLibre(text, target, localUrl)
            } catch (err) {
              response.writeHead(503, { 'content-type': 'application/json; charset=utf-8' })
              response.end(JSON.stringify({
                error: 'Локальный переводчик LibreTranslate недоступен (' + err.message + '). Проверьте состояние контейнера в настройках плагина.'
              }))
              return
            }
          } else if (engine === 'google') {
            translatedText = await translateGoogle(text, target)
          } else {
            response.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
            response.end(JSON.stringify({ error: 'Неизвестный движок перевода: ' + engine }))
            return
          }

          response.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store'
          })
          response.end(JSON.stringify({ translatedText, engine }))
        } catch (err) {
          logError(wctx, 'Translation request failed:', err)
          const status = err && err.statusCode ? err.statusCode : 500
          response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
          response.end(JSON.stringify({ error: 'Translator setup failed' }))
        }
      }
    })
  )

  return () => {
    for (const unreg of unregs) {
      try { unreg() } catch (_) { /* bestEffort */ noteSuppressed('lib/translator.js', _) }
    }
  }
}
