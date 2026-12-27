import { AccountProfile } from "@/components/dashboard/account-profile"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ProfilePage() {
  await requireDashboard("seller")
  return <AccountProfile />
}
