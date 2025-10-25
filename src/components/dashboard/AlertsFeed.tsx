"use client";

import { Card } from "../ui/Card";

export type Alert = {
  id: string;
  timestamp: string;
  severity: "info" | "warning" | "critical";
  message: string;
};

type Props = {
  alerts: Alert[];
};

const severityStyles: Record<Alert["severity"], string> = {
  info: "border-blue-500/40 text-blue-200",
  warning: "border-yellow-500/40 text-yellow-200",
  critical: "border-red-500/40 text-red-300"
};

export function AlertsFeed({ alerts }: Props) {
  return (
    <Card title="Risk & Compliance Alerts">
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-lg border bg-black/40 px-4 py-3 text-sm ${severityStyles[alert.severity]}`}
          >
            <p className="text-xs uppercase tracking-widest text-gray-500">
              {new Date(alert.timestamp).toLocaleTimeString()}
            </p>
            <p>{alert.message}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
