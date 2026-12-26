import { Orders } from "@/components/dashboard/seller/orders"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OrdersPage() {
  await requireDashboard("seller")
  return <Orders />
}
