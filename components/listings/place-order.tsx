"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { ordersRoot, placeOrder } from "@/lib/buyer-orders"
import { mutationError, success } from "@/lib/feedback"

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
      success("Order ready for checkout.")
      router.push(`${ordersRoot}/${encodeURIComponent(order.id)}`)
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) return
      setError(mutationError(cause, cause instanceof ApiError && cause.status === 404
        ? "This listing is no longer available."
        : cause instanceof ApiError && cause.status === 403
          ? "You can’t order this listing. Check your buyer access and make sure it isn’t your own."
          : "Couldn’t place your order. Please try again."))
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      {signedIn ? (
        <Button className="h-12 w-full gap-2 px-6 font-semibold" onClick={submit} disabled={pending}>
          {pending ? "Placing order…" : "Buy now"} <ArrowRight aria-hidden="true" />
        </Button>
      ) : (
        <Link href={loginPath} className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-6 font-medium text-white">
          Log in to order
        </Link>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </div>
  )
}
