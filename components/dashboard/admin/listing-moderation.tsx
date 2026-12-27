"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import {
  listingsPath, moderateListing, setFeatured, statuses, type AdminListing, type Decision, type ListingsPage,
} from "@/lib/admin-listings"
import { Details, Dialog, fieldClass, panelClass, RecordTable, Status } from "../records"
import { ListingImage } from "@/components/listings/listing-image"
import { LoadState, useResource } from "./resource"

const price = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" })
const date = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka",
})
const label = (value: string) => value ? value[0].toUpperCase() + value.slice(1) : "All"

function FeaturedBadge() {
  return <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">Featured</span>
}

function ListingDetails({ id, close, refresh }: { id: string; close: () => void; refresh: () => void }) {
  const { data, error, retry } = useResource<AdminListing>(`${listingsPath}/${encodeURIComponent(id)}`, 0, "listing details")
  const [action, setAction] = useState<Decision["decision"]>()
  const [reason, setReason] = useState("")
  const [message, setMessage] = useState("")
  const [failure, setFailure] = useState("")
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const history = [...(data?.moderationHistory ?? []), ...(data?.moderation ? [data.moderation] : [])]

  async function changeFeatured() {
    if (!data?.canFeature || submitting.current) return
    submitting.current = true
    setBusy(true)
    setFailure("")
    setMessage("")
    try {
      const result = await setFeatured(id, !data.isFeatured)
      success(result.isFeatured ? "Listing featured." : "Listing unfeatured.")
      refresh()
      retry()
    } catch (cause) {
      setFailure(mutationError(cause, (cause instanceof ApiError && cause.details?.message) || "Couldn’t update the featured status. Please try again."))
      if (cause instanceof ApiError && (cause.status === 409 || cause.status === 404)) {
        refresh()
        retry()
      }
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  async function submit() {
    if (!action || submitting.current) return
    const trimmed = reason.trim()
    if (action === "reject" && (!trimmed || trimmed.length > 300)) {
      setFailure("Enter a rejection reason of 1–300 characters.")
      return
    }
    submitting.current = true
    setBusy(true)
    setFailure("")
    try {
      await moderateListing(id, action === "approve" ? { decision: action } : { decision: action, reason: trimmed })
      success(action === "approve" ? "Listing approved." : "Listing rejected.")
    } catch (cause) {
      if (!(cause instanceof ApiError && cause.status === 409)) {
        setFailure(mutationError(cause, cause instanceof ApiError && cause.status === 403
          ? "You don’t have permission to review this listing."
          : "Couldn’t save the decision. Please try again."))
        return
      }
      setMessage(mutationError(cause, "This listing was already reviewed. The latest decision is shown below."))
    } finally {
      submitting.current = false
      setBusy(false)
    }
    setAction(undefined)
    refresh()
    retry()
  }

  return (
    <Dialog title={data?.title ?? "Listing details"} close={close} busy={busy}>
      {message && <p role="status" className="mb-4 font-medium text-primary">{message}</p>}
      {failure && <p role="alert" className="mb-4 text-sm text-red-800">{failure}</p>}
      {!data ? <LoadState error={error} retry={retry} /> : (
        <>
          <div className="mb-4 overflow-hidden rounded-xl">
            <ListingImage src={data.imageUrl} alt={data.title} />
          </div>
          <Details fields={{
            "Listing ID": data.id,
            Seller: data.sellerName ?? data.sellerId,
            Category: data.categoryName ?? data.categoryId,
            Price: price.format(data.price),
            Condition: data.condition,
            Location: data.location,
            Description: <span className="whitespace-pre-wrap">{data.description}</span>,
            Submitted: date.format(new Date(data.createdAt)),
            Status: <Status value={label(data.status)} />,
            ...(data.isFeatured && { Placement: <FeaturedBadge /> }),
          }} />
          {data.canFeature && (
            <Button className="mt-4 h-11" variant={data.isFeatured ? "outline" : "default"}
              disabled={busy} onClick={changeFeatured}>
              {busy ? "Saving…" : data.isFeatured ? "Unfeature" : "Feature"}
            </Button>
          )}
          {history.length > 0 && (
            <section className="mt-4 rounded-xl bg-primary/5 p-4">
              <h3 className="font-semibold">Moderation history</h3>
              {history.map((entry) => (
                <div key={entry.reviewedAt} className="mt-2 border-t">
                  <Details fields={{
                    Decision: entry.decision === "approve" ? "Approved" : "Rejected",
                    Reviewer: entry.reviewerId,
                    Reviewed: date.format(new Date(entry.reviewedAt)),
                    ...(entry.decision === "reject" && { Reason: entry.reason }),
                  }} />
                </div>
              ))}
            </section>
          )}
          {data.status === "pending" && (
            <div className="mt-5 space-y-3">
              {action === "approve" && <p>Approve this listing?</p>}
              {action === "reject" && (
                <label className="block space-y-2 text-sm font-medium">
                  <span>Rejection reason (1–300 characters)</span>
                  <textarea className={`${fieldClass} h-24 py-3`} required maxLength={300} disabled={busy}
                    value={reason} onChange={(event) => { setReason(event.target.value); setFailure("") }} />
                </label>
              )}
              <div className="flex flex-wrap gap-3">
                {action ? (
                  <>
                    <Button className="h-11" disabled={busy} onClick={submit}>
                      {busy ? "Submitting…" : action === "approve" ? "Confirm approval" : "Confirm rejection"}
                    </Button>
                    <Button variant="outline" className="h-11" disabled={busy}
                      onClick={() => { setAction(undefined); setFailure("") }}>Cancel</Button>
                  </>
                ) : (
                  <>
                    <Button className="h-11" onClick={() => setAction("approve")}>Approve</Button>
                    <Button className="h-11" variant="outline" onClick={() => setAction("reject")}>Reject</Button>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </Dialog>
  )
}

function ListingQueue({ status }: { status: string }) {
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>()
  const query = new URLSearchParams({ page: String(page), limit: "20" })
  if (status) query.set("status", status)
  const { data, error, retry } = useResource<ListingsPage>(`${listingsPath}?${query}`, 0, "listings")
  const pages = data ? Math.ceil(data.total / data.limit) : 0

  return (
    <section className="space-y-4">
      {!data ? <div className={panelClass}><LoadState error={error} retry={retry} /></div> : (
        <>
          <p role="status" className="text-sm text-muted-foreground">{data.total} total</p>
          {data.items.length === 0 ? <p className={panelClass}>No listings to show.</p> : (
            <RecordTable
              rows={data.items.map((item) => ({ ...item, status: label(item.status) }))}
              title={(row) => row.title}
              onSelect={(row) => setSelected(row.id)}
              columns={[
                { label: "Listing", value: (row) => (
                  <span className="flex flex-wrap items-center gap-2">
                    {row.title}
                    {row.isFeatured && <FeaturedBadge />}
                  </span>
                ) },
                { label: "Seller", value: (row) => row.sellerName ?? "—" },
                { label: "Category", value: (row) => row.categoryName ?? "—" },
                { label: "Price", value: (row) => price.format(row.price) },
              ]}
            />
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="outline" className="h-11" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">Page {data.page} of {pages}</span>
              <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
      {selected && (
        <ListingDetails id={selected} close={() => setSelected(undefined)}
          refresh={retry} />
      )}
    </section>
  )
}

export function ListingModeration() {
  const requested = useSearchParams().get("status")?.toLowerCase()
  const status = statuses.find((value) => value === requested) ?? ""
  return (
    <>
      <nav aria-label="Listing status" className="flex flex-wrap gap-2">
        {["", ...statuses].map((value) => (
          <Link key={value} href={value ? `?status=${value}` : "/dashboard/admin/listings"}
            aria-current={status === value ? "page" : undefined}
            className={`rounded-xl border px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring ${
              status === value ? "bg-primary text-white" : "bg-white hover:bg-primary/5"
            }`}>
            {label(value)}
          </Link>
        ))}
      </nav>
      <ListingQueue key={status} status={status} />
    </>
  )
}
