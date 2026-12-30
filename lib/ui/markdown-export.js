/**
 * Извлечение сообщений текущего диалога DSH в структурированный GFM Markdown (GH #61).
 * Использует `domToMarkdown` вместо `innerText`, сохраняя заголовки, списки,
 * таблицы, блоки кода с языком и отделённые блоки рассуждений.
 */
export function extractDialogMessagesFromDom(doc, serializeFn) {
  const toMd = typeof serializeFn === 'function' ? serializeFn : (typeof domToMarkdown === 'function' ? domToMarkdown : (el) => String(el?.textContent || '').trim())
  if (!doc || typeof doc.querySelector !== 'function') return []

  const flow = doc.querySelector('[data-chat-flow]') || doc.querySelector('[data-chat-flow-scroll]') || doc.body
  if (!flow || typeof flow.querySelectorAll !== 'function') return []

  const messages = []
  const flowItems = Array.from(flow.querySelectorAll('[data-chat-flow-kind]'))

  if (flowItems.length > 0) {
    flowItems.forEach((node) => {
      const kind = node.getAttribute('data-chat-flow-kind')
      if (kind === 'user' || kind === 'steering') {
        const bubble = node.querySelector('[class*="bubble"]') || node
        const md = toMd(bubble).trim()
        if (md) messages.push({ role: 'user', content: md })
      } else if (kind === 'assistant-step' || kind === 'assistant') {
        const md = toMd(node).trim()
        if (md) messages.push({ role: 'assistant', content: md })
      }
    })
  }

  if (messages.length === 0) {
    const allElements = Array.from(doc.querySelectorAll('[class*="userRow"], [class*="UserRow"], [class*="assistant-step"], [class*="AssistantMarkdown"], .dsw-turn-node, [data-role]'))
    const seen = new Set()
    allElements.forEach((node) => {
      const isUser = (typeof node.matches === 'function' && node.matches('[class*="userRow"], [class*="UserRow"], [data-role="user"]')) || !!(typeof node.querySelector === 'function' && node.querySelector('[data-role="user"]'))
      const role = isUser ? 'user' : 'assistant'
      const md = toMd(node).trim()
      if (!md || seen.has(md)) return
      seen.add(md)
      messages.push({ role, content: md })
    })
  }

  return messages
}
