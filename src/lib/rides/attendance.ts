import { createServiceClient } from "@/lib/supabase/service";
import type { StravaActivity } from "@/lib/strava/types";
import { isWednesdayPubRide, getWednesdayDate } from "./detection";
import type { RideDetectionConfig } from "./detection";

export async function processActivityForAttendance(
  riderId: string,
  activity: StravaActivity,
  config: RideDetectionConfig
): Promise<boolean> {
  if (!isWednesdayPubRide(activity, config)) {
    return false;
  }

  const supabase = createServiceClient();
  const rideDate = getWednesdayDate(activity);

  // Find or create the ride record for this Wednesday
  const { data: existingRide } = await supabase
    .from("rides")
    .select("id")
    .eq("ride_date", rideDate)
    .single();

  let rideId: string;
  if (existingRide) {
    rideId = existingRide.id;
  } else {
    const { data: newRide, error } = await supabase
      .from("rides")
      .insert({
        ride_date: rideDate,
        detected_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (error) throw error;
    rideId = newRide!.id;
  }

  // Upsert attendance (idempotent)
  await supabase.from("attendance").upsert(
    {
      rider_id: riderId,
      ride_id: rideId,
      source: "strava" as const,
      strava_activity_id: activity.id,
      distance_m: activity.distance,
      moving_time_s: activity.moving_time,
      elapsed_time_s: activity.elapsed_time,
      elevation_gain_m: activity.total_elevation_gain,
      average_speed_mps: activity.average_speed,
      max_speed_mps: activity.max_speed,
      activity_type: activity.type,
      start_lat: activity.start_latlng?.[0] ?? null,
      start_lng: activity.start_latlng?.[1] ?? null,
      end_lat: activity.end_latlng?.[0] ?? null,
      end_lng: activity.end_latlng?.[1] ?? null,
    },
    { onConflict: "rider_id,ride_id" }
  );

  return true;
}
