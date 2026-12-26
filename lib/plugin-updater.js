import { noteSuppressed } from './note.js'
import { isTrustedLocalRequest } from './translator.js'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dshHomePath } from '@deepseek-ai/dsh-home-paths'
import { basename, dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Host-side one-click updater for @goodandready/dsh-russian-lang.
 * Implements the unified DSH plugin updater standard.
 */

const UPDATE_HEADER = 'x-dsh-plugin-update'
const UPDATE_TIMEOUT_MS = 10 * 60_000
const VERSION_CACHE_MS = 5 * 60_000
let latestCache = undefined

function header(request, name) {
  const value = request.headers?.[name]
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

export function isTrustedUpdateRequest(request) {
  if (header(request, UPDATE_HEADER) !== '1') return false
  if (!isLoopbackAddress(request?.socket?.remoteAddress)) return false

  const host = header(request, 'host')
  if (typeof host !== 'string' || host === '') return false
  let hostUrl
  try {
    hostUrl = new URL('http://' + host)
  } catch {
    return false
  }
  if (!isLoopbackHostname(hostUrl.hostname)) return false

  const site = header(request, 'sec-fetch-site')
  const origin = header(request, 'origin')

  if (site === 'cross-site') {
    if (origin === undefined) return false
  }

  if (origin === undefined || origin === 'null') return true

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
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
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

function validProfileName(value) {
  return (
    typeof value === 'string' &&
    value !== '' &&
    value !== '.' &&
    value !== '..' &&
    !value.includes('/') &&
    !value.includes('\\') &&
    !/[\0-\x1f\x7f]/.test(value)
  )
}

function profileNameFromArgv(argv) {
  for (let index = 2; index < argv.length; index += 1) {
    if (argv[index] === '--profile') return argv[index + 1]
    if (argv[index]?.startsWith('--profile=')) return argv[index].slice('--profile='.length)
  }
  return argv[2] === 'web' ? 'web' : undefined
}

function findDshCliEntry() {
  const value = process.argv[1]
  if (value === undefined || value === '') return undefined
  const entry = value.startsWith('file:') ? fileURLToPath(value) : resolve(process.cwd(), value)
  if (!existsSync(entry)) return undefined
  for (let directory = dirname(entry); ; directory = dirname(directory)) {
    const manifestPath = resolve(directory, 'package.json')
    if (existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
        const bin =
          typeof manifest.bin === 'string'
            ? manifest.bin
            : typeof manifest.bin === 'object' && manifest.bin !== null
            ? manifest.bin.dsh
            : undefined
        const binName =
          typeof manifest.bin === 'string'
            ? manifest.bin
            : typeof manifest.bin === 'object' && manifest.bin !== null
            ? (manifest.bin.dsh ?? manifest.bin['dsh-desktop'] ?? manifest.bin['dsh-desktop-host'])
            : undefined
        if (
          (manifest.name === '@deepseek-ai/dsh' ||
            manifest.name === '@deepseek-ai/dsh-desktop' ||
            manifest.name === '@deepseek-ai/dsh-desktop-host') &&
          typeof binName === 'string' &&
          !isAbsolute(binName)
        ) {
          const cliCandidate = resolve(directory, binName)
          if (existsSync(cliCandidate)) {
            return cliCandidate
          }
        }
      } catch (err) {
        noteSuppressed('lib/plugin-updater.js', err)
      }
    }
    const parent = dirname(directory)
    if (parent === directory) return undefined
  }
}

function runtime() {
  const profileDir = resolve(
    process.env.DSH_PROFILE_DIR ?? dshHomePath('profiles', 'web')
  )
  const selected = profileNameFromArgv(process.argv)
  const profileName = validProfileName(selected)
    ? selected
    : validProfileName(basename(profileDir))
    ? basename(profileDir)
    : 'web'
  const cliEntry = findDshCliEntry()
  return cliEntry === undefined ? { profileName, profileDir } : { profileName, profileDir, cliEntry }
}

function parseSemver(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value)
  if (match === null) return undefined
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4]?.split('.') ?? [],
  }
}

function comparePrerelease(left, right) {
  if (left.length === 0 || right.length === 0) {
    return left.length === right.length ? 0 : left.length === 0 ? 1 : -1
  }
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    const a = left[index]
    const b = right[index]
    if (a === undefined || b === undefined) return a === b ? 0 : a === undefined ? -1 : 1
    if (a === b) continue
    const aNumeric = /^\d+$/.test(a)
    const bNumeric = /^\d+$/.test(b)
    if (aNumeric && bNumeric) {
      const aNumber = BigInt(a)
      const bNumber = BigInt(b)
      if (aNumber !== bNumber) return aNumber > bNumber ? 1 : -1
      continue
    }
    if (aNumeric !== bNumeric) return aNumeric ? -1 : 1
    return a > b ? 1 : -1
  }
  return 0
}

