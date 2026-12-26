import { MapPin, Package } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { formatPrice, type PublicListing } from "@/lib/public-listings"
import { ListingImage } from "./listing-image"

export function ListingCard({ listing, children }: { listing: PublicListing; children?: ReactNode }) {
  const { title, price, condition, location } = listing

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card text-card-foreground hover:shadow-md">
      <Link href={`/listings/${encodeURIComponent(listing.id)}`} aria-label={`View ${title}`}
        className="flex-1 overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
        <ListingImage src={listing.imageUrl} alt={title}>
          <Package aria-hidden="true" className="size-14" strokeWidth={1.5} />
        </ListingImage>
        <div className="space-y-2 p-4 wrap-anywhere">
          <h3 className="font-medium tracking-tight">{title}</h3>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-semibold tabular-nums text-primary">{formatPrice(price)}</p>
            <p className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              {condition}
            </p>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            {location}
          </p>
        </div>
      </Link>
      {children && <div className="px-4 pb-4">{children}</div>}
    </article>
  )
}
