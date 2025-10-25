"use client";

import type { AgentInsight } from "@/lib/types";
import { Card } from "../ui/Card";

type Props = {
  insights: AgentInsight[];
};

export function AgentTimeline({ insights }: Props) {
  return (
    <Card title="Agent Timeline">
      <div className="space-y-4">
        {insights.map((insight) => (
          <div key={insight.id} className="relative pl-4">
            <div className="absolute left-0 top-2 h-2 w-2 -translate-x-1 rounded-full bg-accent-blue" />
            <p className="text-xs text-gray-500">
              {new Date(insight.happenedAt).toLocaleTimeString()} · {insight.stage}
            </p>
            <p className="text-sm text-gray-200">{insight.description}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
