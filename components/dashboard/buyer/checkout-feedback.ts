import type { BuyerOrder } from "@/lib/buyer-orders"
import { mutationError, success } from "@/lib/feedback"

const checkoutKey = "bechedaw:checkout-order"

export function rememberCheckout(id: string) {
  try {
    sessionStorage.setItem(checkoutKey, id)
  } catch {
    // Checkout can proceed without a return notification.
  }
}

export function reportCheckout(order: BuyerOrder) {
  try {
    if (sessionStorage.getItem(checkoutKey) !== order.id) return
    if (order.checkoutState === "initializing" || order.checkoutState === "reconciliation") return
    sessionStorage.removeItem(checkoutKey)
  } catch {
    return
  }
  if (order.status === "paid" && order.paymentStatus === "paid" && order.checkoutState === "paid" && order.confirmedAt) {
    success("Payment confirmed.")
  } else if (order.checkoutState === "rejected" || order.checkoutState === "released") {
    mutationError(null, "Payment didn’t complete. Check your order before retrying.")
  } else {
    mutationError(null, "Payment hasn’t been confirmed. Check your order status.")
  }
}
