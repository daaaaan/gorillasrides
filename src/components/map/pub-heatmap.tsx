"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface PubCluster {
  id: string;
  centroid_lat: number;
  centroid_lng: number;
  label: string | null;
  visit_count: number;
}

export function PubHeatmap() {
  const [pubs, setPubs] = useState<PubCluster[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/pubs")
      .then((r) => r.json())
      .then(setPubs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Default center: UK midlands-ish
  const center: [number, number] = pubs.length > 0
    ? [pubs[0].centroid_lat, pubs[0].centroid_lng]
    : [52.5, -1.9];

  if (loading) {
    return (
      <div className="flex h-[600px] items-center justify-center rounded-lg border bg-gray-100">
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border shadow-sm">
      <MapContainer
        center={center}
        zoom={12}
        className="h-[600px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {pubs.map((pub) => {
          const maxVisits = Math.max(...pubs.map((p) => p.visit_count), 1);
          const radius = 8 + (pub.visit_count / maxVisits) * 20;
          const opacity = 0.4 + (pub.visit_count / maxVisits) * 0.5;

          return (
            <CircleMarker
              key={pub.id}
              center={[pub.centroid_lat, pub.centroid_lng]}
              radius={radius}
              fillColor="#ef4444"
              fillOpacity={opacity}
              color="#dc2626"
              weight={2}
            >
              <Popup>
                <div className="text-center">
                  <p className="font-semibold">
                    {pub.label ?? "Unnamed Location"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {pub.visit_count} visits
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Pub list sidebar */}
      {pubs.length > 0 && (
        <div className="border-t bg-white p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Top Pubs</h3>
          <div className="space-y-2">
            {pubs.slice(0, 10).map((pub, i) => (
              <div key={pub.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">
                  #{i + 1} {pub.label ?? "Unnamed Location"}
                </span>
                <span className="font-medium text-gray-900">
                  {pub.visit_count} visits
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
