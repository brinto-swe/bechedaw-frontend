"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { fetchListings, type ListingsPage } from "@/lib/public-listings"
import { ListingCard } from "./listing-card"

export function ListingResults({ path, pageHref, maxItems }: {
  path: string
  pageHref?: (page: number) => string
  maxItems?: number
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

  if (error) return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="alert">{error}</p>
      <Button variant="outline" onClick={() => { setError(""); setAttempt((n) => n + 1) }}>Retry</Button>
    </div>
  )
  if (!data) return <p role="status">Loading listings…</p>
  const pages = Math.ceil(data.total / data.limit)

  return (
    <>
      {pageHref && <p role="status" className="text-sm text-muted-foreground">{data.total} {data.total === 1 ? "listing" : "listings"}</p>}
      {data.items.length === 0 ? (
        <p className="rounded-xl border p-6 text-center">{data.total ? "No listings on this page." : "No listings found."}</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.slice(0, maxItems).map((item) => (
            <li key={item.id} className="min-w-0">
              <Link href={`/listings/${encodeURIComponent(item.id)}`} aria-label={`View ${item.title}`}
                className="block h-full rounded-xl hover:shadow-md focus-visible:outline-2 focus-visible:outline-ring">
                <ListingCard listing={item} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pageHref && (pages > 1 || data.page > 1) ? (
        <nav aria-label="Listing pages" className="flex flex-wrap items-center justify-center gap-4">
          {data.page > 1 && <Link className="rounded-lg border px-3 py-2" href={pageHref(data.page - 1)}>Previous</Link>}
          <span className="text-sm">Page {data.page} of {Math.max(1, pages)}</span>
          {data.page < pages && <Link className="rounded-lg border px-3 py-2" href={pageHref(data.page + 1)}>Next</Link>}
        </nav>
      ) : null}
    </>
  )
}
