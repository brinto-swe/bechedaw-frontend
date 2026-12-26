import { Suspense } from "react"
import { Browse } from "@/components/listings/browse"

export default function BrowsePage() {
  return (
    <main className="site-container space-y-6 py-8 md:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Browse listings</h1>
      <Suspense fallback={<p role="status">Loading listings…</p>}>
        <Browse />
      </Suspense>
    </main>
  )
}
