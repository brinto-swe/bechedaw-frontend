"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"
import { mutationError, success } from "@/lib/feedback"
import { Details, Dialog, Filter, panelClass, RecordTable, Status } from "../records"
import { LoadState, useResource } from "./resource"

type Review = {
  id: string
  orderId: string
  listingId: string
  listingTitle: string
  reviewerName: string | null
  sellerName: string | null
  rating: number
  comment: string
  createdAt: string
  status: "pending" | "approved" | "hidden"
  moderation: { reviewerId: string; reviewedAt: string } | null
}

type ReviewsPage = { items: Review[]; page: number; limit: number; total: number }

const path = "/api/admin/reviews"
const date = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka",
})
const label = (status: string) => status[0].toUpperCase() + status.slice(1)

function ReviewDetails({ id, close, refresh }: { id: string; close: () => void; refresh: () => void }) {
  const url = `${path}/${encodeURIComponent(id)}`
  const { data, error, errorStatus, retry } = useResource<Review>(url, 0, "review details")
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [failure, setFailure] = useState("")
  const submitting = useRef(false)

  async function moderate(decision: "approve" | "hide") {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    setNotice("")
    setFailure("")
    try {
      await request<Review>(`${url}/moderation`, "PATCH", undefined, { decision })
      success(decision === "approve" ? "Review approved." : "Review hidden.")
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : undefined
      if (status === 409) {
        setNotice(mutationError(cause, "This review changed. The latest status is shown below."))
      } else if (status === 404) {
        mutationError(cause, "This review is no longer available.")
        refresh()
        retry()
        return
      } else {
        setFailure(mutationError(cause, status === 403 ? "You don’t have permission to moderate reviews." : "Couldn’t save this decision. Try again."))
        return
      }
    } finally {
      submitting.current = false
      setBusy(false)
    }
    refresh()
    retry()
  }

  return (
    <Dialog title="Review details" close={close} busy={busy}>
      {notice && <p role="status" className="mb-4 font-medium text-primary">{notice}</p>}
      {errorStatus === 404 ? <p role="alert">Review not found.</p> : !data ? (
        <LoadState error={error} retry={retry} />
      ) : (
        <>
          <Details fields={{
            Listing: data.listingTitle,
            "Listing ID": data.listingId,
            "Order ID": data.orderId,
            Reviewer: data.reviewerName ?? "—",
            Seller: data.sellerName ?? "—",
            Rating: `${data.rating} out of 5 stars`,
            Comment: <span className="whitespace-pre-wrap">{data.comment || "No comment"}</span>,
            Submitted: date.format(new Date(data.createdAt)),
            Status: <Status value={label(data.status)} />,
            ...(data.moderation && {
              "Moderator ID": data.moderation.reviewerId,
              Moderated: date.format(new Date(data.moderation.reviewedAt)),
            }),
          }} />
          {failure && <p role="alert" className="mt-3 text-sm text-red-800">{failure}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {data.status !== "approved" && (
              <Button className="h-11" disabled={busy} onClick={() => moderate("approve")}>Approve</Button>
            )}
            {data.status !== "hidden" && (
              <Button className="h-11" variant="outline" disabled={busy} onClick={() => moderate("hide")}>Hide</Button>
            )}
            {busy && <p role="status" className="self-center text-sm">Saving…</p>}
          </div>
        </>
      )}
    </Dialog>
  )
}

export function Reviews() {
  const [rating, setRating] = useState("")
  const [status, setStatus] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>()
  const query = new URLSearchParams({ page: String(page), limit: "20" })
  if (rating) query.set("rating", rating)
  if (status) query.set("status", status.toLowerCase())
  const { data, error, retry } = useResource<ReviewsPage>(`${path}?${query}`, 0, "reviews")
  const pages = data ? Math.ceil(data.total / data.limit) : 0

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Filter label="Rating" value={rating} options={["1", "2", "3", "4", "5"]} allLabel="All ratings"
          change={(value) => { setRating(value); setPage(1) }} />
        <Filter label="Status" value={status} options={["Pending", "Approved", "Hidden"]}
          change={(value) => { setStatus(value); setPage(1) }} />
        {data && <p role="status" className="text-sm text-muted-foreground sm:ml-auto">{data.total} total</p>}
      </div>
      {!data ? (
        <div className={panelClass}><LoadState error={error} retry={retry} /></div>
      ) : !data.items.length ? (
        <p className={panelClass}>{data.total ? "No reviews on this page." : "No reviews found."}</p>
      ) : (
        <RecordTable
          rows={data.items.map((row) => ({ ...row, status: label(row.status) }))}
          title={(row) => row.listingTitle}
          onSelect={(row) => setSelected(row.id)}
          columns={[
            { label: "Listing", value: (row) => row.listingTitle },
            { label: "Reviewer", value: (row) => row.reviewerName ?? "—" },
            { label: "Rating", value: (row) => `${row.rating} out of 5` },
          ]}
        />
      )}
      {data && (pages > 1 || page > 1) && (
        <nav aria-label="Reviews pagination" className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>
      )}
      {selected && <ReviewDetails id={selected} close={() => setSelected(undefined)} refresh={retry} />}
    </section>
  )
}
