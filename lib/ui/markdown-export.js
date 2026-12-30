export function extractDialogMessagesFromDom(doc, serializeFn) {
  const toMd = typeof serializeFn === 'function' ? serializeFn : (typeof domToMarkdown === 'function' ? domToMarkdown : (el) => String(el?.textContent || '').trim())
  if (!doc || typeof doc.querySelector !== 'function') return []
  const flow = doc.querySelector('[data-chat-flow]') || doc.querySelector('[data-chat-flow-scroll]') || doc.body
  if (!flow || typeof flow.querySelectorAll !== 'function') return []
  const msgs = []
  const items = Array.from(flow.querySelectorAll('[data-chat-flow-kind]'))
  if (items.length > 0) {
    items.forEach((n) => {
      const k = n.getAttribute('data-chat-flow-kind')
      if (k === 'user' || k === 'steering') {
        const md = toMd(n.querySelector('[class*="bubble"]') || n).trim()
        if (md) msgs.push({ role: 'user', content: md })
      } else if (k === 'assistant-step' || k === 'assistant') {
        const md = toMd(n).trim()
        if (md) msgs.push({ role: 'assistant', content: md })
      }
    })
  }
  if (msgs.length === 0) {
    const seen = new Set()
    Array.from(doc.querySelectorAll('[class*="userRow"],[class*="UserRow"],[class*="assistant-step"],[class*="AssistantMarkdown"],.dsw-turn-node,[data-role]')).forEach((n) => {
      const isU = (typeof n.matches === 'function' && n.matches('[class*="userRow"],[class*="UserRow"],[data-role="user"]')) || !!(typeof n.querySelector === 'function' && n.querySelector('[data-role="user"]'))
      const md = toMd(n).trim()
      if (!md || seen.has(md)) return
      seen.add(md)
      msgs.push({ role: isU ? 'user' : 'assistant', content: md })
    })
  }
  return msgs
}
