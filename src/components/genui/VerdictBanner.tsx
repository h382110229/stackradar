"use client";

import React from "react";

export interface ContenderSummary {
  name: string;
  role: string;
  score: number;
  badge?: string;
}

export interface VerdictBannerProps {
  winner: string;
  tagline: string;
  confidence: number;
  bestFor: string;
  tradeoffs: string[];
  contenders?: ContenderSummary[];
  onDrillDown?: (contenderName: string) => void;
}

export function VerdictBanner({
  winner,
  tagline,
  confidence,
  bestFor,
  tradeoffs,
  contenders = [],
  onDrillDown,
}: VerdictBannerProps) {
  const clampedConfidence = Math.max(0, Math.min(100, Math.round(Number(confidence) || 0)));
  const safeTradeoffs = Array.isArray(tradeoffs) ? tradeoffs : [];
  const safeContenders = Array.isArray(contenders) ? contenders : [];

  return (
    <section className="sr-card sr-verdict">
      <div className="sr-verdict-top">
        <div className="sr-verdict-left">
          <div className="sr-verdict-kicker">
            <span className="sr-pill sr-pill-emerald">RECOMMENDED WINNER</span>
            <span className="sr-pill sr-pill-neutral">Best for: {bestFor}</span>
          </div>
          <h2 className="sr-verdict-winner">{winner}</h2>
          <p className="sr-verdict-tagline">{tagline}</p>
        </div>

        <div className="sr-confidence-box" aria-label={`Confidence ${clampedConfidence}%`}>
          <div className="sr-confidence-ring">
            <span className="sr-confidence-val sr-mono">{clampedConfidence}%</span>
            <span className="sr-confidence-sub">CONFIDENCE</span>
          </div>
        </div>
      </div>

      {safeTradeoffs.length > 0 && (
        <div className="sr-tradeoffs">
          <div className="sr-label">KEY TRADE-OFFS</div>
          <ul className="sr-tradeoff-list">
            {safeTradeoffs.map((item, idx) => (
              <li key={idx} className="sr-tradeoff-item">
                <span className="sr-tradeoff-bullet" aria-hidden="true">
                  ▸
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {safeContenders.length > 0 && (
        <div className="sr-contenders-section">
          <div className="sr-contenders-header">
            <span className="sr-label">CONTENDERS</span>
            <span className="sr-hint">Click any contender to drill down into architecture &amp; gotchas</span>
          </div>
          <div className="sr-contender-cards">
            {safeContenders.map((c, idx) => {
              const isWinner = c.name.toLowerCase() === winner.toLowerCase();
              return (
                <button
                  key={`${c.name}-${idx}`}
                  type="button"
                  onClick={() => onDrillDown?.(c.name)}
                  className={`sr-contender-card ${isWinner ? "sr-contender-card-winner" : ""}`}
                >
                  <div className="sr-contender-card-top">
                    <span className="sr-contender-name">{c.name}</span>
                    <span className="sr-contender-score sr-mono">{c.score}/100</span>
                  </div>
                  <div className="sr-contender-role">{c.role}</div>
                  <div className="sr-contender-footer">
                    {c.badge ? (
                      <span className={`sr-mini-badge ${isWinner ? "sr-badge-win" : "sr-badge-muted"}`}>
                        {c.badge}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="sr-drill-cta">Drill down →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
