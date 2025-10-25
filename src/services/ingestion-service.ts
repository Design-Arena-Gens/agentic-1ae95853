import { v4 as uuid } from "uuid";
import { withDb } from "../lib/db";
import type { OrderFlowEvent } from "../lib/types";

export async function persistOrderFlow(events: Omit<OrderFlowEvent, "id">[]) {
  const records = events.map((event) => ({
    ...event,
    id: uuid()
  }));

  try {
    await withDb(async (client) => {
      const params: Array<string | number | null> = [];
      const placeholders = records
        .map((event, index) => {
          const base = index * 9;
          params.push(
            event.id,
            event.capturedAt,
            event.instrument,
            event.side,
            event.price,
            event.size,
            event.venue,
            event.confidence,
            event.liquidityZone ?? null
          );
          return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${
            base + 7
          }, $${base + 8}, $${base + 9})`;
        })
        .join(",");

      await client.query(
        `
        INSERT INTO order_flow_events
        (id, captured_at, instrument, side, price, size, venue, confidence, liquidity_zone)
        VALUES ${placeholders}
        ON CONFLICT (id) DO NOTHING
      `,
        params
      );
    });
  } catch (error) {
    console.warn("Failed to persist order flow, running in stateless mode", error);
  }

  return records;
}
