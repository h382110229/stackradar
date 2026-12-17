"use client";

import React from "react";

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
  const safeStrengths = Array.isArray(strengths) ? strengths : [];
  const safeGotchas = Array.isArray(gotchas) ? gotchas : [];
  const safeChecklist = Array.isArray(productionChecklist) ? productionChecklist : [];

  return (
    <section className="sr-card sr-drill-panel">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">STRUCTURED DRILL-DOWN · {category.toUpperCase()}</span>
          <h3 className="sr-drill-title">{contender}</h3>
        </div>
        <span className="sr-pill sr-pill-sky">Deep Dive</span>
      </div>

      <p className="sr-drill-summary">{summary}</p>

      <div className="sr-drill-grid">
        <div className="sr-drill-box">
          <div className="sr-label sr-label-emerald">STRENGTHS</div>
          <ul className="sr-drill-list">
            {safeStrengths.map((s, i) => (
              <li key={i}>+ {s}</li>
            ))}
          </ul>
        </div>

        <div className="sr-drill-box">
          <div className="sr-label sr-label-amber">WATCH-OUTS &amp; GOTCHAS</div>
          <ul className="sr-drill-list">
            {safeGotchas.map((g, i) => (
              <li key={i}>! {g}</li>
            ))}
          </ul>
        </div>
      </div>

      {safeChecklist.length > 0 && (
        <div className="sr-drill-checklist">
          <div className="sr-label">PRODUCTION READINESS CHECKLIST</div>
          <div className="sr-checklist-grid">
            {safeChecklist.map((item, i) => (
              <div key={i} className="sr-checklist-item">
                <span className="sr-check-icon">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {snippetCode && (
        <div className="sr-snippet-wrap">
          <div className="sr-snippet-header">
            <span className="sr-label">{snippetLabel || "QUICK-START CONFIG"}</span>
          </div>
          <pre className="sr-code-block">
            <code>{snippetCode}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
