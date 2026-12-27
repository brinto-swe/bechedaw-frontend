import { request } from "./api-request"

export type ListingInput = {
  title: string
  description: string
  price: number
  condition: string
  location: string
  categoryId: string
}

export type SellerListing = ListingInput & {
  id: string
  status: string
  imageUrl?: string
}

export type ListingsPage = {
  items: SellerListing[]
  page: number
  limit: number
  total: number
}

export const sellerListingsPath = "/api/seller/listings"

export function createListing(input: ListingInput, image?: File) {
  if (!image) return request<SellerListing>(sellerListingsPath, "POST", undefined, input)

  const form = new FormData()
  for (const [name, value] of Object.entries(input)) form.set(name, String(value))
  form.set("image", image)
  return request<SellerListing>(sellerListingsPath, "POST", undefined, form)
}

export function listSellerListings(page: number, signal: AbortSignal) {
  return request<ListingsPage>(`${sellerListingsPath}?page=${page}&limit=10`, "GET", signal)
}

export function updateListing(id: string, input: ListingInput) {
  return request<SellerListing>(`${sellerListingsPath}/${encodeURIComponent(id)}`, "PATCH", undefined, input)
}

export function deleteListing(id: string) {
  return request<{ id: string; status: "deleted" }>(`${sellerListingsPath}/${encodeURIComponent(id)}`, "DELETE")
}
