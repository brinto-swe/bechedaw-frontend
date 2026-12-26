import { BuyerOrders } from "@/components/dashboard/buyer/orders"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireDashboard("buyer")
  const { id } = await params
  return <BuyerOrders id={id} />
}
