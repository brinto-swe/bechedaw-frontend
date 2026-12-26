import { ListingModeration } from "@/components/dashboard/admin/listing-moderation"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function ListingModerationPage() {
  await requireDashboard("admin")
  return <ListingModeration />
}
