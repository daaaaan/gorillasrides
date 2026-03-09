import { createServiceClient } from "@/lib/supabase/service";

export interface StreakData {
  riderId: string;
  displayName: string;
  profilePhotoUrl: string | null;
  currentStreak: number;
  longestStreak: number;
  totalRides: number;
  attendanceRate: number; // 0-1
  firstRideDate: string | null;
}

export async function calculateStreaks(): Promise<StreakData[]> {
  const supabase = createServiceClient();

  // Get all non-cancelled rides ordered by date
  const { data: rides } = await supabase
    .from("rides")
    .select("id, ride_date")
    .eq("is_cancelled", false)
    .order("ride_date", { ascending: true });

  if (!rides?.length) return [];

  // Get all attendance records
  const { data: allAttendance } = await supabase
    .from("attendance")
    .select("rider_id, ride_id");

  // Get all riders
  const { data: riders } = await supabase
    .from("riders")
    .select("id, display_name, profile_photo_url");

  if (!riders?.length || !allAttendance?.length) return [];

  // Build attendance lookup: rider_id -> Set of ride_ids
  const attendanceMap = new Map<string, Set<string>>();
  for (const a of allAttendance) {
    if (!attendanceMap.has(a.rider_id)) {
      attendanceMap.set(a.rider_id, new Set());
    }
    attendanceMap.get(a.rider_id)!.add(a.ride_id);
  }

  const results: StreakData[] = [];

  for (const rider of riders) {
    const riderAttendance = attendanceMap.get(rider.id);
    if (!riderAttendance?.size) {
      results.push({
        riderId: rider.id,
        displayName: rider.display_name,
        profilePhotoUrl: rider.profile_photo_url,
        currentStreak: 0,
        longestStreak: 0,
        totalRides: 0,
        attendanceRate: 0,
        firstRideDate: null,
      });
      continue;
    }

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let firstRideDate: string | null = null;
    let ridesAfterJoin = 0;

    for (const ride of rides) {
      const attended = riderAttendance.has(ride.id);

      if (attended && !firstRideDate) {
        firstRideDate = ride.ride_date;
      }

      // Count rides after the rider's first ride
      if (firstRideDate) {
        ridesAfterJoin++;
      }

      if (attended) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else if (firstRideDate) {
        // Only break streak after rider has joined
        tempStreak = 0;
      }
    }

    currentStreak = tempStreak;
    const totalRides = riderAttendance.size;
    const attendanceRate = ridesAfterJoin > 0 ? totalRides / ridesAfterJoin : 0;

    results.push({
      riderId: rider.id,
      displayName: rider.display_name,
      profilePhotoUrl: rider.profile_photo_url,
      currentStreak,
      longestStreak,
      totalRides,
      attendanceRate,
      firstRideDate,
    });
  }

  return results.sort((a, b) => b.currentStreak - a.currentStreak);
}

export async function getRiderStreak(riderId: string): Promise<StreakData | null> {
  const allStreaks = await calculateStreaks();
  return allStreaks.find((s) => s.riderId === riderId) ?? null;
}
