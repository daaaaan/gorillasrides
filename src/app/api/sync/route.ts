import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export const maxDuration = 300; // 5 minutes for Pro plan

export async function POST(request: NextRequest) {
  try {
    // Verify this is from cron or admin
    const authHeader = request.headers.get("authorization");
    const isCron = authHeader === `Bearer ${process.env.CRON_SECRET}`;

    if (!isCron) {
      // Check if admin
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
    }

    const supabase = createServiceClient();

    // Create sync log entry
    const { data: syncLog } = await supabase
      .from("sync_log")
      .insert({ sync_type: "full", status: "running" })
      .select("id")
      .single();

    const syncId = syncLog!.id;
    let ridersProcessed = 0;
    const errors: Record<string, string> = {};

    try {
      // Step 1: Get detection config
      const { data: configRow } = await supabase
        .from("app_config")
        .select("value")
        .eq("key", "ride_detection")
        .single();

      const config = configRow?.value ?? {
        day: 3,
        start_hour: 17,
        end_hour: 21,
        min_distance_m: 5000,
        timezone: "Europe/London",
      };

      // Step 2: Get all connected riders
      const { data: riders } = await supabase
        .from("riders")
        .select("id, strava_athlete_id, strava_access_token_enc, strava_token_expires_at")
        .not("strava_access_token_enc", "is", null)
        .is("deauthorized_at", null);

      if (!riders?.length) {
        await supabase
          .from("sync_log")
          .update({
            status: "completed",
            riders_processed: 0,
            completed_at: new Date().toISOString(),
          })
          .eq("id", syncId);
        return Response.json({ message: "No riders to sync", syncId });
      }

      // Step 3: Sync each rider's activities
      const { refreshStravaToken } = await import("@/lib/strava/tokens");
      const { getAthleteActivities, getActivity } = await import("@/lib/strava/client");
      const { processActivityForAttendance } = await import("@/lib/rides/attendance");
      const { processSegmentEfforts } = await import("@/lib/rides/segments");

      // Look back 7 days for recent activities
      const after = Math.floor((Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000);

      for (const rider of riders) {
        try {
          const accessToken = await refreshStravaToken(rider.id);
          const activities = await getAthleteActivities(accessToken, after);

          for (const activity of activities) {
            const recorded = await processActivityForAttendance(
              rider.id,
              activity,
              config
            );

            if (recorded) {
              // Fetch full activity with segment efforts
              try {
                const fullActivity = await getActivity(activity.id, accessToken);
                // Get the attendance record for segment processing
                const { data: att } = await supabase
                  .from("attendance")
                  .select("id")
                  .eq("rider_id", rider.id)
                  .eq("strava_activity_id", activity.id)
                  .single();
                if (att && fullActivity.segment_efforts?.length) {
                  await processSegmentEfforts(rider.id, att.id, fullActivity);
                }
              } catch (segErr) {
                console.error(`Segment sync error for activity ${activity.id}:`, segErr);
              }
            }
          }

          ridersProcessed++;
        } catch (riderErr) {
          const msg = riderErr instanceof Error ? riderErr.message : "Unknown error";
          errors[rider.id] = msg;
          console.error(`Sync error for rider ${rider.id}:`, msg);
        }
      }

      // Step 4: Update sync log
      await supabase
        .from("sync_log")
        .update({
          status: "completed",
          riders_processed: ridersProcessed,
          errors: Object.keys(errors).length > 0 ? errors : null,
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncId);

      return Response.json({
        message: "Sync completed",
        syncId,
        ridersProcessed,
        errorCount: Object.keys(errors).length,
      });
    } catch (err) {
      await supabase
        .from("sync_log")
        .update({
          status: "failed",
          errors: { fatal: err instanceof Error ? err.message : "Unknown" },
          completed_at: new Date().toISOString(),
        })
        .eq("id", syncId);
      throw err;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
