export interface StravaTokenResponse {
  token_type: string;
  expires_at: number;
  expires_in: number;
  refresh_token: string;
  access_token: string;
  athlete: StravaAthlete;
}

export interface StravaAthlete {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  profile_medium: string;
  profile: string;
}

export interface StravaActivity {
  id: number;
  name: string;
  type: string;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  timezone: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number; // seconds
  total_elevation_gain: number; // meters
  average_speed: number; // m/s
  max_speed: number; // m/s
  start_latlng: [number, number] | null;
  end_latlng: [number, number] | null;
  segment_efforts?: StravaSegmentEffort[];
}

export interface StravaSegmentEffort {
  id: number;
  name: string;
  segment: {
    id: number;
    name: string;
  };
  elapsed_time: number;
  achievements: StravaAchievement[];
  pr_rank: number | null;
  kom_rank: number | null;
}

export interface StravaAchievement {
  type_id: number;
  type: string; // "overall", "pr", "year_pr"
  rank: number;
}

export interface StravaClubActivity {
  athlete: {
    firstname: string;
    lastname: string;
  };
  name: string;
  distance: number;
  moving_time: number;
  elapsed_time: number;
  total_elevation_gain: number;
  type: string;
}

export interface StravaClubMember {
  firstname: string;
  lastname: string;
  membership: string;
  admin: boolean;
  owner: boolean;
}

export interface StravaWebhookEvent {
  object_type: "activity" | "athlete";
  object_id: number;
  aspect_type: "create" | "update" | "delete";
  owner_id: number;
  subscription_id: number;
  event_time: number;
  updates?: Record<string, string>;
}
