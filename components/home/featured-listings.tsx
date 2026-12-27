import { Reveal } from "@/components/ui/reveal"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { ListingResults } from "@/components/listings/listing-results"

export function FeaturedListings() {
  return (
    <Reveal aria-labelledby="featured-listings" className="site-container space-y-6 py-10 md:py-16 lg:py-20">
      <h2 id="featured-listings" className="text-2xl font-semibold tracking-tight">Featured listings</h2>
      <ListingResults path="?featured=true&sort=newest&limit=4" maxItems={4} emptyMessage="No featured listings yet." />
    </Reveal>
  )
}

export function LatestListings() {
  return (
    <Reveal aria-labelledby="latest-listings" className="site-container space-y-6 py-10 md:py-16 lg:py-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="latest-listings" className="scroll-mt-6 text-2xl font-semibold tracking-tight">
          Latest listings
        </h2>
        <Link href="/browse" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          View all listings <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ListingResults path="?sort=newest&limit=4" maxItems={4} />
    </Reveal>
  )
}
