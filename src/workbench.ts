import type { Lang } from './data.ts'
import { icons } from './icons.ts'

export type WorkbenchMode = 'replay' | 'inspect' | 'preflight' | 'ambiguous'

interface ReplayFrame {
  readonly stepIndex: number
  readonly kind: string
  readonly code: string
  readonly durationMs: number
  readonly route: string
  readonly count: number
  readonly note: string
  readonly modalMocked: boolean
  readonly highlight: 'none' | 'count' | 'add' | 'note'
  readonly tapped: boolean
  readonly noteText: Record<Lang, string>
}

const REPLAY_FRAMES: readonly ReplayFrame[] = [
  {
    stepIndex: 1,
    kind: 'open',
    code: "{ kind: 'open', url: '/pages/home/index' }",
    durationMs: 42,
    route: 'pages/home/index',
    count: 0,
    note: '',
    modalMocked: false,
    highlight: 'none',
    tapped: false,
    noteText: { zh: 'reLaunch 重置页面栈（单次执行）', en: 'reLaunch resets page stack (single-shot)' },
  },
  {
    stepIndex: 2,
    kind: 'route',
    code: "{ kind: 'route', path: '/pages/home/index' }",
    durationMs: 14,
    route: 'pages/home/index',
    count: 0,
    note: '',
    modalMocked: false,
    highlight: 'count',
    tapped: false,
    noteText: { zh: '轮询确认当前路由精确就绪', en: 'Polled exact active route ready' },
  },
  {
    stepIndex: 3,
    kind: 'tap',
    code: "{ kind: 'tap', target: { selector: '#add', text: 'Add' } }",
    durationMs: 28,
    route: 'pages/home/index',
    count: 1,
    note: '',
    modalMocked: false,
    highlight: 'add',
    tapped: true,
    noteText: { zh: '唯一命中 #add，触发一次点击（绝不重试）', en: 'Unique #add hit, tapped once (no retry)' },
  },
  {
    stepIndex: 4,
    kind: 'tap',
    code: "{ kind: 'tap', target: { selector: '#add' } }",
    durationMs: 24,
    route: 'pages/home/index',
    count: 2,
    note: '',
    modalMocked: false,
    highlight: 'add',
    tapped: true,
    noteText: { zh: '二次点击推进计数器至 Count 2', en: 'Second tap advances state to Count 2' },
  },
  {
    stepIndex: 5,
    kind: 'excludes',
    code: "{ kind: 'excludes', text: 'Count 0' }",
    durationMs: 11,
    route: 'pages/home/index',
    count: 2,
    note: '',
    modalMocked: false,
    highlight: 'count',
    tapped: false,
    noteText: { zh: '负向断言确认旧值 Count 0 已清除', en: 'Negative assertion confirms Count 0 cleared' },
  },
  {
    stepIndex: 6,
    kind: 'input',
    code: "{ kind: 'input', target: { selector: '#note' }, env: 'WEAPP_TEST_NOTE' }",
    durationMs: 31,
    route: 'pages/home/index',
    count: 2,
    note: '回放通过',
    modalMocked: false,
    highlight: 'note',
    tapped: false,
    noteText: { zh: '由本地 .env 注入凭据，报告零泄漏', en: 'Injected from .env; zero value in reports' },
  },
  {
    stepIndex: 7,
    kind: 'mockWx',
    code: "{ kind: 'mockWx', method: 'showModal', result: { confirm: true } }",
    durationMs: 9,
    route: 'pages/home/index',
    count: 2,
    note: '回放通过',
    modalMocked: true,
    highlight: 'none',
    tapped: false,
    noteText: { zh: '拦截原生 wx.showModal（退出自动恢复）', en: 'Stubs native wx.showModal (auto-restored)' },
  },
  {
    stepIndex: 8,
    kind: 'count',
    code: "{ kind: 'count', target: { selector: '#echo', text: '回放', match: 'includes' }, min: 1 }",
    durationMs: 16,
    route: 'pages/home/index',
    count: 2,
    note: '回放通过',
    modalMocked: true,
    highlight: 'note',
    tapped: false,
    noteText: { zh: 'PASS · summary.json v2 已写入（0 PII）', en: 'PASS · summary.json v2 persisted (0 PII)' },
  },
]

