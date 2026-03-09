import { createServiceClient } from "@/lib/supabase/service";
import type { LeaderboardEntry, LeaderboardType, Period, RiderProfile } from "./types";

async function getSeasonDates(): Promise<{ start: string; end: string }> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("app_config")
    .select("value")
    .eq("key", "current_season")
    .single();
  return data?.value ?? { start: "2026-01-01", end: "2026-12-31" };
}

export async function getLeaderboard(
  type: LeaderboardType,
  period: Period = "alltime",
  limit = 50
): Promise<LeaderboardEntry[]> {
  const supabase = createServiceClient();

  let query = supabase
    .from("attendance")
    .select("rider_id, distance_m, average_speed_mps, elevation_gain_m, riders!inner(display_name, profile_photo_url), rides!inner(ride_date, is_cancelled)")
    .eq("rides.is_cancelled", false);

  if (period === "season") {
    const season = await getSeasonDates();
    query = query.gte("rides.ride_date", season.start).lte("rides.ride_date", season.end);
  }

  const { data: records } = await query;
  if (!records?.length) return [];

  // Aggregate by rider
  const riderStats = new Map<string, {
    displayName: string;
    profilePhotoUrl: string | null;
    totalRides: number;
    totalDistance: number;
    totalElevation: number;
    totalSpeed: number;
    speedCount: number;
  }>();

  for (const r of records) {
    const rider = r.riders as unknown as { display_name: string; profile_photo_url: string | null };
    const existing = riderStats.get(r.rider_id) ?? {
      displayName: rider.display_name,
      profilePhotoUrl: rider.profile_photo_url,
      totalRides: 0,
      totalDistance: 0,
      totalElevation: 0,
      totalSpeed: 0,
      speedCount: 0,
    };
    existing.totalRides++;
    existing.totalDistance += r.distance_m ?? 0;
    existing.totalElevation += r.elevation_gain_m ?? 0;
    if (r.average_speed_mps) {
      existing.totalSpeed += r.average_speed_mps;
      existing.speedCount++;
    }
    riderStats.set(r.rider_id, existing);
  }

  // Sort by requested type
  const entries = Array.from(riderStats.entries()).map(([riderId, stats]) => {
    let value: number;
    switch (type) {
      case "attendance":
        value = stats.totalRides;
        break;
      case "speed":
        value = stats.speedCount > 0
          ? (stats.totalSpeed / stats.speedCount) * 3.6 // m/s to km/h
          : 0;
        break;
      case "distance":
        value = stats.totalDistance / 1000; // meters to km
        break;
      case "elevation":
        value = stats.totalElevation;
        break;
    }
    return {
      riderId,
      displayName: stats.displayName,
      profilePhotoUrl: stats.profilePhotoUrl,
      value: Math.round(value * 10) / 10,
      rank: 0,
    };
  });

  entries.sort((a, b) => b.value - a.value);
  entries.forEach((e, i) => (e.rank = i + 1));

  return entries.slice(0, limit);
}

export async function getKomLeaderboard(
  period: Period = "alltime",
  limit = 50
): Promise<LeaderboardEntry[]> {
  const supabase = createServiceClient();

  let query = supabase
    .from("segment_efforts")
    .select("rider_id, is_kom, is_qom, riders!inner(display_name, profile_photo_url)");

  if (period === "season") {
    const season = await getSeasonDates();
    query = query.gte("created_at", season.start).lte("created_at", season.end);
  }

  const { data: efforts } = await query;
  if (!efforts?.length) return [];

  const riderKoms = new Map<string, {
    displayName: string;
    profilePhotoUrl: string | null;
    count: number;
  }>();

  for (const e of efforts) {
    if (!e.is_kom && !e.is_qom) continue;
    const rider = e.riders as unknown as { display_name: string; profile_photo_url: string | null };
    const existing = riderKoms.get(e.rider_id) ?? {
      displayName: rider.display_name,
      profilePhotoUrl: rider.profile_photo_url,
      count: 0,
    };
    existing.count++;
    riderKoms.set(e.rider_id, existing);
  }

  const entries = Array.from(riderKoms.entries())
    .map(([riderId, stats]) => ({
      riderId,
      displayName: stats.displayName,
      profilePhotoUrl: stats.profilePhotoUrl,
      value: stats.count,
      rank: 0,
    }))
    .sort((a, b) => b.value - a.value);

  entries.forEach((e, i) => (e.rank = i + 1));
  return entries.slice(0, limit);
}

export async function getRiderProfile(riderId: string): Promise<RiderProfile | null> {
  const supabase = createServiceClient();

  const { data: rider } = await supabase
    .from("riders")
    .select("id, display_name, profile_photo_url, is_admin")
    .eq("id", riderId)
    .single();

  if (!rider) return null;

  // Get attendance with ride dates
  const { data: attendance } = await supabase
    .from("attendance")
    .select("distance_m, moving_time_s, elevation_gain_m, average_speed_mps, rides!inner(ride_date, is_cancelled)")
    .eq("rider_id", riderId)
    .eq("rides.is_cancelled", false)
    .order("created_at", { ascending: false });

  // Get KOM/QOM counts
  const { data: koms } = await supabase
    .from("segment_efforts")
    .select("is_kom, is_qom")
    .eq("rider_id", riderId);

  const totalRides = attendance?.length ?? 0;
  const totalDistanceKm = (attendance ?? []).reduce((sum, a) => sum + (a.distance_m ?? 0), 0) / 1000;
  const totalElevationM = (attendance ?? []).reduce((sum, a) => sum + (a.elevation_gain_m ?? 0), 0);
  const avgSpeed = totalRides > 0
    ? (attendance ?? []).reduce((sum, a) => sum + (a.average_speed_mps ?? 0), 0) / totalRides * 3.6
    : 0;
  const komCount = koms?.filter((k) => k.is_kom).length ?? 0;
  const qomCount = koms?.filter((k) => k.is_qom).length ?? 0;

  const recentRides = (attendance ?? []).slice(0, 10).map((a) => {
    const ride = a.rides as unknown as { ride_date: string };
    return {
      date: ride.ride_date,
      distanceKm: Math.round((a.distance_m ?? 0) / 100) / 10,
      movingTimeMin: Math.round((a.moving_time_s ?? 0) / 60),
      elevationM: Math.round(a.elevation_gain_m ?? 0),
    };
  });

  // Streaks would be calculated separately
  const { calculateStreaks } = await import("@/lib/rides/streaks");
  const allStreaks = await calculateStreaks();
  const riderStreak = allStreaks.find((s) => s.riderId === riderId);

  return {
    id: rider.id,
    displayName: rider.display_name,
    profilePhotoUrl: rider.profile_photo_url,
    isAdmin: rider.is_admin,
    totalRides,
    currentStreak: riderStreak?.currentStreak ?? 0,
    longestStreak: riderStreak?.longestStreak ?? 0,
    attendanceRate: riderStreak?.attendanceRate ?? 0,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    totalElevationM: Math.round(totalElevationM),
    avgSpeedKmh: Math.round(avgSpeed * 10) / 10,
    komCount,
    qomCount,
    recentRides,
  };
}
