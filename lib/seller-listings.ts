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
  imageUrl?: string
}

export type ListingsPage = {
  items: SellerListing[]
  page: number
  limit: number
  total: number
}

const path = "/api/seller/listings"

export function createListing(input: ListingInput, image?: File) {
  if (!image) return request<SellerListing>(path, "POST", undefined, input)

  const form = new FormData()
  for (const [name, value] of Object.entries(input)) form.set(name, String(value))
  form.set("image", image)
  return request<SellerListing>(path, "POST", undefined, form)
}

export function listSellerListings(page: number, signal: AbortSignal) {
  return request<ListingsPage>(`${path}?page=${page}&limit=10`, "GET", signal)
}
