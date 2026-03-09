import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? "20");

    const { data, error } = await supabase
      .from("rides")
      .select("*, attendance(count)")
      .order("ride_date", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
