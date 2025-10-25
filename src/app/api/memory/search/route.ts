import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchSimilarInsights } from "@/services/memory-service";

const schema = z.object({
  query: z.string().min(3)
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { query } = schema.parse(body);

  const results = await searchSimilarInsights(query);

  return NextResponse.json({ results });
}
