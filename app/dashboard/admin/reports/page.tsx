import { Reports } from "@/components/dashboard/admin/moderation"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ReportsPage() {
  await requireDashboard("admin")
  return <Reports />
}
