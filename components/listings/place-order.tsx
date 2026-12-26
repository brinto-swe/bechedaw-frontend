"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { ordersRoot, placeOrder } from "@/lib/buyer-orders"

export function PlaceOrder({ listingId, signedIn }: { listingId: string; signedIn: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const loginPath = `/login?returnTo=${encodeURIComponent("/listings/" + listingId)}`

  async function submit() {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError("")
    try {
      const order = await placeOrder(listingId, loginPath)
      router.push(`${ordersRoot}/${encodeURIComponent(order.id)}`)
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) return
      setError(cause instanceof ApiError && cause.status === 404
        ? "This listing is no longer available."
        : cause instanceof ApiError && cause.status === 403
          ? "You can’t order this listing. Check your buyer access and make sure it isn’t your own."
          : "Couldn’t place your order. Please try again.")
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      {signedIn ? (
        <Button className="h-11 w-full px-6 sm:w-auto" onClick={submit} disabled={pending}>
          {pending ? "Placing order…" : "Place order"}
        </Button>
      ) : (
        <Link href={loginPath} className="inline-flex h-11 items-center rounded-xl bg-primary px-6 font-medium text-white">
          Log in to order
        </Link>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </div>
  )
}
