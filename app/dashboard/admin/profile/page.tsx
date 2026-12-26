import { Profile } from "@/components/dashboard/admin/people"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ProfilePage() {
  await requireDashboard("admin")
  return <Profile />
}
