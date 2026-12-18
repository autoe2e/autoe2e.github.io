export type Lang = 'zh' | 'en'

export interface RunMode {
  readonly id: string
  readonly label: Record<Lang, string>
  readonly badge: Record<Lang, string>
  readonly summary: Record<Lang, string>
  readonly proves: Record<Lang, string>
  readonly doesNotProve: Record<Lang, string>
  readonly commands: string
}

export interface PitfallItem {
  readonly id: string
  readonly tag: Record<Lang, string>
  readonly title: Record<Lang, string>
  readonly symptom: Record<Lang, string>
  readonly rootCause: Record<Lang, string>
  readonly solution: Record<Lang, string>
  readonly snippet: string
}

export interface StepPrimitive {
  readonly kind: string
  readonly category: 'navigation' | 'mutation' | 'wechat' | 'assertion'
  readonly policy: 'single' | 'poll'
  readonly terminal: boolean
  readonly signature: string
  readonly desc: Record<Lang, string>
  readonly example: string
}

export const URLS = {
  repo: 'https://github.com/open-onion/autoe2e',
  websiteRepo: 'https://github.com/autoe2e/autoe2e.github.io',
  site: 'https://autoe2e.github.io/',
  llms: 'https://autoe2e.github.io/llms.txt',
  llmsFull: 'https://autoe2e.github.io/llms-full.txt',
} as const

export interface AiLoopNode {
  readonly id: string
  readonly cmd: string
  readonly title: Record<Lang, string>
  readonly detail: Record<Lang, string>
}

export const AI_LOOP_NODES: readonly AiLoopNode[] = [
  {
    id: 'preflight',
    cmd: 'preflight --json',
    title: { zh: '环境体检', en: 'Preflight' },
    detail: {
      zh: '校验 Node、WEAPP_* 配置、场景与端口 9420',
      en: 'Verify Node, WEAPP_* config, catalog & port 9420',
    },
  },
  {
    id: 'inspect',
    cmd: 'inspect --json',
    title: { zh: '只读探测', en: 'Inspect' },
    detail: {
      zh: '读取路由、精确命中数与 web-view 边界',
      en: 'Read active route, match counts & web-view count',
    },
  },
  {
    id: 'author',
    cmd: 'scenarios/index.ts',
    title: { zh: '类型编写', en: 'Typed Spec' },
    detail: {
      zh: '13 个声明式原语 + env 注入，零凭据入库',
      en: '13 typed primitives + env secrets, zero PII in git',
    },
  },
  {
    id: 'check',
    cmd: 'pnpm check',
    title: { zh: '离线门禁', en: 'Offline Gate' },
    detail: {
      zh: 'TS + oxlint + 99% 覆盖率 + 无界面双轮演示',
      en: 'TS + oxlint + coverage + 2x headless WeChat demo',
    },
  },
  {
    id: 'replay',
    cmd: 'replay --json',
    title: { zh: '闭环回放', en: 'Replay JSON' },
    detail: {
      zh: 'DevTools / 真机单对象 JSON 诊断与自愈',
      en: 'Simulator / phone single-object JSON & self-heal',
    },
  },
]

export const AI_BOOTSTRAP_PROMPT: Record<Lang, string> = {
  zh: `请先阅读 autoe2e 的 AI 规范索引：
${URLS.llms}
（完整单文件技术参考：${URLS.llmsFull}）

项目约束：
1. 仅面向微信小程序（基于 @weapp-vite/miniprogram-automator），不修改业务小程序源码。
2. 编写或修复场景前，先执行：
   pnpm --silent preflight --json
   pnpm --silent inspect --url /pages/home/index --json
3. 严禁硬编码账号密码或 AppID，登录/敏感输入一律使用 { kind: 'input', target, env: 'WEAPP_...' }；原生 wx.showModal 弹窗使用 mockWx / restoreWx。
4. 每个场景最后一步必须是有意义的断言（contains / excludes / route / notRoute / count）。
5. 完成后运行 pnpm format && pnpm check 与 pnpm --silent test:simulator --case <id> --repeat 2 --json，分别汇报离线与模拟器验证结果。`,
  en: `Read the autoe2e AI context index first:
${URLS.llms}
(Complete single-file engineering reference: ${URLS.llmsFull})

Constraints:
1. WeChat Mini Program ONLY (@weapp-vite/miniprogram-automator). Never modify the business mini-program bundle.
2. Before authoring or repairing scenarios, run:
   pnpm --silent preflight --json
   pnpm --silent inspect --url /pages/home/index --json
3. Never hardcode credentials or AppIDs. Use { kind: 'input', target, env: 'WEAPP_...' } for secrets and mockWx / restoreWx for native wx.showModal dialogs.
4. Every scenario must terminate in a real assertion (contains / excludes / route / notRoute / count).
5. Run pnpm format && pnpm check and pnpm --silent test:simulator --case <id> --repeat 2 --json, reporting headless and simulator evidence separately.`,
}

