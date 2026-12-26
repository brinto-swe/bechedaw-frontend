import { Reviews } from "@/components/dashboard/seller/reviews"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ReviewsPage() {
  await requireDashboard("seller")
  return <Reviews />
}
