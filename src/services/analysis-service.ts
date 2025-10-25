import { withDb } from "../lib/db";
import type { OrderFlowEvent, TradeSignal } from "../lib/types";
import { evaluateOrderFlow } from "../lib/ai/decision-graph";
import { analyzeOrderFlow, rationaleFromSignal } from "../lib/ai/analyzer";
import { pushAgentInsight } from "./memory-service";

export async function runOrderFlowPipeline(events: OrderFlowEvent[]) {
  await pushAgentInsight({
    stage: "ingestion",
    description: `Received ${events.length} events for ${new Set(
      events.map((item) => item.instrument)
    ).size} instruments.`
  });

  const analysis = await analyzeOrderFlow(events);
  await pushAgentInsight({
    stage: "analysis",
    description: `Directional bias ${analysis.directional_bias} at conviction ${analysis.conviction.toFixed(
      2
    )}.`
  });

  const signal = await evaluateOrderFlow(events, analysis);

  if (!signal) {
    await pushAgentInsight({
      stage: "decision",
      description: "No actionable signal produced because conviction threshold not met."
    });

    return { analysis, signal: null };
  }

  signal.rationale = await rationaleFromSignal(signal);

  await persistSignal(signal);

  await pushAgentInsight({
    stage: "decision",
    description: `Signal ${signal.direction.toUpperCase()} ${signal.instrument} at ${signal.entry.toFixed(
      2
    )} with confidence ${signal.confidence.toFixed(2)}`
  });

  return { analysis, signal };
}

async function persistSignal(signal: TradeSignal) {
  try {
    await withDb(async (client) => {
      await client.query(
        `
        INSERT INTO trade_signals
        (id, generated_at, instrument, strategy, direction, entry, stop_loss, take_profit, confidence, rationale, status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT (id) DO UPDATE SET
          confidence = EXCLUDED.confidence,
          status = EXCLUDED.status,
          rationale = EXCLUDED.rationale
      `,
        [
          signal.id,
          signal.generatedAt,
          signal.instrument,
          signal.strategy,
          signal.direction,
          signal.entry,
          signal.stopLoss,
          signal.takeProfit,
          signal.confidence,
          JSON.stringify(signal.rationale),
          signal.status
        ]
      );
    });
  } catch (error) {
    console.warn("Skipping signal persistence, database unavailable", error);
  }
}
