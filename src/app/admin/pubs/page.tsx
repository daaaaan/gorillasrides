"use client";

import { useState, useEffect } from "react";

interface PubCluster {
  id: string;
  centroid_lat: number;
  centroid_lng: number;
  label: string | null;
  visit_count: number;
}

export default function AdminPubsPage() {
  const [pubs, setPubs] = useState<PubCluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");

  useEffect(() => {
    fetch("/api/pubs")
      .then((r) => r.json())
      .then(setPubs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const saveLabel = async (id: string) => {
    const r = await fetch(`/api/pubs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: newLabel }),
    });
    if (r.ok) {
      setPubs((prev) =>
        prev.map((p) => (p.id === id ? { ...p, label: newLabel } : p))
      );
      setEditingId(null);
      setNewLabel("");
    }
  };

  const recluster = async () => {
    await fetch("/api/sync/clusters", { method: "POST" });
    const r = await fetch("/api/pubs");
    setPubs(await r.json());
  };

  if (loading) return <div className="py-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Label Pubs</h1>
        <button
          onClick={recluster}
          className="rounded bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
        >
          Re-run Clustering
        </button>
      </div>

      {pubs.length === 0 ? (
        <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
          No clusters detected yet. Sync some rides first.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pubs.map((pub) => (
            <div key={pub.id} className="rounded-lg border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900">
                  {pub.label ?? "Unnamed"}
                </span>
                <span className="text-sm text-gray-500">{pub.visit_count} visits</span>
              </div>
              <p className="text-xs text-gray-400 mb-3">
                {pub.centroid_lat.toFixed(5)}, {pub.centroid_lng.toFixed(5)}
              </p>
              {editingId === pub.id ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Pub name"
                    className="flex-1 rounded border px-2 py-1 text-sm"
                  />
                  <button
                    onClick={() => saveLabel(pub.id)}
                    className="rounded bg-gray-900 px-3 py-1 text-sm text-white"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setEditingId(pub.id);
                    setNewLabel(pub.label ?? "");
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {pub.label ? "Rename" : "Add Name"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
