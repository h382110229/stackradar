import type { MatrixColumn, MatrixRow } from "@/components/genui/ComparisonMatrix";
import type { CostContender } from "@/components/genui/CostSimulator";
import type { DrillDownPanelProps } from "@/components/genui/DrillDownPanel";
import type { MetricSeries } from "@/components/genui/MetricChart";
import type { ToolTraceItem } from "@/components/genui/ToolTraceBar";
import type { ContenderSummary } from "@/components/genui/VerdictBanner";
import type { Locale } from "./i18n";

export interface PresetDataset {
  id: string;
  label: string;
  prompt: string;
  category: string;
  title: string;
  subtitle: string;
  mockTraces: ToolTraceItem[];
  verdict: {
    winner: string;
    tagline: string;
    confidence: number;
    bestFor: string;
    tradeoffs: string[];
    contenders: ContenderSummary[];
  };
  matrix: {
    title: string;
    columns: MatrixColumn[];
    rows: MatrixRow[];
  };
  chart: {
    title: string;
    metrics: string[];
    series: MetricSeries[];
    defaultView: "bar" | "radar";
  };
  cost: {
    title: string;
    unitLabel: string;
    minVolume: number;
    maxVolume: number;
    defaultVolume: number;
    contenders: CostContender[];
  };
  drillDowns: Record<string, DrillDownPanelProps>;
  legacyChatWall: string;
}

const HAWK_GOLD = "#D6AD5C";
const HAWK_TEAL = "#39C7B0";
const HAWK_AMBER = "#F4A259";

