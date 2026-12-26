import { MapPin, Package } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ListingImage } from "@/components/listings/listing-image"
import { PlaceOrder } from "@/components/listings/place-order"
import { WishlistButton } from "@/components/listings/wishlist-button"
import { verifiedDashboard } from "@/lib/require-dashboard"
import { fetchListings, formatPrice, type PublicListing } from "@/lib/public-listings"

async function loadListing(id: string): Promise<PublicListing | null> {
  const response = await fetchListings(`/${encodeURIComponent(id)}`, AbortSignal.timeout(10000))
  if (response.status === 404 || response.status === 400) return null
  if (!response.ok) throw new Error("Listing request failed")
  return response.json()
}

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [listing, dashboard] = await Promise.all([
    loadListing(id).catch(() => undefined),
    verifiedDashboard().catch(() => undefined),
  ])
  if (listing === null) notFound()

  return (
    <main className="site-container space-y-6 py-8 md:py-12">
      <Link href="/browse" className="inline-block font-medium text-primary hover:underline">Browse listings</Link>
      {!listing ? (
        <div className="space-y-4 rounded-xl border p-6">
          <p role="alert">Couldn’t load this listing. Please try again.</p>
          <a href={`/listings/${encodeURIComponent(id)}`} className="font-medium text-primary underline">Retry</a>
        </div>
      ) : (
        <article className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="overflow-hidden rounded-2xl">
            <ListingImage src={listing.imageUrl} alt={listing.title}>
              <Package aria-hidden="true" className="size-16" strokeWidth={1.5} />
            </ListingImage>
          </div>
          <div className="min-w-0 space-y-5 wrap-anywhere">
            {listing.categoryName && <p className="text-sm font-medium text-primary">{listing.categoryName}</p>}
            <h1 className="text-3xl font-semibold tracking-tight">{listing.title}</h1>
            <p className="text-2xl font-semibold text-primary">{formatPrice(listing.price)}</p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-lg bg-primary/10 px-3 py-2">{listing.condition}</span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />{listing.location}
              </span>
            </div>
            {listing.sellerName && <p className="text-sm">Listed by <strong>{listing.sellerName}</strong></p>}
            {dashboard === undefined ? (
              <p role="alert" className="text-sm">Couldn’t verify your account. Reload to try again.</p>
            ) : !dashboard || dashboard.path === "/dashboard/buyer" ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:flex-wrap">
                <PlaceOrder listingId={listing.id} signedIn={!!dashboard} />
                {dashboard && <WishlistButton key={listing.id} listingId={listing.id} title={listing.title} mode="detail" />}
              </div>
            ) : null}
            <section className="space-y-2 border-t pt-5">
              <h2 className="font-semibold">Description</h2>
              <p className="leading-7 whitespace-pre-wrap text-muted-foreground">{listing.description}</p>
            </section>
          </div>
        </article>
      )}
    </main>
  )
}
