import { Analytics } from "@/components/dashboard/admin/overview"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function AnalyticsPage() {
  await requireDashboard("admin")
  return <Analytics />
}