export const RUN_MODES: readonly RunMode[] = [
  {
    id: 'offline',
    label: { zh: '离线 5 分钟验证', en: '5-Min Offline Check' },
    badge: { zh: '无需 IDE / 手机', en: 'No IDE / Phone' },
    summary: {
      zh: '在本地或 CI 中运行严格类型检查、零警告 lint、覆盖率单测，以及用真实 SDK headless 运行时连续两轮驱动内置原生微信小程序。',
      en: 'Run strict TypeScript, zero-warning lint, coverage tests, and a 2x headless replay of the bundled native WeChat fixture on any machine or CI.',
    },
    proves: {
      zh: '验证脚手架类型契约、读写分离、超时取消、歧义阻断、环境预检与只读探测链路完全正常。',
      en: 'Proves runner invariants, read/write separation, deadline abort, ambiguous-click blocking, preflight, and headless inspect.',
    },
    doesNotProve: {
      zh: '不代表你的业务小程序在真实微信开发者工具或物理手机上已经通过回归。',
      en: 'Does NOT substitute for running your actual compiled WeChat Mini Program in DevTools or on a phone.',
    },
    commands: `git clone https://github.com/open-onion/autoe2e.git
cd autoe2e
pnpm install --frozen-lockfile
pnpm check
pnpm --silent preflight --json
pnpm --silent inspect --mode headless \\
  --project examples/counter --url /pages/home/index --json`,
  },
  {
    id: 'connect',
    label: { zh: '模拟器 connect', en: 'Simulator connect' },
    badge: { zh: '日常联调推荐', en: 'Daily Dev Loop' },
    summary: {
      zh: '复用已打开并开启自动化端口的微信开发者工具，零启动等待，最适合反复回放单个用例与 AI 边探边写。',
      en: 'Attach to an already running WeChat DevTools automation port for instant repeatable runs and live AI page inspection.',
    },
    proves: {
      zh: '验证真实微信编译产物（含 Taro / 原生混排）、真实网络请求、原生 wx.showModal 拦截与路由栈行为。',
      en: 'Proves real compiled WeChat bundles (native or Taro), live API calls, wx.showModal stubbing, and navigation stack behavior.',
    },
    doesNotProve: {
      zh: '不包含 iOS / Android 真机渲染差异、系统相册选图与真机网络环境表现。',
      en: 'Does not cover physical iOS/Android GPU quirks, system media pickers, or real carrier network behavior.',
    },
    commands: `# 1. 微信开发者工具：设置 -> 安全设置 -> 开启「服务端口」
# 2. 若先试跑内置示例，请在本地 .env 写入 WEAPP_DEMO_APPID 后生成隔离副本：
DEMO_DIR="$(pnpm --silent demo:prepare)"

# 3. 通过官方 CLI 开启自动化端口（macOS 示例）
/Applications/wechatwebdevtools.app/Contents/MacOS/cli auto \\
  --project "$DEMO_DIR" --auto-port 9420

# 4. 体检、只读探测与多轮结构化回放
pnpm --silent preflight --json --strict
pnpm --silent inspect --url /pages/home/index --json
pnpm --silent test:simulator --case counter.increment --repeat 3 --json`,
  },
  {
    id: 'launch',
    label: { zh: '模拟器 launch', en: 'Simulator launch' },
    badge: { zh: '自动拉起编译目录', en: 'Auto-launch Dist' },
    summary: {
      zh: '由 SDK 直接调用微信开发者工具 CLI 启动指定编译目录（含 project.config.json），适合脚本化回归。',
      en: 'Let @weapp-vite/miniprogram-automator launch WeChat DevTools directly against your compiled output directory.',
    },
    proves: {
      zh: '验证从冷启动编译目录到完整 smoke / 标签集合的端到端自动化执行与自动断连释放。',
      en: 'Proves cold-start DevTools launch, full tag suite execution, wx mock restoration, and clean disconnect.',
    },
    doesNotProve: {
      zh: '若 project.config.json 仍为 touristappid，现代微信开发者工具会拒绝启动（preflight 会提前告警）。',
      en: 'Modern DevTools rejects touristappid; preflight flags this before launch.',
    },
    commands: `# 指向你的微信小程序编译产物目录（例如 taro build --type weapp 输出目录）
WEAPP_PROJECT_PATH=/path/to/your-weapp/dist pnpm preflight --mode launch --strict
WEAPP_PROJECT_PATH=/path/to/your-weapp/dist pnpm test:simulator --mode launch --tag smoke --repeat 2`,
  },
  {
    id: 'remote',
    label: { zh: '手机真机回放', en: 'Physical Phone' },
    badge: { zh: '电脑发指令 · 手机执行', en: 'PC Drives Phone' },
    summary: {
      zh: '脚本留在电脑端运行，通过微信开发者工具真机调试通道把每一步动作实时发往已配对手机，扫码一次即可连续回放多轮。',
      en: 'Scripts execute on your computer while every tap, input, and assertion executes live inside WeChat on your paired phone.',
    },
    proves: {
      zh: '验证真实 iOS / Android 微信客户端运行时的布局、交互响应、接口链路与权限表现。',
      en: 'Proves genuine iOS/Android WeChat client behavior, touch dispatch, and live backend flows.',
    },
    doesNotProve: {
      zh: '微信协议仍无法穿透 <web-view> 内部 H5 DOM 与系统级相机/相册弹窗；切勿在公开 CI 打印二维码。',
      en: 'WeChat protocol still cannot drive <web-view> H5 DOM or OS camera/album dialogs. Never print QR codes in public CI logs.',
    },
    commands: `# 方式 A：输出真机调试二维码，手机微信扫码一次，连续回放 2 轮
pnpm test:remote --tag smoke --repeat 2

# 方式 B：尝试免扫码自动真机调试（取决于开发者工具与微信客户端版本）
pnpm test:remote:auto --tag smoke`,
  },
]

