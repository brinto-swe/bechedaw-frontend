"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ListingImage } from "@/components/listings/listing-image"
import { ApiError } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { deleteListing, listSellerListings, type ListingsPage, type SellerListing } from "@/lib/seller-listings"
import { Dialog } from "../records"

const price = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "code",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function MyListings() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListingsPage>()
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<SellerListing>()
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState("")
  const [deleteError, setDeleteError] = useState("")
  const submitting = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    setData(undefined)
    setError("")
    listSellerListings(page, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        const lastPage = Math.max(1, Math.ceil(result.total / result.limit))
        if (page > lastPage) setPage(lastPage)
        else setData(result)
      })
      .catch((cause) => {
        if (controller.signal.aborted) return
        setError(cause instanceof ApiError && cause.status === 403
          ? "Your account doesn’t have permission to view seller listings."
          : "Couldn’t load your listings.")
      })
    return () => controller.abort()
  }, [page, attempt])

  const pages = data ? Math.ceil(data.total / data.limit) : 0

  async function confirmDelete() {
    if (!selected || submitting.current) return
    submitting.current = true
    setDeleting(true)
    setDeleteError("")
    try {
      await deleteListing(selected.id)
      success("Listing deleted.")
      setSelected(undefined)
      setAttempt((value) => value + 1)
    } catch (cause) {
      if (cause instanceof ApiError && (cause.status === 409 || cause.status === 404)) {
        setSelected(undefined)
        setNotice(mutationError(cause, cause.details?.message ?? "This listing can’t be deleted."))
        setAttempt((value) => value + 1)
      } else {
        setDeleteError(mutationError(cause, "Couldn’t delete this listing. Please try again."))
      }
    } finally {
      setDeleting(false)
      submitting.current = false
    }
  }

  return (
    <section className="min-w-0 space-y-4 rounded-2xl border border-primary/15 bg-white p-4 sm:p-6" aria-labelledby="seller-heading">
      {data && <p className="text-sm text-muted-foreground">{data.total} total</p>}
      {notice && <p role="status" className="text-sm font-medium">{notice}</p>}
      {error ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-red-800">{error}</p>
          <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>Retry listings</Button>
        </div>
      ) : !data ? (
        <p role="status" className="text-sm text-muted-foreground">Loading listings…</p>
      ) : !data.items.length ? (
        <p className="text-sm text-muted-foreground">You haven’t listed any items yet.</p>
      ) : (
        <ul className="divide-y">
          {data.items.map((listing) => (
            <li key={listing.id} className="flex items-start gap-3 py-4 first:pt-0 wrap-anywhere">
              <ListingImage src={listing.imageUrl} alt={listing.title} thumbnail />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="min-w-0 flex-1 font-semibold">{listing.title}</h2>
                  <span className="text-sm font-medium text-primary">{price.format(listing.price)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">{listing.condition}</span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {listing.status === "pending" ? "Pending review" : listing.status[0].toUpperCase() + listing.status.slice(1)}
                  </span>
                </div>
                {listing.status !== "sold" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/dashboard/seller/listings/${encodeURIComponent(listing.id)}/edit`}
                      className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/5"
                      aria-label={`Edit ${listing.title}`}>Edit</Link>
                    <Button variant="ghost" className="h-11 text-red-800" aria-label={`Delete ${listing.title}`}
                      onClick={() => { setNotice(""); setDeleteError(""); setSelected(listing) }}>Delete</Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && pages > 1 && (
        <nav aria-label="My listings pagination" className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <Button variant="outline" className="h-11" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </nav>
      )}
      {selected && (
        <Dialog title="Delete listing?" close={() => setSelected(undefined)} busy={deleting}>
          <p className="wrap-anywhere">Delete “{selected.title}” from My listings? This removes it from Browse and closes unpaid orders.</p>
          {deleteError && <p role="alert" className="mt-3 text-sm text-red-800">{deleteError}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="outline" disabled={deleting} onClick={() => setSelected(undefined)}>Cancel</Button>
            <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
              {deleting ? "Deleting…" : "Delete listing"}
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
