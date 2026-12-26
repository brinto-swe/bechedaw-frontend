"use client"

import { Star } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { OrderReview } from "@/lib/buyer-orders"
import { panelClass } from "../records"
import { SellerLoadState, useSellerRequest } from "./resource"

type ReviewsPage = {
  items: (OrderReview & { listingTitle: string })[]
  page: number
  limit: number
  total: number
  summary: { averageRating: number; ratingCounts: Record<number, number> }
}

const date = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" })

export function Reviews() {
  const [page, setPage] = useState(1)
  const { data, error, retry } = useSellerRequest<ReviewsPage>(`/api/seller/reviews?page=${page}&limit=10`)
  if (!data) {
    return <div className={panelClass}><SellerLoadState resource="reviews" error={error} retry={retry} /></div>
  }
  const { summary, items, total } = data
  const pages = Math.ceil(total / data.limit)

  return (
    <div className="space-y-5">
      <section className={`${panelClass} grid gap-5 sm:grid-cols-2 sm:items-center`}>
        <div>
          <h2 className="text-sm text-muted-foreground">Average rating</h2>
          <p className="mt-2 flex items-center gap-2 text-3xl font-semibold">
            <Star aria-hidden="true" className="size-6 fill-amber-400 text-amber-400" />
            {summary.averageRating.toFixed(1)} <span className="text-base font-normal text-muted-foreground">out of 5</span>
          </p>
          <p role="status" className="mt-2 text-sm text-muted-foreground">{total} review{total === 1 ? "" : "s"}</p>
        </div>
        <dl className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = summary.ratingCounts[stars]
            return (
              <div key={stars} className="flex items-center gap-3 text-sm">
                <dt>{stars} <span aria-hidden="true">★</span><span className="sr-only"> {stars === 1 ? "star" : "stars"}</span></dt>
                <dd className="h-2 flex-1 rounded-full bg-primary/10" aria-hidden="true">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${total ? count / total * 100 : 0}%` }} />
                </dd>
                <dd>{count}</dd>
              </div>
            )
          })}
        </dl>
      </section>
      {items.length === 0 ? (
        <p className={panelClass}>{total ? "No reviews on this page." : "You haven’t received any reviews yet."}</p>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {items.map((review, index) => (
            <li key={`${review.createdAt}-${index}`} className={`${panelClass} space-y-3 wrap-anywhere`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{review.listingTitle}</h2>
                <span className="text-sm text-primary">{review.rating} out of 5 stars</span>
              </div>
              <time className="text-sm text-muted-foreground" dateTime={review.createdAt}>
                {date.format(new Date(review.createdAt))}
              </time>
              {review.comment && <p className="whitespace-pre-wrap">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
      {(pages > 1 || page > 1) && (
        <nav aria-label="Reviews pagination" className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm">Page {data.page} of {pages}</span>
          <Button variant="outline" className="h-11" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>
      )}
    </div>
  )
}
