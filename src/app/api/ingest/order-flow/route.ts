import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { persistOrderFlow } from "@/services/ingestion-service";
import { runOrderFlowPipeline } from "@/services/analysis-service";

const eventSchema = z.object({
  capturedAt: z.string(),
  instrument: z.string(),
  side: z.enum(["buy", "sell"]),
  price: z.number(),
  size: z.number(),
  venue: z.string(),
  confidence: z.number().min(0).max(1),
  liquidityZone: z.string().optional()
});

const payloadSchema = z.object({
  events: z.array(eventSchema).min(1)
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = payloadSchema.parse(body);

  const persisted = await persistOrderFlow(parsed.events);
  const { analysis, signal } = await runOrderFlowPipeline(persisted);

  return NextResponse.json({
    status: "accepted",
    analysis,
    signal
  });
}
