/**
 * Клиентский перехватчик русских слэш-команд в композере DSH (#548).
 *
 * SDK @deepseek-ai/dsh-commands отклоняет кириллические имена при регистрации
 * команд на сервере. Этот модуль перехватывает ввод в композере до отправки
 * (Enter / submit / клик по кнопке отправки) и переписывает `/цель ...` -> `/goal ...`,
 * после чего штатный парсер DSH выполняет команду.
 */
export function installSlashCommandInterceptor(opts) {
  const doc = opts && opts.document ? opts.document : (typeof document !== 'undefined' ? document : null)
  const rewrite = opts && typeof opts.rewrite === 'function' ? opts.rewrite : (s) => s
  const getText = opts && typeof opts.getText === 'function'
    ? opts.getText
    : (el) => (!el ? '' : (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' ? String(el.value || '') : String(el.textContent || '')))
  const setText = opts && typeof opts.setText === 'function'
    ? opts.setText
    : (el, nextVal) => {
        if (!el) return
        if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
          const proto = el.tagName === 'TEXTAREA' ? globalThis.HTMLTextAreaElement?.prototype : globalThis.HTMLInputElement?.prototype
          const setter = proto && Object.getOwnPropertyDescriptor(proto, 'value')?.set
          if (setter) setter.call(el, nextVal)
          else el.value = nextVal
          if (typeof el.setSelectionRange === 'function') {
            try { el.setSelectionRange(nextVal.length, nextVal.length) } catch (err) { void err }
          }
          el.dispatchEvent(new Event('input', { bubbles: true }))
        } else if (el.isContentEditable || el.getAttribute?.('contenteditable') === 'true') {
          el.textContent = nextVal
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
      }
  const isComposer = opts && typeof opts.isComposer === 'function'
    ? opts.isComposer
    : (el) => {
        if (!el || el.nodeType !== 1) return false
        if (el.tagName === 'TEXTAREA') return true
        if (el.getAttribute && (el.getAttribute('data-composer-input') !== null || el.getAttribute('role') === 'textbox' || el.getAttribute('contenteditable') === 'true')) return true
        return false
      }

  if (!doc || typeof doc.addEventListener !== 'function') return () => {}

  const applyRewrite = (el) => {
    if (!el || !isComposer(el)) return false
    const cur = getText(el)
    if (!cur || !cur.trimStart().startsWith('/')) return false
    const next = rewrite(cur)
    if (next && next !== cur) {
      setText(el, next)
      return true
    }
    return false
  }

  const findComposer = (target) => {
    if (isComposer(target)) return target
    if (target && typeof target.closest === 'function') {
      const form = target.closest('form')
      if (form && typeof form.querySelector === 'function') {
        const inp = form.querySelector('textarea, [data-composer-input], [contenteditable="true"], [role="textbox"]')
        if (inp) return inp
      }
    }
    if (typeof doc.querySelector === 'function') {
      return doc.querySelector('[data-composer-input], textarea[placeholder], [contenteditable="true"][role="textbox"]')
    }
    return null
  }

  const onKeydown = (ev) => {
    if (!ev || ev.key !== 'Enter' || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing) return
    const el = isComposer(ev.target) ? ev.target : (isComposer(doc.activeElement) ? doc.activeElement : null)
    if (el) applyRewrite(el)
  }

  const onSubmit = (ev) => {
    const el = findComposer(ev && ev.target)
    if (el) applyRewrite(el)
  }

  const onClick = (ev) => {
    const btn = ev && ev.target && typeof ev.target.closest === 'function'
      ? ev.target.closest('button[type="submit"], button[data-send], [data-composer-send], button[aria-label*="Send"], button[aria-label*="Отправить"]')
      : null
    if (!btn) return
    const el = findComposer(btn)
    if (el) applyRewrite(el)
  }

  doc.addEventListener('keydown', onKeydown, true)
  doc.addEventListener('submit', onSubmit, true)
  doc.addEventListener('click', onClick, true)

  return () => {
    try { doc.removeEventListener('keydown', onKeydown, true) } catch (err) { void err }
    try { doc.removeEventListener('submit', onSubmit, true) } catch (err) { void err }
    try { doc.removeEventListener('click', onClick, true) } catch (err) { void err }
  }
}
