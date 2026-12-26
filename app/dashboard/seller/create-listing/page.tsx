import { CreateListing } from "@/components/dashboard/seller/create-listing"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function CreateListingPage() {
  await requireDashboard("seller")
  return <CreateListing />
}
