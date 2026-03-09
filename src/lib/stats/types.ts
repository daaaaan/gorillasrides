export interface LeaderboardEntry {
  riderId: string;
  displayName: string;
  profilePhotoUrl: string | null;
  value: number;
  rank: number;
}

export type LeaderboardType =
  | "attendance"
  | "speed"
  | "distance"
  | "elevation";

export type Period = "alltime" | "season";

export interface RiderProfile {
  id: string;
  displayName: string;
  profilePhotoUrl: string | null;
  isAdmin: boolean;
  totalRides: number;
  currentStreak: number;
  longestStreak: number;
  attendanceRate: number;
  totalDistanceKm: number;
  totalElevationM: number;
  avgSpeedKmh: number;
  komCount: number;
  qomCount: number;
  recentRides: {
    date: string;
    distanceKm: number;
    movingTimeMin: number;
    elevationM: number;
  }[];
}
