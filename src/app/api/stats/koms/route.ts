import { NextRequest } from "next/server";
import { getKomLeaderboard } from "@/lib/stats/queries";
import { errorResponse } from "@/lib/errors";
import type { Period } from "@/lib/stats/types";

export async function GET(request: NextRequest) {
  try {
    const period = (request.nextUrl.searchParams.get("period") ?? "alltime") as Period;
    const data = await getKomLeaderboard(period);
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
