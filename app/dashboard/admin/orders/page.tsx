import { Transactions } from "@/components/dashboard/admin/transactions"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function OrdersPage() {
  await requireDashboard("admin")
  return <Transactions />
}
