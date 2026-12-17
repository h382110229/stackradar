"use client";

import React, { useMemo, useState } from "react";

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
  if (amount < 1000) return `$${Math.round(amount).toLocaleString("en-US")}`;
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

  const initialWinner = useMemo(() => computeCosts(initialVol)[0]?.name ?? "", [safeContenders, initialVol]);
  const ranked = useMemo(() => computeCosts(volume), [safeContenders, volume]);

  const currentWinner = ranked[0]?.name ?? "";
  const winnerFlipped = Boolean(initialWinner && currentWinner && currentWinner !== initialWinner);
  const maxCost = Math.max(...ranked.map((r) => r.total), 1);

  const presets = [1, 10, 50, 150, 500].filter((p) => p >= safeMin && p <= safeMax);

  return (
    <section className="sr-card sr-cost-card">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">INTERACTIVE COST SIMULATOR</span>
          <h3 className="sr-card-title">{title}</h3>
        </div>
        {winnerFlipped ? (
          <span className="sr-pill sr-pill-amber sr-flip-badge">
            ⚡ Winner flipped to {currentWinner}!
          </span>
        ) : (
          <span className="sr-pill sr-pill-emerald">
            Lowest TCO: {currentWinner || "—"}
          </span>
        )}
      </div>

      <div className="sr-slider-panel">
        <div className="sr-slider-top">
          <span className="sr-slider-label">Monthly Scale</span>
          <span className="sr-slider-value sr-mono">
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
          aria-label={`Monthly volume in ${unitLabel}`}
        />

        <div className="sr-slider-presets">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setVolume(p)}
              className={`sr-preset-chip sr-mono ${volume === p ? "sr-preset-chip-active" : ""}`}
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
                    <span className={`sr-mini-badge ${winnerFlipped ? "sr-badge-flip" : "sr-badge-win"}`}>
                      {winnerFlipped ? "NEW WINNER" : "CHEAPEST"}
                    </span>
                  )}
                </div>
                <div className="sr-cost-amount-wrap">
                  <span className="sr-cost-amount sr-mono">{formatUsd(item.total)}/mo</span>
                  {!isBest && deltaVsBest > 0 && (
                    <span className="sr-cost-delta sr-mono">+{formatUsd(deltaVsBest)}</span>
                  )}
                </div>
              </div>
              <div className="sr-cost-bar-track">
                <div
                  className={`sr-cost-bar-fill ${isBest ? "sr-cost-bar-best" : ""}`}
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
