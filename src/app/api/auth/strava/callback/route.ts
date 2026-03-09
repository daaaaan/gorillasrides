import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { encrypt } from "@/lib/crypto";
import type { StravaTokenResponse } from "@/lib/strava/types";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}?error=strava_denied`
    );
  }

  // Exchange code for tokens
  const tokenResponse = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}?error=strava_token_failed`
    );
  }

  const tokens: StravaTokenResponse = await tokenResponse.json();
  const supabase = createServiceClient();

  // Check if this athlete is an admin
  const { data: config } = await supabase
    .from("app_config")
    .select("value")
    .eq("key", "admin_athlete_ids")
    .single();

  const adminIds: number[] = config?.value ?? [];
  const isAdmin = adminIds.includes(tokens.athlete.id);

  // Upsert rider
  await supabase.from("riders").upsert(
    {
      strava_athlete_id: tokens.athlete.id,
      display_name: `${tokens.athlete.firstname} ${tokens.athlete.lastname}`,
      profile_photo_url: tokens.athlete.profile_medium,
      is_admin: isAdmin,
      strava_access_token_enc: encrypt(tokens.access_token),
      strava_refresh_token_enc: encrypt(tokens.refresh_token),
      strava_token_expires_at: new Date(tokens.expires_at * 1000).toISOString(),
      strava_scope: "read,activity:read_all",
      deauthorized_at: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "strava_athlete_id" }
  );

  // Set a simple cookie with the rider's strava athlete ID for session
  const response = NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_SITE_URL}?connected=true`
  );
  response.cookies.set("strava_athlete_id", String(tokens.athlete.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
  });

  return response;
}
