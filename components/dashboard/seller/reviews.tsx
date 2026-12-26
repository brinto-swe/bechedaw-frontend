"use client"

import { Star } from "lucide-react"
import { useState } from "react"
import { dateLabel, reviews } from "@/lib/seller-demo"
import { fieldClass, panelClass } from "../records"

export function Reviews() {
  const [rating, setRating] = useState(0)
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
  const shown = reviews.filter((review) => !rating || review.rating === rating)

  return (
    <div className="space-y-5">
      <section className={`${panelClass} grid gap-5 sm:grid-cols-2 sm:items-center`}>
        <div>
          <h2 className="text-sm text-muted-foreground">Average rating</h2>
          <p className="mt-2 flex items-center gap-2 text-3xl font-semibold">
            <Star aria-hidden="true" className="size-6 fill-amber-400 text-amber-400" />
            {average.toFixed(1)} <span className="text-base font-normal text-muted-foreground">out of 5</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{reviews.length} reviews</p>
        </div>
        <dl className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = reviews.filter((review) => review.rating === stars).length
            return (
              <div key={stars} className="flex items-center gap-3 text-sm">
                <dt>{stars} ★</dt>
                <dd className="h-2 flex-1 rounded-full bg-primary/10">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${count / reviews.length * 100}%` }} />
                </dd>
                <dd>{count}</dd>
              </div>
            )
          })}
        </dl>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select className={`${fieldClass} sm:w-auto`} aria-label="Rating" value={rating}
          onChange={(event) => setRating(Number(event.target.value))}>
          <option value="0">All ratings</option>
          {[5, 4, 3, 2, 1].map((stars) => <option key={stars} value={stars}>{stars} {stars === 1 ? "star" : "stars"}</option>)}
        </select>
        <p role="status" className="text-sm text-muted-foreground">{shown.length} of {reviews.length} reviews</p>
      </div>
      {shown.length === 0 ? <p className={panelClass}>No reviews match this rating.</p> : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {shown.map((review) => (
            <li key={review.orderId} className={`${panelClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{review.buyer}</h2>
                <span className="text-sm text-primary">{review.rating} out of 5 stars</span>
              </div>
              <p className="text-sm text-muted-foreground">{review.title} · {dateLabel(review.daysAgo)}</p>
              <p>{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
