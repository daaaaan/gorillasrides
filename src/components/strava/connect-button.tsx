"use client";

export function StravaConnectButton() {
  return (
    <a
      href="/api/auth/strava/connect"
      className="inline-flex items-center gap-2 rounded-lg bg-[#FC4C02] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#E34402] transition-colors"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
        <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
      </svg>
      Connect with Strava
    </a>
  );
}
