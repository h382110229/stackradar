"use client";

import React, { useState } from "react";

export interface MetricSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface MetricChartProps {
  title: string;
  metrics: string[];
  series: MetricSeries[];
  defaultView?: "bar" | "radar";
}

const DEFAULT_PALETTE = ["#34d399", "#38bdf8", "#a78bfa", "#fbbf24"];

export function MetricChart({
  title,
  metrics,
  series,
  defaultView = "bar",
}: MetricChartProps) {
  const [view, setView] = useState<"bar" | "radar">(defaultView);
  const safeMetrics = Array.isArray(metrics) ? metrics : [];
  const safeSeries = Array.isArray(series) ? series : [];

  return (
    <section className="sr-card sr-chart-card">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">BENCHMARK SCORES (0–100)</span>
          <h3 className="sr-card-title">{title}</h3>
        </div>
        <div className="sr-segmented" role="tablist" aria-label="Chart view">
          <button
            type="button"
            role="tab"
            aria-selected={view === "bar"}
            className={`sr-seg-btn ${view === "bar" ? "sr-seg-active" : ""}`}
            onClick={() => setView("bar")}
          >
            Bar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "radar"}
            className={`sr-seg-btn ${view === "radar" ? "sr-seg-active" : ""}`}
            onClick={() => setView("radar")}
          >
            Radar
          </button>
        </div>
      </div>

      <div className="sr-legend">
        {safeSeries.map((s, idx) => {
          const color = s.color || DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length];
          return (
            <div key={`${s.name}-${idx}`} className="sr-legend-item">
              <span className="sr-legend-swatch" style={{ backgroundColor: color }} />
              <span>{s.name}</span>
            </div>
          );
        })}
      </div>

      {view === "bar" ? (
        <div className="sr-bars">
          {safeMetrics.map((metric, mIdx) => (
            <div key={`${metric}-${mIdx}`} className="sr-bar-group">
              <div className="sr-bar-metric-label">{metric}</div>
              <div className="sr-bar-tracks">
                {safeSeries.map((s, sIdx) => {
                  const val = Math.max(0, Math.min(100, Number(s.values?.[mIdx]) || 0));
                  const color = s.color || DEFAULT_PALETTE[sIdx % DEFAULT_PALETTE.length];
                  return (
                    <div key={`${s.name}-${sIdx}`} className="sr-bar-row">
                      <span className="sr-bar-series-name">{s.name}</span>
                      <div className="sr-bar-track">
                        <div
                          className="sr-bar-fill"
                          style={{ width: `${val}%`, backgroundColor: color }}
                        />
                      </div>
                      <span className="sr-bar-num sr-mono">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <RadarSvg metrics={safeMetrics} series={safeSeries} />
      )}
    </section>
  );
}

function RadarSvg({
  metrics,
  series,
}: {
  metrics: string[];
  series: MetricSeries[];
}) {
  const count = metrics.length;
  if (count < 3) {
    return <div className="sr-hint">Radar view requires at least 3 metrics.</div>;
  }

  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 92;
  const rings = [25, 50, 75, 100];

  const pointAt = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (radius * pct) / 100;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  return (
    <div className="sr-radar-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="sr-radar-svg" role="img" aria-label="Radar comparison chart">
        {rings.map((ring) => {
          const pts = metrics
            .map((_, i) => {
              const p = pointAt(i, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
          );
        })}

        {metrics.map((label, i) => {
          const outer = pointAt(i, 100);
          const textPos = pointAt(i, 122);
          return (
            <g key={label}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
              <text
                x={textPos.x}
                y={textPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#94a3b8"
                fontSize="10"
                fontWeight="500"
              >
                {label}
              </text>
            </g>
          );
        })}

        {series.map((s, sIdx) => {
          const color = s.color || DEFAULT_PALETTE[sIdx % DEFAULT_PALETTE.length];
          const pts = metrics
            .map((_, i) => {
              const v = Math.max(0, Math.min(100, Number(s.values?.[i]) || 0));
              const p = pointAt(i, v);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <polygon
              key={`${s.name}-${sIdx}`}
              points={pts}
              fill={color}
              fillOpacity="0.16"
              stroke={color}
              strokeWidth="2"
            />
          );
        })}
      </svg>
    </div>
  );
}