const EN_PRESETS: PresetDataset[] = [
  {
    id: "coding-agent-llms",
    label: "Coding Agent LLMs",
    prompt: "Compare DeepSeek V4.1 Flash vs GLM-5.3 vs Qwen3.8 for a coding agent",
    category: "LLM APIs",
    title: "Coding Agent Model Decision",
    subtitle: "SWE-bench accuracy, TTFT latency, tool-calling reliability & token TCO",
    mockTraces: [
      {
        tool: "monid.search.pricing",
        query: "DeepSeek V4.1 Flash vs GLM-5.3 vs Qwen3.8 API pricing per 1M tokens",
        latencyMs: 138,
        status: "cached",
        source: "pricing-index",
      },
      {
        tool: "monid.benchmarks.query",
        query: "SWE-bench Verified & Aider Polyglot coding agent leaderboard",
        latencyMs: 194,
        status: "cached",
        source: "eval-harness",
      },
      {
        tool: "monid.latency.probe",
        query: "p50/p95 TTFT & tokens/sec on Nebius Token Factory endpoints",
        latencyMs: 112,
        status: "cached",
        source: "telemetry",
      },
    ],
    verdict: {
      winner: "DeepSeek V4.1 Flash",
      tagline:
        "Fastest agent loop iteration with sub-320ms TTFT and 60% lower token burn at high scale — ideal for multi-turn repo edits.",
      confidence: 92,
      bestFor: "High-frequency autonomous coding agents",
      tradeoffs: [
        "Qwen3.8 edges out DeepSeek by +1.2% on SWE-bench Verified and offers a 256K context window, but costs 2.5x more per million tokens.",
        "GLM-5.3 has the lowest JSON tool-call failure rate (0.4%) for strict enterprise schemas, with slower streaming speed.",
        "Under 40M tokens/mo, GLM-5.3's zero-base-fee tier is cheapest; above 98M tokens/mo, DeepSeek V4.1 Flash dominates TCO.",
      ],
      contenders: [
        { name: "DeepSeek V4.1 Flash", role: "Speed + TCO Leader", score: 93, badge: "Best Overall" },
        { name: "GLM-5.3", role: "Tool-Use Specialist", score: 88, badge: "0.4% Tool Err" },
        { name: "Qwen3.8", role: "Long-Context Heavyweight", score: 91, badge: "256K Window" },
      ],
    },
    matrix: {
      title: "Head-to-Head Coding Agent Matrix",
      columns: [
        { key: "swe", label: "SWE-bench", unit: "%", higherIsBetter: true },
        { key: "blended", label: "Blended Cost", unit: "$/1M", higherIsBetter: false },
        { key: "ttft", label: "TTFT", unit: "ms", higherIsBetter: false },
        { key: "tps", label: "Speed", unit: "tok/s", higherIsBetter: true },
        { key: "context", label: "Context", unit: "K", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "DeepSeek V4.1 Flash",
          tagline: "Ultra-fast sparse MoE coding model",
          values: { swe: "71.4%", blended: "$0.42", ttft: "310ms", tps: "148", context: "128K" },
          numericValues: { swe: 71.4, blended: 0.42, ttft: 310, tps: 148, context: 128 },
        },
        {
          contender: "GLM-5.3",
          tagline: "Deterministic structured tool-calling",
          values: { swe: "69.8%", blended: "$0.78", ttft: "440ms", tps: "96", context: "128K" },
          numericValues: { swe: 69.8, blended: 0.78, ttft: 440, tps: 96, context: 128 },
        },
        {
          contender: "Qwen3.8",
          tagline: "Deep multi-file refactor reasoning",
          values: { swe: "72.6%", blended: "$1.05", ttft: "520ms", tps: "84", context: "256K" },
          numericValues: { swe: 72.6, blended: 1.05, ttft: 520, tps: 84, context: 256 },
        },
      ],
    },
    chart: {
      title: "Capability, Speed & Cost Index",
      metrics: ["Coding Accuracy", "Speed / TTFT", "Cost Efficiency", "Tool Calling", "Context Depth"],
      series: [
        { name: "DeepSeek V4.1 Flash", color: HAWK_GOLD, values: [92, 96, 97, 89, 84] },
        { name: "GLM-5.3", color: HAWK_TEAL, values: [87, 82, 81, 96, 84] },
        { name: "Qwen3.8", color: HAWK_AMBER, values: [95, 76, 70, 91, 98] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: "Monthly Coding Agent Token TCO",
      unitLabel: "M tokens / mo",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 20,
      contenders: [
        {
          name: "DeepSeek V4.1 Flash",
          baseMonthlyCost: 35,
          costPerMillionTokens: 0.42,
          note: "$35/mo prefix-cache reservation + $0.42/M blended — flips to #1 above 98M tokens",
        },
        {
          name: "GLM-5.3",
          baseMonthlyCost: 0,
          costPerMillionTokens: 0.78,
          note: "Pay-as-you-go $0 base + $0.78/M blended — cheapest for low-volume teams",
        },
        {
          name: "Qwen3.8",
          baseMonthlyCost: 0,
          costPerMillionTokens: 1.05,
          note: "Pay-as-you-go $0 base + $1.05/M blended — premium for 256K repo context",
        },
      ],
    },
    drillDowns: {
      "DeepSeek V4.1 Flash": {
        contender: "DeepSeek V4.1 Flash",
        category: "LLM APIs",
        summary:
          "Built for tight edit-test-fix loops where latency and prompt-cache hits dominate agent cost. Excels at incremental diff generation and TypeScript/Python/Go tool execution.",
        strengths: [
          "148 tok/s output throughput keeps interactive agent steps feeling instantaneous.",
          "Automatic prefix caching cuts repeated system-prompt & repo-index input cost by up to 75%.",
          "Drop-in OpenAI-compatible Chat Completions API on Nebius Token Factory.",
        ],
        gotchas: [
          "128K context degrades slightly past 95K tokens — prune stale tool logs aggressively.",
          "Requires explicit JSON schema enforcement for deeply nested multi-tool batches.",
        ],
        productionChecklist: [
          "Enable prompt caching on system instructions + tool definitions",
          "Cap agent loop at 12 steps with automatic context compaction",
          "Route >100K-token whole-repo audits to Qwen3.8 as a fallback tier",
        ],
        snippetLabel: "NEBIUS TOKEN FACTORY CONFIG (.env)",
        snippetCode: `LLM_BASE_URL=https://api.tokenfactory.nebius.com/v1/
LLM_MODEL=deepseek-ai/DeepSeek-V4.1-Flash
LLM_API_KEY=your_nebius_key`,
      },
      "GLM-5.3": {
        contender: "GLM-5.3",
        category: "LLM APIs",
        summary:
          "Enterprise-grade agent model tuned heavily for deterministic parallel function calling and strict schema adherence with zero fixed monthly commitment.",
        strengths: [
          "Industry-leading 99.6% first-try valid JSON tool-call rate across complex nested schemas.",
          "Zero base fee makes it the most economical choice under ~90M tokens/month.",
          "Strong bilingual English + Chinese codebase documentation and issue triage.",
        ],
        gotchas: [
          "440ms TTFT feels noticeably slower during rapid 15-turn debugging loops.",
          "Per-token cost scales linearly without deep prefix-cache discounts.",
        ],
        productionChecklist: [
          "Use strict function-calling mode for CI/CD and database migration tools",
          "Set streaming timeouts to 45s for long multi-file patches",
          "Monitor monthly token volume to evaluate DeepSeek migration past 100M/mo",
        ],
        snippetLabel: "OPENAI-COMPATIBLE CLIENT SETUP",
        snippetCode: `const openai = createOpenAI({
  baseURL: process.env.LLM_BASE_URL,
  apiKey: process.env.LLM_API_KEY,
});
const model = openai.chat("zai-org/GLM-5.3");`,
      },
      "Qwen3.8": {
        contender: "Qwen3.8",
        category: "LLM APIs",
        summary:
          "Top-scoring open-weights reasoning model for architectural refactors, cross-repo dependency analysis, and massive 256K-token context ingestion.",
        strengths: [
          "Highest SWE-bench Verified score (72.6%) on multi-file architectural bug fixes.",
          "Native 256K context window holds entire microservices without lossy RAG chunking.",
          "Exceptional self-correction when fed compiler errors and stack traces.",
        ],
        gotchas: [
          "Highest blended token cost ($1.05/1M) — expensive if used for trivial lint/format loops.",
          "520ms TTFT and 84 tok/s can bottleneck interactive IDE autocomplete workflows.",
        ],
        productionChecklist: [
          "Use Qwen3.8 as the 'Architect / Planner' tier paired with Flash for execution",
          "Track reasoning-token budgets with max_tokens guardrails",
          "Enable streaming progress indicators in the UI for long refactors",
        ],
        snippetLabel: "TIERED AGENT ROUTING EXAMPLE",
        snippetCode: `const modelId = task.filesTouched > 8
  ? "Qwen/Qwen3.8-Instruct"
  : "deepseek-ai/DeepSeek-V4.1-Flash";`,
      },
    },
    legacyChatWall: `Sure! Here is a detailed comparison of DeepSeek V4.1 Flash, GLM-5.3, and Qwen3.8 for building a coding agent:

1. DeepSeek V4.1 Flash: DeepSeek V4.1 Flash is generally very fast with a time-to-first-token around 310ms and output speeds around 148 tokens per second. It scores approximately 71.4% on SWE-bench Verified and costs roughly $0.42 per million blended tokens, though dedicated cache tiers may add a small monthly base fee around $35. It has a 128K context window.

2. GLM-5.3: GLM-5.3 is known for reliable function calling with a very low tool error rate (around 0.4%). It scores around 69.8% on SWE-bench Verified, costs roughly $0.78 per million blended tokens with no base fee, has a 440ms TTFT, 96 tokens/sec speed, and a 128K context window.

3. Qwen3.8: Qwen3.8 leads in raw coding accuracy at 72.6% on SWE-bench Verified and supports a 256K context window, which is helpful for large repositories. However, it is slower (520ms TTFT, 84 tok/s) and more expensive at $1.05 per million blended tokens.

Conclusion: If you are running a high-volume coding agent, DeepSeek V4.1 Flash is usually the best choice, while GLM-5.3 is good for low volume and strict tool schemas, and Qwen3.8 is best for huge repos. Let me know if you want me to calculate your monthly cost for a specific token volume!`,
  },
  {
    id: "genui-frameworks",
    label: "Generative UI Frameworks",
    prompt: "Compare OpenUI vs Vercel AI SDK RSC vs CopilotKit for generative UI",
    category: "Frontend / AI SDKs",
    title: "Generative UI Framework Decision",
    subtitle: "Streaming token efficiency, schema safety, framework portability & DX",
    mockTraces: [
      {
        tool: "monid.github.stats",
        query: "thesysdev/openui vs vercel/ai vs CopilotKit/CopilotKit stars & releases",
        latencyMs: 164,
        status: "cached",
        source: "github-api",
      },
      {
        tool: "monid.search.docs",
        query: "OpenUI Lang token overhead vs JSON streaming vs React Server Components",
        latencyMs: 149,
        status: "cached",
        source: "docs-crawler",
      },
      {
        tool: "monid.benchmarks.query",
        query: "Generative UI streaming parse latency & bundle size comparison",
        latencyMs: 121,
        status: "cached",
        source: "bundlephobia",
      },
    ],
    verdict: {
      winner: "OpenUI",
      tagline:
        "Purpose-built compact OpenUI Lang cuts UI token output by ~60% vs JSON while streaming Zod-validated React components progressively.",
      confidence: 94,
      bestFor: "Zero-chat-wall interactive generative UI apps",
      tradeoffs: [
        "Vercel AI SDK RSC integrates tightly with Next.js App Router, but ties UI generation to React Server Components and higher JSON tool-call overhead.",
        "CopilotKit excels at embedding an AI copilot sidebar inside an existing SaaS app with shared client state, rather than replacing chat walls with full-canvas generative UI.",
        "OpenUI works across any OpenAI-compatible model (Nebius, OpenAI, Gateway) and compiles a single Zod library into both runtime renderer and LLM system prompt.",
      ],
      contenders: [
        { name: "OpenUI", role: "Compact GenUI Language", score: 95, badge: "Best Overall" },
        { name: "Vercel AI SDK RSC", role: "Next.js Native Streaming", score: 84, badge: "RSC Native" },
        { name: "CopilotKit", role: "In-App SaaS Copilot", score: 87, badge: "Co-Agent UX" },
      ],
    },
    matrix: {
      title: "Generative UI Architecture Matrix",
      columns: [
        { key: "tokens", label: "Token Savings", unit: "%", higherIsBetter: true },
        { key: "bundle", label: "Client Bundle", unit: "KB", higherIsBetter: false },
        { key: "parse", label: "Stream Parse", unit: "ms", higherIsBetter: false },
        { key: "lockin", label: "Portability", unit: "/10", higherIsBetter: true },
        { key: "dx", label: "Schema DX", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "OpenUI",
          tagline: "OpenUI Lang + Zod component library",
          values: { tokens: "62%", bundle: "34 KB", parse: "1.8ms", lockin: "9.5", dx: "9.6" },
          numericValues: { tokens: 62, bundle: 34, parse: 1.8, lockin: 9.5, dx: 9.6 },
        },
        {
          contender: "Vercel AI SDK RSC",
          tagline: "streamUI over Next.js Server Actions",
          values: { tokens: "15%", bundle: "48 KB", parse: "6.4ms", lockin: "6.0", dx: "8.2" },
          numericValues: { tokens: 15, bundle: 48, parse: 6.4, lockin: 6.0, dx: 8.2 },
        },
        {
          contender: "CopilotKit",
          tagline: "In-app copilot hooks & AG-UI protocol",
          values: { tokens: "22%", bundle: "72 KB", parse: "4.2ms", lockin: "8.4", dx: "8.8" },
          numericValues: { tokens: 22, bundle: 72, parse: 4.2, lockin: 8.4, dx: 8.8 },
        },
      ],
    },
    chart: {
      title: "Developer Experience & Runtime Scores",
      metrics: ["Token Efficiency", "Streaming UX", "Type Safety", "Framework Portability", "Enterprise Ecosystem"],
      series: [
        { name: "OpenUI", color: HAWK_GOLD, values: [97, 96, 95, 94, 86] },
        { name: "Vercel AI SDK RSC", color: HAWK_TEAL, values: [72, 84, 88, 62, 92] },
        { name: "CopilotKit", color: HAWK_AMBER, values: [76, 86, 87, 85, 93] },
      ],
      defaultView: "radar",
    },
    cost: {
      title: "Monthly LLM + Platform Cost by UI Volume",
      unitLabel: "M UI tokens / mo",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 40,
      contenders: [
        {
          name: "OpenUI",
          baseMonthlyCost: 0,
          costPerMillionTokens: 0.45,
          note: "Compact OpenUI Lang syntax cuts output tokens ~60% (open-source MIT)",
        },
        {
          name: "Vercel AI SDK RSC",
          baseMonthlyCost: 20,
          costPerMillionTokens: 0.95,
          note: "Pro hosting tier + verbose JSON tool-call payloads per UI render",
        },
        {
          name: "CopilotKit",
          baseMonthlyCost: 49,
          costPerMillionTokens: 0.88,
          note: "Cloud seat/platform tier + standard JSON action payloads",
        },
      ],
    },
    drillDowns: {
      OpenUI: {
        contender: "OpenUI",
        category: "Frontend / AI SDKs",
        summary:
          "Defines a Zod-typed React component library once, compiles it into a minimal system prompt, and streams line-oriented OpenUI Lang directly into a progressive <Renderer />.",
        strengths: [
          "Single source of truth: `openui generate` syncs Zod props to server system prompt.",
          "Line-oriented streaming renders the root workbench immediately before child data finishes.",
          "Model-agnostic: runs on Nebius Token Factory, OpenUI Gateway, OpenAI, or local vLLM.",
        ],
        gotchas: [
          "Positional prop order matters — always keep required props before optional props.",
          "Custom component schemas should stay flat to maximize first-pass LLM accuracy.",
        ],
        productionChecklist: [
          "Run `npm run generate` in prebuild/CI to keep spec.json synced with library.tsx",
          "Attach `onError` handler on `<Renderer />` to log parse/runtime diagnostics",
          "Provide 1–2 canonical OpenUI Lang examples in `promptOptions`",
        ],
        snippetLabel: "OPENUI LIBRARY CONTRACT",
        snippetCode: `export const library = createLibrary({
  id: "stackradar",
  root: "Workbench",
  components: [Workbench, ToolTraceBar, VerdictBanner, ComparisonMatrix, MetricChart, CostSimulator],
});`,
      },
      "Vercel AI SDK RSC": {
        contender: "Vercel AI SDK RSC",
        category: "Frontend / AI SDKs",
        summary:
          "Streams React Server Components directly from server actions using tool definitions. Great if your entire stack is locked to Next.js App Router.",
        strengths: [
          "Zero custom DSL — returns React JSX directly from server tool callbacks.",
          "Native integration with Vercel Edge/Node runtimes and `ai` core package.",
        ],
        gotchas: [
          "AI SDK RSC (`ai/rsc`) is in maintenance/experimental status compared to AI SDK UI.",
          "Hard to persist, replay, or render across mobile (SwiftUI/Compose) or Vue/Svelte.",
        ],
        productionChecklist: [
          "Prefer `ai` v7 `streamText` + client tool rendering over legacy `streamUI`",
          "Add strict Zod validation on every tool payload before rendering JSX",
          "Budget for higher JSON output token volume on complex multi-panel layouts",
        ],
        snippetLabel: "AI SDK STREAMING ROUTE",
        snippetCode: `const result = streamText({
  model: openai.chat(modelId),
  system: systemPrompt,
  messages,
});`,
      },
      CopilotKit: {
        contender: "CopilotKit",
        category: "Frontend / AI SDKs",
        summary:
          "Batteries-included React toolkit for embedding context-aware AI copilots and human-in-the-loop actions into existing enterprise web apps.",
        strengths: [
          "Rich `useCopilotReadable` and `useCopilotAction` hooks sync live app state effortlessly.",
          "Built-in AG-UI protocol support for LangGraph and CrewAI agent backends.",
        ],
        gotchas: [
          "Heavier client bundle (72 KB) if you only need a zero-chat-wall generative canvas.",
          "Default UX patterns lean heavily toward sidebar chat bubbles unless heavily customized.",
        ],
        productionChecklist: [
          "Scope `useCopilotReadable` payloads to avoid bloating context windows",
          "Configure custom action renderers for interactive confirmation cards",
          "Evaluate self-hosted runtime vs Copilot Cloud for data residency",
        ],
        snippetLabel: "COPILOTKIT ACTION HOOK",
        snippetCode: `useCopilotAction({
  name: "compareStack",
  parameters: [{ name: "query", type: "string", required: true }],
  handler: async ({ query }) => runComparison(query),
});`,
      },
    },
    legacyChatWall: `Here is an overview comparing OpenUI, Vercel AI SDK RSC, and CopilotKit for generative UI:

- OpenUI uses a specialized line-oriented syntax called OpenUI Lang paired with Zod-typed React components. It saves roughly 62% on output tokens compared to raw JSON tool calls, has a ~34 KB client bundle, and parses streams in ~1.8ms. It is framework-portable and works with any OpenAI-compatible LLM.

- Vercel AI SDK RSC lets you stream React Server Components directly from Next.js Server Actions. It has a ~48 KB footprint and tight Next.js integration, though it offers less token savings (~15%) and lower cross-framework portability (6/10).

- CopilotKit is designed for in-app SaaS copilots with shared application state and human-in-the-loop actions. It has a larger client bundle (~72 KB) and strong enterprise ecosystem support, though its defaults favor sidebar chat interfaces.

Overall, OpenUI is recommended if you want a compact, streaming, zero-chat-wall generative UI workbench.`,
  },
  {
    id: "vector-db-rag",
    label: "10M-Vector RAG Databases",
    prompt: "Compare Qdrant vs pgvector vs Turbopuffer for a 10M-vector RAG app",
    category: "Vector Databases",
    title: "10M-Vector RAG Storage Decision",
    subtitle: "p95 filtered recall latency, RAM vs object-storage architecture & monthly infra cost",
    mockTraces: [
      {
        tool: "monid.search.pricing",
        query: "Qdrant Cloud vs Postgres pgvectorscale vs Turbopuffer 10M 1536d pricing",
        latencyMs: 152,
        status: "cached",
        source: "cloud-pricing",
      },
      {
        tool: "monid.benchmarks.query",
        query: "ANN-Benchmarks 10M vectors 1536d p95 latency recall@10 filtered search",
        latencyMs: 205,
        status: "cached",
        source: "vector-bench",
      },
      {
        tool: "monid.github.stats",
        query: "qdrant/qdrant vs pgvector/pgvector release cadence & quantization support",
        latencyMs: 118,
        status: "cached",
        source: "github-api",
      },
    ],
    verdict: {
      winner: "Turbopuffer",
      tagline:
        "Object-storage-native architecture slashes 10M-vector storage bills by 70%+ while delivering sub-40ms warm filtered queries.",
      confidence: 89,
      bestFor: "Cost-sensitive multi-tenant 10M+ vector RAG",
      tradeoffs: [
        "Qdrant delivers the lowest tail latency (14ms p95) and richest payload filtering/hybrid search, but requires RAM/NVMe clusters as volume grows.",
        "pgvector (+ pgvectorscale) keeps everything inside your existing Postgres with ACID joins, making it unbeatable if you have <5M vectors and want zero new infra.",
        "At low query volume, Turbopuffer's serverless object-storage pricing is 4x cheaper; at extreme QPS (175M+ queries/mo), dedicated Qdrant NVMe flips to cheaper TCO.",
      ],
      contenders: [
        { name: "Turbopuffer", role: "Object-Storage Serverless", score: 92, badge: "Best TCO" },
        { name: "Qdrant", role: "Low-Latency Rust Engine", score: 91, badge: "14ms p95" },
        { name: "pgvector", role: "Postgres-Native Simplicity", score: 83, badge: "Zero New DB" },
      ],
    },
    matrix: {
      title: "10M-Vector (1536-dim) RAG Matrix",
      columns: [
        { key: "p95", label: "p95 Latency", unit: "ms", higherIsBetter: false },
        { key: "recall", label: "Recall@10", unit: "%", higherIsBetter: true },
        { key: "storage", label: "10M Base Cost", unit: "$/mo", higherIsBetter: false },
        { key: "hybrid", label: "Hybrid Search", unit: "/10", higherIsBetter: true },
        { key: "ops", label: "Ops Simplicity", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "Turbopuffer",
          tagline: "Serverless vectors on S3/GCS + NVMe cache",
          values: { p95: "34ms", recall: "97.2%", storage: "$68", hybrid: "8.8", ops: "9.5" },
          numericValues: { p95: 34, recall: 97.2, storage: 68, hybrid: 8.8, ops: 9.5 },
        },
        {
          contender: "Qdrant",
          tagline: "Rust HNSW + scalar/binary quantization",
          values: { p95: "14ms", recall: "98.6%", storage: "$240", hybrid: "9.7", ops: "8.4" },
          numericValues: { p95: 14, recall: 98.6, storage: 240, hybrid: 9.7, ops: 8.4 },
        },
        {
          contender: "pgvector",
          tagline: "HNSW / DiskANN inside PostgreSQL",
          values: { p95: "58ms", recall: "95.8%", storage: "$185", hybrid: "7.8", ops: "9.2" },
          numericValues: { p95: 58, recall: 95.8, storage: 185, hybrid: 7.8, ops: 9.2 },
        },
      ],
    },
    chart: {
      title: "Latency, Recall & Cost Efficiency",
      metrics: ["Tail Latency", "Recall@10", "Storage TCO", "Filtered Hybrid", "Multi-Tenancy"],
      series: [
        { name: "Turbopuffer", color: HAWK_GOLD, values: [84, 92, 97, 88, 96] },
        { name: "Qdrant", color: HAWK_TEAL, values: [97, 97, 74, 98, 88] },
        { name: "pgvector", color: HAWK_AMBER, values: [72, 86, 80, 78, 76] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: "10M-Vector Monthly Storage + Query TCO",
      unitLabel: "M queries / mo",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 30,
      contenders: [
        {
          name: "Turbopuffer",
          baseMonthlyCost: 68,
          costPerMillionTokens: 1.45,
          note: "$68/mo S3-backed storage + $1.45/M queries — cheapest up to ~175M queries/mo",
        },
        {
          name: "Qdrant",
          baseMonthlyCost: 240,
          costPerMillionTokens: 0.45,
          note: "$240/mo quantized NVMe cluster + low marginal compute — flips to #1 at high QPS",
        },
        {
          name: "pgvector",
          baseMonthlyCost: 185,
          costPerMillionTokens: 1.15,
          note: "$185/mo managed Postgres RAM tier + read-replica scaling at high QPS",
        },
      ],
    },
    drillDowns: {
      Turbopuffer: {
        contender: "Turbopuffer",
        category: "Vector Databases",
        summary:
          "Serverless vector + full-text engine backed directly by object storage (S3/GCS) with automatic NVMe caching for hot tenant namespaces.",
        strengths: [
          "Namespace-per-tenant isolation scales cleanly to 100K+ SaaS customers without cluster sharding.",
          "10M 1536-dim vectors cost ~$68/mo at rest — nearly 4x cheaper than RAM-resident clusters.",
          "Built-in BM25 + vector hybrid search with fast metadata filtering.",
        ],
        gotchas: [
          "Cold-cache namespace queries can spike to 120–180ms before warming NVMe.",
          "Managed cloud service only (no self-hosted open-source binary).",
        ],
        productionChecklist: [
          "Partition namespaces by `org_id` to maximize NVMe cache locality",
          "Batch upserts in chunks of 2,000 vectors for optimal write throughput",
          "Enable BM25 + dense vector reciprocal rank fusion for code/doc RAG",
        ],
        snippetLabel: "TURBOPUFFER QUERY SNIPPET",
        snippetCode: `const results = await tpuf.namespace(\`org_\${orgId}\`).query({
  vector: queryEmbedding,
  top_k: 12,
  filters: ["And", [["status", "Eq", "published"]]],
  include_attributes: ["title", "url"],
});`,
      },
      Qdrant: {
        contender: "Qdrant",
        category: "Vector Databases",
        summary:
          "High-performance Rust vector search engine with scalar/binary quantization, sparse+dense hybrid search, and rock-solid sub-15ms p95 latency.",
        strengths: [
          "Binary quantization cuts RAM usage by up to 32x with <1% recall loss when paired with rescoring.",
          "Best-in-class filtered HNSW planner avoids post-filter recall cliffs.",
          "Self-hostable Apache-2.0 binary or managed Qdrant Cloud.",
        ],
        gotchas: [
          "Higher fixed monthly baseline ($240+/mo for 10M vectors in HA cloud cluster).",
          "Requires capacity planning for RAM/disk ratios as embeddings grow.",
        ],
        productionChecklist: [
          "Enable Scalar (int8) or Binary quantization with `always_ram: true`",
          "Create payload indexes on all high-cardinality tenant filter fields",
          "Use Qdrant's Query API prefetch for sparse (BM42) + dense hybrid reranking",
        ],
        snippetLabel: "QDRANT QUANTIZATION CONFIG",
        snippetCode: `await qdrant.createCollection("docs_10m", {
  vectors: { size: 1536, distance: "Cosine", on_disk: true },
  quantization_config: { scalar: { type: "int8", always_ram: true } },
});`,
      },
      pgvector: {
        contender: "pgvector",
        category: "Vector Databases",
        summary:
          "PostgreSQL extension adding vector similarity search right next to your relational tables, with ACID transactions and zero extra infrastructure.",
        strengths: [
          "Zero sync pipeline: join vectors with ACL permissions and billing tables in one SQL query.",
          "pgvectorscale (StreamingDiskANN) pushes Postgres into the 10M+ vector range.",
          "Familiar backup, monitoring, and connection-pooling ecosystem.",
        ],
        gotchas: [
          "HNSW index build times and VACUUM overhead become heavy past 10M 1536-dim vectors.",
          "Filtered vector queries can fall back to sequential scans if selectivity is low.",
        ],
        productionChecklist: [
          "Use `halfvec(1536)` (float16) to cut index memory footprint in half",
          "Enable `hnsw.iterative_scan = relaxed_order` for strict WHERE filters",
          "Isolate heavy vector workloads onto a dedicated Postgres read replica",
        ],
        snippetLabel: "PGVECTOR HALFVEC INDEX",
        snippetCode: `CREATE INDEX docs_embedding_hnsw_idx
ON documents
USING hnsw ((embedding::halfvec(1536)) halfvec_cosine_ops)
WITH (m = 16, ef_construction = 128);`,
      },
    },
    legacyChatWall: `Comparing Qdrant, pgvector, and Turbopuffer for a 10M-vector RAG application:

1. Turbopuffer stores vectors on object storage (S3/GCS) with NVMe caching, keeping 10M-vector base storage around $68/month with ~34ms p95 warm latency and 97.2% recall@10. It is very cost-effective for multi-tenant RAG at low-to-moderate query volume.

2. Qdrant is written in Rust and achieves the lowest p95 latency (~14ms) and highest recall (98.6%) with strong hybrid search and quantization. A managed 10M-vector cluster starts around $240/month, which becomes more economical at very high QPS (175M+ queries/month).

3. pgvector runs inside PostgreSQL (~58ms p95, ~95.8% recall, ~$185/month on a managed RAM tier). It avoids adding a second database and supports SQL joins, though HNSW index maintenance gets heavier at 10M+ vectors.

Recommendation: Choose Turbopuffer for multi-tenant cost efficiency, Qdrant for ultra-low latency or very high QPS, and pgvector if keeping a single Postgres stack is your top priority.`,
  },
];

const ZH_PRESETS: PresetDataset[] = [
  {
    id: "coding-agent-llms",
    label: "编程 Agent 模型选型",
    prompt: "对比 DeepSeek V4.1 Flash、GLM-5.3 与 Qwen3.8 在编程 Agent 场景下的表现",
    category: "大模型 API",
    title: "编程 Agent 模型选型决策",
    subtitle: "SWE-bench 准确率、TTFT 首字延迟、工具调用稳定性与 Token 综合成本",
    mockTraces: [
      {
        tool: "monid.search.pricing",
        query: "DeepSeek V4.1 Flash vs GLM-5.3 vs Qwen3.8 每百万 Token 定价",
        latencyMs: 138,
        status: "cached",
        source: "pricing-index",
      },
      {
        tool: "monid.benchmarks.query",
        query: "SWE-bench Verified 与 Aider Polyglot 编程 Agent 榜单",
        latencyMs: 194,
        status: "cached",
        source: "eval-harness",
      },
      {
        tool: "monid.latency.probe",
        query: "Nebius Token Factory 节点 p50/p95 TTFT 与吞吐速率探针",
        latencyMs: 112,
        status: "cached",
        source: "telemetry",
      },
    ],
    verdict: {
      winner: "DeepSeek V4.1 Flash",
      tagline:
        "320ms 以内首字响应与高并发下降低 60% 的 Token 消耗，最契合多轮仓库代码修改与自主调试循环。",
      confidence: 92,
      bestFor: "高频自主编程 Agent 与多轮代码修复",
      tradeoffs: [
        "Qwen3.8 在 SWE-bench Verified 上领先 1.2% 并提供 256K 上下文窗口，但单百万 Token 综合成本高出 2.5 倍。",
        "GLM-5.3 拥有最低的 JSON 工具调用失败率（0.4%），适合强 Schema 约束的企业流水线，但流式速度较慢。",
        "月调用低于 40M Token 时，GLM-5.3 零基础月费更省钱；超过 98M Token/月后，DeepSeek V4.1 Flash 全面领先。",
      ],
      contenders: [
        { name: "DeepSeek V4.1 Flash", role: "速度与性价比冠军", score: 93, badge: "综合首选" },
        { name: "GLM-5.3", role: "工具调用专家", score: 88, badge: "0.4% 错误率" },
        { name: "Qwen3.8", role: "超长上下文重型推理", score: 91, badge: "256K 窗口" },
      ],
    },
    matrix: {
      title: "编程 Agent 核心指标对比矩阵",
      columns: [
        { key: "swe", label: "SWE-bench", unit: "%", higherIsBetter: true },
        { key: "blended", label: "综合单价", unit: "$/1M", higherIsBetter: false },
        { key: "ttft", label: "首字延迟", unit: "ms", higherIsBetter: false },
        { key: "tps", label: "输出速度", unit: "tok/s", higherIsBetter: true },
        { key: "context", label: "上下文", unit: "K", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "DeepSeek V4.1 Flash",
          tagline: "极速稀疏 MoE 编程模型",
          values: { swe: "71.4%", blended: "$0.42", ttft: "310ms", tps: "148", context: "128K" },
          numericValues: { swe: 71.4, blended: 0.42, ttft: 310, tps: 148, context: 128 },
        },
        {
          contender: "GLM-5.3",
          tagline: "高确定性结构化工具调用",
          values: { swe: "69.8%", blended: "$0.78", ttft: "440ms", tps: "96", context: "128K" },
          numericValues: { swe: 69.8, blended: 0.78, ttft: 440, tps: 96, context: 128 },
        },
        {
          contender: "Qwen3.8",
          tagline: "跨文件大型重构深度推理",
          values: { swe: "72.6%", blended: "$1.05", ttft: "520ms", tps: "84", context: "256K" },
          numericValues: { swe: 72.6, blended: 1.05, ttft: 520, tps: 84, context: 256 },
        },
      ],
    },
    chart: {
      title: "能力、速度与成本效率指数",
      metrics: ["编码准确率", "速度 / TTFT", "成本效率", "工具调用", "上下文深度"],
      series: [
        { name: "DeepSeek V4.1 Flash", color: HAWK_GOLD, values: [92, 96, 97, 89, 84] },
        { name: "GLM-5.3", color: HAWK_TEAL, values: [87, 82, 81, 96, 84] },
        { name: "Qwen3.8", color: HAWK_AMBER, values: [95, 76, 70, 91, 98] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: "月度编程 Agent Token 综合成本 (TCO)",
      unitLabel: "百万 Token / 月",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 20,
      contenders: [
        {
          name: "DeepSeek V4.1 Flash",
          baseMonthlyCost: 35,
          costPerMillionTokens: 0.42,
          note: "$35/月前缀缓存预留 + $0.42/M 综合单价 — 超过 98M 后反超成为最低成本",
        },
        {
          name: "GLM-5.3",
          baseMonthlyCost: 0,
          costPerMillionTokens: 0.78,
          note: "按量付费 $0 基础费 + $0.78/M — 低调用量团队最划算",
        },
        {
          name: "Qwen3.8",
          baseMonthlyCost: 0,
          costPerMillionTokens: 1.05,
          note: "按量付费 $0 基础费 + $1.05/M — 面向 256K 大型仓库上下文场景",
        },
      ],
    },
    drillDowns: {
      "DeepSeek V4.1 Flash": {
        contender: "DeepSeek V4.1 Flash",
        category: "大模型 API",
        summary:
          "专为高频编辑-测试-修复闭环打造，在低延迟与前缀缓存命中率上优势显著，适合 TypeScript/Python/Go 多轮工具调用。",
        strengths: [
          "148 tok/s 输出吞吐让交互式 Agent 响应近乎即时。",
          "自动前缀缓存可将重复系统提示词与仓库索引输入成本降低最高 75%。",
          "在 Nebius Token Factory 上原生兼容 OpenAI Chat Completions 接口。",
        ],
        gotchas: [
          "超过 95K Token 后注意力略有衰减，需定期裁剪历史工具日志。",
          "深层嵌套的多工具并发批次建议开启显式 JSON Schema 校验。",
        ],
        productionChecklist: [
          "对系统指令与工具定义启用前缀缓存（Prompt Caching）",
          "将单次 Agent 循环上限设为 12 步并配合上下文压缩",
          "超过 100K Token 的整仓审计任务自动路由至 Qwen3.8 兜底",
        ],
        snippetLabel: "NEBIUS TOKEN FACTORY 配置 (.env)",
        snippetCode: `LLM_BASE_URL=https://api.tokenfactory.nebius.com/v1/
LLM_MODEL=deepseek-ai/DeepSeek-V4.1-Flash
LLM_API_KEY=your_nebius_key`,
      },
      "GLM-5.3": {
        contender: "GLM-5.3",
        category: "大模型 API",
        summary:
          "面向企业级 Agent 工作流深度调优，具备极高的并行函数调用确定性与严格 Schema 遵循能力，且零固定月费。",
        strengths: [
          "复杂嵌套 Schema 下首次合法 JSON 工具调用成功率高达 99.6%。",
          "零固定月费设计，在 90M Token/月以内具备最佳经济性。",
          "出色的中英双语代码注释理解与工单分诊能力。",
        ],
        gotchas: [
          "440ms 首字延迟在连续 15 轮快速调试循环中体感偏慢。",
          "缺乏深度前缀缓存折扣，高调用量下成本线性增长。",
        ],
        productionChecklist: [
          "在 CI/CD 与数据库迁移工具上启用严格函数调用模式",
          "多文件长补丁流式超时建议放宽至 45 秒",
          "月度用量接近 100M Token 时评估切换至 DeepSeek V4.1 Flash",
        ],
        snippetLabel: "OPENAI 兼容客户端配置",
        snippetCode: `const openai = createOpenAI({
  baseURL: process.env.LLM_BASE_URL,
  apiKey: process.env.LLM_API_KEY,
});
const model = openai.chat("zai-org/GLM-5.3");`,
      },
      "Qwen3.8": {
        contender: "Qwen3.8",
        category: "大模型 API",
        summary:
          "开源权重阵营中综合编码推理能力领先的旗舰模型，擅长跨文件架构重构、全仓库依赖分析与 256K 超长上下文吞吐。",
        strengths: [
          "SWE-bench Verified 达 72.6%，跨文件复杂缺陷修复准确率第一。",
          "原生 256K 上下文可直接装入整套微服务代码，减少有损切片。",
          "结合编译器报错与堆栈信息时的自我纠错能力极强。",
        ],
        gotchas: [
          "综合单价最高（$1.05/1M），用于琐碎格式化或 Lint 循环会造成浪费。",
          "520ms TTFT 与 84 tok/s 不适合毫秒级实时代码补全场景。",
        ],
        productionChecklist: [
          "采用分级路由：Qwen3.8 担任架构规划师，Flash 负责执行落地",
          "通过 max_tokens 护栏控制长推理链的预算消耗",
          "大型重构任务务必在前端展示流式进度状态",
        ],
        snippetLabel: "分级 Agent 路由示例",
        snippetCode: `const modelId = task.filesTouched > 8
  ? "Qwen/Qwen3.8-Instruct"
  : "deepseek-ai/DeepSeek-V4.1-Flash";`,
      },
    },
    legacyChatWall: `好的，以下是 DeepSeek V4.1 Flash、GLM-5.3 和 Qwen3.8 在编程 Agent 场景下的详细文字对比：

1. DeepSeek V4.1 Flash：速度非常快，首字延迟约 310ms，输出速度约 148 tokens/s，SWE-bench Verified 得分约 71.4%，综合成本约 $0.42/百万 Token（缓存预留档约 $35/月基础费），支持 128K 上下文。

2. GLM-5.3：以工具调用稳定性著称（错误率约 0.4%），SWE-bench 得分约 69.8%，零基础费、单价约 $0.78/百万 Token，首字延迟 440ms，速度 96 tokens/s，上下文 128K。

3. Qwen3.8：编码准确率最高（72.6%）并支持 256K 超长上下文，适合大型代码库重构，但速度较慢（520ms TTFT、84 tok/s）且单价较高（$1.05/百万 Token）。

总结：高频自主编程 Agent 推荐 DeepSeek V4.1 Flash，低调用量强工具调用可选 GLM-5.3，大型仓库重构推荐 Qwen3.8。如果你告诉我每月的 Token 用量，我可以再帮你算一遍价格！`,
  },
  {
    id: "genui-frameworks",
    label: "生成式 UI 框架选型",
    prompt: "对比 OpenUI、Vercel AI SDK RSC 与 CopilotKit 构建生成式 UI 的优劣",
    category: "前端 / AI SDK",
    title: "生成式 UI 框架选型决策",
    subtitle: "流式 Token 压缩率、Schema 类型安全、框架可移植性与开发体验",
    mockTraces: [
      {
        tool: "monid.github.stats",
        query: "thesysdev/openui vs vercel/ai vs CopilotKit 活跃度与版本发布",
        latencyMs: 164,
        status: "cached",
        source: "github-api",
      },
      {
        tool: "monid.search.docs",
        query: "OpenUI Lang Token 开销 vs JSON 流式协议 vs RSC 对比",
        latencyMs: 149,
        status: "cached",
        source: "docs-crawler",
      },
      {
        tool: "monid.benchmarks.query",
        query: "生成式 UI 流式解析延迟与客户端包体积基准测试",
        latencyMs: 121,
        status: "cached",
        source: "bundlephobia",
      },
    ],
    verdict: {
      winner: "OpenUI",
      tagline:
        "专为生成式界面设计的紧凑行级语法 OpenUI Lang，相比 JSON 节省约 60% 输出 Token，同时渐进流式渲染 Zod 校验的 React 组件。",
      confidence: 94,
      bestFor: "彻底替代对话墙的交互式生成式 UI 应用",
      tradeoffs: [
        "Vercel AI SDK RSC 与 Next.js App Router 深度绑定，但依赖 React Server Components 且 JSON 工具调用开销较高。",
        "CopilotKit 擅长在现有 SaaS 应用侧边栏嵌入共享状态的 AI 副驾驶，而非构建全画布决策工作台。",
        "OpenUI 兼容任意 OpenAI 接口模型（Nebius / OpenAI / Gateway），通过单一 Zod 组件库同步生成渲染器与系统提示词。",
      ],
      contenders: [
        { name: "OpenUI", role: "紧凑生成式 UI 语言", score: 95, badge: "综合首选" },
        { name: "Vercel AI SDK RSC", role: "Next.js 原生流式", score: 84, badge: "RSC 原生" },
        { name: "CopilotKit", role: "SaaS 内嵌副驾驶", score: 87, badge: "协作 Agent" },
      ],
    },
    matrix: {
      title: "生成式 UI 架构能力对比矩阵",
      columns: [
        { key: "tokens", label: "Token 节省", unit: "%", higherIsBetter: true },
        { key: "bundle", label: "客户端体积", unit: "KB", higherIsBetter: false },
        { key: "parse", label: "流式解析", unit: "ms", higherIsBetter: false },
        { key: "lockin", label: "可移植性", unit: "/10", higherIsBetter: true },
        { key: "dx", label: "Schema 体验", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "OpenUI",
          tagline: "OpenUI Lang + Zod 组件库契约",
          values: { tokens: "62%", bundle: "34 KB", parse: "1.8ms", lockin: "9.5", dx: "9.6" },
          numericValues: { tokens: 62, bundle: 34, parse: 1.8, lockin: 9.5, dx: 9.6 },
        },
        {
          contender: "Vercel AI SDK RSC",
          tagline: "基于 Next.js Server Actions 的 streamUI",
          values: { tokens: "15%", bundle: "48 KB", parse: "6.4ms", lockin: "6.0", dx: "8.2" },
          numericValues: { tokens: 15, bundle: 48, parse: 6.4, lockin: 6.0, dx: 8.2 },
        },
        {
          contender: "CopilotKit",
          tagline: "应用内副驾驶 Hooks 与 AG-UI 协议",
          values: { tokens: "22%", bundle: "72 KB", parse: "4.2ms", lockin: "8.4", dx: "8.8" },
          numericValues: { tokens: 22, bundle: 72, parse: 4.2, lockin: 8.4, dx: 8.8 },
        },
      ],
    },
    chart: {
      title: "开发体验与运行时表现评分",
      metrics: ["Token 效率", "流式体验", "类型安全", "框架可移植性", "企业生态"],
      series: [
        { name: "OpenUI", color: HAWK_GOLD, values: [97, 96, 95, 94, 86] },
        { name: "Vercel AI SDK RSC", color: HAWK_TEAL, values: [72, 84, 88, 62, 92] },
        { name: "CopilotKit", color: HAWK_AMBER, values: [76, 86, 87, 85, 93] },
      ],
      defaultView: "radar",
    },
    cost: {
      title: "按月度 UI 生成量测算 LLM + 平台成本",
      unitLabel: "百万 UI Token / 月",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 40,
      contenders: [
        {
          name: "OpenUI",
          baseMonthlyCost: 0,
          costPerMillionTokens: 0.45,
          note: "紧凑 OpenUI Lang 语法削减约 60% 输出 Token（MIT 开源）",
        },
        {
          name: "Vercel AI SDK RSC",
          baseMonthlyCost: 20,
          costPerMillionTokens: 0.95,
          note: "Pro 托管档位 + 每次渲染较冗长的 JSON 工具载荷",
        },
        {
          name: "CopilotKit",
          baseMonthlyCost: 49,
          costPerMillionTokens: 0.88,
          note: "云端席位/平台基础费 + 标准 JSON 动作载荷",
        },
      ],
    },
    drillDowns: {
      OpenUI: {
        contender: "OpenUI",
        category: "前端 / AI SDK",
        summary:
          "一次定义 Zod 强类型 React 组件库，自动编译为极简系统提示词，并将行级 OpenUI Lang 直接渐进式流式渲染至 <Renderer />。",
        strengths: [
          "单一真相源：`openui generate` 自动保持前端组件与服务端提示词契约一致。",
          "行级流式解析让根工作台骨架在子数据抵达前即刻呈现。",
          "模型无关：无缝运行于 Nebius Token Factory、OpenUI Gateway、OpenAI 或本地 vLLM。",
        ],
        gotchas: [
          "位置参数顺序敏感——务必将必填 Props 置于可选 Props 之前。",
          "组件 Schema 保持扁平有助于最大化模型一次生成准确率。",
        ],
        productionChecklist: [
          "在 prebuild/CI 中执行 `npm run generate` 同步 spec.json",
          "在 `<Renderer />` 上挂载 `onError` 收集解析与运行时诊断",
          "在 `promptOptions` 中提供 1–2 个标准 OpenUI Lang 示例",
        ],
        snippetLabel: "OPENUI 组件库契约",
        snippetCode: `export const library = createLibrary({
  id: "stackradar",
  root: "Workbench",
  components: [Workbench, ToolTraceBar, VerdictBanner, ComparisonMatrix, MetricChart, CostSimulator],
});`,
      },
      "Vercel AI SDK RSC": {
        contender: "Vercel AI SDK RSC",
        category: "前端 / AI SDK",
        summary:
          "通过 Next.js Server Actions 与工具回调直接流式返回 React Server Components，适合全栈重度绑定 Next.js 的团队。",
        strengths: [
          "无需额外 DSL——服务端工具回调直接返回 React JSX。",
          "与 Vercel Edge/Node 运行时及 `ai` 核心包原生整合。",
        ],
        gotchas: [
          "AI SDK RSC (`ai/rsc`) 相比 AI SDK UI 处于维护/实验状态。",
          "难以持久化回放或跨端渲染至移动端（SwiftUI/Compose）及 Vue/Svelte。",
        ],
        productionChecklist: [
          "优先采用 `ai` v7 `streamText` + 客户端渲染替代旧版 `streamUI`",
          "对所有工具载荷执行严格 Zod 校验后再渲染组件",
          "为复杂多面板布局预留更高的 JSON 输出 Token 预算",
        ],
        snippetLabel: "AI SDK 流式路由",
        snippetCode: `const result = streamText({
  model: openai.chat(modelId),
  system: systemPrompt,
  messages,
});`,
      },
      CopilotKit: {
        contender: "CopilotKit",
        category: "前端 / AI SDK",
        summary:
          "开箱即用的 React 副驾驶套件，主打在既有企业级 Web 应用中嵌入具备上下文感知与人工确认闭环的 AI 侧边栏。",
        strengths: [
          "`useCopilotReadable` 与 `useCopilotAction` 轻松同步应用实时状态。",
          "原生支持 AG-UI 协议，便于对接 LangGraph 与 CrewAI 后端。",
        ],
        gotchas: [
          "若仅需无对话墙的生成式画布，72 KB 客户端包体积相对偏重。",
          "默认交互范式偏重侧边栏气泡对话，彻底去气泡需深度定制。",
        ],
        productionChecklist: [
          "收敛 `useCopilotReadable` 作用域，避免撑爆上下文窗口",
          "为高风险操作配置自定义交互确认卡片",
          "结合数据合规需求评估自托管运行时与 Copilot Cloud",
        ],
        snippetLabel: "COPILOTKIT 动作钩子",
        snippetCode: `useCopilotAction({
  name: "compareStack",
  parameters: [{ name: "query", type: "string", required: true }],
  handler: async ({ query }) => runComparison(query),
});`,
      },
    },
    legacyChatWall: `以下是 OpenUI、Vercel AI SDK RSC 与 CopilotKit 在生成式 UI 场景下的文字对比：

- OpenUI 采用行级语法 OpenUI Lang 搭配 Zod 类型安全的 React 组件库，相比 JSON 工具调用节省约 62% 输出 Token，客户端包约 34 KB，流式解析约 1.8ms，且跨模型、跨框架可移植性极佳。

- Vercel AI SDK RSC 支持通过 Next.js Server Actions 直接流式返回 RSC 组件，包体积约 48 KB，但 Token 节省较少（约 15%）且与 Next.js 强绑定。

- CopilotKit 主打 SaaS 应用内嵌副驾驶，拥有丰富的状态同步 Hook 与企业生态，但客户端体积较大（约 72 KB）且默认偏向侧边栏聊天形态。

综合来看，若目标是构建紧凑、高性能、彻底告别对话墙的生成式 UI 工作台，首选 OpenUI。`,
  },
  {
    id: "vector-db-rag",
    label: "千万级向量 RAG 数据库",
    prompt: "对比 Qdrant、pgvector 与 Turbopuffer 在千万级向量 RAG 应用中的表现",
    category: "向量数据库",
    title: "千万级向量 RAG 存储选型决策",
    subtitle: "p95 过滤召回延迟、内存 vs 对象存储架构与月度基础设施成本",
    mockTraces: [
      {
        tool: "monid.search.pricing",
        query: "Qdrant Cloud vs Postgres pgvectorscale vs Turbopuffer 10M 1536d 定价",
        latencyMs: 152,
        status: "cached",
        source: "cloud-pricing",
      },
      {
        tool: "monid.benchmarks.query",
        query: "ANN-Benchmarks 10M 1536维向量 p95 延迟与过滤召回率",
        latencyMs: 205,
        status: "cached",
        source: "vector-bench",
      },
      {
        tool: "monid.github.stats",
        query: "qdrant/qdrant vs pgvector/pgvector 发布节奏与量化支持",
        latencyMs: 118,
        status: "cached",
        source: "github-api",
      },
    ],
    verdict: {
      winner: "Turbopuffer",
      tagline:
        "对象存储原生架构将千万级向量静态存储账单削减 70% 以上，同时在热命名空间上保持 40ms 以内的过滤检索延迟。",
      confidence: 89,
      bestFor: "成本敏感的多租户千万级向量 RAG",
      tradeoffs: [
        "Qdrant 拥有最低的尾延迟（14ms p95）与最强的混合检索/过滤能力，但随着数据增长需要常驻内存/NVMe 集群。",
        "pgvector（+ pgvectorscale）可将向量直接留在现有 Postgres 中执行 ACID 关联查询，500 万向量以内零新增组件。",
        "中低 QPS 下 Turbopuffer 便宜近 4 倍；当月查询突破 1.75 亿次高并发后，Qdrant 量化 NVMe 集群将反超成为最低成本。",
      ],
      contenders: [
        { name: "Turbopuffer", role: "对象存储 Serverless", score: 92, badge: "成本最优" },
        { name: "Qdrant", role: "低延迟 Rust 引擎", score: 91, badge: "14ms p95" },
        { name: "pgvector", role: "Postgres 原生极简", score: 83, badge: "零新增库" },
      ],
    },
    matrix: {
      title: "千万级向量 (1536维) RAG 对比矩阵",
      columns: [
        { key: "p95", label: "p95 延迟", unit: "ms", higherIsBetter: false },
        { key: "recall", label: "Recall@10", unit: "%", higherIsBetter: true },
        { key: "storage", label: "10M 基础月费", unit: "$/月", higherIsBetter: false },
        { key: "hybrid", label: "混合检索", unit: "/10", higherIsBetter: true },
        { key: "ops", label: "运维极简度", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: "Turbopuffer",
          tagline: "S3/GCS 对象存储 + 自动 NVMe 缓存",
          values: { p95: "34ms", recall: "97.2%", storage: "$68", hybrid: "8.8", ops: "9.5" },
          numericValues: { p95: 34, recall: 97.2, storage: 68, hybrid: 8.8, ops: 9.5 },
        },
        {
          contender: "Qdrant",
          tagline: "Rust HNSW + 标量/二值量化",
          values: { p95: "14ms", recall: "98.6%", storage: "$240", hybrid: "9.7", ops: "8.4" },
          numericValues: { p95: 14, recall: 98.6, storage: 240, hybrid: 9.7, ops: 8.4 },
        },
        {
          contender: "pgvector",
          tagline: "PostgreSQL 内置 HNSW / DiskANN",
          values: { p95: "58ms", recall: "95.8%", storage: "$185", hybrid: "7.8", ops: "9.2" },
          numericValues: { p95: 58, recall: 95.8, storage: 185, hybrid: 7.8, ops: 9.2 },
        },
      ],
    },
    chart: {
      title: "延迟、召回率与成本效率对比",
      metrics: ["尾延迟表现", "Recall@10", "存储性价比", "过滤混合检索", "多租户隔离"],
      series: [
        { name: "Turbopuffer", color: HAWK_GOLD, values: [84, 92, 97, 88, 96] },
        { name: "Qdrant", color: HAWK_TEAL, values: [97, 97, 74, 98, 88] },
        { name: "pgvector", color: HAWK_AMBER, values: [72, 86, 80, 78, 76] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: "千万级向量月度存储 + 查询综合成本 (TCO)",
      unitLabel: "百万次查询 / 月",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 30,
      contenders: [
        {
          name: "Turbopuffer",
          baseMonthlyCost: 68,
          costPerMillionTokens: 1.45,
          note: "$68/月 S3 存储 + $1.45/M 查询 — 月查 1.75 亿次以内最省钱",
        },
        {
          name: "Qdrant",
          baseMonthlyCost: 240,
          costPerMillionTokens: 0.45,
          note: "$240/月量化 NVMe 集群 + 极低边际算力 — 高 QPS 下反超夺冠",
        },
        {
          name: "pgvector",
          baseMonthlyCost: 185,
          costPerMillionTokens: 1.15,
          note: "$185/月托管 Postgres 内存档 + 高 QPS 只读副本扩容",
        },
      ],
    },
    drillDowns: {
      Turbopuffer: {
        contender: "Turbopuffer",
        category: "向量数据库",
        summary:
          "直接构建在对象存储（S3/GCS）之上的 Serverless 向量与全文检索引擎，针对活跃租户命名空间自动挂载 NVMe 缓存。",
        strengths: [
          "按租户划分 Namespace，轻松支撑十万级 SaaS 客户而无需手动分片。",
          "千万级 1536 维向量静态存储仅约 $68/月，较纯内存集群便宜近 4 倍。",
          "原生支持 BM25 + 向量混合检索与高效元数据过滤。",
        ],
        gotchas: [
          "冷缓存命名空间首次查询延迟可能飙升至 120–180ms。",
          "仅提供全托管云服务，无开源自托管二进制包。",
        ],
        productionChecklist: [
          "按 `org_id` 切分命名空间以最大化 NVMe 缓存局部性",
          "按每批 2,000 条向量批量写入以提升吞吐",
          "代码/文档 RAG 场景开启 BM25 + 稠密向量倒数排名融合",
        ],
        snippetLabel: "TURBOPUFFER 检索示例",
        snippetCode: `const results = await tpuf.namespace(\`org_\${orgId}\`).query({
  vector: queryEmbedding,
  top_k: 12,
  filters: ["And", [["status", "Eq", "published"]]],
  include_attributes: ["title", "url"],
});`,
      },
      Qdrant: {
        contender: "Qdrant",
        category: "向量数据库",
        summary:
          "高性能 Rust 向量检索引擎，支持标量/二值量化、稀疏+稠密混合召回与稳如磐石的 15ms 以内 p95 延迟。",
        strengths: [
          "二值量化配合重排可将内存占用压缩最高 32 倍且召回损失 <1%。",
          "业界领先的过滤 HNSW 查询规划器，避免后过滤导致的召回断崖。",
          "支持 Apache-2.0 开源自托管与全托管 Qdrant Cloud。",
        ],
        gotchas: [
          "高可用托管集群固定起步月费较高（千万级向量约 $240+/月）。",
          "需随着向量规模增长提前规划内存与磁盘配比。",
        ],
        productionChecklist: [
          "开启 Scalar (int8) 或二值量化并设置 `always_ram: true`",
          "为高基数租户过滤字段建立 Payload 索引",
          "使用 Query API prefetch 组合 BM42 稀疏与稠密向量重排",
        ],
        snippetLabel: "QDRANT 量化集合配置",
        snippetCode: `await qdrant.createCollection("docs_10m", {
  vectors: { size: 1536, distance: "Cosine", on_disk: true },
  quantization_config: { scalar: { type: "int8", always_ram: true } },
});`,
      },
      pgvector: {
        contender: "pgvector",
        category: "向量数据库",
        summary:
          "PostgreSQL 原生向量检索扩展，可将向量与业务关系表、权限表置于同一数据库内执行 ACID 事务与关联查询。",
        strengths: [
          "零数据同步链路：单条 SQL 即可联查向量、ACL 权限与计费状态。",
          "配合 pgvectorscale (StreamingDiskANN) 可平滑支撑千万级向量。",
          "完全复用现有 Postgres 备份、监控与连接池体系。",
        ],
        gotchas: [
          "超过千万级 1536 维向量后，HNSW 索引构建与 VACUUM 开销显著增大。",
          "低选择度 WHERE 过滤条件可能退化为顺序扫描。",
        ],
        productionChecklist: [
          "采用 `halfvec(1536)` 半精度存储将索引内存占用减半",
          "为严格过滤条件启用 `hnsw.iterative_scan = relaxed_order`",
          "将重型向量检索流量隔离至专用 Postgres 只读副本",
        ],
        snippetLabel: "PGVECTOR HALFVEC 索引",
        snippetCode: `CREATE INDEX docs_embedding_hnsw_idx
ON documents
USING hnsw ((embedding::halfvec(1536)) halfvec_cosine_ops)
WITH (m = 16, ef_construction = 128);`,
      },
    },
    legacyChatWall: `针对千万级向量 RAG 应用，Qdrant、pgvector 与 Turbopuffer 的文字对比如下：

1. Turbopuffer 基于对象存储（S3/GCS）+ NVMe 缓存，千万级向量静态存储约 $68/月，热查询 p95 约 34ms，Recall@10 约 97.2%，非常适合中低并发的多租户 SaaS RAG 场景。

2. Qdrant 由 Rust 编写，p95 延迟最低（约 14ms）且召回率最高（98.6%），支持二值量化与混合检索。托管 10M 集群约 $240/月起步，在极高并发（月查 1.75 亿次以上）下更具成本优势。

3. pgvector 直接运行在 PostgreSQL 内（p95 约 58ms，召回约 95.8%，托管内存档约 $185/月），免去维护独立向量库的负担，但千万级以上索引维护压力较大。

建议：看重多租户存储性价比选 Turbopuffer，追求极致低延迟或超高 QPS 选 Qdrant，希望保持单一 Postgres 架构选 pgvector。`,
  },
];

export const PRESET_DATASETS: PresetDataset[] = EN_PRESETS;

export function getPresetDatasets(locale: Locale = "en"): PresetDataset[] {
  return locale === "zh" ? ZH_PRESETS : EN_PRESETS;
}

/**
 * Matches a user query against one of the 3 curated presets in the requested locale,
 * or synthesizes a realistic custom dataset on the fly for Demo mode.
 */
export function resolveDatasetForQuery(query: string, locale: Locale = "en"): PresetDataset {
  const q = query.toLowerCase();
  const presets = getPresetDatasets(locale);

  if (
    q.includes("deepseek") ||
    q.includes("glm") ||
    q.includes("qwen") ||
    q.includes("coding agent") ||
    q.includes("编程 agent")
  ) {
    return presets[0];
  }

  if (
    q.includes("openui") ||
    q.includes("vercel") ||
    q.includes("copilotkit") ||
    q.includes("generative ui") ||
    q.includes("生成式 ui")
  ) {
    return presets[1];
  }

  if (
    q.includes("qdrant") ||
    q.includes("pgvector") ||
    q.includes("turbopuffer") ||
    q.includes("vector") ||
    q.includes("向量") ||
    q.includes("rag")
  ) {
    return presets[2];
  }

  // Synthesize a structured comparison from "A vs B vs C" patterns
  const cleaned = query
    .replace(/^(compare|对比)\s+/i, "")
    .replace(/\s+(for|在)\s+.*$/i, "")
    .trim();
  const parts = cleaned
    .split(/\s+vs\.?\s+|\s*[,、与和]\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const c1 = parts[0] || (locale === "zh" ? "方案 A" : "Option A");
  const c2 = parts[1] || (locale === "zh" ? "方案 B" : "Option B");
  const c3 = parts[2] || (locale === "zh" ? "方案 C" : "Option C");

  const isZh = locale === "zh";

  return {
    id: "custom",
    label: isZh ? "自定义分析" : "Custom Analysis",
    prompt: query,
    category: isZh ? "技术栈选型" : "Tech Stack",
    title: `${c1} vs ${c2} vs ${c3}`,
    subtitle: isZh
      ? "结构化架构、性能基准与综合成本对比"
      : "Structured architecture, performance & TCO comparison",
    mockTraces: [
      {
        tool: "monid.search.web",
        query: `${c1} vs ${c2} vs ${c3} production benchmarks 2026`,
        latencyMs: 145,
        status: "cached",
        source: "web-index",
      },
      {
        tool: "monid.github.stats",
        query: `${c1} ${c2} ${c3} maintenance velocity & ecosystem`,
        latencyMs: 132,
        status: "cached",
        source: "github-api",
      },
    ],
    verdict: {
      winner: c1,
      tagline: isZh
        ? `${c1} 在尾延迟、生态成熟度与规模化 TCO 之间取得最佳平衡。`
        : `${c1} delivers the strongest balance of latency, ecosystem maturity, and predictable scaling TCO for this workload.`,
      confidence: 86,
      bestFor: isZh ? "追求性能与成本平衡的生产团队" : "Production teams prioritizing speed + TCO",
      tradeoffs: isZh
        ? [
            `${c2} 零基础起步费，适合小型原型快速验证。`,
            `${c3} 提供更深的企业级定制上限，但运维复杂度更高。`,
            `在 .env.local 中配置 LLM_API_KEY + MONID_API_KEY 即可针对 "${query}" 运行实时联网基准分析。`,
          ]
        : [
            `${c2} offers lower zero-commitment entry cost for small prototypes.`,
            `${c3} provides deeper enterprise customization at a higher operational footprint.`,
            `Configure LLM_API_KEY + MONID_API_KEY in .env.local to run live real-time benchmarks for "${query}".`,
          ],
      contenders: [
        { name: c1, role: isZh ? "均衡首选" : "Balanced Leader", score: 91, badge: isZh ? "综合首选" : "Best Overall" },
        { name: c2, role: isZh ? "极速上手" : "Fastest Onboarding", score: 86, badge: isZh ? "低起步费" : "Low Base Cost" },
        { name: c3, role: isZh ? "企业扩展" : "Enterprise Scale", score: 88, badge: isZh ? "高扩展上限" : "High Ceiling" },
      ],
    },
    matrix: {
      title: isZh ? "技术能力对比矩阵" : "Technical Comparison Matrix",
      columns: [
        { key: "perf", label: isZh ? "性能分" : "Perf Score", unit: "/100", higherIsBetter: true },
        { key: "p95", label: isZh ? "p95 延迟" : "p95 Latency", unit: "ms", higherIsBetter: false },
        { key: "tco", label: isZh ? "单位成本" : "Unit Cost", unit: "$/1M", higherIsBetter: false },
        { key: "dx", label: isZh ? "开发体验" : "Dev Experience", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: c1,
          tagline: isZh ? "性能与 TCO 均衡" : "Balanced performance & TCO",
          values: { perf: "92", p95: "28ms", tco: "$0.55", dx: "9.2" },
          numericValues: { perf: 92, p95: 28, tco: 0.55, dx: 9.2 },
        },
        {
          contender: c2,
          tagline: isZh ? "零配置极速开发" : "Zero-config developer speed",
          values: { perf: "85", p95: "44ms", tco: "$0.85", dx: "9.4" },
          numericValues: { perf: 85, p95: 44, tco: 0.85, dx: 9.4 },
        },
        {
          contender: c3,
          tagline: isZh ? "企业级深度调优" : "High-ceiling enterprise tuning",
          values: { perf: "90", p95: "32ms", tco: "$1.10", dx: "8.1" },
          numericValues: { perf: 90, p95: 32, tco: 1.1, dx: 8.1 },
        },
      ],
    },
    chart: {
      title: isZh ? "能力与效率综合评分" : "Capability & Efficiency Scores",
      metrics: isZh
        ? ["吞吐性能", "低延迟", "成本效率", "开发体验", "生态成熟度"]
        : ["Performance", "Latency", "Cost Efficiency", "Developer UX", "Ecosystem"],
      series: [
        { name: c1, color: HAWK_GOLD, values: [92, 91, 93, 92, 89] },
        { name: c2, color: HAWK_TEAL, values: [85, 82, 84, 94, 85] },
        { name: c3, color: HAWK_AMBER, values: [90, 88, 74, 81, 93] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: isZh ? "月度负载成本推演" : "Monthly Workload Cost Projection",
      unitLabel: isZh ? "百万次操作 / 月" : "M ops / mo",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 30,
      contenders: [
        {
          name: c1,
          baseMonthlyCost: 50,
          costPerMillionTokens: 0.55,
          note: isZh ? "$50 基础费 + $0.55/M — 中高规模最优" : "$50 base + $0.55/M — wins at scale",
        },
        {
          name: c2,
          baseMonthlyCost: 0,
          costPerMillionTokens: 0.85,
          note: isZh ? "$0 基础费 + $0.85/M — 低规模最优" : "$0 base + $0.85/M — wins at low scale",
        },
        {
          name: c3,
          baseMonthlyCost: 120,
          costPerMillionTokens: 0.4,
          note: isZh ? "$120 基础费 + $0.40/M — 460M 以上反超" : "$120 base + $0.40/M — wins past 460M",
        },
      ],
    },
    drillDowns: {
      [c1]: {
        contender: c1,
        category: isZh ? "技术栈选型" : "Tech Stack",
        summary: isZh
          ? `${c1} 兼顾可预测的尾延迟、清晰开发流与优异的规模化成本曲线。`
          : `${c1} combines predictable tail latency with a clean developer workflow and strong scaling economics.`,
        strengths: isZh
          ? ["月度操作超过 150M 时拥有最佳性能成本比。", "活跃的开源生态与开箱即用的生产可观测性。"]
          : [
              "Strongest overall performance-to-cost ratio above 150M monthly operations.",
              "Active open-source ecosystem with straightforward production observability.",
            ],
        gotchas: isZh
          ? ["初期存在少量基础月费，起步略高于纯 Serverless 方案。", "配置 MONID_API_KEY + LLM_API_KEY 可启用实时联网深度调研。"]
          : [
              "Small monthly baseline cost makes it slightly pricier than serverless alternatives on day 1.",
              "Add MONID_API_KEY + LLM_API_KEY for live web-verified deep dives.",
            ],
        productionChecklist: isZh
          ? ["使用真实生产载荷尺寸运行基准压测", "上线前配置 p95 延迟与成本异常告警", "保持适配层轻量，便于随时平滑切换"]
          : [
              "Benchmark with representative production payload sizes",
              "Set p95 latency and cost anomaly alerts before launch",
              "Keep adapter layer thin so switching contenders stays trivial",
            ],
      },
    },
    legacyChatWall: isZh
      ? `以下是针对 "${query}" 对比 ${c1}、${c2} 与 ${c3} 的纯文本总结：\n\n${c1} 在性能（92/100）、延迟（28ms）与单价（$0.55/1M）上最为均衡；${c2} 零基础费最易上手（$0.85/1M）；${c3} 适合超大流量（$120 基础费 + $0.40/1M）。\n\n如需按特定月度用量测算成本，请继续回复我。`
      : `Here is a text-based summary comparing ${c1}, ${c2}, and ${c3} for "${query}":\n\n${c1} offers the best balance of performance (92/100), latency (28ms), and unit cost ($0.55/1M). ${c2} is easiest to start with at $0 base fee ($0.85/1M), while ${c3} targets enterprise scale with a $120 base fee and lower marginal cost ($0.40/1M).\n\nLet me know if you would like to compare costs at a specific monthly volume or inspect one option in detail.`,
  };
}

/**
 * Serializes a PresetDataset + Monid trace into a 100% valid OpenUI Lang program.
 */
export function buildOpenUILangWorkbench(
  dataset: PresetDataset,
  mode: "live" | "demo",
  traces: ToolTraceItem[],
): string {
  const j = (v: unknown) => JSON.stringify(v);
  return [
    `root = Workbench(${j(dataset.title)}, [trace, verdict, matrix, chart, cost], ${j(dataset.subtitle)}, ${j(dataset.category)})`,
    `trace = ToolTraceBar(${j(mode)}, ${j(traces)})`,
    `verdict = VerdictBanner(${j(dataset.verdict.winner)}, ${j(dataset.verdict.tagline)}, ${dataset.verdict.confidence}, ${j(dataset.verdict.bestFor)}, ${j(dataset.verdict.tradeoffs)}, ${j(dataset.verdict.contenders)})`,
    `matrix = ComparisonMatrix(${j(dataset.matrix.title)}, ${j(dataset.matrix.columns)}, ${j(dataset.matrix.rows)}, ${j(dataset.verdict.winner)})`,
    `chart = MetricChart(${j(dataset.chart.title)}, ${j(dataset.chart.metrics)}, ${j(dataset.chart.series)}, ${j(dataset.chart.defaultView)})`,
    `cost = CostSimulator(${j(dataset.cost.title)}, ${j(dataset.cost.unitLabel)}, ${j(dataset.cost.contenders)}, ${dataset.cost.minVolume}, ${dataset.cost.maxVolume}, ${dataset.cost.defaultVolume})`,
  ].join("\n");
}

/**
 * Serializes a single-contender drill-down into a valid OpenUI Lang program.
 */
export function buildOpenUILangDrillDown(
  dataset: PresetDataset,
  contenderName: string,
  mode: "live" | "demo",
  traces: ToolTraceItem[],
  locale: Locale = "en",
): string {
  const j = (v: unknown) => JSON.stringify(v);
  const existing =
    dataset.drillDowns[contenderName] ??
    Object.values(dataset.drillDowns).find(
      (d) => d.contender.toLowerCase() === contenderName.toLowerCase(),
    );

  const isZh = locale === "zh";

  const detail: DrillDownPanelProps = existing ?? {
    contender: contenderName,
    category: dataset.category,
    summary: isZh
      ? `针对 "${dataset.title}" 评估中的 ${contenderName} 生成的结构化运维与架构深度档案。`
      : `Deep-dive operational profile for ${contenderName} within the "${dataset.title}" evaluation.`,
    strengths: isZh
      ? [`高度契合 ${dataset.category} 场景且升级路径清晰。`, "SDK 文档完备，生产可观测性良好。"]
      : [
          `Strong architectural fit for ${dataset.category} workloads with clear upgrade path.`,
          "Well-documented SDKs and predictable operational primitives.",
        ],
    gotchas: isZh
      ? ["需结合真实业务载荷验证 p95 尾延迟与阶梯定价。", "配置 MONID_API_KEY + LLM_API_KEY 以拉取实时变更日志。"]
      : [
          "Validate p95 tail latency and pricing tiers against your exact production payload shape.",
          "Connect MONID_API_KEY + LLM_API_KEY to fetch real-time changelog and pricing diffs.",
        ],
    productionChecklist: isZh
      ? ["运行 48 小时影子流量基准对比", "配置成本与延迟护栏告警", "预置回滚与备选供应商切换策略"]
      : [
          "Run a 48-hour shadow traffic benchmark",
          "Configure cost and latency guardrails",
          "Document rollback / fallback provider strategy",
        ],
  };

  const titleSuffix = isZh ? "深度剖析" : "Deep Dive";
  const subtitle = isZh
    ? `结构化架构与生产就绪评估（${dataset.title}）`
    : `Structured architecture & readiness profile (${dataset.title})`;

  return [
    `root = Workbench(${j(`${detail.contender} — ${titleSuffix}`)}, [trace, detail], ${j(subtitle)}, ${j(detail.category)})`,
    `trace = ToolTraceBar(${j(mode)}, ${j(traces)})`,
    `detail = DrillDownPanel(${j(detail.contender)}, ${j(detail.category)}, ${j(detail.summary)}, ${j(detail.strengths)}, ${j(detail.gotchas)}, ${j(detail.productionChecklist)}, ${j(detail.snippetLabel ?? (isZh ? "快速接入配置" : "CONFIGURATION"))}, ${j(detail.snippetCode ?? "")})`,
  ].join("\n");
}
