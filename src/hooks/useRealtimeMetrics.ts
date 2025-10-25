import { useQuery } from "@tanstack/react-query";
import type { AccountSnapshot, DashboardMetrics, OrderFlowEvent, TradeSignal } from "@/lib/types";

export function useRealtimeMetrics() {
  return useQuery<{
    metrics: DashboardMetrics;
    orderFlow: OrderFlowEvent[];
    accounts: AccountSnapshot[];
  }>({
    queryKey: ["dashboard-metrics"],
    queryFn: async () => {
      const response = await fetch("/api/dashboard/metrics", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Failed to load metrics");
      }

      return response.json();
    },
    refetchInterval: 10_000
  });
}

export function useSignals() {
  return useQuery<TradeSignal[]>({
    queryKey: ["signals"],
    queryFn: async () => {
      const response = await fetch("/api/signals", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to load signals");
      }
      return response.json();
    },
    refetchInterval: 15_000
  });
}
