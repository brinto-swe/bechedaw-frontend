export type PublicListing = {
  id: string
  title: string
  description: string
  price: number
  condition: string
  location: string
  categoryName: string | null
  categorySlug: string | null
  sellerName: string | null
  imageUrl?: string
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

export async function fetchListings(path: string, signal?: AbortSignal) {
  const url = new URL(`/api/listings${path}`, process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  return fetch(url, { credentials: "omit", cache: "no-store", signal })
}
