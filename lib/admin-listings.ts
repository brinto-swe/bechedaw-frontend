import { request } from "./api-request"

export const statuses = ["pending", "approved", "rejected"] as const
export type ListingStatus = typeof statuses[number]
export type Decision = { decision: "approve" } | { decision: "reject"; reason: string }
type Moderation = Decision & { reviewerId: string; reviewedAt: string }

export type AdminListing = {
  id: string
  title: string
  imageUrl?: string
  sellerId: string
  categoryId: string
  sellerName: string | null
  categoryName: string | null
  price: number
  condition: string
  location: string
  description: string
  createdAt: string
  status: ListingStatus | "sold"
  canFeature: boolean
  isFeatured: boolean
  moderation: Moderation | null
  moderationHistory?: Moderation[]
}

export type ListingsPage = {
  items: AdminListing[]
  total: number
  page: number
  limit: number
}

export const listingsPath = "/api/admin/listings"

export function moderateListing(id: string, input: Decision) {
  return request<AdminListing>(`${listingsPath}/${encodeURIComponent(id)}/moderation`, "PATCH", undefined, input)
}

export function setFeatured(id: string, isFeatured: boolean) {
  return request<{ id: string; isFeatured: boolean }>(
    `${listingsPath}/${encodeURIComponent(id)}/featured`, "PATCH", undefined, { isFeatured },
  )
}
