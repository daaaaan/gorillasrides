import { NextRequest } from "next/server";
import { getRiderProfile } from "@/lib/stats/queries";
import { errorResponse } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const profile = await getRiderProfile(id);
    if (!profile) {
      return Response.json({ error: "Rider not found" }, { status: 404 });
    }
    return Response.json(profile);
  } catch (error) {
    return errorResponse(error);
  }
}
