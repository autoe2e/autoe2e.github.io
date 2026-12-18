import './styles.css'
import {
  AI_BOOTSTRAP_PROMPT,
  BRANCH_COMMANDS,
  PITFALLS,
  RUN_MODES,
  STEP_PRIMITIVES,
  URLS,
  type Lang,
  type StepPrimitive,
} from './data.ts'
import { icons } from './icons.ts'
import { createWorkbenchController } from './workbench.ts'

const foundApp = document.querySelector<HTMLDivElement>('#app')
if (!foundApp) throw new Error('Missing #app root')
const app: HTMLDivElement = foundApp

let lang: Lang = 'zh'
let activeRunMode = RUN_MODES[0]?.id ?? 'offline'
let activePitfallId = PITFALLS[0]?.id ?? 'touristappid'
let activeCategory: 'all' | StepPrimitive['category'] = 'all'
let aiTab: 'prompt' | 'loop' | 'schema' = 'prompt'
let workbench: { render: () => void; destroy: () => void } | undefined

const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

async function copyText(text: string, button: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    const original = button.innerHTML
    button.classList.add('is-copied')
    button.innerHTML = `${icons.check}<span>${t('已复制', 'Copied')}</span>`
    window.setTimeout(() => {
      button.classList.remove('is-copied')
      button.innerHTML = original
    }, 1800)
  } catch {
    button.focus()
  }
}

function renderBranchSvg(): string {
  return `
    <svg class="branch-diagram" viewBox="0 0 640 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t('autoe2e 公开脚手架分支与私有业务分支单向合并示意图', 'One-way merge topology from public autoe2e main to private business branch')}">
      <rect x="1" y="1" width="638" height="308" rx="8" fill="#FFFFFF" stroke="#DEDCD3" stroke-width="1.2"/>

      <rect x="24" y="24" width="592" height="82" rx="6" fill="#F2FBF5" stroke="#9ADBB3" stroke-width="1.2"/>
      <circle cx="48" cy="52" r="5" fill="#07C160"/>
      <text x="64" y="57" fill="#141615" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">open-onion/autoe2e · main (PUBLIC)</text>
      <text x="64" y="82" fill="#3D5246" font-family="Archivo, Noto Sans SC, sans-serif" font-size="13">${t('仅存放通用脚手架、内置 counter 示例、AI 文档与 llms.txt', 'Universal scaffold, bundled counter fixture, AI docs & llms.txt only')}</text>

      <path d="M180 106V152" stroke="#058A45" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M174 146L180 154L186 146" stroke="#058A45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="196" y="134" fill="#058A45" font-family="JetBrains Mono, monospace" font-size="11.5">git pull / push scaffold:main</text>

      <rect x="24" y="158" width="256" height="124" rx="6" fill="#F6F5F0" stroke="#CFCDC4" stroke-width="1.2"/>
      <circle cx="46" cy="186" r="5" fill="#058A45"/>
      <text x="60" y="191" fill="#141615" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">local · scaffold</text>
      <text x="44" y="216" fill="#464E4A" font-family="Archivo, Noto Sans SC, sans-serif" font-size="12.5">${t('追踪上游 main 分支', 'Tracks upstream main')}</text>
      <text x="44" y="238" fill="#464E4A" font-family="Archivo, Noto Sans SC, sans-serif" font-size="12.5">${t('先在此修复通用缺陷与验证', 'Fix & verify generic issues here')}</text>
      <text x="44" y="260" fill="#058A45" font-family="JetBrains Mono, monospace" font-size="11.5">0% business files</text>

      <path d="M280 220H352" stroke="#058A45" stroke-width="2"/>
      <path d="M345 214L353 220L345 226" stroke="#058A45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="292" y="206" fill="#058A45" font-family="JetBrains Mono, monospace" font-size="11">${t('单向 merge', '1-way merge')}</text>

      <rect x="358" y="158" width="258" height="124" rx="6" fill="#101412" stroke="#26312C" stroke-width="1.2"/>
      <circle cx="380" cy="186" r="5" fill="#F59E0B"/>
      <text x="394" y="191" fill="#F6F5F0" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">private · main / biz</text>
      <text x="378" y="216" fill="#B6C4BC" font-family="Archivo, Noto Sans SC, sans-serif" font-size="12.5">${t('专用于你自己的微信小程序', 'Dedicated to your mini program')}</text>
      <text x="378" y="238" fill="#B6C4BC" font-family="Archivo, Noto Sans SC, sans-serif" font-size="12.5">${t('scenarios/ · business/ · 本地 .env', 'scenarios/ · business/ · local .env')}</text>
      <rect x="378" y="249" width="218" height="22" rx="4" fill="#2A1616" stroke="#7F2323" stroke-width="1"/>
      <text x="388" y="264" fill="#FCA5A5" font-family="JetBrains Mono, monospace" font-size="11">${t('禁止推送到 open-onion/autoe2e', 'BLOCKED from public upstream')}</text>
    </svg>
  `
}

