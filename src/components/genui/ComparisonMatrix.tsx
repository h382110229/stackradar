"use client";

import React, { useMemo, useState } from "react";
import { useLocale } from "@/lib/locale-context";

export interface MatrixColumn {
  key: string;
  label: string;
  unit?: string;
  higherIsBetter?: boolean;
}

export interface MatrixRow {
  contender: string;
  tagline?: string;
  values: Record<string, string | number>;
  numericValues?: Record<string, number>;
}

export interface ComparisonMatrixProps {
  title: string;
  columns: MatrixColumn[];
  rows: MatrixRow[];
  winnerName?: string;
  onDrillDown?: (contenderName: string) => void;
}

function extractNumber(val: string | number | undefined): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val !== "string") return null;
  const cleaned = val.replace(/,/g, "");
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ComparisonMatrix({
  title,
  columns,
  rows,
  winnerName,
  onDrillDown,
}: ComparisonMatrixProps) {
  const { t } = useLocale();
  const safeCols = useMemo(() => (Array.isArray(columns) ? columns : []), [columns]);
  const safeRows = useMemo(() => (Array.isArray(rows) ? rows : []), [rows]);

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const getNumeric = (row: MatrixRow, colKey: string): number | null => {
    if (row.numericValues && typeof row.numericValues[colKey] === "number") {
      return row.numericValues[colKey];
    }
    return extractNumber(row.values?.[colKey]);
  };

  const bestPerColumn = useMemo(() => {
    const map: Record<string, number | null> = {};
    for (const col of safeCols) {
      if (col.higherIsBetter === undefined) {
        map[col.key] = null;
        continue;
      }
      const nums = safeRows
        .map((r) => getNumeric(r, col.key))
        .filter((n): n is number => n !== null);
      if (nums.length === 0) {
        map[col.key] = null;
      } else {
        map[col.key] = col.higherIsBetter ? Math.max(...nums) : Math.min(...nums);
      }
    }
    return map;
  }, [safeCols, safeRows]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return safeRows;
    const col = safeCols.find((c) => c.key === sortKey);
    return [...safeRows].sort((a, b) => {
      if (sortKey === "__contender") {
        const cmp = a.contender.localeCompare(b.contender);
        return sortDir === "asc" ? cmp : -cmp;
      }
      const na = getNumeric(a, sortKey);
      const nb = getNumeric(b, sortKey);
      if (na !== null && nb !== null) {
        return sortDir === "asc" ? na - nb : nb - na;
      }
      const sa = String(a.values?.[sortKey] ?? "");
      const sb = String(b.values?.[sortKey] ?? "");
      const cmp = sa.localeCompare(sb);
      const dir =
        col?.higherIsBetter === false
          ? sortDir === "asc"
            ? -1
            : 1
          : sortDir === "asc"
            ? 1
            : -1;
      return cmp * dir;
    });
  }, [safeRows, safeCols, sortKey, sortDir]);

  const handleSort = (key: string, higherIsBetter?: boolean) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir(higherIsBetter === false ? "asc" : "desc");
    }
  };

  return (
    <section className="sr-card sr-matrix-card" data-spotlight="true">
      <div className="sr-card-header">
        <div>
          <span className="sr-label">{t.matrixLabel}</span>
          <h3 className="sr-card-title">{title}</h3>
        </div>
        <span className="sr-hint">{t.matrixHint}</span>
      </div>

      <div className="sr-table-wrap">
        <table className="sr-table">
          <thead>
            <tr>
              <th>
                <button
                  type="button"
                  className="sr-th-btn"
                  onClick={() => handleSort("__contender")}
                >
                  <span>{t.matrixContenderCol}</span>
                  <span className="sr-sort-ind sr-mono">
                    {sortKey === "__contender" ? (sortDir === "asc" ? "↑" : "↓") : "⇅"}
                  </span>
                </button>
              </th>
              {safeCols.map((col) => (
                <th key={col.key}>
                  <button
                    type="button"
                    className="sr-th-btn"
                    onClick={() => handleSort(col.key, col.higherIsBetter)}
                  >
                    <span>
                      {col.label}
                      {col.unit ? <span className="sr-th-unit"> ({col.unit})</span> : null}
                    </span>
                    <span className="sr-sort-ind sr-mono">
                      {sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "⇅"}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.filter(Boolean).map((row, rIdx) => {
              const isWinner =
                Boolean(
                  winnerName &&
                  row.contender &&
                  row.contender.toLowerCase() === winnerName.toLowerCase(),
                );
              return (
                <tr
                  key={`${row.contender}-${rIdx}`}
                  className={`sr-tr ${isWinner ? "sr-tr-winner" : ""}`}
                  onClick={() => onDrillDown?.(row.contender)}
                >
                  <td className="sr-td-contender">
                    <div className="sr-td-contender-name">
                      <span>{row.contender}</span>
                      {isWinner && <span className="sr-mini-badge sr-status-gold">{t.matrixTopBadge}</span>}
                    </div>
                    {row.tagline && <div className="sr-td-tagline">{row.tagline}</div>}
                  </td>
                  {safeCols.map((col) => {
                    const raw = row.values?.[col.key] ?? "—";
                    const num = getNumeric(row, col.key);
                    const best = bestPerColumn[col.key];
                    const isBest = best !== null && num !== null && num === best;
                    return (
                      <td key={col.key} className="sr-td-val">
                        <span className={`sr-cell-val sr-tabular ${isBest ? "sr-cell-best" : ""}`}>
                          {String(raw)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
