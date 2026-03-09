import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { decrypt } from "@/lib/crypto";
import { deauthorize } from "@/lib/strava/client";

export async function POST(request: NextRequest) {
  const athleteId = request.cookies.get("strava_athlete_id")?.value;
  if (!athleteId) {
    return Response.json({ error: "Not connected" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: rider } = await supabase
    .from("riders")
    .select("id, strava_access_token_enc")
    .eq("strava_athlete_id", Number(athleteId))
    .single();

  if (rider?.strava_access_token_enc) {
    try {
      const token = decrypt(rider.strava_access_token_enc);
      await deauthorize(token);
    } catch {
      // Best effort deauth with Strava
    }
  }

  // Anonymize rider data
  if (rider) {
    await supabase
      .from("riders")
      .update({
        display_name: "[Former Member]",
        profile_photo_url: null,
        strava_access_token_enc: null,
        strava_refresh_token_enc: null,
        strava_token_expires_at: null,
        strava_scope: null,
        deauthorized_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", rider.id);
  }

  const response = NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_SITE_URL}?disconnected=true`
  );
  response.cookies.delete("strava_athlete_id");
  return response;
}
