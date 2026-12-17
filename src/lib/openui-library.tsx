"use client";

import React from "react";
import {
  createLibrary,
  defineAction,
  defineComponent,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod";

import { ComparisonMatrix } from "@/components/genui/ComparisonMatrix";
import { CostSimulator } from "@/components/genui/CostSimulator";
import { DrillDownPanel } from "@/components/genui/DrillDownPanel";
import { MetricChart } from "@/components/genui/MetricChart";
import { ToolTraceBar } from "@/components/genui/ToolTraceBar";
import { VerdictBanner } from "@/components/genui/VerdictBanner";
import { WorkbenchView } from "@/components/genui/Workbench";

export const DrillDownAction = defineAction({
  name: "DrillDown",
  description: "Open a structured deep-dive panel for a specific contender.",
  params: z.object({
    contender: z.string(),
  }),
});

const ToolTraceCallSchema = z.object({
  tool: z.string(),
  query: z.string(),
  latencyMs: z.number(),
  status: z.enum(["running", "completed", "cached", "error"]),
  source: z.string().optional(),
});

export const ToolTraceBarComponent = defineComponent({
  name: "ToolTraceBar",
  description:
    "Displays live or completed Monid tool lookups (tool name, query, latency in ms, and status badge).",
  props: z.object({
    mode: z.enum(["live", "demo"]),
    calls: z.array(ToolTraceCallSchema),
  }),
  component: ({ props }) => <ToolTraceBar mode={props.mode} calls={props.calls} />,
});

const ContenderSummarySchema = z.object({
  name: z.string(),
  role: z.string(),
  score: z.number(),
  badge: z.string().optional(),
});

export const VerdictBannerComponent = defineComponent({
  name: "VerdictBanner",
  description:
    "Displays the recommended winner, confidence score (0-100), best-for tag, 2-3 trade-off bullets, and clickable contender cards for drill-down.",
  props: z.object({
    winner: z.string(),
    tagline: z.string(),
    confidence: z.number(),
    bestFor: z.string(),
    tradeoffs: z.array(z.string()),
    contenders: z.array(ContenderSummarySchema).optional(),
  }),
  component: function VerdictBannerWrapper({ props }) {
    const triggerAction = useTriggerAction();
    return (
      <VerdictBanner
        winner={props.winner}
        tagline={props.tagline}
        confidence={props.confidence}
        bestFor={props.bestFor}
        tradeoffs={props.tradeoffs}
        contenders={props.contenders}
        onDrillDown={(contender) =>
          triggerAction(`Drill down into ${contender}`, undefined, {
            type: "drill_down",
            params: { contender },
          })
        }
      />
    );
  },
});

const MatrixColumnSchema = z.object({
  key: z.string(),
  label: z.string(),
  unit: z.string().optional(),
  higherIsBetter: z.boolean().optional(),
});

const MatrixRowSchema = z.object({
  contender: z.string(),
  tagline: z.string().optional(),
  values: z.record(z.string(), z.union([z.string(), z.number()])),
  numericValues: z.record(z.string(), z.number()).optional(),
});

export const ComparisonMatrixComponent = defineComponent({
  name: "ComparisonMatrix",
  description:
    "Sortable comparison table with automatic best-in-column highlighting. Include numericValues for every numeric column so sorting and best-value pills work cleanly.",
  props: z.object({
    title: z.string(),
    columns: z.array(MatrixColumnSchema),
    rows: z.array(MatrixRowSchema),
    winnerName: z.string().optional(),
  }),
  component: function ComparisonMatrixWrapper({ props }) {
    const triggerAction = useTriggerAction();
    return (
      <ComparisonMatrix
        title={props.title}
        columns={props.columns}
        rows={props.rows}
        winnerName={props.winnerName}
        onDrillDown={(contender) =>
          triggerAction(`Drill down into ${contender}`, undefined, {
            type: "drill_down",
            params: { contender },
          })
        }
      />
    );
  },
});

const MetricSeriesSchema = z.object({
  name: z.string(),
  color: z.string().optional(),
  values: z.array(z.number()),
});

export const MetricChartComponent = defineComponent({
  name: "MetricChart",
  description:
    "Interactive Bar / Radar chart comparing normalized 0-100 scores across cost, speed, capability, and operational metrics.",
  props: z.object({
    title: z.string(),
    metrics: z.array(z.string()),
    series: z.array(MetricSeriesSchema),
    defaultView: z.enum(["bar", "radar"]).optional(),
  }),
  component: ({ props }) => (
    <MetricChart
      title={props.title}
      metrics={props.metrics}
      series={props.series}
      defaultView={props.defaultView}
    />
  ),
});

const CostContenderSchema = z.object({
  name: z.string(),
  baseMonthlyCost: z.number(),
  costPerMillionTokens: z.number(),
  note: z.string().optional(),
});

export const CostSimulatorComponent = defineComponent({
  name: "CostSimulator",
  description:
    "Interactive client-side slider (monthly volume 1-500) that dynamically recalculates monthly cost per contender and highlights when the cost winner flips.",
  props: z.object({
    title: z.string(),
    unitLabel: z.string(),
    contenders: z.array(CostContenderSchema),
    minVolume: z.number().optional(),
    maxVolume: z.number().optional(),
    defaultVolume: z.number().optional(),
  }),
  component: ({ props }) => (
    <CostSimulator
      title={props.title}
      unitLabel={props.unitLabel}
      minVolume={props.minVolume}
      maxVolume={props.maxVolume}
      defaultVolume={props.defaultVolume}
      contenders={props.contenders}
    />
  ),
});

export const DrillDownPanelComponent = defineComponent({
  name: "DrillDownPanel",
  description:
    "Structured deep-dive panel for a single contender showing summary, strengths, gotchas, production checklist, and a quick-start config snippet.",
  props: z.object({
    contender: z.string(),
    category: z.string(),
    summary: z.string(),
    strengths: z.array(z.string()),
    gotchas: z.array(z.string()),
    productionChecklist: z.array(z.string()),
    snippetLabel: z.string().optional(),
    snippetCode: z.string().optional(),
  }),
  component: ({ props }) => (
    <DrillDownPanel
      contender={props.contender}
      category={props.category}
      summary={props.summary}
      strengths={props.strengths}
      gotchas={props.gotchas}
      productionChecklist={props.productionChecklist}
      snippetLabel={props.snippetLabel}
      snippetCode={props.snippetCode}
    />
  ),
});

const WorkbenchChildRef = z.union([
  ToolTraceBarComponent.ref,
  VerdictBannerComponent.ref,
  ComparisonMatrixComponent.ref,
  MetricChartComponent.ref,
  CostSimulatorComponent.ref,
  DrillDownPanelComponent.ref,
]);

export const WorkbenchComponent = defineComponent({
  name: "Workbench",
  description:
    "Top-level StackRadar decision workbench container holding the header and structured decision panels.",
  props: z.object({
    title: z.string(),
    children: z.array(WorkbenchChildRef),
    subtitle: z.string().optional(),
    category: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <WorkbenchView title={props.title} subtitle={props.subtitle} category={props.category}>
      {renderNode(props.children)}
    </WorkbenchView>
  ),
});

export const library = createLibrary({
  id: "stackradar",
  root: "Workbench",
  components: [
    WorkbenchComponent,
    ToolTraceBarComponent,
    VerdictBannerComponent,
    ComparisonMatrixComponent,
    MetricChartComponent,
    CostSimulatorComponent,
    DrillDownPanelComponent,
  ],
  actions: [DrillDownAction],
  componentGroups: [
    {
      name: "Decision Workbench",
      components: [
        "Workbench",
        "ToolTraceBar",
        "VerdictBanner",
        "ComparisonMatrix",
        "MetricChart",
        "CostSimulator",
        "DrillDownPanel",
      ],
    },
  ],
});
