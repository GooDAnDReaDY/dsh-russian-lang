export function noteSuppressed(label, error) {
  if (process.env.DSH_RUSSIAN_LANG_DEBUG !== '1') return
  process.stderr.write('[dsh-russian-lang] ' + label + ': ' + String(error?.message || error) + '\n')
}