export const PITFALLS: readonly PitfallItem[] = [
  {
    id: 'touristappid',
    tag: { zh: '环境启动', en: 'DevTools Launch' },
    title: {
      zh: '现代微信开发者工具直接拒绝 touristappid',
      en: 'Modern DevTools rejects touristappid',
    },
    symptom: {
      zh: '开源示例在 headless 运行时全部通过，但一用微信开发者工具打开就白屏或报错，导致公开仓库里既不能写死真实 AppID 又难以本地 IDE 联调。',
      en: 'Headless fixtures pass cleanly, while real WeChat DevTools refuses touristappid — creating a tension between anonymous public repos and local IDE debugging.',
    },
    rootCause: {
      zh: '微信开发者工具自动化模式校验项目 AppID 调试权限，匿名占位符 touristappid 不具备真机和部分自动化能力。',
      en: 'DevTools automation validates project debugging authorization and rejects anonymous touristappid builds.',
    },
    solution: {
      zh: '公开仓库始终保留 touristappid；本机在未追踪的 .env 填写 WEAPP_DEMO_APPID，运行 pnpm demo:prepare 自动生成隔离副本到 reports/demo-*/，且 pnpm preflight --mode launch 会主动预警。',
      en: 'Keep touristappid committed in git. Local developers run pnpm demo:prepare with WEAPP_DEMO_APPID in untracked .env to build a disposable IDE copy under reports/demo-*/, while preflight warns automatically.',
    },
    snippet: `# .env (gitignored)
WEAPP_DEMO_APPID=wx1234567890abcdef

DEMO_DIR="$(pnpm --silent demo:prepare)"
WEAPP_PROJECT_PATH="$DEMO_DIR" pnpm test:simulator --mode launch`,
  },
  {
    id: 'multiroot',
    tag: { zh: '节点读取', en: 'DOM / WXML' },
    title: {
      zh: 'Taro 与新版 DevTools 中 page 选择器返回 null',
      en: 'page selector returns null in DevTools & Taro',
    },
    symptom: {
      zh: '使用 page.$("page") 读取整页文本时直接拿到 null；存在底部固定栏或浮层 Portal 的多根节点页面也容易漏读文本。',
      en: 'Calling page.$("page") returns null across several DevTools builds and Taro pages; sibling portal roots can also escape single-root queries.',
    },
    rootCause: {
      zh: '不同版本微信基础库和跨框架编译产物暴露的顶层宿主节点不一致，并非总是标准的 page 元素。',
      en: 'WeChat base libraries and Taro compiled views do not uniformly expose a single queryable page element.',
    },
    solution: {
      zh: '适配器按 ["page", "body", "*"] 顺序探测根节点；并在文档与 inspect 工具中引导多根节点/浮层页面改用精确选择器的 count 断言。',
      en: 'The adapter probes ["page", "body", "*"] sequentially without N+1 IPC storms, and guides multi-root/modal checks to targeted count assertions.',
    },
    snippet: `// 浮层或底部固定栏优先用精确节点断言
{ kind: 'contains', text: '课程详情' },
{ kind: 'count', target: { selector: '.modal-title', text: '岗位职责' }, equals: 1 }`,
  },
  {
    id: 'showmodal',
    tag: { zh: '原生弹窗', en: 'Native Dialogs' },
    title: {
      zh: 'wx.showModal 原生确认弹窗无法用 WXML 点击',
      en: 'Native wx.showModal cannot be tapped via WXML',
    },
    symptom: {
      zh: '点击「退出登录」「删除」「确认提交」后弹出微信原生对话框，WXML 树里完全没有确认按钮，用例卡死直到超时。',
      en: 'Logout, delete, and confirm buttons spawn native WeChat modals outside the WXML tree, deadlocking selector-only scripts.',
    },
    rootCause: {
      zh: '微信原生模态框由客户端宿主绘制，不属于小程序渲染层节点，必须通过自动化协议的 mockWxMethod 拦截。',
      en: 'Native modals are rendered by the WeChat client shell, not the WXML layer, and require mockWxMethod interception.',
    },
    solution: {
      zh: '内置声明式 mockWx / restoreWx 步骤；适配器自动登记所有活跃 mock，withSession 退出时无条件先执行 restoreAllWx() 再 disconnect()，绝不污染开发者工具状态。',
      en: 'Declarative mockWx / restoreWx steps tracked per session. withSession guarantees restoreAllWx() runs before disconnect() on every exit path.',
    },
    snippet: `{ kind: 'mockWx', method: 'showModal', result: { confirm: true, cancel: false } },
{ kind: 'tap', target: { selector: 'text', text: '退出登录' } },
{ kind: 'route', path: '/pages/login/index' }`,
  },
  {
    id: 'ambiguous',
    tag: { zh: '动态列表', en: 'Dynamic Lists' },
    title: {
      zh: '动态卡片与无 ID 表单触发多元素歧义',
      en: 'Dynamic cards & ID-less forms collide',
    },
    symptom: {
      zh: '业务列表存在多张「去完成」卡片，或登录页的两个 Tailwind <input> 没有唯一 id，盲点第一个会埋下隐患，一刀切报错又写不了真实业务。',
      en: 'Real lists repeat "Continue" buttons and framework login forms ship two ID-less <input> nodes. Blind index-0 clicks are fragile, yet strict uniqueness blocks real flows.',
    },
    rootCause: {
      zh: '业务数据和原子类 CSS 决定了并非每个节点都有静态 ID；默认必须防误点，但需要有显式、可审计的选择机制。',
      en: 'Dynamic backend data and utility-class layouts cannot guarantee unique IDs on every list item or form input.',
    },
    solution: {
      zh: '默认保持严格唯一检查并在失败报告返回 matchedCount + observedPath；同时提供显式 opt-in 的 nth（0-based）、match: "includes" 与 count(min / max) 范围断言。',
      en: 'Strict unique match remains the default (reporting matchedCount & observedPath on collision), paired with explicit opt-in nth, match: "includes", and count(min/max).',
    },
    snippet: `{ kind: 'input', target: { selector: 'input', nth: 0 }, env: 'WEAPP_TEST_ACCOUNT' },
{ kind: 'input', target: { selector: 'input', nth: 1 }, env: 'WEAPP_TEST_PASSWORD' },
{ kind: 'count', target: { selector: 'button', text: '去完成', match: 'includes' }, min: 1 }`,
  },
  {
    id: 'relaunch-delay',
    tag: { zh: '路由时序', en: 'Navigation Timing' },
    title: {
      zh: 'navigateBack 后立刻 reLaunch 阻塞近 10 秒',
      en: 'reLaunch right after navigateBack stalls ~10s',
    },
    symptom: {
      zh: '多轮连续回放时，第一轮末尾 back 返回首页后立刻进入第二轮 open(reLaunch)，微信开发者工具偶发 8–10 秒才响应，短超时配置频繁误报失败。',
      en: 'During multi-round replay, calling reLaunch immediately after navigateBack can stall DevTools for 8–10 seconds, tripping aggressive timeouts.',
    },
    rootCause: {
      zh: '开发者工具页面转场动画与页面栈清理存在异步窗口，过早切页会导致协议排队等待。',
      en: 'DevTools page transition teardown queues incoming reLaunch calls until navigation animations settle.',
    },
    solution: {
      zh: '将默认单步预算设为 15000ms，强制每个场景以有意义的断言结尾，并在规范中要求 back 后同时验证 route 与页面核心内容。',
      en: 'Default WEAPP_STEP_MS is calibrated to 15000ms, and scenarios must verify both route and rendered page content after back.',
    },
    snippet: `{ kind: 'back' },
{ kind: 'route', path: '/pages/home/index' },
{ kind: 'count', target: { selector: '#count', text: 'Count 0' }, equals: 1 }`,
  },
  {
    id: 'webview',
    tag: { zh: '能力边界', en: 'Hard Boundaries' },
    title: {
      zh: '<web-view> H5 与系统选图不可伪造通过',
      en: 'Honest boundaries for <web-view> & OS pickers',
    },
    symptom: {
      zh: '在线考试、直播播放承载在 <web-view> H5 内，证件 OCR 走 wx.chooseMedia 系统相册，普通脚本容易只检查路由就谎称「答题/上传已覆盖」。',
      en: 'Embedded <web-view> H5 pages (exams, live streams) and OS wx.chooseMedia pickers cannot be driven via WXML selectors.',
    },
    rootCause: {
      zh: 'miniprogram-automator 只控制微信小程序渲染层，无法穿透内嵌网页 DOM 或操作系统原生相册弹窗。',
      en: 'WeChat automation operates only on the Mini Program WXML runtime, never inside embedded H5 frames or OS dialogs.',
    },
    solution: {
      zh: 'pnpm inspect 自动上报 webViewCount 提醒 AI 与开发者识别 H5 边界；场景只断言路由、查询参数与 web-view 挂载数量，报告诚实区分覆盖边界。',
      en: 'pnpm inspect automatically reports webViewCount so AI agents verify route, query params, and web-view mounting without fabricating H5 coverage.',
    },
    snippet: `{ kind: 'route', path: '/pages/exam/detail', query: { id: '1001210' } },
{ kind: 'count', target: { selector: 'web-view' }, min: 1 }`,
  },
]

