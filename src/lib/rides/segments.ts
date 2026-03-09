import { createServiceClient } from "@/lib/supabase/service";
import type { StravaActivity } from "@/lib/strava/types";

export async function processSegmentEfforts(
  riderId: string,
  attendanceId: string,
  activity: StravaActivity
): Promise<number> {
  if (!activity.segment_efforts?.length) return 0;

  const supabase = createServiceClient();
  let komCount = 0;

  const efforts = activity.segment_efforts.map((effort) => {
    const isKom = effort.kom_rank === 1;
    const isQom = effort.achievements?.some(
      (a) => a.type === "overall" && a.rank === 1
    ) ?? false;

    if (isKom || isQom) komCount++;

    return {
      rider_id: riderId,
      attendance_id: attendanceId,
      strava_segment_id: effort.segment.id,
      segment_name: effort.segment.name,
      is_kom: isKom,
      is_qom: isQom,
      elapsed_time_s: effort.elapsed_time,
      pr_rank: effort.pr_rank,
    };
  });

  if (efforts.length > 0) {
    // Delete existing efforts for this attendance record, then insert fresh
    await supabase
      .from("segment_efforts")
      .delete()
      .eq("attendance_id", attendanceId);

    await supabase.from("segment_efforts").insert(efforts);
  }

  return komCount;
}
