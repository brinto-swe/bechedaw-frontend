import { Profile } from "@/components/dashboard/admin/profile"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ProfilePage() {
  await requireDashboard("admin")
  return <Profile />
}