function renderAiPanel(): string {
  if (aiTab === 'prompt') {
    const prompt = AI_BOOTSTRAP_PROMPT[lang]
    return `
      <div class="code-box is-prose">
        <div class="code-box-head">
          <span>${t('直接粘贴给 Claude Code / Codex / Cursor / Antigravity', 'Paste directly into Claude Code / Codex / Cursor / Antigravity')}</span>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(prompt)}">
            ${icons.copy}<span>${t('复制提示词', 'Copy Prompt')}</span>
          </button>
        </div>
        <pre><code>${escapeHtml(prompt)}</code></pre>
      </div>
    `
  }

  if (aiTab === 'loop') {
    const cmd = `# 1. Preflight environment & automation port (pure JSON stdout)
pnpm --silent preflight --json

# 2. Read-only live WeChat page probe (eliminates throwaway probe scripts)
pnpm --silent inspect --url /pages/home/index --json

# 3. Inspect registered scenarios, tags, and required env variables
pnpm --silent scenarios --json

# 4. Offline full gate: tsc + oxlint + oxfmt + coverage (>=95%) + headless demo
pnpm format && pnpm check

# 5. Replay on WeChat DevTools simulator and parse single-object JSON output
pnpm --silent test:simulator --case counter.increment --repeat 2 --json`
    return `
      <div class="code-box">
        <div class="code-box-head">
          <span>${t('AI 助手零猜测五步闭环命令', 'Zero-guess 5-step AI agent loop')}</span>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(cmd)}">
            ${icons.copy}<span>${t('复制命令', 'Copy')}</span>
          </button>
        </div>
        <pre><code>${escapeHtml(cmd)}</code></pre>
      </div>
    `
  }

  const schema = `{
  "schemaVersion": 2,
  "tool": "autoe2e",
  "platform": "wechat",
  "device": "simulator",
  "planned": 2,
  "passed": 2,
  "failed": 0,
  "durationMs": 318,
  "attempts": [
    { "id": "counter.increment", "iteration": 1, "durationMs": 162, "completed": 9 },
    { "id": "counter.increment", "iteration": 2, "durationMs": 156, "completed": 9 }
  ],
  "reportDir": "reports/2026-12-18T06-10-07.023Z-eSrhS9",
  "exitCode": 0
}`
  return `
    <div class="code-box">
      <div class="code-box-head">
        <span>summary.json (schemaVersion: 2 · 0 PII · 0 raw SDK exceptions)</span>
        <button type="button" class="copy-btn" data-copy-value="${escapeHtml(schema)}">
          ${icons.copy}<span>${t('复制 Schema', 'Copy')}</span>
        </button>
      </div>
      <pre><code>${escapeHtml(schema)}</code></pre>
    </div>
  `
}

