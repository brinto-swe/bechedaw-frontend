import { request } from "./api-request"
import type { PublicListing } from "./public-listings"

type WishlistItem = { listingId: string } & (
  | ({ availability: "available" } & PublicListing)
  | { availability: "sold" | "unavailable" }
)

export type WishlistPage = {
  items: WishlistItem[]
  page: number
  limit: number
  total: number
}

const path = "/api/buyer/wishlist"

export function getWishlist(page: number, signal: AbortSignal) {
  return request<WishlistPage>(`${path}?page=${page}&limit=6`, "GET", signal)
}

export function wishlistEntry(listingId: string, method: "GET" | "PUT" | "DELETE", signal?: AbortSignal) {
  return request<{ saved: boolean }>(`${path}/${encodeURIComponent(listingId)}`, method, signal)
}
