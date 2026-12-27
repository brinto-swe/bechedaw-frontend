"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"
import { fulfillmentLabel, type Fulfillment } from "@/lib/order-fulfillment"
import { Details, Status } from "./records"

const date = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka",
})

export function OrderFulfillment({ order, role, onRefresh }: {
  order: Fulfillment & { id: string }
  role: "buyer" | "seller"
  onRefresh: () => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const submitting = useRef(false)
  const { fulfillmentStatus, confirmedAt, shippedAt, deliveredAt } = order
  if (!fulfillmentStatus) return null

  const shipping = role === "seller"
  const canUpdate = fulfillmentStatus === (shipping ? "confirmed" : "shipped")
  const action = shipping ? "ship" : "deliver"

  async function update() {
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError("")
    try {
      await request(`/api/${role}/orders/${encodeURIComponent(order.id)}/${action}`, "PATCH")
      onRefresh()
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        onRefresh()
      } else {
        setError("Couldn’t update fulfillment. Please try again.")
      }
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <section className="space-y-3 border-t pt-4" aria-label="Order fulfillment">
      <Details fields={{
        Fulfillment: <Status value={fulfillmentLabel(fulfillmentStatus)} />,
        ...(confirmedAt && { Confirmed: date.format(new Date(confirmedAt)) }),
        ...(shippedAt && { Shipped: date.format(new Date(shippedAt)) }),
        ...(deliveredAt && { Delivered: date.format(new Date(deliveredAt)) }),
      }} />
      {canUpdate && (
        <Button disabled={pending} onClick={update}>
          {pending ? "Updating…" : shipping ? "Mark shipped" : "Mark delivered"}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </section>
  )
}
