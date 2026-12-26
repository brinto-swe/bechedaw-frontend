import { request } from "./api-request"

export type ListingInput = {
  title: string
  description: string
  price: number
  condition: string
  location: string
  categoryId: string
}

type SellerListing = ListingInput & {
  id: string
  status: string
}

export type ListingsPage = {
  items: SellerListing[]
  page: number
  limit: number
  total: number
}

const path = "/api/seller/listings"

export function createListing(input: ListingInput) {
  return request<SellerListing>(path, "POST", undefined, input)
}

export function listSellerListings(page: number, signal: AbortSignal) {
  return request<ListingsPage>(`${path}?page=${page}&limit=10`, "GET", signal)
}