function render(): void {
  workbench?.destroy()
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'

  const runMode = RUN_MODES.find((m) => m.id === activeRunMode) ?? RUN_MODES[0]
  const pitfall = PITFALLS.find((p) => p.id === activePitfallId) ?? PITFALLS[0]
  const filteredSteps =
    activeCategory === 'all'
      ? STEP_PRIMITIVES
      : STEP_PRIMITIVES.filter((s) => s.category === activeCategory)

  if (!runMode || !pitfall) return

  app.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="#top" aria-label="autoe2e home">
          ${icons.logo}
          <span class="brand-name">autoe2e</span>
          <span class="scope-pill">${t('微信小程序专用', 'WeChat Only')}</span>
        </a>
        <nav class="main-nav" aria-label="Primary navigation">
          <a href="#ai-first">${t('AI 优先', 'AI-First')}</a>
          <a href="#quickstart">${t('如何运行', 'How to Run')}</a>
          <a href="#branching">${t('分支规范', 'Branching')}</a>
          <a href="#pitfalls">${t('实战避坑', 'Pitfalls')}</a>
          <a href="#primitives">${t('步骤原语', 'Primitives')}</a>
        </nav>
        <div class="header-actions">
          <a class="doc-link" href="./llms.txt" target="_blank" rel="noopener">llms.txt</a>
          <button type="button" class="lang-btn" id="lang-toggle" aria-label="Switch language">
            ${icons.globe}<span>${lang === 'zh' ? 'EN' : '中文'}</span>
          </button>
          <a class="gh-btn" href="${URLS.repo}" target="_blank" rel="noopener">
            ${icons.github}<span>GitHub</span>
          </a>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="hero-band">
        <div class="container hero-grid">
          <div class="hero-copy">
            <h1>${t('专为微信小程序打造的 AI 优先自动化回归框架', 'AI-first E2E replay, exclusively for WeChat Mini Programs')}</h1>
            <p class="hero-lead">
              ${t(
                '基于 <code>@weapp-vite/miniprogram-automator</code>，与业务小程序代码彻底隔离。电脑发指令，微信开发者工具或已配对手机执行动作；内置 <code>preflight --json</code> 与只读 <code>inspect --json</code>，让人类与 AI 助手都能写出零猜测、可重复回放的严格类型场景。',
                'Built on <code>@weapp-vite/miniprogram-automator</code> with zero intrusion into your mini-program bundle. Run scripts on desktop to drive DevTools simulators or paired phones, backed by structured <code>preflight --json</code> and read-only <code>inspect --json</code> for AI coding agents.',
              )}
            </p>
            <div class="scope-notice" role="note">
              ${icons.shield}
              <span>
                ${t(
                  '<strong>诚实平台声明：</strong>本脚手架仅针对<strong>微信小程序</strong>验证与优化，未测试支付宝、抖音、百度等其他小程序平台，绝不虚标跨端能力。',
                  '<strong>Honest scope:</strong> Engineered and verified exclusively for <strong>WeChat Mini Programs</strong>. Other mini-program platforms are untested and intentionally excluded.',
                )}
              </span>
            </div>
            <div class="hero-cta-row">
              <button type="button" class="btn-primary" data-copy-value="${escapeHtml(AI_BOOTSTRAP_PROMPT[lang])}">
                ${icons.spark}<span>${t('复制 AI 启动提示词', 'Copy AI Agent Prompt')}</span>
              </button>
              <a class="btn-secondary" href="${URLS.repo}" target="_blank" rel="noopener">
                ${icons.github}<span>open-onion/autoe2e</span>${icons.arrowUpRight}
              </a>
            </div>
            <div class="llms-bar">
              <div class="llms-bar-top">
                <span class="llms-bar-label">AI Context</span>
                <div class="llms-bar-actions">
                  <button type="button" class="copy-btn-inline" data-copy-value="${URLS.llms}">
                    ${icons.copy}<span>${t('复制 llms.txt 链接', 'Copy llms.txt URL')}</span>
                  </button>
                  <a class="llms-raw-link" href="./llms-full.txt" target="_blank" rel="noopener">
                    llms-full.txt ${icons.arrowUpRight}
                  </a>
                </div>
              </div>
              <code class="llms-url">${URLS.llms}</code>
            </div>
          </div>

          <div class="hero-stage" id="workbench-mount"></div>
        </div>

        <div class="container proof-ledger" aria-label="${t('仓库基线指标', 'Repository verified facts')}">
          <div class="ledger-cell">
            <span class="ledger-key">${t('业务包侵入', 'Bundle Intrusion')}</span>
            <span class="ledger-val">0 bytes</span>
          </div>
          <div class="ledger-cell">
            <span class="ledger-key">${t('声明式原语', 'Typed Primitives')}</span>
            <span class="ledger-val">13 steps</span>
          </div>
          <div class="ledger-cell">
            <span class="ledger-key">${t('生产 SDK 导入点', 'SDK Boundary')}</span>
            <span class="ledger-val">1 file</span>
          </div>
          <div class="ledger-cell">
            <span class="ledger-key">${t('离线覆盖率基线', 'Line Coverage Gate')}</span>
            <span class="ledger-val">99.1% / 99 tests</span>
          </div>
          <div class="ledger-cell">
            <span class="ledger-key">${t('报告敏感信息泄漏', 'PII in Reports')}</span>
            <span class="ledger-val">0 fields</span>
          </div>
        </div>
      </section>

      <section id="ai-first" class="band">
        <div class="container split-band">
          <div class="split-left">
            <h2>${t('从第一行协议起就为 AI 编码助手设计', 'Engineered for AI coding agents from day one')}</h2>
            <p class="section-lead">
              ${t(
                '传统 E2E 脚手架迫使 AI 靠猜写选择器、用脆弱正则解析终端日志、甚至反复创建一次性探针脚本。autoe2e 把体检、探测、目录与回放全部统一为单个标准 JSON 对象输出，并随仓库与本官网同步托管 <code>llms.txt</code> 与单文件 <code>llms-full.txt</code>。',
                'Traditional E2E starters force AI agents to guess selectors, scrape noisy stdout, and scatter throwaway probe scripts. autoe2e emits pure single-object JSON across preflight, inspect, catalog, and replay, paired with canonical <code>llms.txt</code> and single-file <code>llms-full.txt</code>.',
              )}
            </p>
            <dl class="fact-list">
              <div class="fact-row">
                <dt><code>pnpm --silent inspect --json</code></dt>
                <dd>${t('只读扫描当前微信页面，直接告诉 AI 每个按钮/输入框的精确命中次数（count === 1 或需 nth）以及是否包含 &lt;web-view&gt;。', 'Read-only live page scan telling AI exact element match counts (unique vs duplicate) and whether a &lt;web-view&gt; H5 boundary is mounted.')}</dd>
              </div>
              <div class="fact-row">
                <dt><code>summary.json</code> v2</dt>
                <dd>${t('失败时自动上报 stepIndex、selector、observedPath 与 matchedCount，零原始异常与零 PII，AI 可直接自愈。', 'Reports stepIndex, static selector, observedPath, and matchedCount on failure with zero PII or raw SDK errors for safe self-healing.')}</dd>
              </div>
              <div class="fact-row">
                <dt><code>llms.txt</code> + <code>llms-full.txt</code> + <code>AGENTS.md</code></dt>
                <dd>${t('遵循 llmstxt.org 规范，一份文件即可让 AI 完整掌握类型契约、退出码与全部微信 DevTools 实战避坑规则。', 'Compliant with llmstxt.org; a single fetch gives any LLM the full TypeScript schema, exit codes, and WeChat DevTools guardrails.')}</dd>
              </div>
            </dl>
            <div class="inline-links">
              <a class="text-link" href="./llms.txt" target="_blank" rel="noopener">${t('打开 llms.txt', 'Open llms.txt')} ${icons.arrowUpRight}</a>
              <a class="text-link" href="./llms-full.txt" target="_blank" rel="noopener">${t('打开 llms-full.txt', 'Open llms-full.txt')} ${icons.arrowUpRight}</a>
              <a class="text-link" href="${URLS.repo}/blob/main/docs/ai-workflow.md" target="_blank" rel="noopener">${t('AI 工作流文档', 'AI Workflow Docs')} ${icons.arrowUpRight}</a>
            </div>
          </div>

          <div class="split-right">
            <div class="seg-tabs" role="tablist" aria-label="AI workflow snippets">
              <button type="button" role="tab" aria-selected="${aiTab === 'prompt'}" class="seg-tab ${aiTab === 'prompt' ? 'is-active' : ''}" data-ai-tab="prompt">${t('AI 启动提示词', 'Agent Prompt')}</button>
              <button type="button" role="tab" aria-selected="${aiTab === 'loop'}" class="seg-tab ${aiTab === 'loop' ? 'is-active' : ''}" data-ai-tab="loop">${t('5 步 JSON 闭环', '5-Step JSON Loop')}</button>
              <button type="button" role="tab" aria-selected="${aiTab === 'schema'}" class="seg-tab ${aiTab === 'schema' ? 'is-active' : ''}" data-ai-tab="schema">summary.json v2</button>
            </div>
            ${renderAiPanel()}
          </div>
        </div>
      </section>

      <section id="quickstart" class="band band-tinted">
        <div class="container">
          <div class="band-head">
            <h2>${t('四档运行方式，清晰区分每一份验证证据', 'Four execution modes with honest evidence boundaries')}</h2>
            <p class="section-lead">
              ${t(
                '需要 Node <code>24.24.0</code>（或 <code>^24.22.1 || >=26.12.1</code>）与 pnpm <code>10.34.5</code>。切换下方模式获取可直接复制的完整命令，以及该模式能证明与不能证明的范围。',
                'Requires Node <code>24.24.0</code> (or <code>^24.22.1 || >=26.12.1</code>) and pnpm <code>10.34.5</code>. Switch modes below for copy-ready commands and exact evidence scope.',
              )}
            </p>
          </div>

          <div class="mode-strip" role="tablist" aria-label="Execution modes">
            ${RUN_MODES.map(
              (m) => `
              <button
                type="button"
                role="tab"
                aria-selected="${m.id === runMode.id}"
                class="mode-btn ${m.id === runMode.id ? 'is-active' : ''}"
                data-run-mode="${m.id}"
              >
                <span class="mode-title">${m.label[lang]}</span>
                <span class="mode-badge">${m.badge[lang]}</span>
              </button>
            `,
            ).join('')}
          </div>

          <div class="mode-panel">
            <div class="mode-meta">
              <p class="mode-summary">${runMode.summary[lang]}</p>
              <div class="evidence-pair">
                <div class="evidence-box is-proves">
                  <strong>${t('本模式可证明', 'What this proves')}</strong>
                  <p>${runMode.proves[lang]}</p>
                </div>
                <div class="evidence-box is-limit">
                  <strong>${t('本模式不替代', 'What it does NOT prove')}</strong>
                  <p>${runMode.doesNotProve[lang]}</p>
                </div>
              </div>
              <div class="exit-codes">
                <span><code>0</code> ${t('全部通过 / 列表成功', 'All passed')}</span>
                <span><code>1</code> ${t('断言或步骤失败（首败即停）', 'Case failure (fail-fast)')}</span>
                <span><code>2</code> ${t('配置 / 缺环境变量 / 连接异常', 'Config / env / infra error')}</span>
              </div>
            </div>
            <div class="code-box mode-code">
              <div class="code-box-head">
                <span>${icons.terminal} ${runMode.label[lang]}</span>
                <button type="button" class="copy-btn" data-copy-value="${escapeHtml(runMode.commands)}">
                  ${icons.copy}<span>${t('复制命令', 'Copy')}</span>
                </button>
              </div>
              <pre><code>${escapeHtml(runMode.commands)}</code></pre>
            </div>
          </div>
        </div>
      </section>

      <section id="branching" class="band">
        <div class="container">
          <div class="band-head">
            <h2>${t('清晰的分支隔离模型：公开脚手架永不混入业务代码', 'Clean branch topology: public scaffold never mixes with private app tests')}</h2>
            <p class="section-lead">
              ${t(
                '<code>open-onion/autoe2e</code> 的 <code>main</code> 分支只保存通用脚手架与内置原生示例。每个业务团队在下游仓库保留 <code>scaffold</code> 分支追踪上游，业务单测与私有路由留在独立业务分支，只做单向合并并开启防误推护栏。',
                '<code>open-onion/autoe2e</code> <code>main</code> holds only the universal starter and bundled counter fixture. Downstream repos track upstream on <code>scaffold</code> and merge one-way into a private business branch protected against accidental pushes.',
              )}
            </p>
          </div>

          <div class="branch-grid">
            <div class="branch-visual">
              ${renderBranchSvg()}
              <ul class="branch-rules">
                <li><strong>${t('只推 scaffold 到公开 main：', 'Push ONLY scaffold to public main:')}</strong> ${t('任何业务路由、公司域名、测试账号与 AppID 严禁进入公开分支。', 'Business routes, internal domains, accounts, and AppIDs never touch public main.')}</li>
                <li><strong>${t('通用修复先修上游：', 'Fix generic issues upstream first:')}</strong> ${t('在测试业务小程序时发现脚手架缺陷，先切回 scaffold 修复验证并提交，再单向合入业务分支。', 'Commit reusable scaffold fixes on scaffold first, verify with pnpm check, then merge one-way into business.')}</li>
                <li><strong>${t('本地防误推护栏：', 'Local push-block guard:')}</strong> ${t('给私有业务分支设置无效 pushRemote，防止误操作把私有测试推上 GitHub。', 'Set an invalid pushRemote on the private business branch so bare git push fails safely.')}</li>
              </ul>
            </div>

            <div class="code-box">
              <div class="code-box-head">
                <span>${icons.branch} ${t('推荐初始化与单向同步命令', 'Recommended setup & one-way sync')}</span>
                <button type="button" class="copy-btn" data-copy-value="${escapeHtml(BRANCH_COMMANDS)}">
                  ${icons.copy}<span>${t('复制命令', 'Copy')}</span>
                </button>
              </div>
              <pre><code>${escapeHtml(BRANCH_COMMANDS)}</code></pre>
            </div>
          </div>
        </div>
      </section>

      <section id="pitfalls" class="band band-tinted">
        <div class="container">
          <div class="band-head">
            <h2>${t('来自真实微信小程序回归的 6 个硬核避坑沉淀', 'Six real-world WeChat DevTools lessons baked into the runner')}</h2>
            <p class="section-lead">
              ${t(
                '以下每一条改进都源于真实大型 Taro + 原生微信小程序在微信开发者工具与多账号业务回归中踩过的实坑，而非纸上谈兵。',
                'Every optimization below solves an actual failure observed while automating large native and Taro WeChat Mini Programs across multi-account live runs.',
              )}
            </p>
          </div>

          <div class="dossier-grid">
            <div class="dossier-list" role="tablist" aria-label="WeChat DevTools pitfalls">
              ${PITFALLS.map(
                (p) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${p.id === pitfall.id}"
                  class="dossier-item ${p.id === pitfall.id ? 'is-active' : ''}"
                  data-pitfall="${p.id}"
                >
                  <span class="dossier-tag">${p.tag[lang]}</span>
                  <span class="dossier-title">${p.title[lang]}</span>
                </button>
              `,
              ).join('')}
            </div>

            <article class="dossier-detail" aria-live="polite">
              <div class="dossier-detail-head">
                <span class="dossier-tag-pill">${pitfall.tag[lang]}</span>
                <h3>${pitfall.title[lang]}</h3>
              </div>
              <div class="dossier-rows">
                <div>
                  <h4>${t('实测现象', 'Observed symptom')}</h4>
                  <p>${pitfall.symptom[lang]}</p>
                </div>
                <div>
                  <h4>${t('微信运行时根因', 'WeChat runtime cause')}</h4>
                  <p>${pitfall.rootCause[lang]}</p>
                </div>
                <div>
                  <h4>${t('autoe2e 内置解法', 'Built-in autoe2e fix')}</h4>
                  <p>${pitfall.solution[lang]}</p>
                </div>
              </div>
              <div class="code-box compact-code">
                <div class="code-box-head">
                  <span>${t('示例写法', 'Pattern')}</span>
                  <button type="button" class="copy-btn" data-copy-value="${escapeHtml(pitfall.snippet)}">
                    ${icons.copy}<span>${t('复制', 'Copy')}</span>
                  </button>
                </div>
                <pre><code>${escapeHtml(pitfall.snippet)}</code></pre>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="primitives" class="band">
        <div class="container">
          <div class="primitives-head">
            <div>
              <h2>${t('13 个严格类型步骤原语：读写分离，绝不重试写入', '13 strictly typed step primitives: read polling, single-shot writes')}</h2>
              <p class="section-lead">
                ${t(
                  '每个场景在连接微信前都会由 <code>select()</code> 全量静态预检：ID 唯一、定位器合法、最后一步必须是断言、缺失环境变量提前拦截。',
                  'Every catalog is validated statically by <code>select()</code> before touching DevTools: unique IDs, valid locators, mandatory terminal assertions, and preflight env verification.',
                )}
              </p>
            </div>
            <div class="filter-bar" role="tablist" aria-label="Filter step primitives">
              ${(
                [
                  ['all', t('全部 13 项', 'All 13')],
                  ['navigation', t('路由导航', 'Navigation')],
                  ['mutation', t('交互写入', 'Mutations')],
                  ['wechat', t('微信 API', 'WeChat API')],
                  ['assertion', t('轮询断言', 'Assertions')],
                ] as const
              )
                .map(
                  ([cat, label]) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${activeCategory === cat}"
                  class="filter-btn ${activeCategory === cat ? 'is-active' : ''}"
                  data-cat="${cat}"
                >${label}</button>
              `,
                )
                .join('')}
            </div>
          </div>

          <div class="spec-table-wrap">
            <table class="spec-table">
              <thead>
                <tr>
                  <th>${t('原语', 'Kind')}</th>
                  <th>${t('执行策略', 'Execution Policy')}</th>
                  <th>${t('TypeScript 签名', 'TypeScript Signature')}</th>
                  <th>${t('说明与示例', 'Behavior & Example')}</th>
                </tr>
              </thead>
              <tbody>
                ${filteredSteps
                  .map(
                    (s) => `
                  <tr>
                    <td>
                      <code class="kind-chip">${s.kind}</code>
                      ${s.terminal ? `<span class="terminal-tag">${t('可结尾', 'terminal')}</span>` : ''}
                    </td>
                    <td>
                      <span class="policy-pill ${s.policy === 'poll' ? 'is-poll' : 'is-single'}">
                        ${s.policy === 'poll' ? t('自动轮询', 'Polls') : t('单次不重试', 'Single-shot')}
                      </span>
                    </td>
                    <td><code class="sig-code">${escapeHtml(s.signature)}</code></td>
                    <td>
                      <p class="spec-desc">${s.desc[lang]}</p>
                      <code class="spec-example">${escapeHtml(s.example)}</code>
                    </td>
                  </tr>
                `,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="brand">
            ${icons.logo}
            <span class="brand-name">autoe2e</span>
          </div>
          <p>
            ${t(
              '专用于微信小程序的 AI 优先自动化回归与场景回放脚手架（MIT License）。未测试其他小程序平台。',
              'AI-first, type-safe E2E regression & replay starter exclusively for WeChat Mini Programs (MIT License). Other platforms untested.',
            )}
          </p>
        </div>
        <div class="footer-links">
          <a href="${URLS.repo}" target="_blank" rel="noopener">open-onion/autoe2e</a>
          <a href="${URLS.websiteRepo}" target="_blank" rel="noopener">open-onion/autoe2e-website</a>
          <a href="./llms.txt" target="_blank" rel="noopener">llms.txt</a>
          <a href="./llms-full.txt" target="_blank" rel="noopener">llms-full.txt</a>
          <a href="${URLS.repo}/blob/main/docs/branching.md" target="_blank" rel="noopener">${t('分支规范', 'Branching')}</a>
          <a href="${URLS.repo}/blob/main/SECURITY.md" target="_blank" rel="noopener">${t('安全与隐私', 'Security')}</a>
        </div>
      </div>
    </footer>
  `

  const mount = app.querySelector<HTMLElement>('#workbench-mount')
  if (mount) {
    workbench = createWorkbenchController(mount, () => lang)
  }

  app.querySelector<HTMLButtonElement>('#lang-toggle')?.addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh'
    render()
  })

  app.querySelectorAll<HTMLButtonElement>('[data-ai-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset['aiTab'] as typeof aiTab | undefined
      if (!next) return
      aiTab = next
      render()
    })
  })

  app.querySelectorAll<HTMLButtonElement>('[data-run-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset['runMode']
      if (!next) return
      activeRunMode = next
      render()
    })
  })

  app.querySelectorAll<HTMLButtonElement>('[data-pitfall]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset['pitfall']
      if (!next) return
      activePitfallId = next
      render()
    })
  })

  app.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset['cat'] as typeof activeCategory | undefined
      if (!next) return
      activeCategory = next
      render()
    })
  })

  app.querySelectorAll<HTMLButtonElement>('[data-copy-value]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset['copyValue']
      if (value !== undefined) {
        void copyText(value, btn)
      }
    })
  })
}

render()
