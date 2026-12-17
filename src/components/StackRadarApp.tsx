"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Renderer } from "@openuidev/react-lang";

import { PRESET_DATASETS, resolveDatasetForQuery } from "@/lib/datasets";
import { library } from "@/lib/library";

interface RuntimeStatus {
  hasLlmKey: boolean;
  hasMonidKey: boolean;
  providerLabel: string;
  model: string;
}

export function StackRadarApp() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [openUiStream, setOpenUiStream] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Structured follow-up drill-down state (no chat bubbles!)
  const [drillTarget, setDrillTarget] = useState<string | null>(null);
  const [drillStream, setDrillStream] = useState<string | null>(null);
  const [isDrillStreaming, setIsDrillStreaming] = useState(false);

  // "Burn the Chat" view toggle & OpenUI Lang inspector
  const [viewMode, setViewMode] = useState<"workbench" | "chatwall">("workbench");
  const [showLangSource, setShowLangSource] = useState(false);

  // Runtime mode info from GET /api/analyze
  const [status, setStatus] = useState<RuntimeStatus>({
    hasLlmKey: false,
    hasMonidKey: false,
    providerLabel: "Demo Stream Mode",
    model: "openui-curated-stream",
  });

  const abortRef = useRef<AbortController | null>(null);
  const drillAbortRef = useRef<AbortController | null>(null);
  const drillPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/analyze")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: RuntimeStatus | null) => {
        if (data) setStatus(data);
      })
      .catch(() => {});
  }, []);

  const runAnalysis = useCallback(async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    drillAbortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(trimmed);
    setActiveQuery(trimmed);
    setViewMode("workbench");
    setErrorMsg(null);
    setDrillTarget(null);
    setDrillStream(null);
    setIsDrillStreaming(false);
    setOpenUiStream("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "Analysis failed");
        throw new Error(text || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setOpenUiStream(accumulated);
      }

      accumulated += decoder.decode();
      setOpenUiStream(accumulated);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setErrorMsg((err as Error).message || "Failed to stream OpenUI workbench");
      }
    } finally {
      setIsStreaming(false);
    }
  }, []);

  const runDrillDown = useCallback(
    async (contender: string) => {
      if (!activeQuery) return;

      drillAbortRef.current?.abort();
      const controller = new AbortController();
      drillAbortRef.current = controller;

      setDrillTarget(contender);
      setDrillStream("");
      setIsDrillStreaming(true);

      setTimeout(() => {
        drillPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: activeQuery, drillDownTarget: contender }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Drill-down failed (HTTP ${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setDrillStream(accumulated);
        }

        accumulated += decoder.decode();
        setDrillStream(accumulated);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Drill-down failed");
        }
      } finally {
        setIsDrillStreaming(false);
      }
    },
    [activeQuery],
  );

  const handleRendererAction = useCallback(
    (event: { type?: string; params?: Record<string, unknown> }) => {
      if (event.type === "DrillDown" || event.type === "drill_down") {
        const contender = String(event.params?.contender ?? "").trim();
        if (contender) {
          void runDrillDown(contender);
        }
      }
    },
    [runDrillDown],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(query);
  };

  const activeDataset = activeQuery ? resolveDatasetForQuery(activeQuery) : null;

  return (
    <div className="sr-shell">
      {/* Top Cockpit Navigation Bar */}
      <header className="sr-topbar">
        <div className="sr-topbar-inner">
          <div className="sr-brand">
            <div className="sr-brand-mark" aria-hidden="true">
              <span className="sr-radar-ring" />
              <span className="sr-radar-dot" />
            </div>
            <div>
              <div className="sr-brand-name">
                StackRadar
                <span className="sr-brand-tag">OPENUI</span>
              </div>
              <div className="sr-brand-sub">Generative UI Tech &amp; Model Decision Workbench</div>
            </div>
          </div>

          <div className="sr-topbar-controls">
            {/* Burn the Chat toggle */}
            {openUiStream !== null && (
              <div className="sr-burn-toggle" role="tablist" aria-label="Burn the Chat view toggle">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "workbench"}
                  onClick={() => setViewMode("workbench")}
                  className={`sr-burn-btn ${viewMode === "workbench" ? "sr-burn-btn-active" : ""}`}
                >
                  ⚡ Decision Workbench
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "chatwall"}
                  onClick={() => setViewMode("chatwall")}
                  className={`sr-burn-btn ${viewMode === "chatwall" ? "sr-burn-btn-chat" : ""}`}
                >
                  🔥 Burned Chat Wall
                </button>
              </div>
            )}

            {openUiStream !== null && (
              <button
                type="button"
                onClick={() => setShowLangSource((v) => !v)}
                className={`sr-ghost-btn sr-mono ${showLangSource ? "sr-ghost-btn-active" : ""}`}
              >
                {showLangSource ? "Hide OpenUI Lang" : "</> OpenUI Lang"}
              </button>
            )}

            <div className="sr-status-pill" title={`Model: ${status.model}`}>
              <span
                className={`sr-status-dot ${status.hasLlmKey ? "bg-emerald-400" : "bg-sky-400"}`}
              />
              <span>{status.providerLabel}</span>
              <span className="sr-dot-sep">·</span>
              <span>{status.hasMonidKey ? "Live Monid" : "Mock Monid"}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Command Bar + 3 One-Click Presets */}
      <section className="sr-command-section">
        <div className="sr-container">
          <form onSubmit={handleSubmit} className="sr-command-form">
            <span className="sr-cmd-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Compare any LLMs, frameworks, or vector DBs... (e.g. Redis vs Valkey vs Dragonfly)"
              className="sr-command-input"
              aria-label="Comparison prompt"
            />
            <button
              type="submit"
              disabled={isStreaming || !query.trim()}
              className="sr-analyze-btn"
            >
              {isStreaming ? (
                <>
                  <span className="sr-spinner" /> Streaming UI...
                </>
              ) : (
                "Analyze Stack"
              )}
            </button>
          </form>

          <div className="sr-presets-bar">
            <span className="sr-presets-label">PRESETS</span>
            <div className="sr-presets-list">
              {PRESET_DATASETS.map((preset) => {
                const isActive = activeQuery === preset.prompt;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => void runAnalysis(preset.prompt)}
                    className={`sr-preset-pill ${isActive ? "sr-preset-pill-active" : ""}`}
                  >
                    <span className="sr-preset-cat">{preset.category}</span>
                    <span className="sr-preset-text">{preset.prompt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="sr-main">
        <div className="sr-container">
          {errorMsg && (
            <div className="sr-error-banner" role="alert">
              <strong>Analysis Error:</strong> {errorMsg}
            </div>
          )}

          {/* Optional live OpenUI Lang Inspector */}
          {showLangSource && openUiStream !== null && (
            <div className="sr-lang-drawer">
              <div className="sr-lang-drawer-header">
                <span className="sr-label">LIVE OPENUI LANG STREAM</span>
                <span className="sr-mono sr-hint">
                  {openUiStream.length} chars · {isStreaming ? "streaming..." : "complete"}
                </span>
              </div>
              <pre className="sr-code-block sr-lang-code">
                <code>{openUiStream || "// Waiting for OpenUI Lang chunks..."}</code>
              </pre>
            </div>
          )}

          {/* Empty State Hero */}
          {openUiStream === null ? (
            <div className="sr-hero">
              <div className="sr-hero-badge">
                <span>🔥 BURN THE CHAT BUILDATHON</span>
                <span className="sr-dot-sep">·</span>
                <span>OPENUI + MONID</span>
              </div>
              <h1 className="sr-hero-title">
                Stop reading walls of chat text to pick your tech stack.
              </h1>
              <p className="sr-hero-sub">
                One prompt triggers live Monid lookups and streams an interactive OpenUI decision
                workbench: traceable tool latency, sortable matrices, radar/bar benchmarks, and a
                real-time TCO cost simulator.
              </p>

              <div className="sr-hero-cards">
                {PRESET_DATASETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => void runAnalysis(preset.prompt)}
                    className="sr-hero-card"
                  >
                    <div className="sr-hero-card-top">
                      <span className="sr-pill sr-pill-indigo">{preset.category}</span>
                      <span className="sr-mono sr-hint">0{idx + 1}</span>
                    </div>
                    <h2 className="sr-hero-card-title">{preset.title}</h2>
                    <p className="sr-hero-card-prompt">{preset.prompt}</p>
                    <div className="sr-hero-card-cta">Launch Workbench →</div>
                  </button>
                ))}
              </div>
            </div>
          ) : viewMode === "chatwall" && activeDataset ? (
            /* "Burn the Chat" Legacy Comparison View */
            <div className="sr-chatwall-wrap">
              <div className="sr-chatwall-banner">
                <div>
                  <span className="sr-pill sr-pill-amber">WHAT WE BURNED</span>
                  <h2 className="sr-chatwall-heading">
                    Traditional Chat Bubble Wall vs. StackRadar Workbench
                  </h2>
                  <p className="sr-chatwall-desc">
                    Same underlying data—zero column sorting, no best-in-column pills, no interactive
                    cost slider, and no clickable contender drill-down.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode("workbench")}
                  className="sr-analyze-btn"
                >
                  ← Back to OpenUI Workbench
                </button>
              </div>

              <div className="sr-chat-bubble-user">
                <div className="sr-chat-role">YOU</div>
                <div>{activeQuery}</div>
              </div>
              <div className="sr-chat-bubble-ai">
                <div className="sr-chat-role">LEGACY CHATBOT (WALL OF TEXT)</div>
                <div className="sr-chat-prose">{activeDataset.legacyChatWall}</div>
              </div>
            </div>
          ) : (
            /* Live Streaming OpenUI Generative Workbench */
            <div className="sr-canvas">
              <Renderer
                response={openUiStream}
                library={library}
                isStreaming={isStreaming}
                onAction={handleRendererAction}
              />

              {/* Structured Follow-Up Drill-Down Panel (Zero Chat Bubbles) */}
              {drillTarget && (
                <div ref={drillPanelRef} className="sr-drill-container">
                  <div className="sr-drill-bar">
                    <div className="sr-drill-bar-left">
                      <span className="sr-pill sr-pill-sky">FOLLOW-UP PANEL</span>
                      <span className="sr-drill-bar-title">
                        Drilling into <strong>{drillTarget}</strong>
                        {isDrillStreaming ? " (streaming...)" : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        drillAbortRef.current?.abort();
                        setDrillTarget(null);
                        setDrillStream(null);
                      }}
                      className="sr-ghost-btn"
                    >
                      ✕ Close Deep-Dive
                    </button>
                  </div>

                  <Renderer
                    response={drillStream}
                    library={library}
                    isStreaming={isDrillStreaming}
                    onAction={handleRendererAction}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
