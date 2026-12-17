"use client";

import React from "react";
import { useLocale } from "@/lib/locale-context";

export interface WorkbenchProps {
  title: string;
  subtitle?: string;
  category?: string;
  children: React.ReactNode;
}

export function WorkbenchView({ title, subtitle, category, children }: WorkbenchProps) {
  const { t } = useLocale();
  return (
    <div className="sr-workbench-root">
      <header className="sr-workbench-header">
        <div className="sr-workbench-header-meta">
          {category && <span className="sr-pill sr-pill-gold">{category}</span>}
          <span className="sr-pill sr-pill-neutral">{t.workbenchBadge}</span>
        </div>
        <h1 className="sr-workbench-title">{title}</h1>
        {subtitle && <p className="sr-workbench-subtitle">{subtitle}</p>}
      </header>

      <div className="sr-workbench-stack">{children}</div>
    </div>
  );
}