type InspectTarget = 'unique' | 'duplicate' | 'webview'

const INSPECT_OUTPUTS: Record<InspectTarget, string> = {
  unique: `{
  "schemaVersion": 1,
  "tool": "autoe2e",
  "platform": "wechat",
  "path": "pages/home/index",
  "queryKeys": [],
  "webViewCount": 0,
  "elements": [
    {
      "selector": "button",
      "total": 1,
      "samples": [{ "text": "Add", "count": 1 }]
    },
    {
      "selector": "text",
      "total": 2,
      "samples": [{ "text": "Count 2", "count": 1 }]
    }
  ]
}`,
  duplicate: `{
  "schemaVersion": 1,
  "tool": "autoe2e",
  "platform": "wechat",
  "path": "pages/todo/list",
  "queryKeys": ["tab"],
  "webViewCount": 0,
  "elements": [
    {
      "selector": "button",
      "total": 3,
      "samples": [{ "text": "去完成", "count": 3 }]
    }
  ]
}`,
  webview: `{
  "schemaVersion": 1,
  "tool": "autoe2e",
  "platform": "wechat",
  "path": "pages/exam/detail",
  "queryKeys": ["id"],
  "webViewCount": 1,
  "elements": [
    { "selector": "button", "total": 0, "samples": [] }
  ]
}`,
}

const PREFLIGHT_JSON = `{
  "schemaVersion": 1,
  "tool": "autoe2e",
  "platform": "wechat",
  "ok": true,
  "strict": true,
  "checks": [
    { "name": "node", "status": "pass", "summary": "Node v24.24.0 satisfies engines" },
    { "name": "config", "status": "pass", "summary": "Mode=connect, stepMs=15000, pollMs=200" },
    { "name": "catalog", "status": "pass", "summary": "2 valid WeChat scenarios (tags: counter, smoke)" },
    { "name": "devtools-cli", "status": "pass", "summary": "Detected WeChat DevTools CLI" },
    { "name": "target", "status": "pass", "summary": "Listening at ws://127.0.0.1:9420" }
  ]
}`

const AMBIGUOUS_JSON = `{
  "schemaVersion": 2,
  "tool": "autoe2e",
  "platform": "wechat",
  "device": "simulator",
  "planned": 2,
  "passed": 0,
  "failed": 1,
  "exitCode": 1,
  "attempts": [
    {
      "id": "todo.continue",
      "iteration": 1,
      "durationMs": 218,
      "completed": 2,
      "failure": {
        "stepIndex": 3,
        "step": "tap",
        "reason": "ambiguous",
        "selector": "button",
        "observedPath": "pages/todo/list",
        "matchedCount": 3
      }
    }
  ]
}`

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function highlightJson(raw: string): string {
  const escaped = escapeHtml(raw)
  return escaped.replace(
    /(&quot;(?:\\.|[^&])*?&quot;)(\s*:)?|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g,
    (match, strToken: string | undefined, colon: string | undefined, boolToken: string | undefined, numToken: string | undefined) => {
      if (strToken !== undefined) {
        if (colon) {
          return `<span class="tok-key">${strToken}</span>${colon}`
        }
        return `<span class="tok-str">${strToken}</span>`
      }
      if (boolToken !== undefined) {
        return `<span class="tok-bool">${boolToken}</span>`
      }
      if (numToken !== undefined) {
        return `<span class="tok-num">${numToken}</span>`
      }
      return match
    },
  )
}

