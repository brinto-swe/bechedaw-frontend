import { MyListings } from "@/components/dashboard/seller/my-listings"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function MyListingsPage() {
  await requireDashboard("seller")
  return <MyListings />
}
