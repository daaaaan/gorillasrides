"use client";

import { useState, useEffect } from "react";

interface StreakData {
  riderId: string;
  displayName: string;
  profilePhotoUrl: string | null;
  currentStreak: number;
  longestStreak: number;
  totalRides: number;
  attendanceRate: number;
}

function getBadge(streak: number): string | null {
  if (streak >= 50) return "50 weeks";
  if (streak >= 25) return "25 weeks";
  if (streak >= 10) return "10 weeks";
  return null;
}

export function StreakBoard() {
  const [data, setData] = useState<StreakData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats/streaks")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center text-gray-500 py-8">Loading...</div>;
  }

  if (data.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
        No streak data yet. Start riding!
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((rider, i) => (
        <a
          key={rider.riderId}
          href={`/rider/${rider.riderId}`}
          className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="text-lg font-bold text-gray-400">#{i + 1}</span>
            {rider.profilePhotoUrl ? (
              <img
                src={rider.profilePhotoUrl}
                alt=""
                className="h-10 w-10 rounded-full"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-600">
                {rider.displayName[0]}
              </div>
            )}
            <div>
              <p className="font-semibold text-gray-900">{rider.displayName}</p>
              {getBadge(rider.currentStreak) && (
                <span className="inline-block mt-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                  {getBadge(rider.currentStreak)}
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Current</p>
              <p className="text-2xl font-bold text-gray-900">
                {rider.currentStreak}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Best</p>
              <p className="text-2xl font-bold text-gray-900">
                {rider.longestStreak}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Total Rides</p>
              <p className="font-semibold text-gray-900">{rider.totalRides}</p>
            </div>
            <div>
              <p className="text-gray-500">Rate</p>
              <p className="font-semibold text-gray-900">
                {Math.round(rider.attendanceRate * 100)}%
              </p>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
