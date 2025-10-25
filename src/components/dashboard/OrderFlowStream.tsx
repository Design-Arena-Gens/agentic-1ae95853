"use client";

import type { OrderFlowEvent } from "@/lib/types";
import { Card } from "../ui/Card";
import clsx from "clsx";

type Props = {
  events: OrderFlowEvent[];
};

export function OrderFlowStream({ events }: Props) {
  return (
    <Card title="Real-time Order Flow">
      <div className="space-y-2">
        {events.map((event) => (
          <div
            key={event.id}
            className={clsx(
              "flex items-center justify-between rounded-lg border border-white/5 bg-black/30 px-3 py-2",
              event.side === "buy" ? "border-accent-green/30" : "border-accent-red/30"
            )}
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">{event.instrument}</p>
              <p className="text-sm text-gray-300">
                {event.venue} · LQZ {event.liquidityZone ?? "N/A"}
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Metric label={event.side.toUpperCase()} value={event.price} highlight />
              <Metric label="Size" value={event.size} />
              <Metric label="Confidence" value={event.confidence * 100} suffix="%" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Metric({
  label,
  value,
  suffix,
  highlight
}: {
  label: string;
  value: number;
  suffix?: string;
  highlight?: boolean;
}) {
  return (
    <div className="text-right">
      <p className="text-[0.65rem] uppercase tracking-widest text-gray-500">{label}</p>
      <p className={clsx("text-sm font-semibold", highlight ? "text-accent-green" : "text-gray-200")}>
        {value.toFixed(2)}
        {suffix ?? ""}
      </p>
    </div>
  );
}
