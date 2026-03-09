"use client";

import { useEffect, useState } from "react";

interface RiderProfile {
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

export function RiderProfileView({ riderId }: { riderId: string }) {
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/stats/rider/${riderId}`)
      .then((r) => r.json())
      .then(setProfile)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [riderId]);

  if (loading) return <div className="py-8 text-center text-gray-500">Loading...</div>;
  if (!profile) return <div className="py-8 text-center text-gray-500">Rider not found</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        {profile.profilePhotoUrl ? (
          <img src={profile.profilePhotoUrl} alt="" className="h-16 w-16 rounded-full" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-200 text-xl font-bold text-gray-600">
            {profile.displayName[0]}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{profile.displayName}</h1>
          {profile.isAdmin && (
            <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
              Admin
            </span>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox label="Total Rides" value={String(profile.totalRides)} />
        <StatBox label="Current Streak" value={`${profile.currentStreak} weeks`} />
        <StatBox label="Best Streak" value={`${profile.longestStreak} weeks`} />
        <StatBox label="Attendance" value={`${Math.round(profile.attendanceRate * 100)}%`} />
        <StatBox label="Total Distance" value={`${profile.totalDistanceKm} km`} />
        <StatBox label="Total Elevation" value={`${profile.totalElevationM} m`} />
        <StatBox label="Avg Speed" value={`${profile.avgSpeedKmh} km/h`} />
        <StatBox label="KOMs / QOMs" value={`${profile.komCount} / ${profile.qomCount}`} />
      </div>

      {/* Recent rides */}
      {profile.recentRides.length > 0 && (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="border-b px-6 py-4">
            <h2 className="font-semibold text-gray-900">Recent Rides</h2>
          </div>
          <div className="divide-y">
            {profile.recentRides.map((ride) => (
              <div key={ride.date} className="flex items-center justify-between px-6 py-3 text-sm">
                <span className="text-gray-600">{ride.date}</span>
                <div className="flex gap-4 text-gray-900">
                  <span>{ride.distanceKm} km</span>
                  <span>{ride.movingTimeMin} min</span>
                  <span>{ride.elevationM} m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
