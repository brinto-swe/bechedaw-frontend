import { request } from "./api-request"

export type BuyerOrder = {
  id: string
  listingId: string
  listingTitle: string
  price: number
  status: string
  paymentStatus: string
  createdAt: string
}

export type BuyerOrdersPage = {
  items: BuyerOrder[]
  total: number
  page: number
  limit: number
}

const path = "/api/buyer/orders"
export const ordersRoot = "/dashboard/buyer/orders"

export function placeOrder(listingId: string, loginPath: string) {
  return request<BuyerOrder>(path, "POST", undefined, { listingId }, loginPath)
}

export function getOrders(page: number, signal: AbortSignal) {
  return request<BuyerOrdersPage>(`${path}?page=${page}&limit=10`, "GET", signal)
}

export function getOrder(id: string, signal: AbortSignal) {
  return request<BuyerOrder>(`${path}/${encodeURIComponent(id)}`, "GET", signal)
}