export const STEP_PRIMITIVES: readonly StepPrimitive[] = [
  {
    kind: 'open',
    category: 'navigation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'open', url: Route }",
    desc: {
      zh: '调用 wx.reLaunch 重置页面栈（保留本地缓存与登录态）。',
      en: 'Calls reLaunch to reset the page stack while keeping storage & login session.',
    },
    example: "{ kind: 'open', url: '/pages/home/index' }",
  },
  {
    kind: 'push',
    category: 'navigation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'push', url: Route }",
    desc: {
      zh: '调用 wx.navigateTo 压入新页面（仅适用于非 Tab 页面）。',
      en: 'Calls navigateTo to push a non-tab page onto the stack.',
    },
    example: "{ kind: 'push', url: '/pages/detail/index?id=42' }",
  },
  {
    kind: 'tab',
    category: 'navigation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'tab', url: Route }",
    desc: {
      zh: '调用 wx.switchTab 切换底部 Tab，静态校验禁止携带 ? 参数。',
      en: 'Calls switchTab; static validation rejects query strings.',
    },
    example: "{ kind: 'tab', url: '/pages/profile/index' }",
  },
  {
    kind: 'back',
    category: 'navigation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'back' }",
    desc: {
      zh: '调用 wx.navigateBack 返回上一页，建议紧跟 route + 内容断言。',
      en: 'Calls navigateBack; follow with route + rendered content assertions.',
    },
    example: "{ kind: 'back' }",
  },
  {
    kind: 'tap',
    category: 'mutation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'tap', target: Locator }",
    desc: {
      zh: '等待目标就绪后点击一次。省略 nth 时多命中立即报 AmbiguousTarget。',
      en: 'Waits for target then taps once. Ambiguous (>1) fails unless nth is explicit.',
    },
    example: "{ kind: 'tap', target: { selector: '#add', text: 'Add' } }",
  },
  {
    kind: 'input',
    category: 'mutation',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'input', target: Locator, value: string | env: string }",
    desc: {
      zh: '填写或清空输入框；env 模式从本地 .env 注入凭据，绝不写入日志或报告。',
      en: 'Types or clears input; env mode injects secrets from .env without leaking to reports.',
    },
    example: "{ kind: 'input', target: { selector: 'input', nth: 1 }, env: 'WEAPP_TEST_PASSWORD' }",
  },
  {
    kind: 'mockWx',
    category: 'wechat',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'mockWx', method: string, result: unknown }",
    desc: {
      zh: '拦截原生微信 API（如 showModal）；会话结束自动恢复，仅 DevTools/真机支持。',
      en: 'Stubs native wx.* methods (e.g. showModal); auto-restored on teardown (DevTools/phone only).',
    },
    example: "{ kind: 'mockWx', method: 'showModal', result: { confirm: true, cancel: false } }",
  },
  {
    kind: 'restoreWx',
    category: 'wechat',
    policy: 'single',
    terminal: false,
    signature: "{ kind: 'restoreWx', method: string }",
    desc: {
      zh: '在场景中途显式恢复指定的 wx.* 原生方法。',
      en: 'Explicitly restores a mocked wx.* method mid-scenario.',
    },
    example: "{ kind: 'restoreWx', method: 'showModal' }",
  },
  {
    kind: 'route',
    category: 'assertion',
    policy: 'poll',
    terminal: true,
    signature: "{ kind: 'route', path: Route, query?: Record<string, string> }",
    desc: {
      zh: '轮询直到当前路径精确匹配，且声明的所有 query 字符串值完全一致。',
      en: 'Polls until active route matches exact path and every specified query string value.',
    },
    example: "{ kind: 'route', path: '/pages/detail/index', query: { id: '42' } }",
  },
  {
    kind: 'notRoute',
    category: 'assertion',
    policy: 'poll',
    terminal: true,
    signature: "{ kind: 'notRoute', path: Route }",
    desc: {
      zh: '轮询直到页面离开指定路由（适合登录后跳转或待办卡片跳转）。',
      en: 'Polls until the mini program leaves the specified route (e.g. post-login redirect).',
    },
    example: "{ kind: 'notRoute', path: '/pages/login/index' }",
  },
  {
    kind: 'contains',
    category: 'assertion',
    policy: 'poll',
    terminal: true,
    signature: "{ kind: 'contains', text: string }",
    desc: {
      zh: '按 page -> body -> * 读取渲染文本，归并空白后断言包含子串。',
      en: 'Reads rendered text via page -> body -> * and asserts normalized substring presence.',
    },
    example: "{ kind: 'contains', text: 'Count 2' }",
  },
  {
    kind: 'excludes',
    category: 'assertion',
    policy: 'poll',
    terminal: true,
    signature: "{ kind: 'excludes', text: string }",
    desc: {
      zh: '轮询直到页面存在且不包含指定文本（必须先写正向就绪断言）。',
      en: 'Polls until page exists and text disappears (always pair after a positive ready check).',
    },
    example: "{ kind: 'excludes', text: '加载中' }",
  },
  {
    kind: 'count',
    category: 'assertion',
    policy: 'poll',
    terminal: true,
    signature: "{ kind: 'count', target: Locator, equals?: number, min?: number, max?: number }",
    desc: {
      zh: '断言匹配节点数量等于精确值或落在 [min, max] 区间，支持 match: "includes"。',
      en: 'Asserts selector match count equals an exact integer or falls within [min, max].',
    },
    example: "{ kind: 'count', target: { selector: 'web-view' }, min: 1 }",
  },
]

export const BRANCH_COMMANDS = `# 1. 克隆 autoe2e 公开脚手架作为下游业务仓库基座
git clone -b main https://github.com/open-onion/autoe2e.git my-weapp-e2e
cd my-weapp-e2e
git branch -m main scaffold
git remote rename origin upstream

# 2. 创建私有业务分支，并显式阻断误推送到公开仓库
git checkout -b main scaffold
git config branch.main.pushRemote DO_NOT_PUSH_BUSINESS_BRANCH_TO_PUBLIC

# 3. 通用修复先在 scaffold 提交，再单向合入业务分支（绝不反向合并）
git checkout scaffold && git pull upstream main
git checkout main && git merge scaffold`
