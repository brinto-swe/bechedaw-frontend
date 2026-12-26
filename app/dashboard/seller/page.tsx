import { Overview } from "@/components/dashboard/seller/overview"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OverviewPage() {
  await requireDashboard("seller")
  return <Overview />
}
