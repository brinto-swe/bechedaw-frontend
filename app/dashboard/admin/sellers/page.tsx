import { People } from "@/components/dashboard/admin/people"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function SellersPage() {
  await requireDashboard("admin")
  return <People sellers />
}
