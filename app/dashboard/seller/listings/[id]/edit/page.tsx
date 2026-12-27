import { EditListing } from "@/components/dashboard/seller/edit-listing"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireDashboard("seller")
  const { id } = await params
  return <EditListing key={id} id={id} />
}
