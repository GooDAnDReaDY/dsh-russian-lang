import { spawn as nodeSpawn } from 'node:child_process'
import path from 'node:path'
import { validProfileName, resolveProfileDir, findDshCliEntry, profileNameFromArgv } from './dsh-home.js'

export const DEFAULT_REGISTRY = 'https://registry.npmjs.org/'
const PACKAGE_NAME_RE = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const PACKAGE_SPEC_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*@\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const REGISTRY_URL_RE = /^https?:\/\/[A-Za-z0-9._~:/?#\[\]@!$'()*+,;=-]+$/

export function validatePackageName(name) {
  if (typeof name !== 'string' || !PACKAGE_NAME_RE.test(name)) throw new Error('Invalid package name.')
  return name
}

export function validatePackageSpec(spec) {
  if (typeof spec !== 'string' || !PACKAGE_SPEC_RE.test(spec)) throw new Error('Refusing to install: invalid package spec.')
  return spec
}

export function validateRegistryUrl(url = DEFAULT_REGISTRY) {
  const value = String(url || DEFAULT_REGISTRY).trim()
  if (!REGISTRY_URL_RE.test(value)) throw new Error('Refusing to install: invalid registry URL.')
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('unsupported protocol')
  } catch (err) {
    throw new Error('Refusing to install: invalid registry URL.')
  }
  return value
}

export function buildInstallCommand({ target, packageSpec, registry = DEFAULT_REGISTRY, env = process.env } = {}) {
  if (!target || typeof target !== 'object' || typeof target.cliEntry !== 'string' || !target.cliEntry) {
    throw new Error('Automatic update is unavailable in this runtime.')
  }
  if (/[\r\n"]/.test(target.cliEntry)) throw new Error('Invalid CLI entry path.')
  const profileName = validProfileName(target.profileName) ? target.profileName : 'web'
  const profileDir = target.profileDir ? path.resolve(target.profileDir) : resolveProfileDir({ env, profile: profileName })
  const spec = validatePackageSpec(packageSpec)
  const normalizedRegistry = validateRegistryUrl(registry)
  const lower = target.cliEntry.toLowerCase()
  const isWindowsScript = lower.endsWith('.cmd') || lower.endsWith('.bat')
  if (isWindowsScript) {
    const line = `"${target.cliEntry}" plugin --profile ${profileName} add ${spec} --registry=${normalizedRegistry}`
    return {
      command: (env && env.ComSpec) || 'cmd.exe',
      args: ['/d', '/s', '/c', line],
      options: { cwd: profileDir, windowsHide: true, windowsVerbatimArguments: true },
    }
  }
  return {
    command: process.execPath,
    args: [target.cliEntry, 'plugin', '--profile', profileName, 'add', spec, `--registry=${normalizedRegistry}`],
    options: { cwd: profileDir, windowsHide: true },
  }
}

export function runUpdater({
  target,
  packageSpec,
  registry = DEFAULT_REGISTRY,
  spawnImpl = nodeSpawn,
  timeoutMs = 180000,
  env = process.env,
} = {}) {
  let command
  try {
    command = buildInstallCommand({ target, packageSpec, registry, env })
  } catch (err) {
    return Promise.reject(err)
  }
  return new Promise((resolvePromise, rejectPromise) => {
    let timer = null
    let settled = false
    let stdout = ''
    let stderr = ''
    let timedOut = false
    const child = spawnImpl(command.command, command.args, {
      ...command.options,
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
      shell: false,
    })
    const finish = (result, isError = false) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (isError) rejectPromise(result)
      else resolvePromise(result)
    }
    timer = setTimeout(() => {
      timedOut = true
      try {
        child.kill()
      } catch (err) {
        stderr = `${stderr}\n${err.message}`.slice(-4000)
      }
    }, timeoutMs)
    child.stdout?.on('data', (chunk) => { stdout = (stdout + String(chunk)).slice(-4000) })
    child.stderr?.on('data', (chunk) => { stderr = (stderr + String(chunk)).slice(-4000) })
    child.once('error', (err) => {
      finish(Object.assign(new Error(err.message), { cause: err, timedOut, stdout, stderr }), true)
    })
    child.once('exit', (code, signal) => {
      finish({ ok: code === 0 && !timedOut, code, signal, timedOut, stdout, stderr })
    })
  })
}

export async function installExact(target, packageSpec, options = {}) {
  const result = await runUpdater({ target, packageSpec, ...options })
  if (!result.ok) {
    const fallbackMessage = result.timedOut
      ? 'Update timed out; use the normal DSH update flow.'
      : `Updater failed with exit code ${result.code}`
    const error = new Error(result.stderr || result.stdout || fallbackMessage)
    Object.assign(error, { result })
    throw error
  }
  return result
}

export function buildTargetFromEnv({ env = process.env, argv = process.argv, profile } = {}) {
  const profileName = validProfileName(profile) ? profile : (profileNameFromArgv(argv) || 'web')
  const cliEntry = findDshCliEntry({ env, argv })
  const profileDir = resolveProfileDir({ env, profile: profileName, argv })
  return cliEntry === undefined ? { profileName, profileDir } : { profileName, profileDir, cliEntry }
}
