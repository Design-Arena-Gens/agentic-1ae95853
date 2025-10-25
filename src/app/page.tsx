"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertsFeed, type Alert } from "@/components/dashboard/AlertsFeed";
import { OrderFlowStream } from "@/components/dashboard/OrderFlowStream";
import { AccountSummary } from "@/components/dashboard/AccountSummary";
import { TradeSignalPanel } from "@/components/dashboard/TradeSignalPanel";
import { AgentTimeline } from "@/components/dashboard/AgentTimeline";
import { useRealtimeMetrics, useSignals } from "@/hooks/useRealtimeMetrics";
import type { AgentInsight, TradeSignal } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Loader2, RefreshCw } from "lucide-react";

const demoAlerts: Alert[] = [
  {
    id: "alert-1",
    timestamp: new Date().toISOString(),
    severity: "warning",
    message: "Latency spike detected on CME feed. Failing over to redundant provider."
  },
  {
    id: "alert-2",
    timestamp: new Date().toISOString(),
    severity: "critical",
    message: "Live account margin utilization above 75%. Suggest scaling out of ES futures."
  },
  {
    id: "alert-3",
    timestamp: new Date().toISOString(),
    severity: "info",
    message: "NinjaTrader broker heartbeat restored after 1.2s gap."
  }
];

export default function Home() {
  const { data, isLoading, refetch } = useRealtimeMetrics();
  const { data: signals } = useSignals();
  const [latestSignal, setLatestSignal] = useState<TradeSignal | null>(null);
  const [timeline, setTimeline] = useState<AgentInsight[]>([]);
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    if (signals && signals.length) {
      setLatestSignal(signals[0]);
    }
  }, [signals]);

  useEffect(() => {
    if (!data) return;
    const syntheticTimeline: AgentInsight[] = [
      {
        id: "insight-1",
        happenedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        stage: "ingestion",
        description: `Captured ${data.orderFlow.length} order flow events from multi-venue stream.`
      },
      {
        id: "insight-2",
        happenedAt: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
        stage: "analysis",
        description: "Detected hidden liquidity zone in ESZ4 with persistent iceberg absorption."
      },
      {
        id: "insight-3",
        happenedAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
        stage: "decision",
        description: "Agentic ensemble reached consensus on long continuation pattern."
      },
      {
        id: "insight-4",
        happenedAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
        stage: "execution",
        description: "Paper trade routed to NinjaTrader sandbox for validation."
      }
    ];
    setTimeline(syntheticTimeline);
  }, [data]);

  const headline = useMemo(() => {
    if (!data) return "Loading institutional-grade intelligence...";
    const label =
      data.metrics.winRate > 0.6 ? "Alpha posture confirmed" : "Monitoring volatility regime...";
    return `${label} · Signals today ${data.metrics.signalsToday}`;
  }, [data]);

  const handleExecute = async ({
    signalId,
    accountId,
    mode
  }: {
    signalId: string;
    accountId: string;
    mode: "paper" | "live";
  }) => {
    try {
      setExecuting(true);
      const response = await fetch("/api/signals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signalId, accountId, mode })
      });
      if (!response.ok) throw new Error("Execution failed");
      await refetch();
    } finally {
      setExecuting(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-10">
      <header className="mb-10 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-blue-400">Agentic Intelligence</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Institutional Trading Control Center</h1>
          <p className="mt-3 text-sm text-gray-400">{headline}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => refetch()} disabled={isLoading || executing}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Sync Now
          </Button>
          <Button
            variant="outline"
            className="flex items-center gap-2"
            disabled={executing || !latestSignal}
            onClick={() =>
              latestSignal &&
              handleExecute({ signalId: latestSignal.id, accountId: "paper-001", mode: "paper" })
            }
          >
            {executing ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>Auto-Rebalance</span>}
          </Button>
        </div>
      </header>

      {isLoading && (
        <div className="flex min-h-[200px] items-center justify-center text-gray-500">
          <Loader2 className="mr-3 h-5 w-5 animate-spin" />
          Orchestrating multi-agent inference...
        </div>
      )}

      {data && (
        <motion.section
          layout
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-8"
        >
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <TradeSignalPanel signal={latestSignal} onExecute={handleExecute} />
              <OrderFlowStream events={data.orderFlow} />
            </div>
            <div className="space-y-6">
              <AlertsFeed alerts={demoAlerts} />
              <div className="rounded-xl border border-white/5 bg-black/40 p-4 text-sm text-gray-300">
                <p className="text-xs uppercase tracking-[0.4em] text-gray-500">Latency</p>
                <p className="mt-2 text-2xl font-bold text-accent-yellow">
                  {data.metrics.latencyMs.toFixed(0)} ms
                </p>
                <p className="mt-3 text-xs text-gray-500">
                  End-to-end ingestion to decision latency across the orchestrator stack.
                </p>
              </div>
            </div>
          </div>

          <AccountSummary accounts={data.accounts} />

          <AgentTimeline insights={timeline} />
        </motion.section>
      )}
    </main>
  );
}
