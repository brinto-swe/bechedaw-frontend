"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { fetchListings, type ListingsPage } from "@/lib/public-listings"
import { ListingCard } from "./listing-card"
import { ListingPagination } from "./listing-pagination"
import { WishlistButton } from "./wishlist-button"

export function ListingResults({ path, pageHref, maxItems, buyer, sort, from, emptyMessage = "No listings found." }: {
  path: string
  emptyMessage?: string
  buyer?: boolean
  pageHref?: (page: number) => string
  maxItems?: number
  sort?: ReactNode
  from?: string
}) {
  const paginated = Boolean(pageHref)
  const [data, setData] = useState<ListingsPage>()
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetchListings(path, controller.signal)
        if (controller.signal.aborted) return
        if (response.status === 400 && paginated) {
          setError("Check your filters or clear them to start again.")
          return
        }
        if (!response.ok) throw new Error("Listing request failed")
        const result = await response.json()
        if (!controller.signal.aborted) setData(result)
      } catch {
        if (!controller.signal.aborted) setError("Couldn’t load listings.")
      }
    }
    void load()
    return () => controller.abort()
  }, [path, attempt, paginated])

  const pages = data ? Math.ceil(data.total / data.limit) : 0

  return (
    <>
      {pageHref && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {data ? `${data.total} ${data.total === 1 ? "listing" : "listings"} found` : error ? "Listings unavailable" : "Loading listings…"}
          </p>
          {sort}
        </div>
      )}
      {error ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert">{error}</p>
          <Button variant="outline" onClick={() => { setError(""); setAttempt((n) => n + 1) }}>Retry</Button>
        </div>
      ) : !data ? (
        !pageHref && <p role="status">Loading listings…</p>
      ) : data.items.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-center">
          <p>{data.total ? "No listings on this page." : emptyMessage}</p>
          {pageHref && data.page > 1 && <Link href={pageHref(1)} className="text-primary underline">Return to page 1</Link>}
        </div>
      ) : (
        <ul className={pageHref ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"}>
          {data.items.slice(0, maxItems).map((item) => (
            <li key={item.id} className="min-w-0">
              <ListingCard listing={item} from={from}
                saveControl={buyer && <WishlistButton listingId={item.id} title={item.title} mode="browse" />} />
            </li>
          ))}
        </ul>
      )}
      {pageHref && data && <ListingPagination page={data.page} pages={pages} href={pageHref} />}
    </>
  )
}
