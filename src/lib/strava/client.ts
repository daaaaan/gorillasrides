import { rateLimiter } from "./rate-limiter";
import type {
  StravaActivity,
  StravaAthlete,
  StravaClubMember,
} from "./types";

const STRAVA_API = "https://www.strava.com/api/v3";

async function stravaFetch<T>(
  path: string,
  accessToken: string,
  params?: Record<string, string>
): Promise<T> {
  await rateLimiter.waitForSlot();

  const url = new URL(`${STRAVA_API}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  rateLimiter.updateFromHeaders(response.headers);

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Strava API error ${response.status}: ${body}`);
  }

  return response.json();
}

export async function getAthlete(accessToken: string): Promise<StravaAthlete> {
  return stravaFetch<StravaAthlete>("/athlete", accessToken);
}

export async function getClubMembers(
  clubId: number,
  accessToken: string,
  page = 1,
  perPage = 200
): Promise<StravaClubMember[]> {
  return stravaFetch<StravaClubMember[]>(
    `/clubs/${clubId}/members`,
    accessToken,
    { page: String(page), per_page: String(perPage) }
  );
}

export async function getAthleteActivities(
  accessToken: string,
  after?: number,
  before?: number,
  page = 1,
  perPage = 30
): Promise<StravaActivity[]> {
  const params: Record<string, string> = {
    page: String(page),
    per_page: String(perPage),
  };
  if (after) params.after = String(after);
  if (before) params.before = String(before);

  return stravaFetch<StravaActivity[]>(
    "/athlete/activities",
    accessToken,
    params
  );
}

export async function getActivity(
  activityId: number,
  accessToken: string,
  includeEfforts = true
): Promise<StravaActivity> {
  return stravaFetch<StravaActivity>(
    `/activities/${activityId}`,
    accessToken,
    { include_all_efforts: String(includeEfforts) }
  );
}

export async function deauthorize(accessToken: string): Promise<void> {
  await rateLimiter.waitForSlot();
  await fetch("https://www.strava.com/oauth/deauthorize", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `access_token=${accessToken}`,
  });
}
