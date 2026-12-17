export type Locale = "en" | "zh";

export const LOCALE_STORAGE_KEY = "stackradar-locale";

export interface Dictionary {
  brandTag: string;
  brandSubtitle: string;
  viewWorkbench: string;
  viewChatWall: string;
  langShow: string;
  langHide: string;
  statusDemoMode: string;
  statusLiveMonid: string;
  statusMockMonid: string;
  commandPlaceholder: string;
  analyzeBtn: string;
  streamingBtn: string;
  presetsLabel: string;
  heroBadgeLeft: string;
  heroBadgeRight: string;
  heroTitle: string;
  heroSubtitle: string;
  launchWorkbench: string;
  errorPrefix: string;
  langStreamTitle: string;
  langChars: string;
  langStreaming: string;
  langComplete: string;
  langWaiting: string;
  chatWallBadge: string;
  chatWallHeading: string;
  chatWallDesc: string;
  backToWorkbench: string;
  chatRoleUser: string;
  chatRoleAi: string;
  followUpBadge: string;
  drillingInto: string;
  streamingSuffix: string;
  closeDeepDive: string;
  workbenchBadge: string;
  // ToolTraceBar
  traceLabel: string;
  traceLiveApi: string;
  traceFallback: string;
  traceCallsUnit: string;
  traceTotalMs: string;
  traceStatusRunning: string;
  traceStatusCompleted: string;
  traceStatusCached: string;
  traceStatusError: string;
  // VerdictBanner
  verdictRecommended: string;
  verdictBestFor: string;
  verdictConfidence: string;
  verdictTradeoffs: string;
  verdictContenders: string;
  verdictContendersHint: string;
  verdictDrillCta: string;
  // ComparisonMatrix
  matrixLabel: string;
  matrixHint: string;
  matrixContenderCol: string;
  matrixTopBadge: string;
  // MetricChart
  chartLabel: string;
  chartBar: string;
  chartRadar: string;
  chartRadarMinMetrics: string;
  // CostSimulator
  costLabel: string;
  costWinnerFlipped: string;
  costLowestTco: string;
  costMonthlyScale: string;
  costNewWinner: string;
  costCheapest: string;
  costPerMonth: string;
  // DrillDownPanel
  drillStructuredPrefix: string;
  drillDeepDiveBadge: string;
  drillStrengths: string;
  drillGotchas: string;
  drillChecklist: string;
  drillQuickConfig: string;
  themeDark: string;
  themeLight: string;
  themeSwitchToLight: string;
  themeSwitchToDark: string;
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    brandTag: "OPENUI",
    brandSubtitle: "Generative UI Tech & Model Decision Workbench",
    viewWorkbench: "Decision Workbench",
    viewChatWall: "Chat Wall",
    langShow: "OpenUI Lang",
    langHide: "Hide OpenUI Lang",
    statusDemoMode: "Demo Stream",
    statusLiveMonid: "Live Monid",
    statusMockMonid: "Mock Monid",
    commandPlaceholder:
      "Compare any LLMs, frameworks, or vector DBs... (e.g. Redis vs Valkey vs Dragonfly)",
    analyzeBtn: "Analyze Stack",
    streamingBtn: "Streaming...",
    presetsLabel: "PRESETS",
    heroBadgeLeft: "BURN THE CHAT BUILDATHON",
    heroBadgeRight: "OPENUI + MONID",
    heroTitle: "Stop reading walls of chat text to pick your tech stack.",
    heroSubtitle:
      "One prompt triggers live Monid lookups and streams an interactive OpenUI decision workbench: traceable tool latency, sortable matrices, radar/bar benchmarks, and a real-time TCO cost simulator.",
    launchWorkbench: "Launch Workbench",
    errorPrefix: "Analysis Error:",
    langStreamTitle: "LIVE OPENUI LANG STREAM",
    langChars: "chars",
    langStreaming: "streaming...",
    langComplete: "complete",
    langWaiting: "// Waiting for OpenUI Lang chunks...",
    chatWallBadge: "WHAT WE BURNED",
    chatWallHeading: "Traditional Chat Wall vs. StackRadar Workbench",
    chatWallDesc:
      "Same underlying data — zero column sorting, no best-in-column indicators, no interactive cost slider, and no clickable contender drill-down.",
    backToWorkbench: "Back to Workbench",
    chatRoleUser: "USER PROMPT",
    chatRoleAi: "LEGACY CHATBOT (WALL OF TEXT)",
    followUpBadge: "FOLLOW-UP PANEL",
    drillingInto: "Drilling into",
    streamingSuffix: "(streaming...)",
    closeDeepDive: "Close Deep-Dive",
    workbenchBadge: "OpenUI Decision Workbench",
    traceLabel: "MONID TOOL TRACE",
    traceLiveApi: "Live Monid API",
    traceFallback: "Curated Fallback",
    traceCallsUnit: "calls",
    traceTotalMs: "ms total",
    traceStatusRunning: "LIVE",
    traceStatusCompleted: "OK",
    traceStatusCached: "MOCK",
    traceStatusError: "ERR",
    verdictRecommended: "RECOMMENDED WINNER",
    verdictBestFor: "Best for",
    verdictConfidence: "CONFIDENCE",
    verdictTradeoffs: "KEY TRADE-OFFS",
    verdictContenders: "CONTENDERS",
    verdictContendersHint: "Select any contender to inspect architecture & gotchas",
    verdictDrillCta: "Drill down",
    matrixLabel: "COMPARISON MATRIX",
    matrixHint: "Click any column to sort · Best-in-column highlighted",
    matrixContenderCol: "Contender",
    matrixTopBadge: "TOP",
    chartLabel: "BENCHMARK SCORES (0–100)",
    chartBar: "Bar",
    chartRadar: "Radar",
    chartRadarMinMetrics: "Radar view requires at least 3 metrics.",
    costLabel: "INTERACTIVE COST SIMULATOR",
    costWinnerFlipped: "Winner flipped to",
    costLowestTco: "Lowest TCO",
    costMonthlyScale: "Monthly Scale",
    costNewWinner: "NEW WINNER",
    costCheapest: "CHEAPEST",
    costPerMonth: "/mo",
    drillStructuredPrefix: "STRUCTURED DRILL-DOWN",
    drillDeepDiveBadge: "Deep Dive",
    drillStrengths: "STRENGTHS",
    drillGotchas: "WATCH-OUTS & GOTCHAS",
    drillChecklist: "PRODUCTION READINESS CHECKLIST",
    drillQuickConfig: "QUICK-START CONFIG",
    themeDark: "Dark",
    themeLight: "Light",
    themeSwitchToLight: "Switch to Light mode",
    themeSwitchToDark: "Switch to Dark mode",
  },
  zh: {
    brandTag: "OPENUI",
    brandSubtitle: "生成式 UI 技术栈与模型决策工作台",
    viewWorkbench: "决策工作台",
    viewChatWall: "传统对话墙",
    langShow: "OpenUI 源码",
    langHide: "隐藏源码",
    statusDemoMode: "演示流模式",
    statusLiveMonid: "实时 Monid",
    statusMockMonid: "模拟 Monid",
    commandPlaceholder:
      "输入任意模型、框架或向量库对比...（例如：Redis vs Valkey vs Dragonfly）",
    analyzeBtn: "开始分析",
    streamingBtn: "流式生成中...",
    presetsLabel: "快捷预设",
    heroBadgeLeft: "BURN THE CHAT 编程马拉松",
    heroBadgeRight: "OPENUI + MONID",
    heroTitle: "告别冗长对话墙，用精密工作台做出技术选型决策。",
    heroSubtitle:
      "一条指令即可触发 Monid 工具检索，并流式渲染交互式 OpenUI 决策面板：工具调用耗时追踪、可排序对比矩阵、柱状/雷达基准图与实时 TCO 成本模拟器。",
    launchWorkbench: "启动工作台",
    errorPrefix: "分析出错：",
    langStreamTitle: "实时 OPENUI LANG 数据流",
    langChars: "字符",
    langStreaming: "流式接收中...",
    langComplete: "已完成",
    langWaiting: "// 正在等待 OpenUI Lang 数据块...",
    chatWallBadge: "被淘汰的形态",
    chatWallHeading: "传统聊天气泡墙 vs. StackRadar 决策工作台",
    chatWallDesc:
      "同一份底层数据——传统对话无法按列排序、没有最优值高亮、没有交互式成本滑块，也无法点击候选方案下钻架构细节。",
    backToWorkbench: "返回决策工作台",
    chatRoleUser: "用户提问",
    chatRoleAi: "传统聊天机器人（纯文本墙）",
    followUpBadge: "深度下钻面板",
    drillingInto: "正在深入分析",
    streamingSuffix: "（流式生成中...）",
    closeDeepDive: "关闭下钻",
    workbenchBadge: "OpenUI 决策工作台",
    traceLabel: "MONID 工具调用追踪",
    traceLiveApi: "实时 Monid API",
    traceFallback: "精选回退数据",
    traceCallsUnit: "次调用",
    traceTotalMs: "ms 总耗时",
    traceStatusRunning: "实时",
    traceStatusCompleted: "成功",
    traceStatusCached: "模拟",
    traceStatusError: "错误",
    verdictRecommended: "推荐首选方案",
    verdictBestFor: "最适用场景",
    verdictConfidence: "置信度",
    verdictTradeoffs: "核心权衡与取舍",
    verdictContenders: "候选方案",
    verdictContendersHint: "点击任意候选方案下钻查看架构优势与避坑指南",
    verdictDrillCta: "深度下钻",
    matrixLabel: "多维对比矩阵",
    matrixHint: "点击任意表头排序 · 自动高亮同列最优值",
    matrixContenderCol: "候选方案",
    matrixTopBadge: "首选",
    chartLabel: "基准能力评分 (0–100)",
    chartBar: "柱状图",
    chartRadar: "雷达图",
    chartRadarMinMetrics: "雷达图模式至少需要 3 个维度指标。",
    costLabel: "交互式 TCO 成本模拟器",
    costWinnerFlipped: "成本冠军已翻转为",
    costLowestTco: "最低月度成本",
    costMonthlyScale: "月度调用规模",
    costNewWinner: "新晋最低",
    costCheapest: "成本最优",
    costPerMonth: "/月",
    drillStructuredPrefix: "结构化深度下钻",
    drillDeepDiveBadge: "深度剖析",
    drillStrengths: "核心优势",
    drillGotchas: "风险与避坑提示",
    drillChecklist: "生产就绪检查清单",
    drillQuickConfig: "快速接入配置",
    themeDark: "深色",
    themeLight: "浅色",
    themeSwitchToLight: "切换至浅色模式",
    themeSwitchToDark: "切换至深色模式",
  },
};
