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
  readonly highlight: 'none' | 'count' | 'add' | 'note' | 'detail'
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
    noteText: { zh: '轮询确认当前路由精确就绪', en: 'Polled exact active route' },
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
    noteText: { zh: '唯一命中 #add，点击一次（绝不重试）', en: 'Unique match #add, tapped once (no retry)' },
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
    noteText: { zh: '再次点击，状态推进至 Count 2', en: 'Second tap advances counter to Count 2' },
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
    noteText: { zh: '负向断言确认旧状态 Count 0 已消失', en: 'Negative assertion confirms Count 0 is gone' },
  },
  {
    stepIndex: 6,
    kind: 'input',
    code: "{ kind: 'input', target: { selector: '#note' }, env: 'WEAPP_TEST_NOTE' }",
    durationMs: 31,
    route: 'pages/home/index',
    count: 2,
    note: '回放 ✓',
    modalMocked: false,
    highlight: 'note',
    noteText: { zh: '从本地 .env 注入输入，报告零泄漏', en: 'Injected via .env; zero value in reports' },
  },
  {
    stepIndex: 7,
    kind: 'mockWx',
    code: "{ kind: 'mockWx', method: 'showModal', result: { confirm: true } }",
    durationMs: 9,
    route: 'pages/home/index',
    count: 2,
    note: '回放 ✓',
    modalMocked: true,
    highlight: 'none',
    noteText: { zh: '拦截原生 wx.showModal（结束自动恢复）', en: 'Stubs native wx.showModal (auto-restored)' },
  },
  {
    stepIndex: 8,
    kind: 'count',
    code: "{ kind: 'count', target: { selector: '#echo', text: '回放', match: 'includes' }, min: 1 }",
    durationMs: 16,
    route: 'pages/home/index',
    count: 2,
    note: '回放 ✓',
    modalMocked: true,
    highlight: 'note',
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
    { "name": "catalog", "status": "pass", "summary": "2 valid WeChat scenarios (tags: counter, navigation, smoke)" },
    { "name": "devtools-cli", "status": "pass", "summary": "Detected /Applications/wechatwebdevtools.app/.../cli" },
    { "name": "target", "status": "pass", "summary": "Automation endpoint listening at ws://127.0.0.1:9420" }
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

export function createWorkbenchController(
  root: HTMLElement,
  getLang: () => Lang,
): { render: () => void; destroy: () => void } {
  let mode: WorkbenchMode = 'replay'
  let stepIdx = REPLAY_FRAMES.length - 1
  let inspectTarget: InspectTarget = 'unique'
  let timer: number | undefined

  const stopTimer = () => {
    if (timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
  }

  const startPlayback = () => {
    stopTimer()
    stepIdx = 0
    render()
    timer = window.setInterval(() => {
      if (stepIdx < REPLAY_FRAMES.length - 1) {
        stepIdx++
        render()
      } else {
        stopTimer()
        render()
      }
    }, 820)
  }

  const renderPhoneScreen = (lang: Lang): string => {
    if (mode === 'replay') {
      const frame = REPLAY_FRAMES[stepIdx] ?? REPLAY_FRAMES[0]
      if (!frame) return ''
      return `
        <div class="wx-phone" aria-label="WeChat Mini Program Preview">
          <div class="wx-chrome">
            <span class="wx-time">09:41</span>
            <span class="wx-route">/${frame.route}</span>
            <span class="wx-capsule" aria-hidden="true">••• | ◎</span>
          </div>
          <div class="wx-body">
            <div class="wx-counter-readout ${frame.highlight === 'count' ? 'is-target' : ''}">
              <span class="wx-selector-tag">#count</span>
              <strong>Count ${frame.count}</strong>
            </div>
            <div class="wx-btn-sim ${frame.highlight === 'add' ? 'is-target' : ''}">
              <span>Add</span>
              <span class="wx-selector-tag">#add ×1</span>
            </div>
            <div class="wx-input-sim ${frame.highlight === 'note' ? 'is-target' : ''}">
              <span class="wx-selector-tag">#note · env</span>
              <span class="wx-input-val">${frame.note || (lang === 'zh' ? '等待输入…' : 'Waiting for input…')}</span>
            </div>
            ${
              frame.modalMocked
                ? `<div class="wx-mock-banner">wx.showModal → { confirm: true } · auto-restore</div>`
                : ''
            }
          </div>
        </div>
      `
    }

    if (mode === 'inspect') {
      return `
        <div class="wx-phone" aria-label="Inspectable WeChat Page">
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
        <div class="wx-phone" aria-label="Ambiguous target guard">
          <div class="wx-chrome">
            <span class="wx-time">09:41</span>
            <span class="wx-route">/pages/todo/list</span>
            <span class="wx-capsule" aria-hidden="true">••• | ◎</span>
          </div>
          <div class="wx-body">
            <div class="wx-collision">button "去完成" · #1</div>
            <div class="wx-collision">button "去完成" · #2</div>
            <div class="wx-collision">button "去完成" · #3</div>
            <div class="wx-guard-note">
              ${
                lang === 'zh'
                  ? '已拦截：拒绝盲点第 1 项。改用 nth: 0 或缩小选择器。'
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
          <div class="wx-check-row"><span>node v24.24.0</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row"><span>config WEAPP_*</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row"><span>catalog (2)</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row"><span>devtools-cli</span><em class="badge-ok">PASS</em></div>
          <div class="wx-check-row"><span>port 9420</span><em class="badge-ok">LISTEN</em></div>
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
            <button type="button" class="wb-btn" data-wb-action="play">
              ${timer !== undefined ? icons.rotate : icons.play}
              <span>${lang === 'zh' ? '重放步骤' : 'Replay'}</span>
            </button>
          </div>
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
          <span class="wb-status-pass">PASS · ${stepIdx + 1}/${REPLAY_FRAMES.length}</span>
          <span class="wb-note">${current.noteText[lang]}</span>
          <span class="wb-total-ms">${totalMs} ms</span>
        </div>
      `
    }

    if (mode === 'inspect') {
      const hint =
        inspectTarget === 'unique'
          ? lang === 'zh'
            ? 'AI 判定：count === 1，可安全使用 { selector: "button", text: "Add" }。'
            : 'AI verdict: count === 1 -> safe unique locator { selector: "button", text: "Add" }.'
          : inspectTarget === 'duplicate'
            ? lang === 'zh'
              ? 'AI 判定：count === 3，请缩小选择器或显式声明 nth: 0。'
              : 'AI verdict: count === 3 -> narrow selector or declare explicit nth: 0.'
            : lang === 'zh'
              ? 'AI 判定：检测到 webViewCount: 1，只校验路由与参数，不伪造 H5 内部通过。'
              : 'AI verdict: webViewCount: 1 -> assert route, query, and web-view mount only.'
      return `
        <div class="wb-console-head">
          <code>$ pnpm --silent inspect --url /${inspectTarget === 'unique' ? 'pages/home/index' : inspectTarget === 'duplicate' ? 'pages/todo/list' : 'pages/exam/detail'} --json</code>
        </div>
        <pre class="wb-json"><code>${escapeHtml(INSPECT_OUTPUTS[inspectTarget])}</code></pre>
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
        <pre class="wb-json"><code>${escapeHtml(PREFLIGHT_JSON)}</code></pre>
        <div class="wb-footer-bar">
          <span class="wb-status-pass">EXIT 0 · READY</span>
          <span class="wb-note">${lang === 'zh' ? '零副作用体检，连接前即发现环境与配置问题' : 'Zero side-effect check catches setup drift before connecting'}</span>
        </div>
      `
    }

    return `
      <div class="wb-console-head">
        <code>$ pnpm --silent test:simulator --case todo.continue --json</code>
      </div>
      <pre class="wb-json"><code>${escapeHtml(AMBIGUOUS_JSON)}</code></pre>
      <div class="wb-footer-bar">
        <span class="wb-status-fail">EXIT 1 · AMBIGUOUS</span>
        <span class="wb-note">${lang === 'zh' ? '修复建议：{ selector: "button", text: "去完成", nth: 0 }' : 'Fix: { selector: "button", text: "去完成", nth: 0 }'}</span>
      </div>
    `
  }

  const render = () => {
    const lang = getLang()
    const tabs: readonly { readonly id: WorkbenchMode; readonly label: string }[] = [
      { id: 'replay', label: 'replay --json' },
      { id: 'inspect', label: 'inspect --json' },
      { id: 'preflight', label: 'preflight --json' },
      { id: 'ambiguous', label: 'AmbiguousTarget' },
    ]

    root.innerHTML = `
      <div class="workbench">
        <div class="wb-topbar" role="tablist" aria-label="autoe2e interactive console modes">
          <div class="wb-tabs">
            ${tabs
              .map(
                (t) => `
              <button
                type="button"
                role="tab"
                aria-selected="${t.id === mode}"
                class="wb-tab ${t.id === mode ? 'is-active' : ''}"
                data-wb-mode="${t.id}"
              >${t.label}</button>
            `,
              )
              .join('')}
          </div>
          <span class="wb-meta">WeChat DevTools · ws://127.0.0.1:9420</span>
        </div>
        <div class="wb-grid">
          <div class="wb-phone-pane">
            ${renderPhoneScreen(lang)}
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
        if (!next) return
        stopTimer()
        mode = next
        render()
      })
    })

    root.querySelector<HTMLButtonElement>('[data-wb-action="play"]')?.addEventListener('click', () => {
      startPlayback()
    })

    root.querySelectorAll<HTMLButtonElement>('[data-step-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTimer()
        const idx = Number(btn.dataset['stepIndex'])
        if (Number.isInteger(idx) && idx >= 0 && idx < REPLAY_FRAMES.length) {
          stepIdx = idx
          render()
        }
      })
    })

    root.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset['inspect'] as InspectTarget | undefined
        if (!target) return
        inspectTarget = target
        render()
      })
    })
  }

  render()
  return { render, destroy: stopTimer }
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
