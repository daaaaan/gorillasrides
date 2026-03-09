"use client";

import { useState, useEffect } from "react";

type TabType = "attendance" | "speed" | "distance" | "elevation" | "koms";
type Period = "alltime" | "season";

interface Entry {
  riderId: string;
  displayName: string;
  profilePhotoUrl: string | null;
  value: number;
  rank: number;
}

const TAB_LABELS: Record<TabType, string> = {
  attendance: "Attendance",
  speed: "Avg Speed",
  distance: "Total Distance",
  elevation: "Total Elevation",
  koms: "KOMs/QOMs",
};

const UNITS: Record<TabType, string> = {
  attendance: "rides",
  speed: "km/h",
  distance: "km",
  elevation: "m",
  koms: "crowns",
};

export function LeaderboardTable() {
  const [tab, setTab] = useState<TabType>("attendance");
  const [period, setPeriod] = useState<Period>("alltime");
  const [data, setData] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url =
      tab === "koms"
        ? `/api/stats/koms?period=${period}`
        : `/api/stats/leaderboard?type=${tab}&period=${period}`;

    fetch(url)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tab, period]);

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TAB_LABELS) as TabType[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Period toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setPeriod("alltime")}
          className={`rounded px-3 py-1 text-sm ${
            period === "alltime"
              ? "bg-gray-800 text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          All Time
        </button>
        <button
          onClick={() => setPeriod("season")}
          className={`rounded px-3 py-1 text-sm ${
            period === "season"
              ? "bg-gray-800 text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          This Season
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Rank
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                Rider
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                {TAB_LABELS[tab]} ({UNITS[tab]})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  No data yet. Connect Strava and start riding!
                </td>
              </tr>
            ) : (
              data.map((entry) => (
                <tr key={entry.riderId} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                    #{entry.rank}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <a
                      href={`/rider/${entry.riderId}`}
                      className="flex items-center gap-3"
                    >
                      {entry.profilePhotoUrl ? (
                        <img
                          src={entry.profilePhotoUrl}
                          alt=""
                          className="h-8 w-8 rounded-full"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                          {entry.displayName[0]}
                        </div>
                      )}
                      <span className="text-sm font-medium text-gray-900">
                        {entry.displayName}
                      </span>
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-semibold text-gray-900">
                    {entry.value.toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
