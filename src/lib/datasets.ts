import type { MatrixColumn, MatrixRow } from "@/components/genui/ComparisonMatrix";
import type { CostContender } from "@/components/genui/CostSimulator";
import type { DrillDownPanelProps } from "@/components/genui/DrillDownPanel";
import type { MetricSeries } from "@/components/genui/MetricChart";
import type { ToolTraceItem } from "@/components/genui/ToolTraceBar";
import type { ContenderSummary } from "@/components/genui/VerdictBanner";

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

export const PRESET_DATASETS: PresetDataset[] = [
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
        "Fastest agent loop iteration with sub-320ms TTFT and 60% lower token burn at high scale—ideal for multi-turn repo edits.",
      confidence: 92,
      bestFor: "High-frequency autonomous coding agents",
      tradeoffs: [
        "Qwen3.8 edges out DeepSeek by +1.2% on SWE-bench Verified and offers a 256K context window, but costs 2.5× more per million tokens.",
        "GLM-5.3 has the lowest JSON tool-call failure rate (0.4%) for strict enterprise schemas, with slower streaming speed.",
        "Under 40M tokens/mo, GLM-5.3's zero-base-fee tier is cheapest; above 85M tokens/mo, DeepSeek V4.1 Flash dominates TCO.",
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
        { name: "DeepSeek V4.1 Flash", color: "#34d399", values: [92, 96, 97, 89, 84] },
        { name: "GLM-5.3", color: "#38bdf8", values: [87, 82, 81, 96, 84] },
        { name: "Qwen3.8", color: "#a78bfa", values: [95, 76, 70, 91, 98] },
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
          "128K context degrades slightly past 95K tokens—prune stale tool logs aggressively.",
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
        { name: "OpenUI", color: "#34d399", values: [97, 96, 95, 94, 86] },
        { name: "Vercel AI SDK RSC", color: "#38bdf8", values: [72, 84, 88, 62, 92] },
        { name: "CopilotKit", color: "#a78bfa", values: [76, 86, 87, 85, 93] },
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
          "Positional prop order matters—always keep required props before optional props.",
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
          "Zero custom DSL—returns React JSX directly from server tool callbacks.",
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
        "At low query volume, Turbopuffer's serverless object-storage pricing is 4× cheaper; at extreme QPS (250M+ queries/mo), dedicated Qdrant NVMe flips to cheaper TCO.",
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
        { name: "Turbopuffer", color: "#34d399", values: [84, 92, 97, 88, 96] },
        { name: "Qdrant", color: "#38bdf8", values: [97, 97, 74, 98, 88] },
        { name: "pgvector", color: "#a78bfa", values: [72, 86, 80, 78, 76] },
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
          "10M 1536-dim vectors cost ~$68/mo at rest—nearly 4× cheaper than RAM-resident clusters.",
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
          "Binary quantization cuts RAM usage by up to 32× with <1% recall loss when paired with rescoring.",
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

/**
 * Matches a user query against one of the 3 curated presets, or synthesizes a
 * realistic custom dataset on the fly so any arbitrary query works in Demo mode.
 */
export function resolveDatasetForQuery(query: string): PresetDataset {
  const q = query.toLowerCase();

  if (
    q.includes("deepseek") ||
    q.includes("glm") ||
    q.includes("qwen") ||
    q.includes("coding agent")
  ) {
    return PRESET_DATASETS[0];
  }

  if (
    q.includes("openui") ||
    q.includes("vercel") ||
    q.includes("copilotkit") ||
    q.includes("generative ui")
  ) {
    return PRESET_DATASETS[1];
  }

  if (
    q.includes("qdrant") ||
    q.includes("pgvector") ||
    q.includes("turbopuffer") ||
    q.includes("vector") ||
    q.includes("rag")
  ) {
    return PRESET_DATASETS[2];
  }

  // Synthesize a structured comparison from "A vs B vs C" patterns
  const cleaned = query.replace(/^compare\s+/i, "").replace(/\s+for\s+.*$/i, "").trim();
  const parts = cleaned
    .split(/\s+vs\.?\s+|\s*,\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const c1 = parts[0] || "Option A";
  const c2 = parts[1] || "Option B";
  const c3 = parts[2] || "Option C";

  return {
    id: "custom",
    label: "Custom Analysis",
    prompt: query,
    category: "Tech Stack",
    title: `${c1} vs ${c2} vs ${c3}`,
    subtitle: "Structured architecture, performance & TCO comparison",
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
      tagline: `${c1} delivers the strongest balance of latency, ecosystem maturity, and predictable scaling TCO for this workload.`,
      confidence: 86,
      bestFor: "Production teams prioritizing speed + TCO",
      tradeoffs: [
        `${c2} offers lower zero-commitment entry cost for small prototypes.`,
        `${c3} provides deeper enterprise customization at a higher operational footprint.`,
        `Configure LLM_API_KEY + MONID_API_KEY in .env to run live real-time benchmarks for "${query}".`,
      ],
      contenders: [
        { name: c1, role: "Balanced Leader", score: 91, badge: "Best Overall" },
        { name: c2, role: "Fastest Onboarding", score: 86, badge: "Low Base Cost" },
        { name: c3, role: "Enterprise Scale", score: 88, badge: "High Ceiling" },
      ],
    },
    matrix: {
      title: "Technical Comparison Matrix",
      columns: [
        { key: "perf", label: "Perf Score", unit: "/100", higherIsBetter: true },
        { key: "p95", label: "p95 Latency", unit: "ms", higherIsBetter: false },
        { key: "tco", label: "Unit Cost", unit: "$/1M", higherIsBetter: false },
        { key: "dx", label: "Dev Experience", unit: "/10", higherIsBetter: true },
      ],
      rows: [
        {
          contender: c1,
          tagline: "Balanced performance & TCO",
          values: { perf: "92", p95: "28ms", tco: "$0.55", dx: "9.2" },
          numericValues: { perf: 92, p95: 28, tco: 0.55, dx: 9.2 },
        },
        {
          contender: c2,
          tagline: "Zero-config developer speed",
          values: { perf: "85", p95: "44ms", tco: "$0.85", dx: "9.4" },
          numericValues: { perf: 85, p95: 44, tco: 0.85, dx: 9.4 },
        },
        {
          contender: c3,
          tagline: "High-ceiling enterprise tuning",
          values: { perf: "90", p95: "32ms", tco: "$1.10", dx: "8.1" },
          numericValues: { perf: 90, p95: 32, tco: 1.1, dx: 8.1 },
        },
      ],
    },
    chart: {
      title: "Capability & Efficiency Scores",
      metrics: ["Performance", "Latency", "Cost Efficiency", "Developer UX", "Ecosystem"],
      series: [
        { name: c1, color: "#34d399", values: [92, 91, 93, 92, 89] },
        { name: c2, color: "#38bdf8", values: [85, 82, 84, 94, 85] },
        { name: c3, color: "#a78bfa", values: [90, 88, 74, 81, 93] },
      ],
      defaultView: "bar",
    },
    cost: {
      title: "Monthly Workload Cost Projection",
      unitLabel: "M ops / mo",
      minVolume: 1,
      maxVolume: 500,
      defaultVolume: 30,
      contenders: [
        { name: c1, baseMonthlyCost: 50, costPerMillionTokens: 0.55, note: "$50 base + $0.55/M — wins at scale" },
        { name: c2, baseMonthlyCost: 0, costPerMillionTokens: 0.85, note: "$0 base + $0.85/M — wins at low scale" },
        { name: c3, baseMonthlyCost: 120, costPerMillionTokens: 0.4, note: "$120 base + $0.40/M — wins past 460M" },
      ],
    },
    drillDowns: {
      [c1]: {
        contender: c1,
        category: "Tech Stack",
        summary: `${c1} combines predictable tail latency with a clean developer workflow and strong scaling economics.`,
        strengths: [
          "Strongest overall performance-to-cost ratio above 150M monthly operations.",
          "Active open-source ecosystem with straightforward production observability.",
        ],
        gotchas: [
          "Small monthly baseline cost makes it slightly pricier than serverless alternatives on day 1.",
          "Add MONID_API_KEY + LLM_API_KEY for live web-verified deep dives.",
        ],
        productionChecklist: [
          "Benchmark with representative production payload sizes",
          "Set p95 latency and cost anomaly alerts before launch",
          "Keep adapter layer thin so switching contenders stays trivial",
        ],
      },
    },
    legacyChatWall: `Here is a text-based summary comparing ${c1}, ${c2}, and ${c3} for "${query}":\n\n${c1} offers the best balance of performance (92/100), latency (28ms), and unit cost ($0.55/1M). ${c2} is easiest to start with at $0 base fee ($0.85/1M), while ${c3} targets enterprise scale with a $120 base fee and lower marginal cost ($0.40/1M).\n\nLet me know if you would like to compare costs at a specific monthly volume or inspect one option in detail.`,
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
): string {
  const j = (v: unknown) => JSON.stringify(v);
  const existing =
    dataset.drillDowns[contenderName] ??
    Object.values(dataset.drillDowns).find(
      (d) => d.contender.toLowerCase() === contenderName.toLowerCase(),
    );

  const detail: DrillDownPanelProps = existing ?? {
    contender: contenderName,
    category: dataset.category,
    summary: `Deep-dive operational profile for ${contenderName} within the "${dataset.title}" evaluation.`,
    strengths: [
      `Strong architectural fit for ${dataset.category} workloads with clear upgrade path.`,
      "Well-documented SDKs and predictable operational primitives.",
    ],
    gotchas: [
      "Validate p95 tail latency and pricing tiers against your exact production payload shape.",
      "Connect MONID_API_KEY + LLM_API_KEY to fetch real-time changelog and pricing diffs.",
    ],
    productionChecklist: [
      "Run a 48-hour shadow traffic benchmark",
      "Configure cost and latency guardrails",
      "Document rollback / fallback provider strategy",
    ],
  };

  return [
    `root = Workbench(${j(`${detail.contender} — Deep Dive`)}, [trace, detail], ${j(`Structured architecture & readiness profile (${dataset.title})`)}, ${j(detail.category)})`,
    `trace = ToolTraceBar(${j(mode)}, ${j(traces)})`,
    `detail = DrillDownPanel(${j(detail.contender)}, ${j(detail.category)}, ${j(detail.summary)}, ${j(detail.strengths)}, ${j(detail.gotchas)}, ${j(detail.productionChecklist)}, ${j(detail.snippetLabel ?? "CONFIGURATION")}, ${j(detail.snippetCode ?? "")})`,
  ].join("\n");
}
