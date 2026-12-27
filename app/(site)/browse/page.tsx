import { Reveal } from "@/components/ui/reveal"
import { Suspense } from "react"
import { Browse } from "@/components/listings/browse"
import { verifiedDashboard } from "@/lib/require-dashboard"

export default async function BrowsePage() {
  const dashboard = await verifiedDashboard().catch(() => null)
  return (
    <main className="bg-[#f8f7f4]">
      <Reveal as="div" className="site-container py-9 md:py-12">
        <header className="mb-7 space-y-2 md:mb-9">
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Discover something good</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Browse listings</h1>
          <p className="text-sm text-muted-foreground md:text-base">Find a secondhand favorite ready for its next home.</p>
        </header>
        <Suspense fallback={<p role="status">Loading listings…</p>}>
          <Browse buyer={dashboard?.path === "/dashboard/buyer"} />
        </Suspense>
      </Reveal>
    </main>
  )
}
