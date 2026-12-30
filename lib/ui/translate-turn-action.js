/**
 * Компонент кнопки перевода реплики ассистента TranslateTurnAction (#533).
 */
export function createTranslateTurnAction({ getReact, h, D }) {
    async function translateTurnContent(text) {
      if (!text || typeof text !== 'string') return { error: 'Текст для перевода пуст.' }
      try {
        const res = await fetch('/api/dsh-russian-lang/translate', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-dsh-translator': '1' },
          body: JSON.stringify({ text })
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          return { error: data.error || ('Ошибка перевода (HTTP ' + res.status + ')') }
        }
        return { translatedText: data.translatedText || text }
      } catch (err) {
        return { error: 'Не удалось связаться с хостом DSH: ' + (err.message || err) }
      }
    }

    // #158: Кнопка перевода    // #158: Кнопка перевода реплики на русский
    function TranslateTurnAction(props) {
      const R = getReact()
      const t = typeof props.t === 'function' ? props.t : ((k) => k)
      const [loading, setLoading] = R.useState(false)
      const [open, setOpen] = R.useState(false)

      return h('button', {
        type: 'button',
        className: 'rl-action-btn' + (open ? ' rl-action-btn-active' : ''),
        title: t('translateTurn'),
        disabled: loading,
        onClick: async (ev) => {
          ev.stopPropagation()
          const btn = ev.currentTarget
          // The button is inside [data-chat-flow-kind="turn-tail"]
          const tailFlowItem = btn.closest('[data-chat-flow-kind="turn-tail"]') || btn.closest('[data-chat-flow-kind]') || btn.closest('[data-turn-tail]')?.closest('[data-chat-flow-kind]') || btn.closest('[data-turn-tail]')
          if (!tailFlowItem) return

          const parentContainer = tailFlowItem.parentElement
          let box = parentContainer ? parentContainer.querySelector('.rl-turn-translation[data-tail-key="' + (tailFlowItem.getAttribute('data-chat-flow-key') || '') + '"]') : null
          if (!box) {
            box = tailFlowItem.querySelector('.rl-turn-translation')
          }
          if (box) {
            box.style.display = box.style.display === 'none' ? 'block' : 'none'
            setOpen(box.style.display !== 'none')
            return
          }

          setLoading(true)
          try {
            const assistantNodes = []
            let prev = tailFlowItem.previousElementSibling
            while (prev && prev.getAttribute('data-chat-flow-kind') !== 'user') {
              if (prev.getAttribute('data-chat-flow-kind') === 'assistant-step') {
                assistantNodes.unshift(prev)
              }
              prev = prev.previousElementSibling
            }

            let rawText = ''
            if (assistantNodes.length > 0) {
              rawText = assistantNodes.map((node) => {
                const clone = node.cloneNode(true)
                clone.querySelectorAll('button, svg, [class*="actions"], [class*="Actions"]').forEach((b) => b.remove())
                return clone.innerText.trim()
              }).filter(Boolean).join('\n\n')
            } else if (parentContainer) {
              const allSteps = Array.from(parentContainer.querySelectorAll('[data-chat-flow-kind="assistant-step"]'))
              if (allSteps.length > 0) {
                const beforeTail = allSteps.filter((s) => (s.compareDocumentPosition(tailFlowItem) & Node.DOCUMENT_POSITION_FOLLOWING))
                const targetSteps = beforeTail.length > 0 ? [beforeTail[beforeTail.length - 1]] : [allSteps[allSteps.length - 1]]
                rawText = targetSteps.map((s) => {
                  const clone = s.cloneNode(true)
                  clone.querySelectorAll('button, svg, [class*="actions"], [class*="Actions"]').forEach((b) => b.remove())
                  return clone.innerText.trim()
                }).filter(Boolean).join('\n\n')
              }
            }

            if (!rawText) {
              const prose = tailFlowItem.querySelector('.dsw-prose, [data-block-kind="text"], .dsw-markdown-view, p')
              if (prose) rawText = prose.innerText.trim()
            }

            let transResult = { error: 'Не удалось обнаружить текст сообщения ассистента для перевода.' }
            if (rawText) {
              transResult = await translateTurnContent(rawText)
            }
            const isErr = !!transResult.error
            const displayText = transResult.translatedText || transResult.error || ''

            box = document.createElement('div')
            box.className = 'rl-turn-translation'
            const key = tailFlowItem.getAttribute('data-chat-flow-key')
            if (key) box.dataset.tailKey = key
            box.innerHTML = '<div class="rl-trans-head">' +
              '<span class="rl-trans-title">' + (isErr ? '⚠️ Машинный перевод' : '🌐 Перевод на русский') + '</span>' +
              '<div class="rl-trans-tools">' +
                (!isErr ? '<button type="button" class="rl-trans-btn rl-btn-copy" title="Скопировать перевод">📋 Копировать</button>' : '') +
                '<button type="button" class="rl-trans-btn rl-btn-close" title="Закрыть">✕</button>' +
              '</div>' +
            '</div>' +
            '<div class="rl-trans-body"' + (isErr ? ' style="color:var(--dsw-alias-state-warn-primary);font-size:13px;"' : '') + '></div>'
            box.querySelector('.rl-trans-body').textContent = displayText

            const copyBtn = box.querySelector('.rl-btn-copy')
            if (copyBtn) {
              copyBtn.addEventListener('click', (e) => {
                e.stopPropagation()
                try { navigator.clipboard.writeText(displayText) } catch (err) { /* bestEffort */ D(err) }
                copyBtn.textContent = '✓ Скопировано'
                setTimeout(() => { copyBtn.textContent = '📋 Копировать' }, 2000)
              })
            }

            const closeBtn = box.querySelector('.rl-btn-close')
            closeBtn.addEventListener('click', (e) => {
              e.stopPropagation()
              box.style.display = 'none'
              setOpen(false)
            })

            if (parentContainer) {
              parentContainer.insertBefore(box, tailFlowItem)
            } else {
              tailFlowItem.appendChild(box)
            }
            setOpen(true)
          } catch (err) {
            console.warn('dsh-russian-lang: translate turn failed', err)
          } finally {
            setLoading(false)
          }
        },
      }, h('span', null, loading ? '...' : (open ? 'RU ✓' : 'RU ↗')))
    }


  return { translateTurnContent, TranslateTurnAction }
}
