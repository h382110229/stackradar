"use client";

import React from "react";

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

const statusConfig: Record<
  ToolTraceItem["status"],
  { label: string; dotClass: string; badgeClass: string }
> = {
  running: {
    label: "LIVE",
    dotClass: "bg-amber-400 animate-pulse",
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  completed: {
    label: "OK",
    dotClass: "bg-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
  cached: {
    label: "MOCK",
    dotClass: "bg-sky-400",
    badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  },
  error: {
    label: "ERR",
    dotClass: "bg-rose-400",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  },
};

export function ToolTraceBar({ mode, calls }: ToolTraceBarProps) {
  const safeCalls = Array.isArray(calls) ? calls : [];
  const totalLatency = safeCalls.reduce((acc, c) => acc + (Number(c.latencyMs) || 0), 0);

  return (
    <div className="sr-card sr-trace-bar">
      <div className="sr-trace-header">
        <div className="sr-trace-title-group">
          <span className="sr-trace-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </span>
          <span className="sr-label">MONID TOOL TRACE</span>
          <span className={`sr-pill ${mode === "live" ? "sr-pill-emerald" : "sr-pill-sky"}`}>
            {mode === "live" ? "Live Monid API" : "Curated Fallback"}
          </span>
        </div>
        <div className="sr-trace-meta">
          <span className="sr-mono">{safeCalls.length} calls</span>
          <span className="sr-dot-sep">·</span>
          <span className="sr-mono">{totalLatency} ms total</span>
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
                  <span className="sr-mono sr-trace-ms">{call.latencyMs}ms</span>
                  <span className={`sr-mini-badge ${st.badgeClass}`}>{st.label}</span>
                </div>
              </div>
              <div className="sr-trace-query" title={call.query}>
                {call.query}
              </div>
              {call.source && <div className="sr-trace-source">{call.source}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
