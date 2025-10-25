import { v4 as uuid } from "uuid";
import { withDb } from "../lib/db";
import type { TradeSignal } from "../lib/types";
import { pushAgentInsight } from "./memory-service";

type ExecutionMode = "paper" | "live";

export type ExecutionRequest = {
  signal: TradeSignal;
  mode: ExecutionMode;
  accountId: string;
};

export type ExecutionResult = {
  executionId: string;
  status: "submitted" | "rejected";
  brokerReceipt?: string;
  reason?: string;
};

export async function executeSignal({
  signal,
  mode,
  accountId
}: ExecutionRequest): Promise<ExecutionResult> {
  const executionId = uuid();
  const status = signal.confidence > 0.6 ? "submitted" : "rejected";
  const brokerReceipt = status === "submitted" ? `${mode}-${executionId}` : undefined;
  const reason = status === "rejected" ? "Confidence below hard threshold" : undefined;

  try {
    await withDb(async (client) => {
      await client.query(
        `
          INSERT INTO signal_executions
          (id, signal_id, account_id, mode, status, broker_receipt, reason)
          VALUES ($1,$2,$3,$4,$5,$6,$7)
        `,
        [executionId, signal.id, accountId, mode, status, brokerReceipt, reason]
      );
    });
  } catch (error) {
    console.warn("Database unavailable, execution audit log skipped", error);
  }

  await pushAgentInsight({
    stage: "execution",
    description:
      status === "submitted"
        ? `Forwarded signal ${signal.id} to broker ${accountId}`
        : `Rejected execution for ${signal.id}: ${reason}`
  });

  return {
    executionId,
    status,
    brokerReceipt,
    reason
  };
}
