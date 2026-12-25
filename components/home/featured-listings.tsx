import { ListingCard } from "@/components/listings/listing-card"
import { sampleListings } from "@/lib/sample-listings"

export function FeaturedListings() {
  return (
    <section
      aria-labelledby="sample-listings"
      className="site-container py-10 md:py-16 lg:py-20"
    >
      <h2
        id="sample-listings"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border"
      >
        Sample listings
      </h2>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {sampleListings.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
    </section>
  )
}
