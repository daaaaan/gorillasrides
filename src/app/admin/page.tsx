"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  useEffect(() => {
    // Simple check - try to load admin config
    fetch("/api/admin/config")
      .then((r) => {
        setIsAdmin(r.ok);
        return r.json();
      })
      .catch(() => setIsAdmin(false));
  }, []);

  const triggerSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const r = await fetch("/api/sync", { method: "POST" });
      const data = await r.json();
      setSyncResult(
        r.ok
          ? `Sync complete: ${data.ridersProcessed} riders processed`
          : `Error: ${data.error}`
      );
    } catch {
      setSyncResult("Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  if (isAdmin === null) return <div className="py-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>

      {!isAdmin ? (
        <div className="rounded-lg border bg-yellow-50 p-6">
          <p className="text-yellow-800">
            Admin access required. Connect your Strava account and ensure your
            athlete ID is in the admin list.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/admin/rides"
              className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="font-semibold text-gray-900">Manage Rides</h3>
              <p className="mt-1 text-sm text-gray-500">
                Cancel rides, view attendance, manual check-ins
              </p>
            </Link>
            <Link
              href="/admin/pubs"
              className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="font-semibold text-gray-900">Label Pubs</h3>
              <p className="mt-1 text-sm text-gray-500">
                Name auto-detected pub locations
              </p>
            </Link>
            <Link
              href="/admin/config"
              className="rounded-lg border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="font-semibold text-gray-900">Configuration</h3>
              <p className="mt-1 text-sm text-gray-500">
                Ride detection settings, admin IDs, club ID
              </p>
            </Link>
          </div>

          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Manual Sync</h3>
            <button
              onClick={triggerSync}
              disabled={syncing}
              className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {syncing ? "Syncing..." : "Trigger Sync Now"}
            </button>
            {syncResult && (
              <p className="mt-2 text-sm text-gray-600">{syncResult}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
