import { NextRequest } from "next/server";
import { getLeaderboard } from "@/lib/stats/queries";
import { errorResponse } from "@/lib/errors";
import type { LeaderboardType, Period } from "@/lib/stats/types";

export async function GET(request: NextRequest) {
  try {
    const type = (request.nextUrl.searchParams.get("type") ?? "attendance") as LeaderboardType;
    const period = (request.nextUrl.searchParams.get("period") ?? "alltime") as Period;

    const validTypes: LeaderboardType[] = ["attendance", "speed", "distance", "elevation"];
    if (!validTypes.includes(type)) {
      return Response.json({ error: "Invalid type" }, { status: 400 });
    }

    const data = await getLeaderboard(type, period);
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
