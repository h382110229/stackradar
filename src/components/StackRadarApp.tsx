"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Renderer } from "@openuidev/react-lang";

import {
  buildOpenUILangDrillDown,
  buildOpenUILangWorkbench,
  getPresetDatasets,
  resolveDatasetForQuery,
} from "@/lib/datasets";
import { DICTIONARIES, LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { LocaleProvider } from "@/lib/locale-context";
import { library } from "@/lib/library";

interface RuntimeStatus {
  hasLlmKey: boolean;
  hasMonidKey: boolean;
  providerLabel: string;
  model: string;
}

const THEME_STORAGE_KEY = "stackradar-theme";

export function StackRadarApp() {
  const [locale, setLocale] = useState<Locale>("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [openUiStream, setOpenUiStream] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Structured follow-up drill-down state (no chat bubbles)
  const [drillTarget, setDrillTarget] = useState<string | null>(null);
  const [drillStream, setDrillStream] = useState<string | null>(null);
  const [isDrillStreaming, setIsDrillStreaming] = useState(false);

  // View toggle & OpenUI Lang inspector
  const [viewMode, setViewMode] = useState<"workbench" | "chatwall">("workbench");
  const [showLangSource, setShowLangSource] = useState(false);

  const [status, setStatus] = useState<RuntimeStatus>({
    hasLlmKey: false,
    hasMonidKey: false,
    providerLabel: "Demo Stream",
    model: "openui-curated-stream",
  });

  const abortRef = useRef<AbortController | null>(null);
  const drillAbortRef = useRef<AbortController | null>(null);
  const drillPanelRef = useRef<HTMLDivElement | null>(null);

  const t = DICTIONARIES[locale];
  const presets = getPresetDatasets(locale);

  // Hydrate persisted locale and theme from localStorage (defaults: "en", "dark")
  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "zh" || savedLocale === "en") {
        setLocale(savedLocale);
      }
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
      } else {
        document.documentElement.dataset.theme = "dark";
      }
    } catch {
      document.documentElement.dataset.theme = "dark";
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Fetch runtime mode status
  useEffect(() => {
    fetch("/api/analyze")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: RuntimeStatus | null) => {
        if (data) setStatus(data);
      })
      .catch(() => {});
  }, []);

  // 60fps rAF-throttled cursor spotlight on [data-spotlight="true"] cards
  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;
    let activeCard: HTMLElement | null = null;

    const update = () => {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      activeCard.style.setProperty("--mouse-x", `${(lastX - rect.left).toFixed(1)}px`);
      activeCard.style.setProperty("--mouse-y", `${(lastY - rect.top).toFixed(1)}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.(
        '[data-spotlight="true"]',
      ) as HTMLElement | null;
      activeCard = target;
      if (!target) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const runAnalysis = useCallback(
    async (promptText: string, targetLocale: Locale = locale) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      drillAbortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setQuery(trimmed);
      setActiveQuery(trimmed);
      setViewMode("workbench");
      setErrorMsg(null);
      setDrillTarget(null);
      setDrillStream(null);
      setIsDrillStreaming(false);
      setOpenUiStream("");
      setIsStreaming(true);

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: trimmed, locale: targetLocale }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const text = await res.text().catch(() => "Analysis failed");
          throw new Error(text || `HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setOpenUiStream(accumulated);
        }

        accumulated += decoder.decode();
        setOpenUiStream(accumulated);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Failed to stream OpenUI workbench");
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [locale],
  );

  const runDrillDown = useCallback(
    async (contender: string, targetLocale: Locale = locale) => {
      if (!activeQuery) return;

      drillAbortRef.current?.abort();
      const controller = new AbortController();
      drillAbortRef.current = controller;

      setDrillTarget(contender);
      setDrillStream("");
      setIsDrillStreaming(true);

      setTimeout(() => {
        drillPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: activeQuery,
            drillDownTarget: contender,
            locale: targetLocale,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Drill-down failed (HTTP ${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setDrillStream(accumulated);
        }

        accumulated += decoder.decode();
        setDrillStream(accumulated);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Drill-down failed");
        }
      } finally {
        setIsDrillStreaming(false);
      }
    },
    [activeQuery, locale],
  );

  const handleLocaleChange = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return;
      setLocale(nextLocale);
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
      } catch {
        // Ignore storage errors
      }

      // Smoothly re-render active curated dataset & drill-down in the selected language
      if (activeQuery && !isStreaming) {
        const matched = resolveDatasetForQuery(activeQuery, nextLocale);
        const nextQuery = matched.id !== "custom" ? matched.prompt : activeQuery;
        setQuery(nextQuery);
        setActiveQuery(nextQuery);

        if (!status.hasLlmKey) {
          const localizedProgram = buildOpenUILangWorkbench(
            matched,
            status.hasMonidKey ? "live" : "demo",
            matched.mockTraces,
          );
          setOpenUiStream(localizedProgram);

          if (drillTarget) {
            const drillTraces = [
              {
                tool: "monid.docs.architecture",
                query:
                  nextLocale === "zh"
                    ? `${drillTarget} 生产架构最佳实践与避坑指南`
                    : `${drillTarget} production best practices & gotchas`,
                latencyMs: 126,
                status: "cached" as const,
                source: "docs-index",
              },
              {
                tool: "monid.github.releases",
                query:
                  nextLocale === "zh"
                    ? `${drillTarget} 最新基准测试与 SDK 接入配置`
                    : `${drillTarget} recent benchmarks & SDK config`,
                latencyMs: 98,
                status: "cached" as const,
                source: "release-feed",
              },
            ];
            setDrillStream(
              buildOpenUILangDrillDown(
                matched,
                drillTarget,
                status.hasMonidKey ? "live" : "demo",
                drillTraces,
                nextLocale,
              ),
            );
          }
        }
      }
    },
    [locale, activeQuery, isStreaming, status.hasLlmKey, status.hasMonidKey, drillTarget],
  );

  const handleRendererAction = useCallback(
    (event: { type?: string; params?: Record<string, unknown> }) => {
      if (event.type === "DrillDown" || event.type === "drill_down") {
        const contender = String(event.params?.contender ?? "").trim();
        if (contender) {
          void runDrillDown(contender, locale);
        }
      }
    },
    [runDrillDown, locale],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(query, locale);
  };

  const activeDataset = activeQuery ? resolveDatasetForQuery(activeQuery, locale) : null;
  const providerDisplay = status.hasLlmKey ? status.providerLabel : t.statusDemoMode;

  return (
    <LocaleProvider locale={locale}>
      <div className="sr-shell">
        {/* Top Cockpit Navigation Bar (Zero-Blur Specular Elevation) */}
        <header className="sr-topbar">
          <div className="sr-topbar-inner">
            <div className="sr-brand">
              {/* Pure Geometric Hawk Monogram Mark — closed <path> nodes only */}
              <div className="sr-brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 4H8V10.5H16V4H20V20H16V13.5H8V20H4V4Z"
                    fill="var(--hawk-gold)"
                  />
                  <path
                    d="M18.5 18.5C19.6046 18.5 20.5 19.3954 20.5 20.5C20.5 21.6046 19.6046 22.5 18.5 22.5C17.3954 22.5 16.5 21.6046 16.5 20.5C16.5 19.3954 17.3954 18.5 18.5 18.5Z"
                    fill="var(--hawk-teal)"
                  />
                </svg>
              </div>
              <div>
                <div className="sr-brand-name">
                  <span>StackRadar</span>
                  <span className="sr-brand-tag sr-mono">{t.brandTag}</span>
                </div>
                <div className="sr-brand-sub">{t.brandSubtitle}</div>
              </div>
            </div>

            <div className="sr-topbar-controls">
              {/* Burn the Chat View Toggle */}
              {openUiStream !== null && (
                <div className="sr-segmented" role="tablist" aria-label="View mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "workbench"}
                    onClick={() => setViewMode("workbench")}
                    className={`sr-seg-btn ${viewMode === "workbench" ? "sr-seg-active" : ""}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M2 2.5H7V7.5H2V2.5ZM9 2.5H14V7.5H9V2.5ZM2 9.5H7V13.5H2V9.5ZM9 9.5H14V13.5H9V9.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                    <span>{t.viewWorkbench}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "chatwall"}
                    onClick={() => setViewMode("chatwall")}
                    className={`sr-seg-btn ${viewMode === "chatwall" ? "sr-seg-active-amber" : ""}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M2.5 3.5H13.5V10.5H6L3 13V10.5H2.5V3.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                    <span>{t.viewChatWall}</span>
                  </button>
                </div>
              )}

              {openUiStream !== null && (
                <button
                  type="button"
                  onClick={() => setShowLangSource((v) => !v)}
                  className={`sr-ghost-btn sr-mono ${showLangSource ? "sr-ghost-btn-active" : ""}`}
                >
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5M8.8 3.2L7.2 12.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{showLangSource ? t.langHide : t.langShow}</span>
                </button>
              )}

              {/* Runtime Mode Status Pill */}
              <div className="sr-status-pill" title={`Model: ${status.model}`}>
                <span
                  className={`sr-status-dot ${status.hasLlmKey ? "sr-dot-teal" : "sr-dot-gold"}`}
                />
                <span>{providerDisplay}</span>
                <span className="sr-dot-sep">/</span>
                <span>{status.hasMonidKey ? t.statusLiveMonid : t.statusMockMonid}</span>
              </div>

              {/* Dark / Light Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="sr-ghost-btn"
                aria-label={theme === "dark" ? t.themeSwitchToLight : t.themeSwitchToDark}
                title={theme === "dark" ? t.themeSwitchToLight : t.themeSwitchToDark}
              >
                {theme === "dark" ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M6.34 17.66L4.93 19.07M19.07 4.93L17.66 6.34" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
                <span>{theme === "dark" ? t.themeLight : t.themeDark}</span>
              </button>

              {/* EN / 中文 Segmented Toggle */}
              <div className="sr-segmented sr-locale-toggle" role="group" aria-label="Language">
                <button
                  type="button"
                  aria-pressed={locale === "en"}
                  onClick={() => handleLocaleChange("en")}
                  className={`sr-seg-btn sr-mono ${locale === "en" ? "sr-seg-active" : ""}`}
                >
                  EN
                </button>
                <button
                  type="button"
                  aria-pressed={locale === "zh"}
                  onClick={() => handleLocaleChange("zh")}
                  className={`sr-seg-btn ${locale === "zh" ? "sr-seg-active" : ""}`}
                >
                  中文
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Command Bar + 3 One-Click Presets */}
        <section className="sr-command-section">
          <div className="sr-container">
            <form onSubmit={handleSubmit} className="sr-command-form">
              <span className="sr-cmd-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7.5" />
                  <path d="M20 20L16.5 16.5" />
                </svg>
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.commandPlaceholder}
                className="sr-command-input"
                aria-label="Comparison prompt"
              />
              <button
                type="submit"
                disabled={isStreaming || !query.trim()}
                className="sr-analyze-btn"
              >
                {isStreaming ? (
                  <>
                    <span className="sr-spinner" />
                    <span>{t.streamingBtn}</span>
                  </>
                ) : (
                  t.analyzeBtn
                )}
              </button>
            </form>

            <div className="sr-presets-bar">
              <span className="sr-presets-label">{t.presetsLabel}</span>
              <div className="sr-presets-list">
                {presets.map((preset) => {
                  const isActive =
                    activeDataset?.id === preset.id && activeDataset?.id !== "custom";
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => void runAnalysis(preset.prompt, locale)}
                      className={`sr-preset-pill ${isActive ? "sr-preset-pill-active" : ""}`}
                    >
                      <span className="sr-preset-cat">{preset.category}</span>
                      <span className="sr-preset-text">{preset.prompt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <main className="sr-main">
          <div className="sr-container">
            {errorMsg && (
              <div className="sr-error-banner" role="alert">
                <strong>{t.errorPrefix}</strong> {errorMsg}
              </div>
            )}

            {/* Live OpenUI Lang Inspector Drawer (L3 Surface) */}
            {showLangSource && openUiStream !== null && (
              <div className="sr-lang-drawer">
                <div className="sr-lang-drawer-header">
                  <span className="sr-label">{t.langStreamTitle}</span>
                  <span className="sr-mono sr-tabular sr-hint">
                    {openUiStream.length} {t.langChars} ·{" "}
                    {isStreaming ? t.langStreaming : t.langComplete}
                  </span>
                </div>
                <pre className="sr-code-block sr-lang-code">
                  <code>{openUiStream || t.langWaiting}</code>
                </pre>
              </div>
            )}

            {/* Empty State Hero */}
            {openUiStream === null ? (
              <div className="sr-hero">
                <div className="sr-hero-badge sr-mono">
                  <span>{t.heroBadgeLeft}</span>
                  <span className="sr-dot-sep">/</span>
                  <span>{t.heroBadgeRight}</span>
                </div>
                <h1 className="sr-hero-title">{t.heroTitle}</h1>
                <p className="sr-hero-sub">{t.heroSubtitle}</p>

                <div className="sr-hero-cards">
                  {presets.map((preset, idx) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => void runAnalysis(preset.prompt, locale)}
                      data-spotlight="true"
                      className="sr-hero-card"
                    >
                      <div className="sr-hero-card-top">
                        <span className="sr-pill sr-pill-gold">{preset.category}</span>
                        <span className="sr-mono sr-tabular sr-hint">0{idx + 1}</span>
                      </div>
                      <h2 className="sr-hero-card-title">{preset.title}</h2>
                      <p className="sr-hero-card-prompt">{preset.prompt}</p>
                      <div className="sr-hero-card-cta">
                        <span>{t.launchWorkbench}</span>
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : viewMode === "chatwall" && activeDataset ? (
              /* Burn the Chat Legacy Comparison View */
              <div className="sr-chatwall-wrap">
                <div className="sr-chatwall-banner">
                  <div>
                    <span className="sr-pill sr-pill-amber">{t.chatWallBadge}</span>
                    <h2 className="sr-chatwall-heading">{t.chatWallHeading}</h2>
                    <p className="sr-chatwall-desc">{t.chatWallDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode("workbench")}
                    className="sr-analyze-btn"
                  >
                    {t.backToWorkbench}
                  </button>
                </div>

                <div className="sr-chat-bubble-user">
                  <div className="sr-chat-role sr-mono">{t.chatRoleUser}</div>
                  <div>{activeQuery}</div>
                </div>
                <div className="sr-chat-bubble-ai">
                  <div className="sr-chat-role sr-mono">{t.chatRoleAi}</div>
                  <div className="sr-chat-prose">{activeDataset.legacyChatWall}</div>
                </div>
              </div>
            ) : (
              /* Live Streaming OpenUI Generative Workbench */
              <div className="sr-canvas">
                <Renderer
                  response={openUiStream}
                  library={library}
                  isStreaming={isStreaming}
                  onAction={handleRendererAction}
                />

                {/* Structured Follow-Up Drill-Down Panel */}
                {drillTarget && (
                  <div ref={drillPanelRef} className="sr-drill-container">
                    <div className="sr-drill-bar">
                      <div className="sr-drill-bar-left">
                        <span className="sr-pill sr-pill-teal">{t.followUpBadge}</span>
                        <span className="sr-drill-bar-title">
                          {t.drillingInto} <strong>{drillTarget}</strong>
                          {isDrillStreaming ? ` ${t.streamingSuffix}` : ""}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          drillAbortRef.current?.abort();
                          setDrillTarget(null);
                          setDrillStream(null);
                        }}
                        className="sr-ghost-btn"
                      >
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        <span>{t.closeDeepDive}</span>
                      </button>
                    </div>

                    <Renderer
                      response={drillStream}
                      library={library}
                      isStreaming={isDrillStreaming}
                      onAction={handleRendererAction}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </LocaleProvider>
  );
}
