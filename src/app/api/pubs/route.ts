import { createServiceClient } from "@/lib/supabase/service";
import { errorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("pub_clusters")
      .select("*")
      .order("visit_count", { ascending: false });
    if (error) throw error;
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
