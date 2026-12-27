export type PublicListing = {
  id: string
  title: string
  isFeatured: boolean
  description: string
  price: number
  condition: string
  location: string
  categoryName: string | null
  categorySlug: string | null
  sellerName: string | null
  imageUrl?: string
  viewCount?: number
  sellerRating?: { average: number; count: number } | null
}

export type ListingsPage = {
  items: PublicListing[]
  page: number
  limit: number
  total: number
}

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "code",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export const formatPrice = (price: number) => currency.format(price)
const taka = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 })
export const formatTaka = (price: number) => `৳${taka.format(price)}`

export async function listingFilters(signal: AbortSignal): Promise<{ conditions: string[]; locations: string[] }> {
  const response = await fetchListings("/filters", signal)
  if (!response.ok) throw new Error("Couldn’t load listing filters.")
  return response.json()
}

export async function fetchListings(path: string, signal?: AbortSignal) {
  const url = new URL(`/api/listings${path}`, process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  return fetch(url, { credentials: "omit", cache: "no-store", signal })
}
