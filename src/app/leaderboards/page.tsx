import { LeaderboardTable } from "@/components/leaderboards/leaderboard-table";

export const metadata = { title: "Leaderboards - Gorillas Rides" };

export default function LeaderboardsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Leaderboards</h1>
      <LeaderboardTable />
    </div>
  );
}
