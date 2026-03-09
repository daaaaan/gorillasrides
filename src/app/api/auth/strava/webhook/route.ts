import { NextRequest } from "next/server";
import type { StravaWebhookEvent } from "@/lib/strava/types";

// Webhook validation (Strava sends GET to verify)
export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("hub.mode");
  const token = request.nextUrl.searchParams.get("hub.verify_token");
  const challenge = request.nextUrl.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.STRAVA_WEBHOOK_VERIFY_TOKEN) {
    return Response.json({ "hub.challenge": challenge });
  }

  return Response.json({ error: "Invalid token" }, { status: 403 });
}

// Webhook events (Strava pushes activity events)
export async function POST(request: NextRequest) {
  const event: StravaWebhookEvent = await request.json();

  // Handle activity events
  if (event.object_type === "activity" && event.aspect_type === "create") {
    // Queue a sync for this athlete's recent activities
    // For now, we rely on the daily cron to pick up new activities
    // A more sophisticated approach would trigger an immediate sync here
    console.log(
      `Webhook: new activity ${event.object_id} by athlete ${event.owner_id}`
    );
  }

  // Handle athlete deauthorization
  if (
    event.object_type === "athlete" &&
    event.updates?.authorized === "false"
  ) {
    console.log(`Webhook: athlete ${event.owner_id} deauthorized`);
    // The disconnect endpoint handles cleanup
    // This is a backup in case the user deauths from Strava directly
  }

  return Response.json({ ok: true });
}
