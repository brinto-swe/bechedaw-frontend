import { Orders } from "@/components/dashboard/seller/orders"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function PurchasesPage() {
  await requireDashboard("seller")
  return <Orders buying />
}
