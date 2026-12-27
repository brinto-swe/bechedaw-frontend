export type PublicCategory = {
  id: string
  name: string
  slug: string
  imageUrl?: string
  listingCount: number
}

export async function listPublicCategories(signal: AbortSignal): Promise<PublicCategory[]> {
  const url = new URL("/api/categories", process.env.NEXT_PUBLIC_AUTH_BASE_URL)
  const response = await fetch(url, { credentials: "omit", cache: "no-store", signal })
  if (!response.ok) throw new Error("Category request failed.")
  return response.json()
}