export function createWorkbenchController(
  root: HTMLElement,
  getLang: () => Lang,
): { render: () => void; destroy: () => void } {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let mode: WorkbenchMode = 'replay'
  let stepIdx = reducedMotion ? REPLAY_FRAMES.length - 1 : 0
  let inspectTarget: InspectTarget = 'unique'
  let isPlaying = !reducedMotion
  let isVisible = true
  let tickTimer: number | undefined
  let observer: IntersectionObserver | undefined

  const clearTimers = () => {
    if (tickTimer !== undefined) {
      window.clearTimeout(tickTimer)
      tickTimer = undefined
    }
  }

  const scheduleNextTick = () => {
    clearTimers()
    if (!isPlaying || !isVisible || mode !== 'replay' || reducedMotion) return
    const delay = stepIdx === REPLAY_FRAMES.length - 1 ? 2400 : 1250
    tickTimer = window.setTimeout(() => {
      if (!isPlaying || !isVisible || mode !== 'replay') return
      stepIdx = stepIdx < REPLAY_FRAMES.length - 1 ? stepIdx + 1 : 0
      syncReplayState(true)
      scheduleNextTick()
    }, delay)
  }

  const updateActiveTabIndicator = () => {
    const tablist = root.querySelector<HTMLElement>('.wb-tabs')
    const indicator = root.querySelector<HTMLElement>('.wb-tab-indicator')
    const activeBtn = root.querySelector<HTMLButtonElement>('.wb-tab.is-active')
    if (!tablist || !indicator || !activeBtn) return
    indicator.style.width = `${activeBtn.offsetWidth}px`
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`
  }

  const syncReplayState = (animatePulse: boolean) => {
    const lang = getLang()
    const frame = REPLAY_FRAMES[stepIdx] ?? REPLAY_FRAMES[0]
    if (!frame) return

    const routeEl = root.querySelector<HTMLElement>('[data-sim-route]')
    if (routeEl) routeEl.textContent = `/${frame.route}`

    const countEl = root.querySelector<HTMLElement>('[data-sim-count]')
    if (countEl) {
      const nextText = `Count ${frame.count}`
      if (countEl.textContent !== nextText) {
        countEl.textContent = nextText
        countEl.classList.remove('is-bump')
        void countEl.offsetWidth
        countEl.classList.add('is-bump')
      }
    }

    const noteEl = root.querySelector<HTMLElement>('[data-sim-note]')
    if (noteEl) {
      noteEl.textContent = frame.note || (lang === 'zh' ? '等待 env 注入…' : 'Awaiting env inject…')
      noteEl.classList.toggle('is-filled', frame.note.length > 0)
    }

    root.querySelector<HTMLElement>('[data-sim-box="count"]')?.classList.toggle('is-target', frame.highlight === 'count')
    const addBox = root.querySelector<HTMLElement>('[data-sim-box="add"]')
    if (addBox) {
      addBox.classList.toggle('is-target', frame.highlight === 'add')
      if (animatePulse && frame.tapped) {
        addBox.classList.remove('is-tapped')
        void addBox.offsetWidth
        addBox.classList.add('is-tapped')
      }
    }
    root.querySelector<HTMLElement>('[data-sim-box="note"]')?.classList.toggle('is-target', frame.highlight === 'note')

    const mockBanner = root.querySelector<HTMLElement>('[data-sim-mock]')
    if (mockBanner) {
      mockBanner.classList.toggle('is-visible', frame.modalMocked)
    }

    const progressEl = root.querySelector<HTMLElement>('[data-wb-progress]')
    if (progressEl) {
      const pct = ((stepIdx + 1) / REPLAY_FRAMES.length) * 100
      progressEl.style.transform = `scaleX(${pct / 100})`
    }

    root.querySelectorAll<HTMLLIElement>('.wb-step').forEach((li, i) => {
      li.classList.toggle('is-current', i === stepIdx)
      li.classList.toggle('is-done', i < stepIdx)
      li.classList.toggle('is-pending', i > stepIdx)
      const msEl = li.querySelector<HTMLElement>('.wb-step-ms')
      const item = REPLAY_FRAMES[i]
      if (msEl && item) {
        msEl.textContent = i <= stepIdx ? `${item.durationMs}ms` : '—'
      }
    })

    const totalMs = REPLAY_FRAMES.slice(0, stepIdx + 1).reduce((sum, f) => sum + f.durationMs, 0)
    const statusEl = root.querySelector<HTMLElement>('[data-wb-status]')
    const noteBarEl = root.querySelector<HTMLElement>('[data-wb-note]')
    const totalEl = root.querySelector<HTMLElement>('[data-wb-total]')
    if (statusEl) statusEl.textContent = `PASS · ${stepIdx + 1}/${REPLAY_FRAMES.length}`
    if (noteBarEl) noteBarEl.textContent = frame.noteText[lang]
    if (totalEl) totalEl.textContent = `${totalMs} ms`

    const playBtn = root.querySelector<HTMLButtonElement>('[data-wb-action="toggle-play"]')
    if (playBtn) {
      playBtn.innerHTML = `${isPlaying ? icons.pause : icons.play}<span>${
        isPlaying ? (lang === 'zh' ? '暂停' : 'Pause') : lang === 'zh' ? '播放' : 'Play'
      }</span>`
    }

    if (animatePulse) {
      const pulse = root.querySelector<HTMLElement>('.wb-conduit-pulse')
      if (pulse) {
        pulse.classList.remove('is-firing')
        void pulse.offsetWidth
        pulse.classList.add('is-firing')
      }
    }
  }

  const renderPhoneScreen = (lang: Lang): string => {
    if (mode === 'replay') {
      const frame = REPLAY_FRAMES[stepIdx] ?? REPLAY_FRAMES[0]
      if (!frame) return ''
      return `
        <div class="wx-phone" aria-label="WeChat Mini Program Simulator">
          <div class="wx-chrome">
            <span class="wx-time">09:41</span>
            <span class="wx-route" data-sim-route>/${frame.route}</span>
            <span class="wx-capsule" aria-hidden="true">••• | ◎</span>
          </div>
          <div class="wx-body">
            <div class="wx-node wx-counter-readout ${frame.highlight === 'count' ? 'is-target' : ''}" data-sim-box="count">
              <span class="wx-reticle" aria-hidden="true"></span>
              <div class="wx-node-top">
                <span class="wx-selector-tag">#count</span>
                <span class="wx-match-pill">×1</span>
              </div>
              <strong class="wx-count-val" data-sim-count>Count ${frame.count}</strong>
            </div>
            <div class="wx-node wx-btn-sim ${frame.highlight === 'add' ? 'is-target' : ''}" data-sim-box="add">
              <span class="wx-reticle" aria-hidden="true"></span>
              <span class="wx-ripple" aria-hidden="true"></span>
              <span class="wx-btn-label">Add</span>
              <span class="wx-selector-tag">#add · tap</span>
            </div>
            <div class="wx-node wx-input-sim ${frame.highlight === 'note' ? 'is-target' : ''}" data-sim-box="note">
              <span class="wx-reticle" aria-hidden="true"></span>
              <div class="wx-node-top">
                <span class="wx-selector-tag">#note</span>
                <span class="wx-env-pill">env</span>
              </div>
              <span class="wx-input-val ${frame.note ? 'is-filled' : ''}" data-sim-note>${frame.note || (lang === 'zh' ? '等待 env 注入…' : 'Awaiting env inject…')}</span>
            </div>
            <div class="wx-mock-banner ${frame.modalMocked ? 'is-visible' : ''}" data-sim-mock>
              <span class="wx-mock-dot" aria-hidden="true"></span>
              <span>wx.showModal → confirm: true</span>
            </div>
          </div>
        </div>
      `
    }

    if (mode === 'inspect') {
      return `
        <div class="wx-phone is-scanning" aria-label="Inspectable WeChat Page">
          <span class="wx-scanline" aria-hidden="true"></span>
          <div class="wx-chrome">
            <span class="wx-time">09:41</span>
            <span class="wx-route">/${inspectTarget === 'unique' ? 'pages/home/index' : inspectTarget === 'duplicate' ? 'pages/todo/list' : 'pages/exam/detail'}</span>
            <span class="wx-capsule" aria-hidden="true">••• | ◎</span>
          </div>
          <div class="wx-body wx-inspect-pickers">
            <button type="button" class="wx-pick ${inspectTarget === 'unique' ? 'is-active' : ''}" data-inspect="unique">
              <span>#add · button "Add"</span>
              <em class="badge-ok">×1 unique</em>
            </button>
            <button type="button" class="wx-pick ${inspectTarget === 'duplicate' ? 'is-active' : ''}" data-inspect="duplicate">
              <span>button "去完成"</span>
              <em class="badge-warn">×3 ambiguous</em>
            </button>
            <button type="button" class="wx-pick ${inspectTarget === 'webview' ? 'is-active' : ''}" data-inspect="webview">
              <span>&lt;web-view&gt; H5</span>
              <em class="badge-boundary">H5 boundary</em>
            </button>
          </div>
        </div>
      `
    }

    if (mode === 'ambiguous') {
      return `
        <div class="wx-phone is-guarded" aria-label="Ambiguous target guard">
          <div class="wx-chrome">
            <span class="wx-time">09:41</span>
            <span class="wx-route">/pages/todo/list</span>
            <span class="wx-capsule" aria-hidden="true">••• | ◎</span>
          </div>
          <div class="wx-body">
            <div class="wx-collision" style="--d: 0ms"><span>button "去完成"</span><em>#1</em></div>
            <div class="wx-collision" style="--d: 120ms"><span>button "去完成"</span><em>#2</em></div>
            <div class="wx-collision" style="--d: 240ms"><span>button "去完成"</span><em>#3</em></div>
            <div class="wx-guard-note">
              ${
                lang === 'zh'
                  ? '已阻断：拒绝盲点第 1 项。请显式声明 nth: 0 或缩小选择器。'
                  : 'Blocked: zero blind click. Specify nth: 0 or narrower locator.'
              }
            </div>
          </div>
        </div>
      `
    }

    return `
      <div class="wx-phone" aria-label="Preflight checks">
        <div class="wx-chrome">
          <span class="wx-time">09:41</span>
          <span class="wx-route">ws://127.0.0.1:9420</span>
          <span class="wx-capsule" aria-hidden="true">TCP</span>
        </div>
        <div class="wx-body wx-checks-mini">
          <div class="wx-check-row" style="--d: 0ms"><span>node v24.24.0</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row" style="--d: 60ms"><span>config WEAPP_*</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row" style="--d: 120ms"><span>catalog (2)</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row" style="--d: 180ms"><span>devtools-cli</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row" style="--d: 240ms"><span>port 9420</span><em class="badge-ok">LISTEN</em></div>
        </div>
      </div>
    `
  }

  const renderRightConsole = (lang: Lang): string => {
    if (mode === 'replay') {
      const current = REPLAY_FRAMES[stepIdx] ?? REPLAY_FRAMES[0]
      if (!current) return ''
      const totalMs = REPLAY_FRAMES.slice(0, stepIdx + 1).reduce((sum, f) => sum + f.durationMs, 0)
      return `
        <div class="wb-console-head">
          <code>$ pnpm --silent test:simulator --case counter.increment --json</code>
          <div class="wb-controls">
            <button type="button" class="wb-btn-ghost" data-wb-action="toggle-play" aria-label="Play or pause replay">
              ${isPlaying ? icons.pause : icons.play}
              <span>${isPlaying ? (lang === 'zh' ? '暂停' : 'Pause') : lang === 'zh' ? '播放' : 'Play'}</span>
            </button>
            <button type="button" class="wb-btn" data-wb-action="restart">
              ${icons.rotate}
              <span>${lang === 'zh' ? '重播' : 'Replay'}</span>
            </button>
          </div>
        </div>
        <div class="wb-progress-track" aria-hidden="true">
          <div class="wb-progress-fill" data-wb-progress style="transform: scaleX(${(stepIdx + 1) / REPLAY_FRAMES.length})"></div>
        </div>
        <ol class="wb-steps">
          ${REPLAY_FRAMES.map(
            (f, i) => `
            <li class="wb-step ${i === stepIdx ? 'is-current' : i < stepIdx ? 'is-done' : 'is-pending'}">
              <button type="button" class="wb-step-btn" data-step-index="${i}">
                <span class="wb-step-num">${f.stepIndex}</span>
                <span class="wb-step-kind">${f.kind}</span>
                <span class="wb-step-code">${escapeHtml(f.code)}</span>
                <span class="wb-step-ms">${i <= stepIdx ? `${f.durationMs}ms` : '—'}</span>
              </button>
            </li>
          `,
          ).join('')}
        </ol>
        <div class="wb-footer-bar">
          <span class="wb-status-pass" data-wb-status>PASS · ${stepIdx + 1}/${REPLAY_FRAMES.length}</span>
          <span class="wb-note" data-wb-note>${current.noteText[lang]}</span>
          <span class="wb-total-ms" data-wb-total>${totalMs} ms</span>
        </div>
      `
    }

    if (mode === 'inspect') {
      const hint =
        inspectTarget === 'unique'
          ? lang === 'zh'
            ? 'AI 判定：count === 1，安全使用 { selector: "button", text: "Add" }。'
            : 'AI verdict: count === 1 -> safe locator { selector: "button", text: "Add" }.'
          : inspectTarget === 'duplicate'
            ? lang === 'zh'
              ? 'AI 判定：count === 3，请缩小选择器或显式声明 nth: 0。'
              : 'AI verdict: count === 3 -> narrow selector or declare explicit nth: 0.'
            : lang === 'zh'
              ? 'AI 判定：webViewCount: 1，仅断言路由参数与 web-view 挂载，不伪造 H5 覆盖。'
              : 'AI verdict: webViewCount: 1 -> assert route, query, and web-view mount only.'
      return `
        <div class="wb-console-head">
          <code>$ pnpm --silent inspect --url /${inspectTarget === 'unique' ? 'pages/home/index' : inspectTarget === 'duplicate' ? 'pages/todo/list' : 'pages/exam/detail'} --json</code>
        </div>
        <pre class="wb-json panel-enter"><code>${highlightJson(INSPECT_OUTPUTS[inspectTarget])}</code></pre>
        <div class="wb-footer-bar">
          <span class="wb-status-pass">READ-ONLY</span>
          <span class="wb-note">${hint}</span>
        </div>
      `
    }

    if (mode === 'preflight') {
      return `
        <div class="wb-console-head">
          <code>$ pnpm --silent preflight --json --strict</code>
        </div>
        <pre class="wb-json panel-enter"><code>${highlightJson(PREFLIGHT_JSON)}</code></pre>
        <div class="wb-footer-bar">
          <span class="wb-status-pass">EXIT 0 · READY</span>
          <span class="wb-note">${lang === 'zh' ? '零副作用体检，连接前发现环境与配置异常' : 'Zero side-effect check catches setup drift before connecting'}</span>
        </div>
      `
    }

    return `
      <div class="wb-console-head">
        <code>$ pnpm --silent test:simulator --case todo.continue --json</code>
      </div>
      <pre class="wb-json panel-enter"><code>${highlightJson(AMBIGUOUS_JSON)}</code></pre>
      <div class="wb-footer-bar">
        <span class="wb-status-fail">EXIT 1 · AMBIGUOUS</span>
        <span class="wb-note">${lang === 'zh' ? '修复建议：{ selector: "button", text: "去完成", nth: 0 }' : 'Fix: { selector: "button", text: "去完成", nth: 0 }'}</span>
      </div>
    `
  }

  const bindBodyEvents = () => {
    root.querySelector<HTMLButtonElement>('[data-wb-action="toggle-play"]')?.addEventListener('click', () => {
      isPlaying = !isPlaying
      if (isPlaying) {
        if (stepIdx >= REPLAY_FRAMES.length - 1) stepIdx = 0
        syncReplayState(true)
        scheduleNextTick()
      } else {
        clearTimers()
        syncReplayState(false)
      }
    })

    root.querySelector<HTMLButtonElement>('[data-wb-action="restart"]')?.addEventListener('click', () => {
      stepIdx = 0
      isPlaying = !reducedMotion
      syncReplayState(true)
      scheduleNextTick()
    })

    root.querySelectorAll<HTMLButtonElement>('[data-step-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        isPlaying = false
        clearTimers()
        const idx = Number(btn.dataset['stepIndex'])
        if (Number.isInteger(idx) && idx >= 0 && idx < REPLAY_FRAMES.length) {
          stepIdx = idx
          syncReplayState(true)
        }
      })
    })

    root.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset['inspect'] as InspectTarget | undefined
        if (!target || target === inspectTarget) return
        inspectTarget = target
        updateBodyPanes()
      })
    })
  }

  const updateBodyPanes = () => {
    const lang = getLang()
    const phonePane = root.querySelector<HTMLElement>('.wb-phone-pane')
    const consolePane = root.querySelector<HTMLElement>('.wb-console-pane')
    if (!phonePane || !consolePane) return
    phonePane.innerHTML = renderPhoneScreen(lang)
    consolePane.innerHTML = renderRightConsole(lang)
    bindBodyEvents()
  }

  const render = () => {
    clearTimers()
    observer?.disconnect()

    const lang = getLang()
    const tabs: readonly { readonly id: WorkbenchMode; readonly label: string }[] = [
      { id: 'replay', label: 'replay --json' },
      { id: 'inspect', label: 'inspect --json' },
      { id: 'preflight', label: 'preflight --json' },
      { id: 'ambiguous', label: 'AmbiguousTarget' },
    ]

    root.innerHTML = `
      <div class="workbench optical-card">
        <div class="wb-topbar" role="tablist" aria-label="autoe2e interactive telemetry modes">
          <div class="wb-tabs">
            <span class="wb-tab-indicator" aria-hidden="true"></span>
            ${tabs
              .map(
                (tab) => `
              <button
                type="button"
                role="tab"
                aria-selected="${tab.id === mode}"
                class="wb-tab ${tab.id === mode ? 'is-active' : ''}"
                data-wb-mode="${tab.id}"
              >${tab.label}</button>
            `,
              )
              .join('')}
          </div>
          <span class="wb-meta">
            <span class="live-beacon" aria-hidden="true"></span>
            <span>DevTools :9420</span>
          </span>
        </div>
        <div class="wb-grid">
          <div class="wb-phone-pane">
            ${renderPhoneScreen(lang)}
          </div>
          <div class="wb-conduit" aria-hidden="true">
            <span class="wb-conduit-line"></span>
            <span class="wb-conduit-pulse"></span>
          </div>
          <div class="wb-console-pane">
            ${renderRightConsole(lang)}
          </div>
        </div>
      </div>
    `

    root.querySelectorAll<HTMLButtonElement>('[data-wb-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset['wbMode'] as WorkbenchMode | undefined
        if (!next || next === mode) return
        clearTimers()
        mode = next
        if (mode === 'replay' && !reducedMotion) {
          isPlaying = true
        }
        root.querySelectorAll<HTMLButtonElement>('[data-wb-mode]').forEach((b) => {
          const active = b.dataset['wbMode'] === mode
          b.classList.toggle('is-active', active)
          b.setAttribute('aria-selected', String(active))
        })
        updateActiveTabIndicator()
        updateBodyPanes()
        if (mode === 'replay') scheduleNextTick()
      })
    })

    bindBodyEvents()
    window.requestAnimationFrame(updateActiveTabIndicator)

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (!entry) return
          isVisible = entry.isIntersecting
          if (isVisible && isPlaying && mode === 'replay') {
            scheduleNextTick()
          } else {
            clearTimers()
          }
        },
        { threshold: 0.15 },
      )
      observer.observe(root)
    }

    if (mode === 'replay' && isPlaying) {
      scheduleNextTick()
    }
  }

  const onResize = () => updateActiveTabIndicator()
  window.addEventListener('resize', onResize, { passive: true })

  render()
  return {
    render,
    destroy: () => {
      clearTimers()
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
    },
  }
}
