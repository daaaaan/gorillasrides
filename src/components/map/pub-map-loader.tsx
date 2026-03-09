"use client";

import dynamic from "next/dynamic";

const PubHeatmap = dynamic(
  () =>
    import("@/components/map/pub-heatmap").then((m) => ({
      default: m.PubHeatmap,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[600px] items-center justify-center rounded-lg border bg-gray-100">
        <p className="text-gray-500">Loading map...</p>
      </div>
    ),
  }
);

export function PubMapLoader() {
  return <PubHeatmap />;
}
