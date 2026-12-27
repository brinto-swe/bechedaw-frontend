import { request } from "./api-request"
import type { Fulfillment } from "./order-fulfillment"

export type BuyerOrder = Fulfillment & {
  id: string
  listingId: string
  listingTitle: string
  price: number
  status: string
  paymentStatus: string
  checkoutState: "initializing" | "ready" | "reconciliation" | "released" | "rejected" | "paid" | null
  createdAt: string
}

export type BuyerOrdersPage = {
  items: BuyerOrder[]
  total: number
  page: number
  limit: number
}

export type OrderReview = { rating: number; comment: string; createdAt: string }
type BuyerReview = OrderReview & { publicConsent: boolean }
export type BuyerOrderDetail = BuyerOrder & { review: BuyerReview | null }

const path = "/api/buyer/orders"
export const ordersRoot = "/dashboard/buyer/orders"

export function placeOrder(listingId: string, loginPath: string) {
  return request<BuyerOrder>(path, "POST", undefined, { listingId }, loginPath)
}

export function getOrders(page: number, signal: AbortSignal, limit = 10) {
  return request<BuyerOrdersPage>(`${path}?page=${page}&limit=${limit}`, "GET", signal)
}

export function getOrder(id: string, signal: AbortSignal) {
  return request<BuyerOrderDetail>(`${path}/${encodeURIComponent(id)}`, "GET", signal)
}

export function submitReview(id: string, rating: number, comment: string, publicConsent: boolean) {
  return request<BuyerReview>(`${path}/${encodeURIComponent(id)}/review`, "POST", undefined, {
    rating, comment: comment.trim(), publicConsent,
  })
}

export function withdrawReviewConsent(id: string) {
  return request<BuyerReview>(`${path}/${encodeURIComponent(id)}/review/consent`, "PATCH", undefined, {
    publicConsent: false,
  })
}

export function startCheckout(id: string, customer: Record<string, string>) {
  return request<{ checkoutUrl: string }>(`${path}/${encodeURIComponent(id)}/checkout`, "POST", undefined, customer)
}

export function sandboxCheckoutUrl(value: string) {
  if (typeof value !== "string" || !URL.canParse(value)) return null
  const url = new URL(value)
  if (url.origin !== "https://sandbox.sslcommerz.com" || url.username || url.password) return null
  return url.href
}
