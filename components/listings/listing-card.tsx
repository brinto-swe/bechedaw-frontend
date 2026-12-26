import { MapPin, Package, type LucideIcon } from "lucide-react"

import { formatPrice } from "@/lib/public-listings"
import { ListingImage } from "./listing-image"

type Listing = {
  title: string
  priceBdt: number
  condition: string
  location: string
  icon?: LucideIcon
  imageUrl?: string
  imageAlt?: string
}

export function ListingCard({ listing }: { listing: Listing }) {
  const { title, priceBdt, condition, location, icon: Icon = Package } = listing

  return (
    <article className="h-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <ListingImage src={listing.imageUrl} alt={listing.imageAlt ?? title}>
        <Icon aria-hidden="true" className="size-14" strokeWidth={1.5} />
      </ListingImage>
      <div className="space-y-2 p-4 wrap-anywhere">
        <h3 className="font-medium tracking-tight">{title}</h3>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-semibold tabular-nums text-primary">
            {formatPrice(priceBdt)}
          </p>
          <p className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            {condition}
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 shrink-0" />
          {location}
        </p>
      </div>
    </article>
  )
}
