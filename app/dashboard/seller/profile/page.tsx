import { Profile } from "@/components/dashboard/seller/profile"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ProfilePage() {
  await requireDashboard("seller")
  return <Profile />
}
