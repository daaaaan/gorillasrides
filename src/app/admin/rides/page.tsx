"use client";

import { useState, useEffect } from "react";

interface Ride {
  id: string;
  ride_date: string;
  is_cancelled: boolean;
  cancellation_reason: string | null;
  attendance: { count: number }[];
}

export default function AdminRidesPage() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkinRideId, setCheckinRideId] = useState<string | null>(null);
  const [riderName, setRiderName] = useState("");

  useEffect(() => {
    fetch("/api/rides?limit=52")
      .then((r) => r.json())
      .then(setRides)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleCancel = async (ride: Ride) => {
    const reason = !ride.is_cancelled
      ? prompt("Cancellation reason (optional):")
      : null;
    const r = await fetch(`/api/rides/${ride.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        is_cancelled: !ride.is_cancelled,
        cancellation_reason: reason,
      }),
    });
    if (r.ok) {
      const updated = await r.json();
      setRides((prev) => prev.map((rd) => (rd.id === ride.id ? { ...rd, ...updated } : rd)));
    }
  };

  const manualCheckin = async (rideId: string) => {
    if (!riderName.trim()) return;
    const r = await fetch(`/api/rides/${rideId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rider_name: riderName }),
    });
    if (r.ok) {
      setRiderName("");
      setCheckinRideId(null);
      alert("Check-in recorded!");
    }
  };

  if (loading) return <div className="py-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Manage Rides</h1>
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Riders</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rides.map((ride) => (
              <tr key={ride.id}>
                <td className="px-6 py-4 text-sm text-gray-900">{ride.ride_date}</td>
                <td className="px-6 py-4 text-sm">
                  {ride.is_cancelled ? (
                    <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                      Cancelled{ride.cancellation_reason ? `: ${ride.cancellation_reason}` : ""}
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">Active</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {ride.attendance?.[0]?.count ?? 0}
                </td>
                <td className="px-6 py-4 text-right text-sm space-x-2">
                  <button
                    onClick={() => toggleCancel(ride)}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    {ride.is_cancelled ? "Uncancel" : "Cancel"}
                  </button>
                  <button
                    onClick={() => setCheckinRideId(checkinRideId === ride.id ? null : ride.id)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Check-in
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {checkinRideId && (
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-2">Manual Check-in</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={riderName}
              onChange={(e) => setRiderName(e.target.value)}
              placeholder="Rider name"
              className="rounded border px-3 py-2 text-sm"
            />
            <button
              onClick={() => manualCheckin(checkinRideId)}
              className="rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
