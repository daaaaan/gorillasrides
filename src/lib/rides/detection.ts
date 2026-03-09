import type { StravaActivity } from "@/lib/strava/types";

export interface RideDetectionConfig {
  day: number; // 0=Sun, 3=Wed
  start_hour: number;
  end_hour: number;
  min_distance_m: number;
  timezone: string;
}

const DEFAULT_CONFIG: RideDetectionConfig = {
  day: 3, // Wednesday
  start_hour: 17,
  end_hour: 21,
  min_distance_m: 5000,
  timezone: "Europe/London",
};

export function isWednesdayPubRide(
  activity: StravaActivity,
  config: RideDetectionConfig = DEFAULT_CONFIG
): boolean {
  // Must be a cycling activity
  if (activity.type !== "Ride" && activity.type !== "EBikeRide") {
    return false;
  }

  // Must meet minimum distance
  if (activity.distance < config.min_distance_m) {
    return false;
  }

  // Check day of week and time in configured timezone
  const startDate = new Date(activity.start_date_local);
  const dayOfWeek = startDate.getDay();
  const hour = startDate.getHours();

  if (dayOfWeek !== config.day) {
    return false;
  }

  if (hour < config.start_hour || hour >= config.end_hour) {
    return false;
  }

  return true;
}

export function getWednesdayDate(activity: StravaActivity): string {
  // Return the date portion of the local start time (YYYY-MM-DD)
  const startDate = new Date(activity.start_date_local);
  return startDate.toISOString().split("T")[0];
}
