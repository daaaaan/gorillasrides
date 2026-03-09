import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
    const { label } = await request.json();

    const { data, error } = await supabase
      .from("pub_clusters")
      .update({ label, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
