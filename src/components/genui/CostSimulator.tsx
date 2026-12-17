"use client";

import React, { useMemo, useState } from "react";
import { useLocale } from "@/lib/locale-context";

export interface CostContender {
  name: string;
  baseMonthlyCost: number;
  costPerMillionTokens: number;
  note?: string;
}

export interface CostSimulatorProps {
  title: string;
  unitLabel: string;
  minVolume?: number;
  maxVolume?: number;
  defaultVolume?: number;
  contenders: CostContender[];
}

function formatUsd(amount: number): string {
  if (amount < 1) return `$${amount.toFixed(2)}`;
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function CostSimulator({
  title,
  unitLabel,
  minVolume = 1,
  maxVolume = 500,
  defaultVolume = 50,
  contenders,
}: CostSimulatorProps) {
  const { t } = useLocale();
  const safeMin = Number(minVolume) || 1;
  const safeMax = Number(maxVolume) || 500;
  const initialVol = Math.max(safeMin, Math.min(safeMax, Number(defaultVolume) || 50));

  const [volume, setVolume] = useState<number>(initialVol);
  const safeContenders = useMemo(
    () => (Array.isArray(contenders) ? contenders : []),
    [contenders],
  );

  const computeCosts = (vol: number) =>
    safeContenders
      .map((c) => {
        const base = Number(c.baseMonthlyCost) || 0;
        const perUnit = Number(c.costPerMillionTokens) || 0;
        return {
          ...c,
          total: base + perUnit * vol,
        };
      })
      .sort((a, b) => a.total - b.total);

  const initialWinner = useMemo(
    () => computeCosts(initialVol)[0]?.name ?? "",
    [safeContenders, initialVol],
  );
  const ranked = useMemo(() => computeCosts(volume), [safeContenders, volume]);

  const currentWinner = ranked[0]?.name ?? "";
  const winnerFlipped = Boolean(initialWinner && currentWinner && currentWinner !== initialWinner);
  const maxCost = Math.max(...ranked.map((r) => r.total), 1);

  const presets = [1, 10, 50, 150, 500].filter((p) => p >= safeMin && p <= safeMax);

  return (
    <section className="sr-card sr-cost-card" data-spotlight="true">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">{t.costLabel}</span>
          <h3 className="sr-card-title">{title}</h3>
        </div>
        {winnerFlipped ? (
          <span className="sr-pill sr-pill-amber sr-flip-badge">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2.5 5.5H13.5M10.5 2.5L13.5 5.5L10.5 8.5M13.5 10.5H2.5M5.5 7.5L2.5 10.5L5.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>
              {t.costWinnerFlipped} {currentWinner}
            </span>
          </span>
        ) : (
          <span className="sr-pill sr-pill-teal">
            {t.costLowestTco}: {currentWinner || "—"}
          </span>
        )}
      </div>

      <div className="sr-slider-panel">
        <div className="sr-slider-top">
          <span className="sr-slider-label">{t.costMonthlyScale}</span>
          <span className="sr-slider-value sr-mono sr-tabular">
            {volume} {unitLabel}
          </span>
        </div>

        <input
          type="range"
          min={safeMin}
          max={safeMax}
          step={1}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="sr-range"
          aria-label={`${t.costMonthlyScale} (${unitLabel})`}
        />

        <div className="sr-slider-presets">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setVolume(p)}
              className={`sr-preset-chip sr-mono sr-tabular ${volume === p ? "sr-preset-chip-active" : ""}`}
            >
              {p}M
            </button>
          ))}
        </div>
      </div>

      <div className="sr-cost-rows">
        {ranked.map((item, idx) => {
          const isBest = idx === 0;
          const pct = Math.max(4, Math.round((item.total / maxCost) * 100));
          const deltaVsBest = item.total - (ranked[0]?.total ?? 0);
          return (
            <div
              key={`${item.name}-${idx}`}
              className={`sr-cost-row ${isBest ? "sr-cost-row-best" : ""}`}
            >
              <div className="sr-cost-row-top">
                <div className="sr-cost-name-wrap">
                  <span className="sr-cost-name">{item.name}</span>
                  {isBest && (
                    <span className={`sr-mini-badge ${winnerFlipped ? "sr-status-amber" : "sr-status-teal"}`}>
                      {winnerFlipped ? t.costNewWinner : t.costCheapest}
                    </span>
                  )}
                </div>
                <div className="sr-cost-amount-wrap">
                  <span className="sr-cost-amount sr-mono sr-tabular">
                    {formatUsd(item.total)}
                    {t.costPerMonth}
                  </span>
                  {!isBest && deltaVsBest > 0 && (
                    <span className="sr-cost-delta sr-mono sr-tabular">+{formatUsd(deltaVsBest)}</span>
                  )}
                </div>
              </div>
              <div className="sr-cost-bar-track">
                <div
                  className={`sr-cost-bar-fill ${isBest ? "sr-cost-bar-best" : "sr-cost-bar-std"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {item.note && <div className="sr-cost-note">{item.note}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
