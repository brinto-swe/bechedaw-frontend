"use client"

import { Heart } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { wishlistEntry } from "@/lib/buyer-wishlist"

type Props = {
  listingId: string
  title: string
  mode: "browse" | "detail" | "wishlist"
  onRemoved?: () => void
}

export function WishlistButton({ listingId, title, mode, onRemoved }: Props) {
  const [saved, setSaved] = useState<boolean | undefined>(mode === "detail" ? undefined : mode === "wishlist")
  const [feedback, setFeedback] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const submitting = useRef(false)

  useEffect(() => {
    if (mode !== "detail") return
    const controller = new AbortController()
    wishlistEntry(listingId, "GET", controller.signal)
      .then((result) => { if (!controller.signal.aborted) setSaved(result.saved) })
      .catch(() => { if (!controller.signal.aborted) setError("Couldn’t check your wishlist.") })
    return () => controller.abort()
  }, [listingId, mode, attempt])

  async function toggle() {
    if (submitting.current || saved === undefined) return
    submitting.current = true
    setPending(true)
    setError("")
    setFeedback("")
    try {
      const result = await wishlistEntry(listingId, saved ? "DELETE" : "PUT")
      setSaved(result.saved)
      setFeedback(result.saved ? "Saved to wishlist." : "Removed from wishlist.")
      if (!result.saved) onRemoved?.()
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 404
        ? "This listing is no longer available."
        : cause instanceof ApiError && cause.status === 403
          ? "Only buyers can change a wishlist."
          : "Couldn’t update your wishlist. Try again.")
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  const saveOnly = mode === "browse" && saved
  const label = pending ? (saved ? "Removing…" : "Saving…")
    : saveOnly ? "Saved to wishlist"
      : saved ? (mode === "wishlist" ? "Remove" : "Remove from wishlist") : "Save to wishlist"

  return (
    <div className="text-sm">
      {saved === undefined ? (
        error ? (
          <Button variant="outline" onClick={() => { setError(""); setAttempt((n) => n + 1) }}>
            Retry wishlist check
          </Button>
        ) : <p role="status">Checking wishlist…</p>
      ) : (
        <Button variant="outline" className={mode === "browse"
          ? "size-10 rounded-full border-0 bg-white shadow-sm hover:text-primary disabled:opacity-100"
          : "h-12 w-full gap-2 px-4"} disabled={pending || saveOnly}
          aria-label={`${label} for ${title}`} onClick={toggle}>
          <Heart aria-hidden="true" className={saved ? "size-5 text-primary" : "size-5"} fill={saved ? "currentColor" : "none"} />
          {mode === "browse" ? null : mode === "detail" && !pending ? (saved ? "Saved" : "Wishlist") : label}
        </Button>
      )}
      <span className={mode === "detail" ? "block text-primary" : "sr-only"} role="status">{feedback}</span>
      {error && <p role="alert" className={mode === "browse"
        ? "absolute top-12 right-0 w-48 rounded-lg bg-white p-2 text-destructive shadow"
        : "mt-2 text-destructive"}>{error}</p>}
    </div>
  )
}
