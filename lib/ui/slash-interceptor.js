export function installSlashCommandInterceptor(opts) {
  const doc = (opts && opts.document) || (typeof document !== 'undefined' ? document : null)
  const rewrite = (opts && typeof opts.rewrite === 'function') ? opts.rewrite : (s) => s
  const getText = (opts && typeof opts.getText === 'function') ? opts.getText : (el) => (!el ? '' : (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' ? String(el.value || '') : String(el.textContent || '')))
  const setText = (opts && typeof opts.setText === 'function') ? opts.setText : (el, nextVal) => {
    if (!el) return
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const proto = el.tagName === 'TEXTAREA' ? globalThis.HTMLTextAreaElement?.prototype : globalThis.HTMLInputElement?.prototype
      const setter = proto && Object.getOwnPropertyDescriptor(proto, 'value')?.set
      if (setter) setter.call(el, nextVal)
      else el.value = nextVal
      if (typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(nextVal.length, nextVal.length) } catch (e) { void e } }
      el.dispatchEvent(new Event('input', { bubbles: true }))
    } else if (el.isContentEditable || el.getAttribute?.('contenteditable') === 'true') {
      el.textContent = nextVal
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }
  const isComposer = (opts && typeof opts.isComposer === 'function') ? opts.isComposer : (el) => Boolean(el && el.nodeType === 1 && (el.tagName === 'TEXTAREA' || (el.getAttribute && (el.getAttribute('data-composer-input') !== null || el.getAttribute('role') === 'textbox' || el.getAttribute('contenteditable') === 'true'))))
  if (!doc || typeof doc.addEventListener !== 'function') return () => {}
  const applyRewrite = (el) => {
    if (!el || !isComposer(el)) return false
    const cur = getText(el)
    if (!cur || !cur.trimStart().startsWith('/')) return false
    const next = rewrite(cur)
    if (next && next !== cur) { setText(el, next); return true }
    return false
  }
  const findComposer = (t) => {
    if (isComposer(t)) return t
    const f = t && typeof t.closest === 'function' ? t.closest('form') : null
    if (f && typeof f.querySelector === 'function') {
      const inp = f.querySelector('textarea,[data-composer-input],[contenteditable="true"],[role="textbox"]')
      if (inp) return inp
    }
    return typeof doc.querySelector === 'function' ? doc.querySelector('[data-composer-input],textarea[placeholder],[contenteditable="true"][role="textbox"]') : null
  }
  const onKey = (ev) => {
    if (!ev || ev.key !== 'Enter' || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing) return
    const el = isComposer(ev.target) ? ev.target : (isComposer(doc.activeElement) ? doc.activeElement : null)
    if (el) applyRewrite(el)
  }
  const onSub = (ev) => { const el = findComposer(ev && ev.target); if (el) applyRewrite(el) }
  const onClk = (ev) => {
    const btn = ev && ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('button[type="submit"],button[data-send],[data-composer-send],button[aria-label*="Send"],button[aria-label*="Отправить"]') : null
    if (btn) { const el = findComposer(btn); if (el) applyRewrite(el) }
  }
  doc.addEventListener('keydown', onKey, true)
  doc.addEventListener('submit', onSub, true)
  doc.addEventListener('click', onClk, true)
  return () => {
    try { doc.removeEventListener('keydown', onKey, true) } catch (e) { void e }
    try { doc.removeEventListener('submit', onSub, true) } catch (e) { void e }
    try { doc.removeEventListener('click', onClk, true) } catch (e) { void e }
  }
}
