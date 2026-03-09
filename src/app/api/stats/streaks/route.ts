import { calculateStreaks } from "@/lib/rides/streaks";
import { errorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const data = await calculateStreaks();
    return Response.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
