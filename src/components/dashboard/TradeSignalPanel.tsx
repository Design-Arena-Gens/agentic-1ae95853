"use client";

import type { TradeSignal } from "@/lib/types";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";

type Props = {
  signal: TradeSignal | null;
  onExecute: (payload: { signalId: string; accountId: string; mode: "paper" | "live" }) => void;
};

export function TradeSignalPanel({ signal, onExecute }: Props) {
  if (!signal) {
    return (
      <Card title="Latest Signal">
        <div className="flex h-40 items-center justify-center text-sm text-gray-500">
          Awaiting sufficient conviction from the decision graph.
        </div>
      </Card>
    );
  }

  return (
    <Card
      title="Latest Signal"
      action={
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              onExecute({ signalId: signal.id, accountId: "paper-001", mode: "paper" })
            }
          >
            Paper Trade
          </Button>
          <Button onClick={() => onExecute({ signalId: signal.id, accountId: "live-001", mode: "live" })}>
            Live Route
          </Button>
        </div>
      }
    >
      <div className="flex items-center justify-between rounded-lg border border-white/5 bg-black/30 p-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500">{signal.strategy}</p>
          <p className="text-xl font-bold text-white">{signal.instrument}</p>
          <p className="text-sm text-gray-400">
            Entry {signal.entry.toFixed(2)} · Stop {signal.stopLoss.toFixed(2)} · Target{" "}
            {signal.takeProfit.toFixed(2)}
          </p>
          <div className="mt-3 space-y-1 text-xs text-gray-400">
            {signal.rationale.map((item, index) => (
              <p key={index}>• {item}</p>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-gray-500">Confidence</p>
          <p className="text-3xl font-bold text-accent-yellow">{(signal.confidence * 100).toFixed(1)}%</p>
          <p className="mt-2 rounded-full bg-white/5 px-3 py-1 text-xs uppercase text-gray-300">
            {signal.direction === "long" ? "Long Bias" : "Short Bias"}
          </p>
        </div>
      </div>
    </Card>
  );
}
