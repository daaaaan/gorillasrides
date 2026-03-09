import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { dbscan } from "@/lib/geo/dbscan";
import { errorResponse } from "@/lib/errors";

export async function POST(request: NextRequest) {
  try {
    // Admin check
    const athleteId = request.cookies.get("strava_athlete_id")?.value;
    if (athleteId) {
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

    // Get all end points from attendance
    const { data: points } = await supabase
      .from("attendance")
      .select("end_lat, end_lng, ride_id")
      .not("end_lat", "is", null)
      .not("end_lng", "is", null);

    if (!points?.length) {
      return Response.json({ message: "No GPS data to cluster", clusters: 0 });
    }

    const gpsPoints = points.map((p) => ({
      lat: p.end_lat!,
      lng: p.end_lng!,
    }));

    // Run DBSCAN clustering
    const clusters = dbscan(gpsPoints, 75, 3);

    // Get existing clusters to preserve labels
    const { data: existingClusters } = await supabase
      .from("pub_clusters")
      .select("id, centroid_lat, centroid_lng, label");

    // Match new clusters to existing ones by proximity (within 100m)
    for (const cluster of clusters) {
      const existing = existingClusters?.find((ec) => {
        const dlat = ec.centroid_lat - cluster.centroid.lat;
        const dlng = ec.centroid_lng - cluster.centroid.lng;
        // Rough distance check (~111m per degree lat)
        return Math.sqrt(dlat * dlat + dlng * dlng) < 0.001;
      });

      if (existing) {
        await supabase
          .from("pub_clusters")
          .update({
            centroid_lat: cluster.centroid.lat,
            centroid_lng: cluster.centroid.lng,
            visit_count: cluster.pointCount,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
      } else {
        await supabase.from("pub_clusters").insert({
          centroid_lat: cluster.centroid.lat,
          centroid_lng: cluster.centroid.lng,
          visit_count: cluster.pointCount,
        });
      }
    }

    return Response.json({
      message: "Clustering complete",
      clusters: clusters.length,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
