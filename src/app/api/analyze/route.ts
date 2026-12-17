import librarySpec from "@/generated/spec.json";
import { createOpenAI } from "@ai-sdk/openai";
import { generateSystemPrompt, type LibrarySpec } from "@openuidev/lang-core";
import { streamText } from "ai";

import {
  buildOpenUILangDrillDown,
  buildOpenUILangWorkbench,
} from "@/lib/datasets";
import type { Locale } from "@/lib/i18n";
import { runMonidResearch } from "@/lib/monid";
import { promptOptions } from "@/lib/prompt-options";

export const runtime = "nodejs";

const { promptOptions: _specPromptOptions, ...rawLibrary } = librarySpec;
const library = rawLibrary as unknown as LibrarySpec;

function resolveLlmConfig() {
  const llmApiKey = process.env.LLM_API_KEY?.trim();
  const thesysApiKey = process.env.THESYS_API_KEY?.trim();

  if (llmApiKey) {
    const baseURL =
      process.env.LLM_BASE_URL?.trim() || "https://api.tokenfactory.nebius.com/v1/";
    const model =
      process.env.LLM_MODEL?.trim() || "meta-llama/Meta-Llama-3.1-70B-Instruct";
    const providerLabel = baseURL.includes("nebius")
      ? "Nebius Token Factory"
      : baseURL.includes("thesys")
        ? "OpenUI Gateway"
        : "OpenAI-Compatible LLM";
    return {
      apiKey: llmApiKey,
      baseURL,
      model,
      providerLabel,
      isGateway: baseURL.includes("thesys"),
    };
  }

  if (thesysApiKey) {
    return {
      apiKey: thesysApiKey,
      baseURL: "https://api.thesys.dev/v1",
      model: process.env.LLM_MODEL?.trim() || "openai/gpt-4o-mini-free",
      providerLabel: "OpenUI Gateway",
      isGateway: true,
    };
  }

  return null;
}

export async function GET() {
  const llm = resolveLlmConfig();
  const hasMonidKey = Boolean(process.env.MONID_API_KEY?.trim());
  return Response.json({
    hasLlmKey: Boolean(llm),
    hasMonidKey,
    providerLabel: llm?.providerLabel ?? "Demo Stream",
    model: llm?.model ?? "openui-curated-stream",
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    query?: string;
    drillDownTarget?: string;
    locale?: string;
  };

  const query = typeof body.query === "string" ? body.query.trim() : "";
  const drillDownTarget =
    typeof body.drillDownTarget === "string" ? body.drillDownTarget.trim() : undefined;
  const locale: Locale = body.locale === "zh" ? "zh" : "en";

  if (!query) {
    return Response.json({ error: "query is required" }, { status: 400 });
  }

  // 1. Run Monid tool layer (live if MONID_API_KEY is set, curated fallback otherwise)
  const research = await runMonidResearch(query, drillDownTarget, locale);
  const llmConfig = resolveLlmConfig();

  // 2. If an LLM key is configured, stream OpenUI Lang from the model
  if (llmConfig) {
    try {
      const openai = createOpenAI({
        baseURL: llmConfig.baseURL,
        apiKey: llmConfig.apiKey,
      });

      const languageInstruction =
        locale === "zh"
          ? "Respond with all natural-language UI strings in concise Simplified Chinese (keep technical proper nouns like model names, library names, and units in English)."
          : "Respond with all natural-language UI strings in crisp, concise English.";

      const baseSystemPrompt = generateSystemPrompt({
        cloud: llmConfig.isGateway,
        library,
        promptOptions,
      });

      const systemPrompt = `${baseSystemPrompt}\n\n# Output Language\n${languageInstruction}`;

      const userPrompt = drillDownTarget
        ? [
            `Original comparison query: "${query}"`,
            `User clicked to drill down into contender: "${drillDownTarget}"`,
            `Target locale: ${locale}`,
            `Monid Tool Mode: ${research.mode}`,
            `Monid Tool Calls JSON: ${JSON.stringify(research.calls)}`,
            `Monid Research Findings:\n${research.contextSummary}`,
            `Respond ONLY in valid OpenUI Lang with root = Workbench(..., [trace, detail], ...) using ToolTraceBar and DrillDownPanel.`,
          ].join("\n\n")
        : [
            `User comparison query: "${query}"`,
            `Target locale: ${locale}`,
            `Monid Tool Mode: ${research.mode}`,
            `Monid Tool Calls JSON: ${JSON.stringify(research.calls)}`,
            `Monid Research Findings:\n${research.contextSummary}`,
            `Respond ONLY in valid OpenUI Lang with root = Workbench(..., [trace, verdict, matrix, chart, cost], ...) using ToolTraceBar, VerdictBanner, ComparisonMatrix, MetricChart, and CostSimulator.`,
          ].join("\n\n");

      const result = streamText({
        model: openai.chat(llmConfig.model),
        system: systemPrompt,
        prompt: userPrompt,
        maxRetries: 0,
        abortSignal: req.signal,
      });

      return new Response(result.textStream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-StackRadar-Mode": research.mode,
          "X-StackRadar-Provider": llmConfig.providerLabel,
          "X-StackRadar-Locale": locale,
        },
      });
    } catch (err) {
      console.error("LLM streaming failed, falling back to curated OpenUI stream:", err);
    }
  }

  // 3. Graceful Demo Stream Fallback: progressively stream valid OpenUI Lang
  const openUiProgram = drillDownTarget
    ? buildOpenUILangDrillDown(
        research.dataset,
        drillDownTarget,
        research.mode,
        research.calls,
        locale,
      )
    : buildOpenUILangWorkbench(research.dataset, research.mode, research.calls);

  const lines = openUiProgram.split("\n");
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (let i = 0; i < lines.length; i++) {
        if (req.signal.aborted) break;
        const line = lines[i] + (i < lines.length - 1 ? "\n" : "");
        const chunkSize = 180;
        for (let offset = 0; offset < line.length; offset += chunkSize) {
          if (req.signal.aborted) break;
          controller.enqueue(encoder.encode(line.slice(offset, offset + chunkSize)));
          await new Promise((r) => setTimeout(r, 16));
        }
        await new Promise((r) => setTimeout(r, 55));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-StackRadar-Mode": research.mode,
      "X-StackRadar-Provider": "Demo Stream",
      "X-StackRadar-Locale": locale,
    },
  });
}
