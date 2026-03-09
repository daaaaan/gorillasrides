import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Admin check
    const athleteId = request.cookies.get("strava_athlete_id")?.value;
    if (!athleteId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const supabase = createServiceClient();
    const { data: rider } = await supabase
      .from("riders")
      .select("is_admin")
      .eq("strava_athlete_id", Number(athleteId))
      .single();
    if (!rider?.is_admin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { is_cancelled, cancellation_reason } = body;

    const { data, error } = await supabase
      .from("rides")
      .update({
        is_cancelled,
        cancellation_reason: is_cancelled ? cancellation_reason : null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
