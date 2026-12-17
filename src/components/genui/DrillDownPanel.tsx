"use client";

import React from "react";
import { useLocale } from "@/lib/locale-context";

export interface DrillDownPanelProps {
  contender: string;
  category: string;
  summary: string;
  strengths: string[];
  gotchas: string[];
  productionChecklist: string[];
  snippetLabel?: string;
  snippetCode?: string;
}

export function DrillDownPanel({
  contender,
  category,
  summary,
  strengths,
  gotchas,
  productionChecklist,
  snippetLabel,
  snippetCode,
}: DrillDownPanelProps) {
  const { t } = useLocale();
  const safeStrengths = Array.isArray(strengths) ? strengths : [];
  const safeGotchas = Array.isArray(gotchas) ? gotchas : [];
  const safeChecklist = Array.isArray(productionChecklist) ? productionChecklist : [];

  return (
    <section className="sr-card sr-drill-panel" data-spotlight="true">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">
            {t.drillStructuredPrefix} / {category.toUpperCase()}
          </span>
          <h3 className="sr-drill-title">{contender}</h3>
        </div>
        <span className="sr-pill sr-pill-gold">{t.drillDeepDiveBadge}</span>
      </div>

      <p className="sr-drill-summary">{summary}</p>

      <div className="sr-drill-grid">
        <div className="sr-drill-box">
          <div className="sr-label sr-label-teal">{t.drillStrengths}</div>
          <ul className="sr-drill-list">
            {safeStrengths.map((s, i) => (
              <li key={i}>
                <span className="sr-list-mark sr-mark-teal">+</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="sr-drill-box">
          <div className="sr-label sr-label-coral">{t.drillGotchas}</div>
          <ul className="sr-drill-list">
            {safeGotchas.map((g, i) => (
              <li key={i}>
                <span className="sr-list-mark sr-mark-coral">!</span>
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {safeChecklist.length > 0 && (
        <div className="sr-drill-checklist">
          <div className="sr-label">{t.drillChecklist}</div>
          <div className="sr-checklist-grid">
            {safeChecklist.map((item, i) => (
              <div key={i} className="sr-checklist-item">
                <span className="sr-check-icon" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {snippetCode && (
        <div className="sr-snippet-wrap">
          <div className="sr-snippet-header">
            <span className="sr-label">{snippetLabel || t.drillQuickConfig}</span>
          </div>
          <pre className="sr-code-block">
            <code>{snippetCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
