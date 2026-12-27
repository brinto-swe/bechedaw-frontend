"use client"

import { Reveal } from "@/components/ui/reveal"
import { Star } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

type Highlight = { rating: number; comment: string; sample?: boolean }

export function HomeReviews() {
  const [reviews, setReviews] = useState<Highlight[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const url = new URL("/api/reviews/highlights", process.env.NEXT_PUBLIC_AUTH_BASE_URL)
        const response = await fetch(url, { credentials: "omit", cache: "no-store", signal: controller.signal })
        if (!response.ok) throw new Error("Review request failed.")
        const items = await response.json()
        if (!controller.signal.aborted) setReviews(items)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  return (
    <Reveal aria-labelledby="buyer-reviews" className="site-container py-10 md:py-16 lg:py-20">
      <h2 id="buyer-reviews"
        className="mb-6 flex items-center gap-5 text-2xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-border">
        {reviews?.some((review) => review.sample) ? "Sample reviews" : "Buyer reviews"}
      </h2>
      {failed ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-muted-foreground">Couldn’t load reviews.</p>
          <Button variant="outline" className="h-11" onClick={() => {
            setFailed(false)
            setAttempt((value) => value + 1)
          }}>Retry</Button>
        </div>
      ) : !reviews ? (
        <p role="status" className="text-sm text-muted-foreground">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p role="status" className="text-sm text-muted-foreground">No public reviews yet.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {reviews.map(({ rating, comment, sample }, index) => (
            <li key={index} className="flex min-w-0 flex-col rounded-xl border border-border bg-white p-6">
              <div className="flex gap-1 text-primary">
                <span className="sr-only">{rating} out of 5 stars</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} aria-hidden="true" className="size-4"
                    fill={star <= rating ? "currentColor" : "none"} />
                ))}
              </div>
              <blockquote className="my-5 flex-1 leading-7 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
                “{comment}”
              </blockquote>
              <p className="border-t border-primary/15 pt-4 text-sm font-semibold text-primary">
                {sample ? "Sample review" : "Verified buyer"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Reveal>
  )
}
