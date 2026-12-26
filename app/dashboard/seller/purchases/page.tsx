import { Purchases } from "@/components/dashboard/seller/purchases"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function PurchasesPage() {
  await requireDashboard("seller")
  return <Purchases />
}
