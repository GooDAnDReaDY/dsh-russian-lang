'use strict';

const { registerHooks } = require('node:module');
const { readFileSync } = require('node:fs');
const { dirname, join } = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');

const CLI_MODULE_RE = /^(?:@deepseek-ai\/(?:dsh\/lib\/(?:bin|plugin|profile-boot)(?:-[\w-]+)?|(?:dsh-app-boot|dsh-plugin-manager|dsh-acp-app|dsh-sdk-app)\/lib\/index|(?:dsh-headless|dsh-web-app)\/lib\/startup)|commander\/lib\/(?:help|command))\.js$/;

// Длинные фразы должны применяться раньше коротких, чтобы избежать частичного перекрытия.
const RAW_DICT = require('./dsh-cli-ru.json');
const MESSAGES = Object.entries(RAW_DICT).sort((a, b) => b[0].length - a[0].length);

function getModuleRelPath(url, execPath = process.execPath) {
  if (typeof url !== 'string' || !url.startsWith('file:')) return null;
  const desktopModules = pathToFileURL(join(dirname(execPath), 'resources', 'app.asar', 'dsh', 'node_modules')).href + '/';
  if (url.startsWith(desktopModules)) {
    return url.slice(desktopModules.length);
  }
  const idx = url.lastIndexOf('/node_modules/');
  if (idx !== -1) {
    return url.slice(idx + '/node_modules/'.length);
  }
  return null;
}

function isCliModuleUrl(url, execPath = process.execPath) {
  const rel = getModuleRelPath(url, execPath);
  return rel !== null && CLI_MODULE_RE.test(rel);
}

function translateCliSource(source, entries = MESSAGES) {
  let out = source;
  for (const [original, translated] of entries) {
    if (out.includes(original)) {
      out = out.replaceAll(original, () => translated);
    }
  }
  return out;
}

let hooksRegistered = false;

// Локализует известные строки штатного CLI перед загрузкой модуля только в данном процессе.
// Уже отформатированный вывод, потоки дочерних программ и данные пользователя не обрабатываются.
function installCliHooks() {
  if (hooksRegistered) return false;
  hooksRegistered = true;
  registerHooks({
    load(url, context, nextLoad) {
      const loaded = nextLoad(url, context);
      if (!isCliModuleUrl(url)) return loaded;
      const source = loaded.source == null
        ? readFileSync(fileURLToPath(url), 'utf8')
        : Buffer.from(loaded.source).toString('utf8');
      return { ...loaded, source: translateCliSource(source) };
    }
  });
  return true;
}

if (process.env.DSH_CLI_RU_NO_AUTOHOOK !== '1') {
  installCliHooks();
}

module.exports = {
  CLI_MODULE_RE,
  MESSAGES,
  getModuleRelPath,
  isCliModuleUrl,
  translateCliSource,
  installCliHooks,
};
