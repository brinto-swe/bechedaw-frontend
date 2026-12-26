import { Earnings } from "@/components/dashboard/seller/earnings"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function EarningsPage() {
  await requireDashboard("seller")
  return <Earnings />
}
