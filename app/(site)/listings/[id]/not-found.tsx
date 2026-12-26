import Link from "next/link"

export default function ListingNotFound() {
  return (
    <main className="site-container space-y-4 py-12">
      <h1 className="text-2xl font-semibold">Listing not found</h1>
      <p className="text-muted-foreground">This listing is unavailable.</p>
      <Link href="/browse" className="font-medium text-primary underline">Browse listings</Link>
    </main>
  )
}
