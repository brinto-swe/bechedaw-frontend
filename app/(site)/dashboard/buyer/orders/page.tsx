import { BuyerOrders } from "@/components/dashboard/buyer/orders"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OrdersPage() {
  await requireDashboard("buyer")
  return <BuyerOrders />
}
