import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase.from("app_config").select("*");
    if (error) throw error;
    const config = Object.fromEntries(data.map((r) => [r.key, r.value]));
    return Response.json(config);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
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

    const updates = await request.json();
    for (const [key, value] of Object.entries(updates)) {
      await supabase
        .from("app_config")
        .upsert({
          key,
          value: value as Record<string, unknown>,
          updated_at: new Date().toISOString(),
        });
    }
    return Response.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
