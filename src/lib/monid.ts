import type { ToolTraceItem } from "@/components/genui/ToolTraceBar";
import { resolveDatasetForQuery, type PresetDataset } from "./datasets";
import type { Locale } from "./i18n";

export interface MonidResearchResult {
  mode: "live" | "demo";
  calls: ToolTraceItem[];
  contextSummary: string;
  dataset: PresetDataset;
}

interface MonidSearchHit {
  title?: string;
  url?: string;
  snippet?: string;
  content?: string;
}

interface MonidRunResponse {
  status?: string;
  reason?: string;
  providerResponse?: {
    httpStatus?: number;
  };
  output?: {
    results?: MonidSearchHit[];
    data?: MonidSearchHit[];
    answer?: string | null;
  };
  results?: MonidSearchHit[];
  data?: MonidSearchHit[];
  answer?: string | null;
}

async function callMonidEndpoint(
  baseUrl: string,
  apiKey: string,
  toolName: string,
  query: string,
  source: string,
): Promise<{ trace: ToolTraceItem; summary: string }> {
  const started = performance.now();
  try {
    const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        provider: "tavily",
        endpoint: "/search",
        input: {
          body: {
            query,
            max_results: 4,
            search_depth: "fast",
            include_answer: true,
          },
        },
      }),
      signal: AbortSignal.timeout(18000),
    });

    const latencyMs = Math.max(1, Math.round(performance.now() - started));

    if (!res.ok) {
      return {
        trace: {
          tool: toolName,
          query,
          latencyMs,
          status: "error",
          source: `HTTP ${res.status}`,
        },
        summary: "",
      };
    }

    const data = (await res.json()) as MonidRunResponse;
    const providerStatus = data.providerResponse?.httpStatus ?? 200;
    if (
      (data.status && data.status !== "COMPLETED") ||
      providerStatus >= 400
    ) {
      return {
        trace: {
          tool: toolName,
          query,
          latencyMs,
          status: "error",
          source: data.status !== "COMPLETED" ? data.status ?? "error" : `HTTP ${providerStatus}`,
        },
        summary: "",
      };
    }

    const payload = data.output ?? data;
    const hits = payload.results ?? payload.data ?? [];
    const text =
      payload.answer ||
      hits
        .slice(0, 3)
        .map((h) => `${h.title ?? ""}: ${h.snippet ?? h.content ?? ""}`.trim())
        .filter(Boolean)
        .join(" | ");

    return {
      trace: {
        tool: toolName,
        query,
        latencyMs,
        status: "completed",
        source,
      },
      summary: text,
    };
  } catch {
    const latencyMs = Math.max(1, Math.round(performance.now() - started));
    return {
      trace: {
        tool: toolName,
        query,
        latencyMs,
        status: "error",
        source: "timeout",
      },
      summary: "",
    };
  }
}

/**
 * Runs Monid tool lookups for a query (or contender drill-down).
 * Automatically falls back to realistic mock tool traces + curated live-like dataset
 * when MONID_API_KEY is not configured or live endpoints are unreachable.
 */
export async function runMonidResearch(
  query: string,
  drillDownTarget?: string,
  locale: Locale = "en",
): Promise<MonidResearchResult> {
  const dataset = resolveDatasetForQuery(query, locale);
  const apiKey = process.env.MONID_API_KEY?.trim();
  const baseUrl = process.env.MONID_BASE_URL?.trim() || "https://api.monid.ai/v1";

  if (!apiKey) {
    const mockCalls: ToolTraceItem[] = drillDownTarget
      ? [
          {
            tool: "monid.docs.architecture",
            query:
              locale === "zh"
                ? `${drillDownTarget} 生产架构最佳实践与避坑指南`
                : `${drillDownTarget} production best practices & gotchas`,
            latencyMs: 126,
            status: "cached",
            source: "docs-index",
          },
          {
            tool: "monid.github.releases",
            query:
              locale === "zh"
                ? `${drillDownTarget} 最新基准测试与 SDK 接入配置`
                : `${drillDownTarget} recent benchmarks & SDK config`,
            latencyMs: 98,
            status: "cached",
            source: "release-feed",
          },
        ]
      : dataset.mockTraces;

    return {
      mode: "demo",
      calls: mockCalls,
      contextSummary: JSON.stringify({
        source: "curated-fallback",
        locale,
        title: dataset.title,
        verdict: dataset.verdict,
        matrix: dataset.matrix,
        cost: dataset.cost,
      }),
      dataset,
    };
  }

  // Live Monid tool calls in parallel
  const jobs = drillDownTarget
    ? [
        callMonidEndpoint(
          baseUrl,
          apiKey,
          "monid.docs.architecture",
          `${drillDownTarget} architecture strengths gotchas production`,
          "monid-web",
        ),
        callMonidEndpoint(
          baseUrl,
          apiKey,
          "monid.github.releases",
          `${drillDownTarget} github repo latest release SDK setup`,
          "monid-github",
        ),
      ]
    : [
        callMonidEndpoint(
          baseUrl,
          apiKey,
          "monid.search.pricing",
          `${query} pricing cost comparison 2026`,
          "monid-pricing",
        ),
        callMonidEndpoint(
          baseUrl,
          apiKey,
          "monid.benchmarks.query",
          `${query} benchmarks latency throughput`,
          "monid-bench",
        ),
        callMonidEndpoint(
          baseUrl,
          apiKey,
          "monid.github.stats",
          `${query} github ecosystem developer experience`,
          "monid-github",
        ),
      ];

  const settled = await Promise.all(jobs);
  const liveSuccessCount = settled.filter((s) => s.trace.status === "completed").length;

  if (liveSuccessCount === 0) {
    return {
      mode: "demo",
      calls: dataset.mockTraces,
      contextSummary: JSON.stringify({
        source: "curated-fallback-after-error",
        locale,
        title: dataset.title,
        verdict: dataset.verdict,
        matrix: dataset.matrix,
        cost: dataset.cost,
      }),
      dataset,
    };
  }

  const calls = settled.map((s) => s.trace);
  const contextSummary = settled
    .map((s) => `[${s.trace.tool}] ${s.summary}`)
    .filter((line) => line.length > 10)
    .join("\n");

  return {
    mode: "live",
    calls,
    contextSummary,
    dataset,
  };
}
