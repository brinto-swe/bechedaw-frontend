import { Wishlist } from "@/components/dashboard/buyer/wishlist"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function WishlistPage() {
  await requireDashboard("buyer")
  return <Wishlist />
}
