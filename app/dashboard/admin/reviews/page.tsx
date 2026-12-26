import { Reviews } from "@/components/dashboard/admin/moderation"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ReviewsPage() {
  await requireDashboard("admin")
  return <Reviews />
}
