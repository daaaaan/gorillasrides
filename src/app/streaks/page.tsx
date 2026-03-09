import { StreakBoard } from "@/components/streaks/streak-board";

export const metadata = { title: "Streaks - Gorillas Rides" };

export default function StreaksPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Attendance Streaks</h1>
      <StreakBoard />
    </div>
  );
}
