import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const PROFILE_NAME_RE = /^[A-Za-z0-9._-]{1,64}$/

export function validProfileName(name) {
  return typeof name === 'string' && PROFILE_NAME_RE.test(name) && name !== '.' && name !== '..'
}

export function profileNameFromArgv(argv = process.argv) {
  if (!Array.isArray(argv)) return undefined
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--profile' && i + 1 < argv.length && validProfileName(argv[i + 1])) return argv[i + 1]
    if (typeof arg === 'string' && arg.startsWith('--profile=')) {
      const value = arg.slice('--profile='.length)
      if (validProfileName(value)) return value
    }
  }
  return undefined
}

export function resolveDshHome(env = process.env) {
  const raw = env && typeof env.DSH_HOME === 'string' ? env.DSH_HOME.trim() : ''
  return raw ? path.resolve(raw) : path.resolve(os.homedir(), '.dsh')
}

export function resolveProfileDir({ env = process.env, profile, argv = process.argv } = {}) {
  const rawDir = env && typeof env.DSH_PROFILE_DIR === 'string' ? env.DSH_PROFILE_DIR.trim() : ''
  if (rawDir) return path.resolve(rawDir)
  const chosen = validProfileName(profile) ? profile : (profileNameFromArgv(argv) || 'web')
  return path.resolve(resolveDshHome(env), 'profiles', chosen)
}

function isFilePath(candidate) {
  try {
    return fs.existsSync(candidate) && fs.statSync(candidate).isFile()
  } catch (err) {
    return false
  }
}

export function findDshCliEntry({ env = process.env, execPath = process.execPath, argv = process.argv } = {}) {
  const candidates = []
  if (env && typeof env.DSH_CLI_ENTRY === 'string' && env.DSH_CLI_ENTRY.trim()) candidates.push(env.DSH_CLI_ENTRY.trim())
  if (Array.isArray(argv) && typeof argv[1] === 'string' && /dsh/i.test(path.basename(argv[1]))) candidates.push(argv[1])
  const dir = path.dirname(execPath)
  const names = process.platform === 'win32' ? ['dsh.cmd', 'dsh.exe', 'dsh'] : ['dsh']
  for (const name of names) candidates.push(path.join(dir, name))
  for (const candidate of candidates) {
    if (isFilePath(candidate)) return candidate
  }
  return undefined
}
