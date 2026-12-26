import { People } from "@/components/dashboard/admin/people"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function UsersPage() {
  await requireDashboard("admin")
  return <People />
}
