"use client";

import React from "react";
import { useLocale } from "@/lib/locale-context";

export interface ToolTraceItem {
  tool: string;
  query: string;
  latencyMs: number;
  status: "running" | "completed" | "cached" | "error";
  source?: string;
}

export interface ToolTraceBarProps {
  mode: "live" | "demo";
  calls: ToolTraceItem[];
}

export function ToolTraceBar({ mode, calls }: ToolTraceBarProps) {
  const { t } = useLocale();
  const safeCalls = Array.isArray(calls) ? calls : [];
  const totalLatency = safeCalls.reduce((acc, c) => acc + (Number(c.latencyMs) || 0), 0);

  const statusConfig: Record<
    ToolTraceItem["status"],
    { label: string; dotClass: string; badgeClass: string }
  > = {
    running: {
      label: t.traceStatusRunning,
      dotClass: "sr-dot-amber sr-pulse",
      badgeClass: "sr-status-amber",
    },
    completed: {
      label: t.traceStatusCompleted,
      dotClass: "sr-dot-teal",
      badgeClass: "sr-status-teal",
    },
    cached: {
      label: t.traceStatusCached,
      dotClass: "sr-dot-gold",
      badgeClass: "sr-status-gold",
    },
    error: {
      label: t.traceStatusError,
      dotClass: "sr-dot-coral",
      badgeClass: "sr-status-coral",
    },
  };

  return (
    <div className="sr-card sr-trace-bar" data-spotlight="true">
      <div className="sr-trace-header">
        <div className="sr-trace-title-group">
          <span className="sr-trace-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </span>
          <span className="sr-label">{t.traceLabel}</span>
          <span className={`sr-pill ${mode === "live" ? "sr-pill-teal" : "sr-pill-gold"}`}>
            {mode === "live" ? t.traceLiveApi : t.traceFallback}
          </span>
        </div>
        <div className="sr-trace-meta sr-tabular">
          <span className="sr-mono">
            {safeCalls.length} {t.traceCallsUnit}
          </span>
          <span className="sr-dot-sep">/</span>
          <span className="sr-mono">
            {totalLatency} {t.traceTotalMs}
          </span>
        </div>
      </div>

      <div className="sr-trace-grid">
        {safeCalls.map((call, idx) => {
          const st = statusConfig[call.status] ?? statusConfig.completed;
          return (
            <div key={`${call.tool}-${idx}`} className="sr-trace-chip">
              <div className="sr-trace-chip-top">
                <div className="sr-trace-tool">
                  <span className={`sr-status-dot ${st.dotClass}`} />
                  <span className="sr-mono sr-trace-tool-name">{call.tool}</span>
                </div>
                <div className="sr-trace-chip-right">
                  <span className="sr-mono sr-tabular sr-trace-ms">{call.latencyMs}ms</span>
                  <span className={`sr-mini-badge ${st.badgeClass}`}>{st.label}</span>
                </div>
              </div>
              <div className="sr-trace-query" title={call.query}>
                {call.query}
              </div>
              {call.source && <div className="sr-trace-source sr-mono">{call.source}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
