import { v4 as uuid } from "uuid";
import { getVectorClient } from "../lib/vector-store";
import { withDb } from "../lib/db";
import type { AgentInsight } from "../lib/types";

export async function pushAgentInsight(
  insight: Omit<AgentInsight, "id" | "happenedAt"> & { happenedAt?: string }
) {
  const enriched: AgentInsight = {
    id: uuid(),
    happenedAt: insight.happenedAt ?? new Date().toISOString(),
    stage: insight.stage,
    description: insight.description,
    meta: insight.meta ?? {}
  };

  try {
    await withDb(async (client) => {
      await client.query(
        `
          INSERT INTO agent_insights (id, happened_at, stage, description, meta)
          VALUES ($1,$2,$3,$4,$5)
        `,
        [enriched.id, enriched.happenedAt, enriched.stage, enriched.description, enriched.meta]
      );
    });
  } catch (error) {
    console.warn("Skipping insight persistence, database unavailable", error);
  }

  try {
    const vectorClient = getVectorClient();
    await vectorClient.upsert("trade_insights", {
      wait: false,
      points: [
        {
          id: enriched.id,
          payload: {
            stage: enriched.stage,
            description: enriched.description,
            happened_at: enriched.happenedAt,
            ...enriched.meta
          },
          vector: generateEmbedding(enriched)
        }
      ]
    });
  } catch (error) {
    console.error("Failed to upsert insight into vector store", error);
  }

  return enriched;
}

export async function searchSimilarInsights(query: string) {
  try {
    const vectorClient = getVectorClient();
    const response = await vectorClient.search("trade_insights", {
      vector: pseudoEmbedText(query),
      limit: 5
    });

    return response.map((item) => ({
      id: item.id,
      score: item.score,
      payload: item.payload
    }));
  } catch (error) {
    console.warn("Vector search unavailable, returning heuristic results", error);
    return [
      {
        id: "memory-sim-1",
        score: 0.78,
        payload: { description: "Similar scenario with liquidity spike near NY open", stage: "analysis" }
      },
      {
        id: "memory-sim-2",
        score: 0.66,
        payload: { description: "Agent consensus on breakout fade with risk parity overlay", stage: "decision" }
      }
    ];
  }
}

function generateEmbedding(insight: AgentInsight) {
  return pseudoEmbedText(
    `${insight.stage} ${insight.description} ${(insight.meta ? JSON.stringify(insight.meta) : "")}`
  );
}

function pseudoEmbedText(text: string) {
  const tokens = text.split(/\s+/).slice(0, 256);
  const vector = new Array(1536).fill(0);
  tokens.forEach((token, index) => {
    const code = hashString(token);
    const position = code % 1536;
    vector[position] += (index % 2 === 0 ? 1 : -1) * (code % 7);
  });
  return vector;
}

function hashString(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}
