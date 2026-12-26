import { request } from "./api-request"

export type BuyerOrder = {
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
export type BuyerOrderDetail = BuyerOrder & { review: OrderReview | null }

const path = "/api/buyer/orders"
export const ordersRoot = "/dashboard/buyer/orders"

export function placeOrder(listingId: string, loginPath: string) {
  return request<BuyerOrder>(path, "POST", undefined, { listingId }, loginPath)
}

export function getOrders(page: number, signal: AbortSignal) {
  return request<BuyerOrdersPage>(`${path}?page=${page}&limit=10`, "GET", signal)
}

export function getOrder(id: string, signal: AbortSignal) {
  return request<BuyerOrderDetail>(`${path}/${encodeURIComponent(id)}`, "GET", signal)
}

export function submitReview(id: string, rating: number, comment: string) {
  return request<OrderReview>(`${path}/${encodeURIComponent(id)}/review`, "POST", undefined, {
    rating, comment: comment.trim(),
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
