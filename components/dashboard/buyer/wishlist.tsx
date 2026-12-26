"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ListingCard } from "@/components/listings/listing-card"
import { WishlistButton } from "@/components/listings/wishlist-button"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { getWishlist, type WishlistPage } from "@/lib/buyer-wishlist"

export function Wishlist() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<WishlistPage>()
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [removed, setRemoved] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError("")
    getWishlist(page, controller.signal).then((result) => {
      if (controller.signal.aborted) return
      const last = Math.max(1, Math.ceil(result.total / result.limit))
      if (page > last) setPage(last)
      else setData(result)
    }).catch((cause) => {
      if (controller.signal.aborted) return
      setError(cause instanceof ApiError && cause.status === 403
        ? "Only buyers can view this wishlist."
        : "Couldn’t load your wishlist.")
    })
    return () => controller.abort()
  }, [page, attempt])

  function refresh() {
    setAttempt((n) => n + 1)
  }

  function goTo(next: number) {
    setRemoved("")
    setPage(next)
  }

  const pages = data ? Math.ceil(data.total / data.limit) : 0
  return (
    <section aria-label="Saved listings" className="space-y-5">
      <p role="status" className="text-sm text-primary wrap-anywhere">{removed}</p>
      {error ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert">{error}</p>
          <Button variant="outline" onClick={refresh}>Retry</Button>
        </div>
      ) : !data ? (
        <p role="status">Loading wishlist…</p>
      ) : !data.total ? (
        <div className="space-y-3 rounded-2xl border bg-white p-6">
          <p>Your wishlist is empty.</p>
          <Link href="/browse" className="font-medium text-primary underline">Browse listings</Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{data.total} saved {data.total === 1 ? "item" : "items"}</p>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((item) => {
              const title = item.availability === "available" ? item.title : `listing ${item.listingId}`
              const remove = (
                <WishlistButton listingId={item.listingId} title={title} mode="wishlist" onRemoved={() => {
                  setRemoved(`Removed ${title} from your wishlist.`)
                  refresh()
                }} />
              )
              return (
                <li key={item.listingId} className="min-w-0">
                  {item.availability === "available" ? (
                    <ListingCard listing={item}>{remove}</ListingCard>
                  ) : (
                    <article className="flex h-full flex-col gap-3 rounded-xl border bg-white p-4">
                      <h2 className="font-semibold">{item.availability === "sold" ? "Sold" : "Unavailable"}</h2>
                      <p className="flex-1 text-sm text-muted-foreground wrap-anywhere">Listing {item.listingId}</p>
                      {remove}
                    </article>
                  )}
                </li>
              )
            })}
          </ul>
          {pages > 1 && (
            <nav aria-label="Wishlist pagination" className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</Button>
              <span className="text-sm">Page {data.page} of {pages}</span>
              <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => goTo(page + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
