import { BuyerProfile } from "@/components/dashboard/buyer/profile"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ProfilePage() {
  await requireDashboard("buyer")
  return <BuyerProfile />
}
