# StackRadar — Generative UI Tech & Model Decision Workbench

> Built for the **OpenUI "Burn The Chat" Buildathon** (Application Track & Best Use of Monid).
> Zero-database, zero-auth Next.js App Router app that replaces walls of Markdown chat text with a live, streaming generative UI decision cockpit.

---

## Why Burn The Chat?

When engineers compare LLM APIs, generative UI frameworks, or vector databases in a traditional chatbot, they get a static wall of text: you can't sort columns, you can't drag a volume slider to see when the cheapest provider flips, and you can't inspect live tool latencies.

**StackRadar** takes a single prompt, runs live lookups via **Monid**, streams compact **OpenUI Lang** from any OpenAI-compatible model (Nebius Token Factory / OpenUI Gateway), and renders 5 custom Zod-typed interactive components progressively in the browser.

---

## Architecture

```mermaid
flowchart LR
    U["Developer Prompt / Preset"] --> API["Next.js /api/analyze"]
    API --> M["Monid Tool Layer (src/lib/monid.ts)"]
    M -->|"MONID_API_KEY set"| MLive["Live Monid Search / Pricing / GitHub"]
    M -->|"No key (Fallback)"| MMock["Curated Live-Like Dataset + Traces"]
    MLive --> LLM["OpenAI-Compatible LLM (Nebius / OpenUI Gateway)"]
    MMock --> LLM
    LLM -->|"Streaming OpenUI Lang"| R["@openuidev/react-lang Renderer"]
    R --> C1["ToolTraceBar"]
    R --> C2["VerdictBanner + DrillDown Action"]
    R --> C3["ComparisonMatrix (Sortable)"]
    R --> C4["MetricChart (Bar / Radar)"]
    R --> C5["CostSimulator (1M–500M Slider)"]
```

---

## Custom OpenUI Component Library

Defined in `src/lib/library.tsx` (Zod 4) and compiled into `src/generated/spec.json` via `npm run generate`:

1. **`ToolTraceBar`** — Displays live/completed Monid tool calls (`tool`, `query`, `latencyMs`, `status` badge).
2. **`VerdictBanner`** — Recommended winner, confidence score ring, 2–3 trade-off bullets, and clickable contender cards that fire a structured `DrillDown` action.
3. **`ComparisonMatrix`** — Sortable head-to-head table with automatic best-in-column highlighting.
4. **`MetricChart`** — Interactive Bar / Radar chart switcher comparing normalized 0–100 scores.
5. **`CostSimulator`** — Client-side monthly volume slider (`1M–500M`) that dynamically recalculates TCO per contender and highlights when the cost winner flips.
6. **`DrillDownPanel`** — Follow-up structured deep-dive panel (strengths, gotchas, production checklist, config snippet) triggered by clicking any contender—zero chat bubbles.

---

## Quick Start (One-Command Local Run)

Works **immediately out of the box** with zero API keys (graceful Demo Stream fallback), or connect Nebius Token Factory / OpenUI Gateway + Monid for live inference:

```bash
npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click any of the 3 presets:
1. *"Compare DeepSeek V4.1 Flash vs GLM-5.3 vs Qwen3.8 for a coding agent"*
2. *"Compare OpenUI vs Vercel AI SDK RSC vs CopilotKit for generative UI"*
3. *"Compare Qdrant vs pgvector vs Turbopuffer for a 10M-vector RAG app"*

---

## Environment Setup (`.env.local`)

Copy `.env.example` to `.env.local` and add your keys when ready for live calls:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `LLM_BASE_URL` | OpenAI-compatible base URL (default: `https://api.tokenfactory.nebius.com/v1/`) |
| `LLM_API_KEY` | API key for Nebius Token Factory or any OpenAI-compatible provider |
| `LLM_MODEL` | Model ID (e.g. `meta-llama/Meta-Llama-3.1-70B-Instruct`) |
| `THESYS_API_KEY` | Optional OpenUI Cloud Gateway key (used if `LLM_API_KEY` is unset) |
| `MONID_API_KEY` | Enables live Monid search/pricing/GitHub lookups (falls back to curated data if unset) |
| `MONID_BASE_URL` | Optional Monid API base URL (default: `https://api.monid.ai/v1`) |

---

## Scripts

```bash
npm run generate   # Regenerate src/generated/spec.json from src/lib/library.ts
npm run typecheck  # TypeScript check
npm run build      # Production Next.js build
npm run dev        # Start local dev server
```
