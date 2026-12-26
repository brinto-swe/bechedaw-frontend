import { Heart } from "lucide-react"
import { requireDashboard } from "@/lib/require-dashboard"

export default async function WishlistPage() {
  await requireDashboard("buyer")
  return (
    <section className="space-y-3 rounded-2xl border bg-white p-6">
      <Heart className="size-6 text-primary" aria-hidden="true" />
      <h2 className="font-semibold">Wishlist preview</h2>
      <p className="text-sm text-muted-foreground">Saving listings is coming soon.</p>
    </section>
  )
}
