import { ArrowRight, MapPin, Package } from "lucide-react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import type { ReactNode } from "react"

import { formatTaka, type PublicListing } from "@/lib/public-listings"
import { ListingImage } from "./listing-image"

export function ListingCard({ listing, children, saveControl, from }: {
  listing: PublicListing
  children?: ReactNode
  saveControl?: ReactNode
  from?: string
}) {
  const { title, price, condition, location, categoryName, description } = listing
  const path = `/listings/${encodeURIComponent(listing.id)}`
  const reduced = useReducedMotion()

  return (
    <motion.article data-reveal initial={false} whileHover={reduced ? undefined : { y: -3 }} transition={{ duration: 0.18 }}
      className="relative flex h-full flex-col rounded-[1.25rem] border border-[#dfe5df] bg-card shadow-[0_8px_28px_-16px_#173c3426] transition-shadow hover:shadow-md">
      <Link href={from ? `${path}?from=${encodeURIComponent(from)}` : path} aria-label={`View ${title}`}
        className="group flex flex-1 flex-col overflow-hidden rounded-[inherit] focus-visible:outline-2 focus-visible:outline-ring">
        <div className="relative">
          <ListingImage src={listing.imageUrl} alt={title} shape="card">
            <Package aria-hidden="true" className="size-14" strokeWidth={1.5} />
          </ListingImage>
          <span className="absolute top-3 left-3 max-w-[calc(100%-5rem)] truncate rounded-xl bg-white/95 px-3 py-2 text-[0.6875rem] font-bold tracking-wide text-primary uppercase">
            {condition}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4 wrap-anywhere">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold tracking-wide text-primary uppercase">{categoryName}</span>
            <p className="flex min-w-0 shrink-0 items-center gap-1 text-xs text-muted-foreground max-w-[55%]">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{location}</span>
            </p>
          </div>
          <h3 className="line-clamp-2 font-bold tracking-tight">{title}</h3>
          <p className="mb-2 line-clamp-2 text-[0.8125rem] leading-5 text-muted-foreground">{description}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#dfe5df] pt-3">
            <p className="text-lg font-semibold tabular-nums text-primary">{formatTaka(price)}</p>
            <span className="flex items-center gap-1 text-xs font-semibold group-hover:text-primary">
              View details <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
      {saveControl && <div className="absolute top-3 right-3">{saveControl}</div>}
      {children && <div className="px-4 pb-4">{children}</div>}
    </motion.article>
  )
}
