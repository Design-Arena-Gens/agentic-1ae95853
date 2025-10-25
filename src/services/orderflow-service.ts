import { withDb } from "../lib/db";
import type { OrderFlowEvent } from "../lib/types";

export async function latestOrderFlow(limit = 25): Promise<OrderFlowEvent[]> {
  try {
    const rows = await withDb(async (client) => {
      const { rows: data } = await client.query(
        `
          SELECT
            id,
            captured_at,
            instrument,
            side,
            price,
            size,
            venue,
            confidence,
            liquidity_zone
          FROM order_flow_events
          ORDER BY captured_at DESC
          LIMIT $1
        `,
        [limit]
      );

      return data;
    });

    return rows.map((row) => ({
      id: row.id,
      capturedAt: row.captured_at,
      instrument: row.instrument,
      side: row.side,
      price: Number(row.price),
      size: Number(row.size),
      venue: row.venue,
      confidence: Number(row.confidence),
      liquidityZone: row.liquidity_zone ?? undefined
    }));
  } catch (error) {
    console.warn("DB unavailable, falling back to synthetic order flow", error);
    return generateSyntheticOrderFlow(limit);
  }
}

function generateSyntheticOrderFlow(limit: number): OrderFlowEvent[] {
  const instruments = ["ESZ4", "NQZ4", "CLX4", "GCZ4"];
  const venues = ["CME", "NYMEX", "ICE", "EUREX"];
  const results: OrderFlowEvent[] = [];
  for (let i = 0; i < limit; i += 1) {
    const instrument = instruments[i % instruments.length];
    const base = 4500 + i * 1.5;
    results.push({
      id: `synthetic-${i}`,
      capturedAt: new Date(Date.now() - i * 1000).toISOString(),
      instrument,
      side: i % 2 === 0 ? "buy" : "sell",
      price: Number((base + Math.random() * 4).toFixed(2)),
      size: Number((Math.random() * 50 + 5).toFixed(2)),
      venue: venues[i % venues.length],
      confidence: Number((0.55 + Math.random() * 0.4).toFixed(2)),
      liquidityZone: `L${Math.floor(Math.random() * 4) + 1}`
    });
  }
  return results;
}
