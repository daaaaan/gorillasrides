import { PubMapLoader } from "@/components/map/pub-map-loader";

export const metadata = { title: "Pub Map - Gorillas Rides" };

export default function PubsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Pub Map</h1>
      <p className="text-gray-600">
        Most visited pub stops from Wednesday rides, auto-detected from GPS data.
      </p>
      <PubMapLoader />
    </div>
  );
}