export function isNewerVersion(currentValue, candidateValue) {
  const current = parseSemver(currentValue)
  const candidate = parseSemver(candidateValue)
  if (current === undefined || candidate === undefined) return false
  for (let index = 0; index < 3; index += 1) {
    if (candidate.core[index] !== current.core[index]) {
      return candidate.core[index] > current.core[index]
    }
  }
  return comparePrerelease(candidate.prerelease, current.prerelease) > 0
}

async function latestVersion(packageName, registry) {
  if (
    latestCache?.packageName === packageName &&
    latestCache.registry === registry &&
    Date.now() < latestCache.expiresAt
  ) {
    return latestCache.version
  }
  try {
    const response = await fetch(
      `${registry.replace(/\/$/, '')}/${encodeURIComponent(packageName)}/latest`,
      { signal: AbortSignal.timeout(8_000) }
    )
    if (!response.ok) return undefined
    const value = await response.json()
    if (typeof value.version !== 'string' || value.version === '') return undefined
    latestCache = {
      packageName,
      registry,
      version: value.version,
      expiresAt: Date.now() + VERSION_CACHE_MS,
    }
    return value.version
  } catch {
    return undefined
  }
}

async function currentVersion(manifestUrl) {
  const value = JSON.parse(await readFile(manifestUrl, 'utf8'))
  if (typeof value.version !== 'string' || value.version === '') {
    throw new Error('Cannot read current plugin version.')
  }
  return value.version
}

async function status(options, target) {
  const current = await currentVersion(options.manifestUrl)
  const latest = await latestVersion(options.packageName, options.registry ?? 'https://registry.npmjs.org')
  return {
    packageName: options.packageName,
    currentVersion: current,
    ...(latest === undefined ? {} : { latestVersion: latest }),
    latestCheckFailed: latest === undefined,
    updateAvailable: latest !== undefined && isNewerVersion(current, latest),
    profileName: target.profileName,
    canAutoUpdate: target.cliEntry !== undefined,
  }
}

async function installExact(target, packageSpec, options) {
  if (target.cliEntry === undefined) {
    throw new Error('Automatic update is unavailable in this runtime.')
  }
  await new Promise((resolvePromise, reject) => {
    const child = spawn(
      process.execPath,
      [
        target.cliEntry,
        'plugin',
        '--profile',
        target.profileName,
        'add',
        packageSpec,
        `--registry=${options.registry ?? 'https://registry.npmjs.org/'}`,
      ],
      {
        cwd: target.profileDir,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: {
          ...process.env,
          NO_COLOR: '1',
          ELECTRON_RUN_AS_NODE: '1',
        },
      }
    )
    let detail = ''
    child.stdout?.on('data', (chunk) => {
      detail = (detail + String(chunk)).slice(-4_000)
    })
    child.stderr?.on('data', (chunk) => {
      detail = (detail + String(chunk)).slice(-4_000)
    })
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('Update timed out; use the normal DSH update flow.'))
    }, UPDATE_TIMEOUT_MS)
    child.once('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.once('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolvePromise()
      else reject(new Error(detail.trim() || `Update exited with code ${String(code)}.`))
    })
  })
}

function json(response, statusCode, value) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(value))
}

export function registerPluginUpdater(ctx, options) {
  const host = ctx
  let ws = null
  try {
    ws = host?.webServer
  } catch (_) {
    ws = null
  }
  if (!ws || typeof ws.register !== 'function') {
    return () => {}
  }
  let installing = false
  return ws.register({
    kind: 'exact',
    path: options.endpoint,
    handler: async (request, response) => {
      try {
        if (!isTrustedLocalRequest(request, host)) {
          response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
          response.end(JSON.stringify({ error: 'Rejected cross-origin or untrusted host request.' }))
          return
        }
        const target = runtime()
        if (request.method === 'GET' || request.method === 'HEAD') {
          const payload = await status(options, target)
          response.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          })
          response.end(request.method === 'HEAD' ? undefined : JSON.stringify(payload))
          return
        }
        if (request.method !== 'POST') {
          response.writeHead(405, { allow: 'GET, HEAD, POST' })
          response.end()
          return
        }
        if (!isTrustedUpdateRequest(request)) {
          json(response, 403, { error: 'Rejected non-local or cross-origin update request.' })
          return
        }
        if (installing) {
          json(response, 409, { error: 'This plugin is already updating.' })
          return
        }
        installing = true
        try {
          const before = await status(options, target)
          if (before.latestVersion === undefined) {
            json(response, 503, { error: 'The latest version is temporarily unavailable.' })
            return
          }
          if (!before.updateAvailable) {
            json(response, 200, before)
            return
          }
          await installExact(target, `${options.packageName}@${before.latestVersion}`, options)
          json(response, 200, {
            ...before,
            updatedVersion: before.latestVersion,
            restartRequired: true,
          })
        } finally {
          installing = false
        }
      } catch (error) {
        if (ctx.logger && typeof ctx.logger.warn === 'function') {
          ctx.logger.warn(`plugin updater failed: ${String(error)}`)
        }
        json(response, 503, { error: 'Plugin update failed; see server logs.' })
      }
    },
  })
}
