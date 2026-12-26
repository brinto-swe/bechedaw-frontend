import { Overview } from "@/components/dashboard/admin/overview"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OverviewPage() {
  await requireDashboard("admin")
  return <Overview />
}
