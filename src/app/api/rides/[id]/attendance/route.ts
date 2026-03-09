import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("attendance")
      .select("*, riders(display_name, profile_photo_url)")
      .eq("ride_id", id);
    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(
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
    const { data: admin } = await supabase
      .from("riders")
      .select("is_admin")
      .eq("strava_athlete_id", Number(athleteId))
      .single();
    if (!admin?.is_admin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const { rider_name } = await request.json();

    // Find or create rider
    let { data: rider } = await supabase
      .from("riders")
      .select("id")
      .eq("display_name", rider_name)
      .single();

    if (!rider) {
      const { data: newRider, error: riderError } = await supabase
        .from("riders")
        .insert({ display_name: rider_name })
        .select("id")
        .single();
      if (riderError) throw riderError;
      rider = newRider;
    }

    // Create attendance
    const { data, error } = await supabase
      .from("attendance")
      .upsert(
        { rider_id: rider!.id, ride_id: id, source: "manual" },
        { onConflict: "rider_id,ride_id" }
      )
      .select()
      .single();

    if (error) throw error;
    return Response.json(data, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
