import Link from "next/link";

export function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-gray-900">Gorillas Rides</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/leaderboards"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Leaderboards
          </Link>
          <Link
            href="/streaks"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Streaks
          </Link>
          <Link
            href="/pubs"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Pub Map
          </Link>
          <Link
            href="/admin"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
