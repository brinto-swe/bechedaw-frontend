import { Reveal } from "@/components/ui/reveal"
import { ArrowLeft, MapPin, Package, Star } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ListingImage } from "@/components/listings/listing-image"
import { PlaceOrder } from "@/components/listings/place-order"
import { WishlistButton } from "@/components/listings/wishlist-button"
import { verifiedDashboard } from "@/lib/require-dashboard"
import { fetchListings, formatTaka, type PublicListing } from "@/lib/public-listings"
import { publicReturnPath } from "@/lib/public-return"

async function loadListing(id: string): Promise<PublicListing | null> {
  const response = await fetchListings(`/${encodeURIComponent(id)}`, AbortSignal.timeout(10000))
  if (response.status === 404 || response.status === 400) return null
  if (!response.ok) throw new Error("Listing request failed")
  return response.json()
}

export default async function ListingPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ from?: string | string[] }>
}) {
  const { id } = await params
  const from = publicReturnPath((await searchParams).from)
  const back = from?.startsWith("/browse") ? from : "/browse"
  const [listing, dashboard] = await Promise.all([
    loadListing(id).catch(() => undefined),
    verifiedDashboard().catch(() => undefined),
  ])
  if (listing === null) notFound()

  return (
    <main className="bg-[#f8f7f4]">
      <div className="site-container space-y-6 py-8 md:space-y-8 md:py-10">
        <Link href={back} className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to listings
        </Link>
        {!listing ? (
          <div className="space-y-4 rounded-xl border p-6">
            <p role="alert">Couldn’t load this listing. Please try again.</p>
            <a href={`/listings/${encodeURIComponent(id)}`} className="font-medium text-primary underline">Retry</a>
          </div>
        ) : (
          <Reveal as="article" className="grid items-start gap-7 md:grid-cols-2 md:gap-10">
            <div className="overflow-hidden rounded-[1.25rem]">
              <ListingImage src={listing.imageUrl} alt={listing.title} shape="square">
                <Package aria-hidden="true" className="size-16" strokeWidth={1.5} />
              </ListingImage>
            </div>
            <div className="min-w-0 space-y-6 wrap-anywhere md:pt-1">
              <header className="space-y-3">
                <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase">
                  {[listing.categoryName, listing.condition].filter(Boolean).join(" · ")}
                </p>
                <h1 className="text-3xl leading-tight font-bold tracking-tight lg:text-4xl">{listing.title}</h1>
                <p className="text-3xl font-bold text-primary">{formatTaka(listing.price)}</p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />{listing.location}
                  {listing.viewCount !== undefined && <span>· {listing.viewCount} {listing.viewCount === 1 ? "view" : "views"}</span>}
                </p>
              </header>
              <section className="space-y-3 border-y border-[#dfe5df] py-6">
                <h2 className="font-bold">About this item</h2>
                <p className="leading-7 whitespace-pre-wrap text-muted-foreground">{listing.description}</p>
              </section>
              {listing.sellerName && (
                <div className="flex items-center gap-3 rounded-[1.25rem] bg-primary/10 p-4">
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-bold text-white">
                    {listing.sellerName.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Listed by</p>
                    <p className="font-semibold">{listing.sellerName}</p>
                  </div>
                  {listing.sellerRating && (
                    <span className="flex items-center gap-1 text-sm text-amber-800">
                      <Star aria-hidden="true" className="size-4 fill-amber-500 text-amber-500" />
                      {listing.sellerRating.average.toFixed(1)}<span className="sr-only"> out of 5 stars</span>
                      <span className="text-muted-foreground">({listing.sellerRating.count})</span>
                    </span>
                  )}
                </div>
              )}
              {dashboard === undefined ? (
                <p role="alert" className="text-sm">Couldn’t verify your account. Reload to try again.</p>
              ) : !dashboard || dashboard.path === "/dashboard/buyer" ? (
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <PlaceOrder listingId={listing.id} signedIn={!!dashboard} />
                  {dashboard && <WishlistButton key={listing.id} listingId={listing.id} title={listing.title} mode="detail" />}
                </div>
              ) : null}
            </div>
          </Reveal>
        )}
      </div>
    </main>
  )
}
