import { NextResponse } from "next/server";
import { getDashboardMetrics } from "@/services/dashboard-service";
import { latestOrderFlow } from "@/services/orderflow-service";
import { getAccountSnapshots } from "@/services/account-service";
import { pushAgentInsight } from "@/services/memory-service";

export async function GET() {
  const [metrics, orderFlow, accounts] = await Promise.all([
    getDashboardMetrics(),
    latestOrderFlow(),
    getAccountSnapshots("default-user")
  ]);

  await pushAgentInsight({
    stage: "post_trade",
    description: "Dashboard metrics requested from UI."
  });

  return NextResponse.json({
    metrics,
    orderFlow,
    accounts
  });
}
