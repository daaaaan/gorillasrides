import { createServiceClient } from "@/lib/supabase/service";
import { encrypt, decrypt } from "@/lib/crypto";
import type { StravaTokenResponse } from "./types";

const STRAVA_TOKEN_URL = "https://www.strava.com/oauth/token";

export async function refreshStravaToken(riderId: string): Promise<string> {
  const supabase = createServiceClient();

  const { data: rider, error } = await supabase
    .from("riders")
    .select("strava_refresh_token_enc, strava_token_expires_at")
    .eq("id", riderId)
    .single();

  if (error || !rider?.strava_refresh_token_enc) {
    throw new Error(`No refresh token found for rider ${riderId}`);
  }

  // Check if current token is still valid (5 min buffer)
  const expiresAt = new Date(rider.strava_token_expires_at).getTime();
  if (Date.now() < expiresAt - 5 * 60 * 1000) {
    // Token still valid, decrypt and return the access token
    const { data: fullRider } = await supabase
      .from("riders")
      .select("strava_access_token_enc")
      .eq("id", riderId)
      .single();
    return decrypt(fullRider!.strava_access_token_enc);
  }

  // Refresh the token
  const refreshToken = decrypt(rider.strava_refresh_token_enc);

  const response = await fetch(STRAVA_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error(`Strava token refresh failed: ${response.status}`);
  }

  const tokens: StravaTokenResponse = await response.json();

  // Update stored tokens
  await supabase
    .from("riders")
    .update({
      strava_access_token_enc: encrypt(tokens.access_token),
      strava_refresh_token_enc: encrypt(tokens.refresh_token),
      strava_token_expires_at: new Date(tokens.expires_at * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", riderId);

  return tokens.access_token;
}
