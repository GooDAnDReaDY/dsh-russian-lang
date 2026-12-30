/**
 * Компоненты шапки сессии: QuickLangSwitch и ExportMarkdownButton (#533).
 */
export function createHeaderComponents({
  getReact,
  h,
  D,
  extractDialogMessagesFromDom,
  domToMarkdown,
  exportSessionToMarkdown,
}) {
    function QuickLangSwitch(props) {
      const R = getReact()
      const inj = typeof props.inject === 'function' ? (props.inject() || {}) : (props.inject || {})
      const scope = props.scope || inj.scope
      const runtime = props.runtime || inj.runtime
      const toggleRu = props.toggleRu || inj.toggleRu
      const [snap, setSnap] = R.useState(() => (scope && typeof scope.getSnapshot === 'function' ? scope.getSnapshot() : { status: 'ready', value: {} }))
      const [locale, setLocaleState] = R.useState(runtime ? (runtime.getLocale().active || 'en') : 'ru')
      R.useEffect(() => {
        if (!scope || typeof scope.subscribe !== 'function') return
        const un = scope.subscribe(() => setSnap(scope.getSnapshot()))
        setSnap(scope.getSnapshot())
        return un
      }, [scope])
      R.useEffect(() => {
        if (!runtime) return
        return runtime.subscribe(() => {
          try { setLocaleState(runtime.getLocale().active || 'en') } catch (e) { /* ignore */ D(e) }
        })
      }, [runtime])
      if (snap.status !== 'ready' || snap.value?.quickSwitch === false) return null
      const isRu = locale === 'ru'
      return h('button', {
        type: 'button',
        className: 'rl-lang-chip' + (isRu ? ' rl-lang-chip-active' : ''),
        title: isRu ? 'Интерфейс: Русский (нажмите для переключения на EN)' : 'Interface: English (click for RU)',
        onClick: () => { if (toggleRu) toggleRu(!isRu) },
      }, h('span', { className: 'rl-lang-text' }, isRu ? 'RU' : 'EN'))
    }

    // #158: Кнопка экспорта в Markdown
    function ExportMarkdownButton(props) {
      const R = getReact()
      const [done, setDone] = R.useState(false)
      const onExport = () => {
        try {
          const titleEl = document.querySelector('.dsw-session-title, [data-session-title], header h1, header h2, [class*="title"]')
          const rawTitle = (titleEl && titleEl.textContent.trim()) || document.title || 'Диалог DSH'
          const title = rawTitle.replace(/\s*—\s*DeepSeek Harness\s*$/, '').trim() || 'Диалог DSH'

          const messages = typeof extractDialogMessagesFromDom === 'function'
            ? extractDialogMessagesFromDom(document, domToMarkdown)
            : []

          const session = {
            title,
            createdAt: new Date().toISOString(),
            messages
          }
          const md = exportSessionToMarkdown(session)
          const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          const safeTitle = (title || 'dialog').replace(/[/\\?%*:|"<>]/g, '-').slice(0, 50)
          a.style.display = 'none'
          a.href = url
          a.download = safeTitle + '-' + new Date().toISOString().slice(0, 10) + '.md'
          document.body.appendChild(a)
          a.click()
          setDone(true)
          setTimeout(() => {
            try { document.body.removeChild(a); URL.revokeObjectURL(url) } catch (e) { /* bestEffort */ D(e) }
          }, 30000)
          setTimeout(() => setDone(false), 2000)
        } catch (err) {
          console.warn('dsh-russian-lang: export md failed', err)
        }
      }

      return h('button', {
        type: 'button',
        className: 'rl-lang-chip rl-export-md-btn',
        title: 'Экспорт диалога в Markdown (.md)',
        onClick: onExport,
      }, h('span', { className: 'rl-lang-text' }, done ? '✓ MD' : '📥 MD'))
    }


  return { QuickLangSwitch, ExportMarkdownButton }
}
