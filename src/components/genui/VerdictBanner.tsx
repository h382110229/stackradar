"use client";

import React from "react";
import { useLocale } from "@/lib/locale-context";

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
  const { t } = useLocale();
  const clampedConfidence = Math.max(0, Math.min(100, Math.round(Number(confidence) || 0)));
  const safeTradeoffs = Array.isArray(tradeoffs) ? tradeoffs : [];
  const safeContenders = Array.isArray(contenders) ? contenders : [];

  return (
    <section className="sr-card sr-verdict" data-spotlight="true">
      <div className="sr-verdict-top">
        <div className="sr-verdict-left">
          <div className="sr-verdict-kicker">
            <span className="sr-pill sr-pill-gold">{t.verdictRecommended}</span>
            <span className="sr-pill sr-pill-neutral">
              {t.verdictBestFor}: {bestFor}
            </span>
          </div>
          <h2 className="sr-verdict-winner">{winner}</h2>
          <p className="sr-verdict-tagline">{tagline}</p>
        </div>

        <div className="sr-confidence-box" aria-label={`${t.verdictConfidence} ${clampedConfidence}%`}>
          <div className="sr-confidence-ring">
            <span className="sr-confidence-val sr-mono sr-tabular">{clampedConfidence}%</span>
            <span className="sr-confidence-sub">{t.verdictConfidence}</span>
          </div>
        </div>
      </div>

      {safeTradeoffs.length > 0 && (
        <div className="sr-tradeoffs">
          <div className="sr-label">{t.verdictTradeoffs}</div>
          <ul className="sr-tradeoff-list">
            {safeTradeoffs.map((item, idx) => (
              <li key={idx} className="sr-tradeoff-item">
                <span className="sr-tradeoff-bullet" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M4 2.5L8 6L4 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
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
            <span className="sr-label">{t.verdictContenders}</span>
            <span className="sr-hint">{t.verdictContendersHint}</span>
          </div>
          <div className="sr-contender-cards">
            {safeContenders.filter(Boolean).map((c, idx) => {
              const isWinner =
                Boolean(c.name && winner) && c.name.toLowerCase() === winner.toLowerCase();
              return (
                <button
                  key={`${c.name}-${idx}`}
                  type="button"
                  onClick={() => onDrillDown?.(c.name)}
                  data-spotlight="true"
                  className={`sr-contender-card ${isWinner ? "sr-contender-card-winner" : ""}`}
                >
                  <div className="sr-contender-card-top">
                    <span className="sr-contender-name">{c.name}</span>
                    <span className="sr-contender-score sr-mono sr-tabular">{c.score}/100</span>
                  </div>
                  <div className="sr-contender-role">{c.role}</div>
                  <div className="sr-contender-footer">
                    {c.badge ? (
                      <span className={`sr-mini-badge ${isWinner ? "sr-status-gold" : "sr-badge-muted"}`}>
                        {c.badge}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="sr-drill-cta">
                      <span>{t.verdictDrillCta}</span>
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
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
