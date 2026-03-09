import { RiderProfileView } from "@/components/rider/profile-view";

export const metadata = { title: "Rider Profile - Gorillas Rides" };

export default async function RiderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RiderProfileView riderId={id} />;
}
