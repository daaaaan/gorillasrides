export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">
          Gorillas Rides
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Wednesday Pub Ride &mdash; Auto-tracked via Strava
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Riders" value="--" />
        <StatCard label="Total Rides" value="--" />
        <StatCard label="Longest Streak" value="--" />
        <StatCard label="Pubs Visited" value="--" />
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Recent Ride</h2>
        <p className="mt-2 text-gray-500">
          Connect Strava to start tracking rides automatically.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
