import { Suspense } from "react"
import { Browse } from "@/components/listings/browse"
import { ShoppingAssistant } from "@/components/listings/shopping-assistant"
import { verifiedDashboard } from "@/lib/require-dashboard"

export default async function BrowsePage() {
  const dashboard = await verifiedDashboard().catch(() => null)
  return (
    <main className="site-container space-y-6 py-8 md:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Browse listings</h1>
      <ShoppingAssistant />
      <Suspense fallback={<p role="status">Loading listings…</p>}>
        <Browse buyer={dashboard?.path === "/dashboard/buyer"} />
      </Suspense>
    </main>
  )
}
