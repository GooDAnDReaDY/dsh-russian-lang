/**
 * Компонент карточки настроек SettingsCard и FallbackChevron (#533, #736, #752, #766, #768).
 */
export const RESTORABLE_SETTINGS_KEYS = [
  'enabled', 'typography', 'agentPrompt', 'agentPromptPreset',
  'slashAliases', 'layoutConversion', 'layoutBadge', 'quickSwitch',
  'complementOnly', 'stylePreset', 'domScanner', 'translateEngine', 'localApiUrl',
]

export function createSettingsCardComponent({
  getReact,
  h,
  dbg,
  RU,
  CARD_EN,
  resolveTypography,
  SYSTEM_PROMPT_PRESETS,
  validateCustomLocalePatch,
  validateBackupBundle,
  searchGlossaryAndKeys,
  filterPlugins,
  getPluginStatusBadge,
  getDiagnosticsBadges,
  getSupportedEngines,
  makeIssueUrl,
  toggleInspector,
  getInspectorActive,
}) {
    const FallbackChevron = (props) => h('svg', {
      width: 14, height: 14, viewBox: '0 0 14 14', fill: 'none',
      'aria-hidden': 'true',
      className: props && props.className ? props.className : undefined,
    }, h('path', {
      d: 'M3.5 5.25 7 8.75l3.5-3.5', stroke: 'currentColor',
      strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
    }))

    function SettingsCard(props) {
      const R = getReact()
      const D = (cls, ...ch) => h('div', { className: cls }, ...ch)
      const S = (cls, ...ch) => h('span', { className: cls }, ...ch)
      const okC = 'var(--dsw-alias-state-success-primary)'
      const _bx = (c, tc, p, bd, fw) => ({ marginTop: '8px', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: fw, lineHeight: 1.4, background: 'color-mix(in srgb, ' + c + ' ' + p + ', transparent)', border: bd ? '1px solid color-mix(in srgb, ' + c + ' 25%, transparent)' : undefined, color: tc })
      const msgBox = (m) => { if (!m) return null; const c = m.type === 'ok' ? okC : 'var(--dsw-alias-state-error-primary)'; return h('div', { style: _bx(c, c, '12%', 0, 500) }, m.text) }
      const infoBox = (tp, txt) => { const c = tp === 'ok' ? okC : 'var(--dsw-alias-state-warn-primary)'; return h('div', { style: _bx(c, tp === 'ok' ? 'var(--rl-lp)' : c, '10%', 1) }, txt) }
      const checkItem = (label, desc, chk) => D('rl-item-card', D('rl-item-head', h('label', { className: 'rl-item-label' }, chk, label)), D('rl-item-desc', desc))
      const inj = typeof props.inject === 'function'
        ? (props.inject() || {})
        : (props.inject || {})
      const scope = props.scope || inj.scope
      const runtime = props.runtime || inj.runtime
      const toggleRu = props.toggleRu || inj.toggleRu
      const t = typeof props.t === 'function' ? props.t : ((k) => k)

      const [open, setOpen] = R.useState(false)
      const [snap, setSnap] = R.useState(
        () => (scope && scope.getSnapshot ? scope.getSnapshot() : { status: 'loading', value: {} }))
      const [ruActive, setRuActive] = R.useState(
        () => { try { return runtime.getLocale().active === 'ru' } catch (e) { return false } })
      const [typo, setTypoState] = R.useState(() =>
        (snap.value && snap.value.typography) || {})

      const [upStatus, setUpStatus] = R.useState({
        currentVersion: '__PKG_VERSION__',
        latestVersion: undefined,
        updateAvailable: false
      })
      const [upLoading, setUpLoading] = R.useState(false)
      const [upMsg, setUpMsg] = R.useState(null)

      const checkUpdate = () => {
        setUpLoading(true)
        setUpMsg(null)
        fetch('/api/dsh-russian-lang/update', {
          headers: { 'x-dsh-plugin-update': '1' }
        })
          .then((r) => r.json())
          .then((data) => {
            setUpStatus(data)
            setUpLoading(false)
          })
          .catch(() => {
            setUpLoading(false)
            setUpMsg({ type: 'err', text: t('updaterFailed') })
          })
      }

      const triggerUpdate = () => {
        setUpLoading(true)
        setUpMsg(null)
        fetch('/api/dsh-russian-lang/update', {
          method: 'POST',
          headers: { 'x-dsh-plugin-update': '1' }
        })
          .then((r) => r.json())
          .then((data) => {
            setUpLoading(false)
            if (data.restartRequired || data.updatedVersion) {
              setUpStatus(data)
              setUpMsg({ type: 'ok', text: t('updaterSuccess') })
            } else if (data.error) {
              setUpMsg({ type: 'err', text: data.error })
            }
          })
          .catch(() => {
            setUpLoading(false)
            setUpMsg({ type: 'err', text: t('updaterFailed') })
          })
      }

      const [transStatus, setTransStatus] = R.useState(null)
      const [transStarting, setTransStarting] = R.useState(false)
      const [transMsg, setTransMsg] = R.useState(null)

      const fetchTransStatus = () => {
        fetch('/api/dsh-russian-lang/translator/status')
          .then((r) => r.json())
          .then((data) => setTransStatus(data))
          .catch(() => setTransStatus(null))
      }

      const startLibreTranslate = () => {
        setTransStarting(true)
        setTransMsg(null)
        fetch('/api/dsh-russian-lang/translator/setup', {
          method: 'POST',
          headers: { 'x-dsh-translator': '1' }
        })
          .then((r) => r.json())
          .then((data) => {
            setTransStarting(false)
            if (data.ok) {
              setTransMsg({ type: 'ok', text: data.message || 'Контейнер LibreTranslate запущен.' })
              fetchTransStatus()
            } else {
              setTransMsg({ type: 'err', text: data.error || 'Ошибка запуска контейнера.' })
            }
          })
          .catch((err) => {
            setTransStarting(false)
            setTransMsg({ type: 'err', text: 'Ошибка: ' + (err.message || err) })
          })
      }

      R.useEffect(() => {
        if (open || (props && props.view === 'page')) {
          checkUpdate()
          fetchTransStatus()
        }
      }, [open, props])

      R.useEffect(() => {
        if (!scope || !scope.subscribe) return undefined
        const un = scope.subscribe(() => {
          const s = scope.getSnapshot()
          setSnap(s)
          if (s.value && s.value.typography) setTypoState(s.value.typography)
        })
        setSnap(scope.getSnapshot())
        return un
      }, [scope])
      R.useEffect(() => {
        try {
          const un = runtime.subscribe(() => {
            try { setRuActive(runtime.getLocale().active === 'ru') } catch (e) { /* ignore */ dbg(e) }
          })
          return un
        } catch (e) { return undefined }
      }, [runtime])

      const status = snap.status || 'loading'
      const value = snap.value || {}
      const effectiveTypo = resolveTypography(Object.assign({}, value, { typography: typo }))
      const smartUxActive = effectiveTypo.enabled || effectiveTypo.liveInput ||
        effectiveTypo.yo || value.slashAliases !== false || value.layoutConversion !== false || value.layoutBadge === true
      const overrides = value.overrides || {}
      const overridesCount = Object.keys(overrides).length
      const [newKey, setNewKey] = R.useState('')
      const [newVal, setNewVal] = R.useState('')

      const [pluginsStatusOpen, setPluginsStatusOpen] = R.useState(false)
      const [importDraft, setImportDraft] = R.useState(null)
      const [importError, setImportError] = R.useState('')
      const [searchQuery, setSearchQuery] = R.useState('')
      const [searchRes, setSearchRes] = R.useState(null)
      const [xrayOn, setXrayOn] = R.useState(() => !!(runtime && runtime.isXrayActive && runtime.isXrayActive()))
      const [failedShards, setFailedShards] = R.useState(() => (runtime && Array.isArray(runtime.failedShards) ? runtime.failedShards.slice() : []))
      R.useEffect(() => {
        if (!runtime) return undefined
        const unsubs = []
        if (typeof runtime.onXrayChange === 'function') {
          unsubs.push(runtime.onXrayChange((v) => setXrayOn(!!v)))
        }
        if (typeof runtime.onShardStateChange === 'function') {
          unsubs.push(runtime.onShardStateChange((list) => setFailedShards(Array.isArray(list) ? list.slice() : [])))
        }
        setFailedShards(Array.isArray(runtime.failedShards) ? runtime.failedShards.slice() : [])
        return () => { for (const u of unsubs) { try { u() } catch (e) { dbg(e) } } }
      }, [runtime])
      const [backupMsg, setBackupMsg] = R.useState('')
      const [pluginsData, setPluginsData] = R.useState(null)
      const [pluginsLoading, setPluginsLoading] = R.useState(false)
      const [pluginFilter, setPluginFilter] = R.useState('')
      const [expandedPlugins, setExpandedPlugins] = R.useState({})
      const [submittingIssue, setSubmittingIssue] = R.useState({})

      const loadPluginsStatus = () => {
        setPluginsLoading(true)
        fetch('/api/dsh-russian-lang/status/plugins')
          .then((r) => r.json())
          .then((data) => { setPluginsData(data); setPluginsLoading(false); })
          .catch(() => { setPluginsLoading(false); })
      }

      const setTypo = async (patch) => {
        if (disabled) return
        const next = Object.assign({}, typo, patch)
        try {
          const res = await Promise.resolve(scope.set('typography', next))
          if (res !== false) {
            setTypoState(next)
          } else {
            console.warn('dsh-russian-lang: scope.set typography returned false')
          }
        } catch (err) {
          console.warn('dsh-russian-lang: scope.set typography failed', err && err.message || err)
        }
      }
      const disabled = status !== 'ready' || snap.writable === false
      const safeSet = async (k, v) => {
        if (disabled) return false
        try {
          const res = await Promise.resolve(scope.set(k, v))
          if (res === false) throw new Error(k)
          return true
        } catch (err) {
          if (typeof console !== 'undefined' && console.warn) console.warn('dsh-russian-lang: set ' + k + ' failed', err)
          return false
        }
      }
      const onEnabled = (ev) => { if (disabled) return; if (toggleRu) toggleRu(ev.target.checked) }

      const checkbox = (checked, onChange, disabledState) =>
        h('input', {
          type: 'checkbox', checked: !!checked, disabled: !!disabledState,
          className: 'rl-check', onChange: (ev) => { if (disabledState) return; onChange(ev); },
        })
      const statusLine = status === 'ready'
        ? ''
        : (status === 'unavailable' ? t('statusUnavailable') : t('statusLoading'))

      let ChevronIcon = null
      try {
        const primitives = require('@deepseek-ai/dsh-client-ui-primitives')
        ChevronIcon = primitives && primitives.IconChevronDownOutline14
      } catch (_) { ChevronIcon = null }

      // FallbackChevron scoped at module level

      const Chevron = ChevronIcon || FallbackChevron

      const presetKey = value.agentPromptPreset || 'technical_expert'
      const presetInfo = typeof SYSTEM_PROMPT_PRESETS !== 'undefined' ? SYSTEM_PROMPT_PRESETS[presetKey] : null

      // Row seat (plugins.row.config): the host page draws title/icon/crumb and the
      // padding, so the summary is a one-liner and the page drops our card chrome.
      if (props && props.view === 'summary') {
        return D('rl-sub', statusLine || t('cardSub'))
      }
      const page = !!(props && props.view === 'page')

      return h('div', { className: page ? 'rl-page-seat' : 'rl-card' },
        h('button', {
          type: 'button',
          className: 'rl-head',
          style: page ? { display: 'none' } : undefined,
          'aria-expanded': page ? 'true' : String(open),
          onClick: () => setOpen(!open),
        },
          S('rl-head-main',
            D('rl-title',
              '🇷🇺 ' + t('cardTitle'),
              h('span', { className: 'rl-badge ' + (ruActive ? 'rl-badge-ok' : 'rl-badge-warn') },
                ruActive ? t('badgeRu') : t('badgeEn')),
              S('rl-badge rl-badge-ok', t('badgeCoverage'))
            ),
            D('rl-sub',
              statusLine || t('cardSub'))),
          h('span', {
            className: 'rl-chev' + (open ? ' rl-chev-open' : ''),
          }, h(Chevron, null))),
        (page || open) && D('rl-body',
          D('rl-page',

            // Секция 1: Язык интерфейса
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secLanguage')),
                h('span', { className: 'rl-badge ' + (ruActive ? 'rl-badge-ok' : 'rl-badge-dim') },
                  ruActive ? t('badgeRu') : t('badgeEn'))
              ),
              D('rl-section-desc', t('secLanguageDesc')),
              checkItem(t('enabled'), t('enabledDesc'), checkbox(ruActive, onEnabled, disabled)),
              checkItem(t('quickSwitch'), t('quickSwitchDesc'), checkbox(value.quickSwitch !== false, (ev) => safeSet('quickSwitch', ev.target.checked), disabled)),
              checkItem(t('complementOnly'), t('complementOnlyDesc'), checkbox(value.complementOnly === true, (ev) => { const c = ev.target.checked; try { localStorage.setItem('dsh_ru_complement_only', c ? '1' : '0') } catch (err) { rlDbg('storage', err) }; safeSet('complementOnly', c) }, disabled)),
              checkItem(t('domScanner'), t('domScannerDesc'), checkbox(value.domScanner !== false, (ev) => { const c = ev.target.checked; try { localStorage.setItem('dsh_ru_dom_scanner', c ? '1' : '0') } catch (err) { rlDbg('storage', err) }; safeSet('domScanner', c) }, disabled)),
              overridesCount > 0 ? h('div', { className: 'rl-badge rl-badge-dim', style: { alignSelf: 'flex-start' } },
                t('overridesCount') + ': ' + overridesCount) : null
            ),

            // Секция 2: Умная типографика и ввод (Smart UX)
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secTypography')),
                status === 'ready' && h('span', {
                  className: 'rl-badge ' + (smartUxActive ? 'rl-badge-ok' : 'rl-badge-dim')
                }, t(smartUxActive ? 'badgeSmartUx' : 'badgeSmartUxOff'))
              ),
              D('rl-section-desc', t('secTypographyDesc')),
              h('div', { className: 'rl-grid-2', style: { gridAutoRows: '1fr' } },
                checkItem(t('typography'), t('typographyDesc'), checkbox(effectiveTypo.enabled && ruActive, (ev) => setTypo({ enabled: ev.target.checked }), !ruActive || disabled)),
                checkItem(t('liveInput'), t('liveInputDesc'), checkbox(effectiveTypo.liveInput && ruActive, (ev) => setTypo({ liveInput: ev.target.checked }), !ruActive || disabled)),
                checkItem(t('yo'), t('yoDesc'), checkbox(effectiveTypo.yo && ruActive, (ev) => setTypo({ yo: ev.target.checked }), !ruActive || disabled)),
                checkItem(t('slashAliases'), t('slashAliasesDesc'), checkbox(value.slashAliases !== false && ruActive, (ev) => { if (ruActive) safeSet('slashAliases', ev.target.checked) }, !ruActive || disabled)),
                checkItem(t('altLHintText'), t('layoutConversionDesc'), checkbox(value.layoutConversion !== false, (ev) => safeSet('layoutConversion', ev.target.checked), disabled)),
                checkItem(t('layoutBadge'), t('layoutBadgeDesc'), checkbox(value.layoutBadge === true, (ev) => safeSet('layoutBadge', ev.target.checked), disabled))
              )
            ),

            // Секция 3: Системный промпт агента
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secAgentPrompt')),
                h('span', { className: 'rl-badge ' + (value.agentPrompt ? 'rl-badge-ok' : 'rl-badge-dim') },
                  value.agentPrompt ? 'Активен' : 'Выключен')
              ),
              D('rl-section-desc', t('secAgentPromptDesc')),
              checkItem(t('agentPrompt'), t('agentPromptDesc'), checkbox(value.agentPrompt === true, async (ev) => { if (disabled) return; try { await Promise.resolve(scope.set('agentPrompt', ev.target.checked)) } catch (err) { if (typeof console !== 'undefined' && console.warn) console.warn(err) } }, disabled)),
              value.agentPrompt ? h(R.Fragment, null,
                h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
                  h('label', { className: 'rl-item-label', style: { fontWeight: 500 } }, t('agentPromptPreset')),
                  h('select', {
                    className: 'rl-select',
                    disabled: !!disabled,
                    value: value.agentPromptPreset || 'technical_expert',
onChange: (ev) => safeSet('agentPromptPreset', ev.target.value)
                  },
                    h('option', { value: 'technical_expert' }, t('presetExpert')),
                    h('option', { value: 'tech_writer' }, t('presetWriter')),
                    h('option', { value: 'concise' }, t('presetConcise')),
                    h('option', { value: 'code_reviewer' }, t('presetReviewer')),
                    h('option', { value: 'architect' }, t('presetArchitect')),
                    h('option', { value: 'tutor' }, t('presetTutor'))
                  )
                ),
                presetInfo ? D('rl-preview-box',
                  h('div', { style: { fontWeight: 600, marginBottom: '4px', color: 'var(--dsw-alias-label-primary)' } }, '💬 ' + presetInfo.label + ':'),
                  presetInfo.text
                ) : null
              ) : null
            ),

            // Секция 3.5: One-Click Обновление плагина (DSH Updater Standard)
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secUpdater')),
                h('span', { className: 'rl-badge ' + (upStatus.updateAvailable ? 'rl-badge-warn' : 'rl-badge-ok') },
                  upStatus.updateAvailable ? t('badgeUpdateAvailable') : t('badgeUpToDate'))
              ),
              D('rl-section-desc', t('secUpdaterDesc')),
              D('rl-item-card',
                h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },
                  h('div', null,
                    h('div', { style: { fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } },
                      t('updaterCurrent').replace('{version}', upStatus.currentVersion || '__PKG_VERSION__')),
                    upStatus.updateAvailable
                      ? h('div', { style: { color: 'var(--dsw-alias-state-warn-primary)', marginTop: '2px', fontWeight: 500 } },
                          t('updaterLatest').replace('{version}', upStatus.latestVersion || ''))
                      : h('div', { style: { color: 'var(--dsw-alias-label-secondary)', marginTop: '2px' } },
                          t('updaterUpToDate'))
                  ),
                  upStatus.updateAvailable
                    ? h('button', {
                        type: 'button',
                        className: 'rl-btn rl-btn-primary',
                        disabled: upLoading,
                        onClick: triggerUpdate,
                      }, upLoading ? t('updaterUpdating') : t('updaterBtn').replace('{version}', upStatus.latestVersion || ''))
                    : h('button', {
                        type: 'button',
                        className: 'rl-btn',
                        disabled: upLoading,
                        onClick: checkUpdate,
                      }, upLoading ? t('updaterChecking') : t('updaterCheckBtn'))
                ),
                msgBox(upMsg)
              )
            ),

            // Секция 4: Машинный перевод сообщений
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secTranslator')),
                h('span', {
                  className: 'rl-badge ' + (
                    value.translateEngine === 'llm' || value.translateEngine === 'local'
                      ? 'rl-badge-ok'
                      : (value.translateEngine === 'google' ? 'rl-badge-warn' : 'rl-badge-dim')
                  )
                }, value.translateEngine === 'llm'
                  ? t('badgeLlm')
                  : (value.translateEngine === 'local'
                    ? 'Локально'
                    : (value.translateEngine === 'google' ? 'Google' : 'Выключен'))
                )
              ),
              D('rl-section-desc', t('secTranslatorDesc')),
              D('rl-item-card',
                h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
                  h('label', { className: 'rl-item-label', style: { fontWeight: 500 } }, t('translateEngine')),
                  h('select', {
                    className: 'rl-select',
                    disabled: !!disabled,
                    value: value.translateEngine || 'off',
onChange: async (ev) => {
                      const val = ev.target.value
                      if (await safeSet('translateEngine', val)) {
                        if (val === 'local') fetchTransStatus()
                      }
                    }
                  },
                    [['off', 'engineOff'], ['llm', 'engineLlm'], ['local', 'engineLocal'], ['google', 'engineGoogle']].map(([v, k]) => h('option', { key: v, value: v }, t(k)))
                  )
                ),
                value.translateEngine === 'llm' ? infoBox('ok', t('llmInfo')) : null,
                value.translateEngine === 'google' ? infoBox('warn', t('googleWarn')) : null,
                value.translateEngine === 'local' ? h('div', {
                  style: { marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }
                },
                  h('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-label-secondary)' } }, t('localInfo')),
                  h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },
                    h('span', {
                      className: 'rl-badge ' + (transStatus && transStatus.running ? 'rl-badge-ok' : 'rl-badge-dim')
                    }, transStatus && transStatus.running ? t('localStatusRunning') : t('localStatusStopped')),
                    (!transStatus || !transStatus.running) ? h('button', {
                      type: 'button',
                      className: 'rl-btn rl-btn-primary',
                      disabled: transStarting,
                      onClick: startLibreTranslate
                    }, transStarting ? t('localStarting') : t('localStartBtn')) : null
                  ),
                  msgBox(transMsg)
                ) : null
              )
            ),

            // Секция 4.5: Пользовательские переопределения (Custom Overrides)
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secOverrides')),
                S('rl-badge rl-badge-dim',
                  String(overridesCount) + ' ' + (typeof plural === 'function' ? plural(overridesCount, ['запись', 'записи', 'записей']) : 'записей'))
              ),
              D('rl-section-desc', t('secOverridesDesc')),
              h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
                h('input', {
                  className: 'rl-select',
                  disabled: !!disabled,
                  style: { flex: '1 1 180px', maxWidth: 'none' },
                  placeholder: t('overrideKeyPlaceholder'),
                  value: newKey,
                  onChange: (e) => setNewKey(e.target.value),
                }),
                h('input', {
                  className: 'rl-select',
                  disabled: !!disabled,
                  style: { flex: '2 1 240px', maxWidth: 'none' },
                  placeholder: t('overrideValuePlaceholder'),
                  value: newVal,
                  onChange: (e) => setNewVal(e.target.value),
                }),
                h('button', {
                  type: 'button',
                  className: 'rl-btn rl-btn-primary',
                  disabled: !newKey.trim() || !newVal.trim() || !!disabled,
onClick: async () => {
                    const k = newKey.trim()
                    const v = newVal.trim()
                    if (!k || !v) return
                    if (await safeSet('overrides', Object.assign({}, overrides, { [k]: v }))) {
                      setNewKey('')
                      setNewVal('')
                    }
                  },
                }, t('overrideAddBtn'))
              ),
              overridesCount === 0
                ? h('div', { className: 'rl-hint-text', style: { fontStyle: 'italic', padding: '4px 0' } }, t('overrideEmpty'))
                : h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' } },
                    Object.keys(overrides).map((k) =>
                      h('div', {
                        key: k,
                        className: 'rl-sub-box', style: { padding: '6px 10px', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
                      },
                        h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', overflow: 'hidden' } },
                          h('code', { style: { color: 'var(--dsw-alias-brand-primary)', fontWeight: 600 } }, k),
                          h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, '→'),
                          h('span', { style: { color: 'var(--dsw-alias-label-primary)' } }, overrides[k])
                        ),
                        h('button', {
                          type: 'button',
                          className: 'rl-btn',
                          disabled: !!disabled,
                          style: { padding: '2px 8px', height: '24px', fontSize: '11px', color: 'var(--dsw-alias-state-error-primary)' },
onClick: () => {
                            const next = Object.assign({}, overrides)
                            delete next[k]
                            safeSet('overrides', next)
                          },
                        }, t('overrideDelete'))
                      )
                    )
                  ),
              h('div', { className: 'rl-hint-text', style: { marginTop: '8px' } }, t('overrideTip')),
              h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginTop: '10px' } },
                h('button', {
                  type: 'button',
                  className: 'rl-btn' + (getInspectorActive() ? ' rl-btn-primary' : ''),
                  onClick: () => {
                    isInspectorActive = !isInspectorActive
                    updateInspectorPill()
                  },
                }, getInspectorActive() ? t('inspectorToggleOn') : t('inspectorToggleOff')),
                h('button', {
                  type: 'button',
                  className: 'rl-btn' + (xrayOn ? ' rl-btn-primary' : ''),
                  style: { fontSize: '11px' },
                  onClick: () => {
                    const next = typeof runtime.toggleXray === 'function' ? runtime.toggleXray() : !xrayOn
                    setXrayOn(!!next)
                  }
                }, xrayOn ? '🔦 X-Ray: ВКЛ (Alt+Shift+L)' : '🔦 X-Ray (Alt+Shift+L)'),
                h('button', {
                  type: 'button',
                  className: 'rl-btn',
                  style: { fontSize: '11px' },
                  onClick: async () => {
                    try {
                      let payload = { schemaVersion: 1, settings: value || {}, overrides }
                      if (typeof fetch === 'function') {
                        const r = await fetch('/api/dsh-russian-lang/backup')
                        if (r && r.ok) payload = await r.json()
                      }
                      const jsonStr = JSON.stringify(payload, null, 2)
                      try { navigator.clipboard.writeText(jsonStr) } catch (ce) { D(ce) }
                      setBackupMsg(`Бэкап экспортирован (${Object.keys(payload.overrides || {}).length} оверрайдов, ${Object.keys(payload.customFiles || {}).length} файлов)`)
                      alert(t('overridesCopied'))
                    } catch (err) { setBackupMsg('Ошибка экспорта: ' + (err?.message || err)) }
                  }
                }, t('exportJsonBtn')),
                h('button', {
                  type: 'button',
                  className: 'rl-btn',
                  disabled: !!disabled,
                  style: { fontSize: '11px' },
                  onClick: () => {
                    if (disabled) return
                    setImportError('')
                    const input = typeof window !== 'undefined' && typeof window.prompt === 'function' ? window.prompt(t('overridesImportPrompt')) : null
                    if (!input) return
                    try {
                      const parsed = JSON.parse(input)
                      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                        setImportError('Ожидается JSON-объект')
                        return
                      }
                      const isBackup = parsed.schemaVersion === 1 || parsed.customFiles !== undefined || parsed.settings !== undefined
                      if (isBackup) {
                        const chk = validateBackupBundle(parsed)
                        if (!chk.valid) { setImportError(chk.errors.join('; ')); return }
                        setImportDraft({ kind: 'backup', data: parsed, count: Object.keys(parsed.overrides || {}).length + Object.keys(parsed.customFiles || {}).length })
                      } else {
                        // Validate flat or nested patch strictly (#735)
                        const normalized = {}
                        const flat = {}
                        for (const [k, v] of Object.entries(parsed)) {
                          if (k === '__proto__' || k === 'constructor' || k === 'prototype') { setImportError('Forbidden key: ' + k); return }
                          if (typeof v === 'string') {
                            normalized._flat = normalized._flat || {}
                            normalized._flat[k] = v
                            flat[k] = v
                          } else if (v && typeof v === 'object' && !Array.isArray(v)) {
                            normalized[k] = v
                            for (const [sk, sv] of Object.entries(v)) {
                              if (typeof sv !== 'string') { setImportError(`Value must be string: ${k}.${sk}`); return }
                              flat[`${k}.${sk}`] = sv
                            }
                          } else {
                            setImportError(`Value must be string: ${k}`)
                            return
                          }
                        }
                        const chk = validateCustomLocalePatch(normalized)
                        if (!chk.valid) { setImportError(chk.errors.join('; ')); return }
                        setImportDraft({ kind: 'overrides', data: flat, count: Object.keys(flat).length })
                      }
                    } catch (err) { setImportError(t('overridesImportError') + (err && err.message || err)) }
                  }
                }, t('importJsonBtn'))
              ),
              importError && D('rl-hint-text', '⚠️ ' + importError),
              backupMsg && D('rl-hint-text', backupMsg),
              importDraft && D('rl-section-card',
                D('rl-hint-text', `Предпросмотр импорта (${importDraft.kind}): ${importDraft.count} записей готовы к применению.`),
                D('rl-actions-row',
                  h('button', {
                    type: 'button',
                    className: 'rl-btn rl-btn-primary',
                    style: { fontSize: '11px' },
                    onClick: async () => {
                      try {
                        if (importDraft.kind === 'backup') {
                          setImportError('')
                          setBackupMsg('')
                          if (typeof fetch === 'function') {
                            const r = await fetch('/api/dsh-russian-lang/backup', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-dsh-translator': '1' }, body: JSON.stringify(importDraft.data) })
                            if (!r || !r.ok) throw new Error('Backup POST failed')
                            const jr = await r.json().catch(() => ({ ok: true }))
                            if (jr && jr.ok === false) throw new Error((jr.errors && jr.errors.join('; ')) || 'Backup validation failed')
                          }
                          const failedKeys = []
                          const srcSettings = (importDraft.data && importDraft.data.settings && typeof importDraft.data.settings === 'object') ? importDraft.data.settings : {}
                          for (const sk of RESTORABLE_SETTINGS_KEYS) {
                            if (Object.prototype.hasOwnProperty.call(srcSettings, sk) && srcSettings[sk] !== undefined) {
                              const ok = await safeSet(sk, srcSettings[sk])
                              if (!ok) failedKeys.push(sk)
                            }
                          }
                          const nextOv = (importDraft.data && importDraft.data.overrides && typeof importDraft.data.overrides === 'object')
                            ? importDraft.data.overrides
                            : (srcSettings.overrides && typeof srcSettings.overrides === 'object' ? srcSettings.overrides : null)
                          if (nextOv) {
                            const okOv = await safeSet('overrides', Object.assign({}, overrides, nextOv))
                            if (!okOv) failedKeys.push('overrides')
                          }
                          if (failedKeys.length > 0) {
                            throw new Error('Не удалось применить настройки: ' + failedKeys.join(', '))
                          }
                          setBackupMsg('Бэкап восстановлен')
                        } else {
                          const merged = Object.assign({}, overrides, importDraft.data)
                          const ok = await safeSet('overrides', merged)
                          if (!ok) throw new Error('Не удалось сохранить переопределения')
                        }
                        setImportDraft(null)
                      } catch (err) { setImportError(String(err?.message || err)) }
                    }
                  }, '✓ Применить импорт'),
                  h('button', {
                    type: 'button',
                    className: 'rl-btn',
                    style: { fontSize: '11px' },
                    onClick: () => setImportDraft(null)
                  }, 'Отмена')
                )
              )
            ),

            // Секция 4.55: Стиль терминологии (#744) и поиск по глоссарию/ключам (#736)
            D('rl-section-card',
              D('rl-section-title', h('span', null, '🎨 Стиль терминологии и поиск по глоссарию')),
              h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' } },
                h('label', { className: 'rl-hint-text' }, 'Стиль словаря:'),
                h('select', {
                  className: 'rl-select',
                  'aria-label': 'Стиль терминологии',
                  style: { maxWidth: '240px' },
                  value: (value && value.stylePreset) || 'default',
                  disabled: !!disabled,
                  onChange: (e) => safeSet('stylePreset', e.target.value)
                },
                  h('option', { value: 'default' }, 'Стандартный (русский)'),
                  h('option', { value: 'tech-en' }, 'Технические термины (EN)'),
                  h('option', { value: 'informal' }, 'Неформальный («ты»)')
                )
              ),
              h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                h('input', {
                  className: 'rl-select',
                  style: { flex: 1, maxWidth: 'none' },
                  placeholder: 'Поиск по глоссарию и ключам (EN / RU)...',
                  value: searchQuery,
                  onChange: (e) => {
                    const q = e.target.value
                    setSearchQuery(q)
                    if (!q.trim()) { setSearchRes(null); return }
                    setSearchRes(searchGlossaryAndKeys(q, { glossary: {}, core: RU, limit: 10 }))
                    if (typeof fetch === 'function') {
                      fetch('/api/dsh-russian-lang/search?q=' + encodeURIComponent(q) + '&limit=12')
                        .then((r) => (r && r.ok ? r.json() : null))
                        .then((d) => { if (d) setSearchRes(d) })
                        .catch((err) => { dbg(err) })
                    }
                  }
                })
              ),
              searchRes && h('div', { className: 'rl-hint-text', style: { marginTop: '6px' } },
                `Терминов: ${(searchRes.terms || []).length} · Ключей: ${(searchRes.keys || []).length}`,
                (searchRes.terms || []).slice(0, 4).map((tm) => h('div', { key: 't_' + tm.term }, `• [${tm.status === 'forbidden' ? 'запрещено' : (tm.status === 'allowed' ? 'допустимо' : 'канон')}] ${tm.term} → ${tm.canonical}`)),
                (searchRes.keys || []).slice(0, 5).map((km) => h('div', { key: km.namespace + '.' + km.key }, `• ${km.namespace}.${km.key}: ${km.value}${km.en ? ' (EN: ' + km.en + ')' : ''}`))
              )
            ),

                        // Секция 4.6: Панель состояния локализации плагинов (#484)
            D('rl-section-card',
              h('div', {
                style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none' },
                onClick: () => {
                  const next = !pluginsStatusOpen
                  setPluginsStatusOpen(next)
                  if (next && !pluginsData && !pluginsLoading) loadPluginsStatus()
                }
              },
                h('div', { className: 'rl-section-title', style: { marginBottom: 0 } },
                  h('span', null, t('secPluginStatus')),
                  pluginsData && pluginsData.plugins
                    ? S(
                        pluginsData.partialCount || pluginsData.noneCount ? 'rl-badge rl-badge-warn' : 'rl-badge rl-badge-ok',
                        `${pluginsData.fullCount + pluginsData.headlessCount}/${pluginsData.plugins.length} подтверждено` +
                        (pluginsData.unverifiedCount ? ` · ${pluginsData.unverifiedCount} без EN` : '') +
                        (pluginsData.updateBadge && pluginsData.updateBadge.count ? ` · ↑${pluginsData.updateBadge.count}` : '')
                      )
                    : S('rl-badge', pluginsLoading ? '⏳ Проверка…' : 'Нажмите «Развернуть»')
                ),
                h('button', {
                  type: 'button',
                  className: 'rl-btn',
                  style: { fontSize: '11px', padding: '2px 8px' }
                }, pluginsStatusOpen ? '▲ Свернуть' : '▼ Развернуть')
              ),
              h('div', { className: 'rl-section-desc', style: { marginTop: '4px' } }, t('secPluginStatusDesc')),
              pluginsStatusOpen && h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' } },
                h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
                  h('input', {
                    className: 'rl-select',
                    style: { flex: '1 1 200px', maxWidth: 'none' },
                    placeholder: t('searchPluginPlaceholder'),
                    value: pluginFilter,
                    onChange: (e) => setPluginFilter(e.target.value)
                  }),
                  h('button', {
                    type: 'button',
                    className: 'rl-btn',
                    style: { fontSize: '11px' },
                    disabled: pluginsLoading,
                    onClick: loadPluginsStatus
                  }, pluginsLoading ? 'Загрузка…' : '🔄 Обновить')
                ),
                pluginsLoading && !pluginsData && D('rl-hint-text', 'Загрузка сведений о плагинах…'),
                pluginsData && pluginsData.plugins && (() => {
                  const filtered = filterPlugins(pluginsData.plugins, pluginFilter)
                  if (filtered.length === 0) {
                    return h('div', { className: 'rl-hint-text', style: { fontStyle: 'italic', padding: '6px 0' } }, 'Плагины не найдены.')
                  }
                  return D('rl-scroll-list',
                    filtered.map((p) => {
                      const isExpanded = !!expandedPlugins[p.packageName]
                      const isSubmitting = !!submittingIssue[p.packageName]
                      const badgeClass = p.status === 'full'
                        ? 'rl-badge-ok'
                        : (p.status === 'headless'
                            ? 'rl-badge-dim'
                            : (p.status === 'partial' ? 'rl-badge-warn' : 'rl-badge-dim'))
                      const badgeText = p.status === 'full'
                        ? `🟢 100% (${p.count} строк)`
                        : (p.status === 'headless'
                            ? '⚪ Серверный (без UI)'
                            : (p.status === 'partial'
                                ? `🟡 ${p.percent}% (${p.count}/${p.total})`
                                : (p.status === 'none' ? `🔴 0% (${p.total} строк)` : '⚪ Не проверено')))

                      return h('div', { key: p.packageName, className: 'rl-plugin-card' },
                        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' } },
                          h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
                            h('code', { className: 'rl-color-brand', style: { fontSize: '12px' } }, p.packageName),
                            h('span', { className: 'rl-badge ' + badgeClass }, badgeText)
                          ),
                          h('div', { style: { fontSize: '11px', color: 'var(--rl-ls)' } },
                            `Установлен: v${p.installedVersion || '—'} · База: v${p.verifiedVersion || '—'}`)
                        ),
                        (p.status !== 'full' && p.status !== 'headless') && D('rl-plugin-subrow',
                          p.missingKeys && p.missingKeys.length > 0
                            ? h('button', {
                                type: 'button',
                                className: 'rl-btn',
                                style: { fontSize: '11px', padding: '2px 8px' },
                                onClick: () => setExpandedPlugins(Object.assign({}, expandedPlugins, { [p.packageName]: !isExpanded }))
                              }, isExpanded ? t('hideMissingKeys') : `${t('showMissingKeys')} (${p.missingKeys.length})`)
                            : h('span', null),
                          h('button', {
                            type: 'button',
                            className: 'rl-btn rl-btn-primary',
                            style: { fontSize: '11px', padding: '3px 10px' },
                            disabled: isSubmitting,
                            onClick: () => {
                              setSubmittingIssue(Object.assign({}, submittingIssue, { [p.packageName]: true }))
                              const issueUrl = makeIssueUrl({
                                plugin: p.packageName,
                                ns: p.namespace,
                                installedVersion: p.installedVersion,
                                verifiedVersion: p.verifiedVersion,
                                coveragePercent: p.percent,
                                totalKeys: p.total,
                                missingKeys: p.missingKeys,
                                dshVersion: pluginsData?.dshVersion || '__DSH_VERSION__'
                              }, '__PKG_VERSION__')
                              try { window.open(issueUrl, '_blank') } catch (_) { /* ignore */ D(_) }
                              setTimeout(() => {
                                setSubmittingIssue(Object.assign({}, submittingIssue, { [p.packageName]: false }))
                              }, 2500)
                            }
                          }, isSubmitting ? '✓ Открыто' : t('registerMissingIssue'))
                        ),
                        isExpanded && p.missingKeys && p.missingKeys.length > 0 && D('rl-missing-box',
                          p.missingKeys.map((mk) => {
                            const mkKey = typeof mk === 'string' ? mk : mk.key
                            const mkEn = typeof mk === 'object' && mk.en ? ` — "${mk.en}"` : ''
                            return h('div', { key: mkKey, style: { wordBreak: 'break-word', color: 'var(--rl-ls)' } },
                              h('code', { style: { color: 'var(--rl-lp)' } }, mkKey),
                              mkEn
                            )
                          })
                        )
                      )
                    })
                  )
                })()
              )
            ),

            // Предупреждение об ошибке загрузки шардов словаря ядра (#766)
            (Array.isArray(failedShards) && failedShards.length > 0) && D('rl-section-card',
              D('rl-section-title',
                h('span', null, '⚠️ Ошибка загрузки части словаря ядра'),
                S('rl-badge rl-badge-warn', failedShards.map((s) => s.shard).join(', '))
              ),
              D('rl-section-desc', failedShards.map((s) => `${s.shard}: ${s.error}`).join('; ')),
              D('rl-actions-row',
                h('button', {
                  type: 'button',
                  className: 'rl-btn rl-btn-primary',
                  onClick: () => { if (typeof runtime.retryCoreLoad === 'function') runtime.retryCoreLoad() }
                }, '🔄 Повторить загрузку')
              )
            ),

            // Секция 5: Покрытие экосистемы и поддержка
            D('rl-section-card',
              D('rl-section-title',
                h('span', null, t('secSupport')),
                S('rl-badge rl-badge-ok', '🟢 100.0%')
              ),
              D('rl-section-desc', t('secSupportDesc')),
              D('rl-grid-3',
                D('rl-stat-box',
                  D('rl-stat-val', pluginsData?.inventoryMetrics?.namespaces ? String(pluginsData.inventoryMetrics.namespaces) : '__INV_NAMESPACES__'),
                  D('rl-stat-label', t('statNamespaces'))
                ),
                D('rl-stat-box',
                  D('rl-stat-val', pluginsData?.inventoryMetrics?.coreKeys ? pluginsData.inventoryMetrics.coreKeys.toLocaleString('ru-RU') : '__INV_CORE_KEYS__'),
                  D('rl-stat-label', t('statCoreKeys'))
                ),
                D('rl-stat-box',
                  D('rl-stat-val', pluginsData?.inventoryMetrics?.pluginKeys ? pluginsData.inventoryMetrics.pluginKeys.toLocaleString('ru-RU') : '__INV_PLUGIN_KEYS__'),
                  D('rl-stat-label', t('statPluginKeys'))
                )
              ),
              D('rl-actions-row',
                h('a', {
                  href: makeIssueUrl({}, '__PKG_VERSION__'),
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'rl-btn rl-btn-primary'
                }, '💬 ' + t('reportIssue')),
                h('a', {
                  href: 'https://github.com/GooDAnDReaDY/dsh-russian-lang',
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'rl-btn'
                }, t('starRepo')),
                h('div', { className: 'rl-hint-text', style: { flex: 1 } },
                  t('exportMdHint')
                )
              )
            )
          )
        )
      )
    }


  return { FallbackChevron, SettingsCard }
}
