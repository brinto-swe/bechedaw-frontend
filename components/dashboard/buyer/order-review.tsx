"use client"

import { Star } from "lucide-react"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { getOrder, submitReview, type BuyerOrderDetail } from "@/lib/buyer-orders"

export function OrderReview({ order, onRefresh }: {
  order: BuyerOrderDetail
  onRefresh: (order: BuyerOrderDetail) => void
}) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [refreshOnly, setRefreshOnly] = useState(false)
  const submission = useRef<AbortController | null>(null)
  useEffect(() => () => submission.current?.abort(), [])

  if (order.review) {
    return (
      <section className="space-y-2 border-t pt-4" aria-labelledby="saved-review">
        <h2 id="saved-review" className="font-semibold">Your review</h2>
        <p className="text-primary">{order.review.rating} out of 5 stars</p>
        {order.review.comment && <p className="whitespace-pre-wrap wrap-anywhere">{order.review.comment}</p>}
      </section>
    )
  }
  if (order.review !== null || order.status !== "paid" || order.paymentStatus !== "paid" || order.checkoutState !== "paid") {
    return null
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submission.current) return
    const controller = new AbortController()
    submission.current = controller
    setPending(true)
    setError("")
    let refreshing = refreshOnly
    try {
      if (!refreshing) {
        await submitReview(order.id, rating, comment).catch((cause) => {
          if (!(cause instanceof ApiError && cause.status === 409)) throw cause
        })
        if (controller.signal.aborted) return
        refreshing = true
        setRefreshOnly(true)
      }
      const updated = await getOrder(order.id, controller.signal)
      if (controller.signal.aborted) return
      onRefresh(updated)
      if (!updated.review) {
        setRefreshOnly(false)
        setError("This order can’t be reviewed right now.")
      }
    } catch (cause) {
      if (controller.signal.aborted) return
      const status = cause instanceof ApiError ? cause.status : undefined
      if (status === 401) setError("Redirecting to login…")
      else if (status === 403) setError("You don’t have permission to review this order.")
      else if (status === 404) setError("Order not found.")
      else if (status === 400) setError("Choose 1–5 stars and use at most 500 characters.")
      else setError(refreshing ? "Couldn’t refresh your review. Try again." : "Couldn’t submit your review. Try again.")
    } finally {
      submission.current = null
      setPending(false)
    }
  }

  return (
    <form className="space-y-4 border-t pt-4" onSubmit={submit} aria-labelledby="review-heading">
      <h2 id="review-heading" className="text-lg font-semibold">Review this order</h2>
      <fieldset disabled={pending || refreshOnly}>
        <legend className="text-sm font-medium">Rating</legend>
        <div className="flex flex-wrap">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer">
              <input className="peer sr-only" type="radio" name="rating" required value={value}
                checked={rating === value} onChange={() => setRating(value)}
                aria-label={`${value} ${value === 1 ? "star" : "stars"}`} />
              <span className="grid size-11 place-items-center rounded-lg text-amber-600 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                <Star aria-hidden="true" className="size-6" fill={value <= rating ? "currentColor" : "none"} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-1">
        <label htmlFor="review-comment" className="text-sm font-medium">Comment (optional)</label>
        <textarea id="review-comment" value={comment} onChange={(event) => setComment(event.target.value)}
          disabled={pending || refreshOnly} maxLength={500} rows={4} aria-describedby="comment-length"
          className="block w-full rounded-xl border px-3 py-2 focus-visible:outline-2 focus-visible:outline-ring" />
        <p id="comment-length" className="text-right text-sm text-muted-foreground">{comment.length} / 500</p>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending} className="h-11 w-full sm:w-auto">
        {pending ? "Saving…" : refreshOnly ? "Refresh review" : "Submit review"}
      </Button>
    </form>
  )
}
