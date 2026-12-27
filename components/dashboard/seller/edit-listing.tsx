"use client"

import Link from "next/link"
import { sellerListingsPath, type SellerListing } from "@/lib/seller-listings"
import { panelClass } from "../records"
import { CreateListing } from "./create-listing"
import { SellerLoadState, useSellerRequest } from "./resource"

export function EditListing({ id }: { id: string }) {
  const { data, error, retry } = useSellerRequest<SellerListing>(`${sellerListingsPath}/${encodeURIComponent(id)}`)
  if (data && data.status !== "sold") return <CreateListing listing={data} />

  return (
    <div className={`${panelClass} space-y-3`}>
      {data ? <p role="alert">Sold listings can’t be edited.</p> :
        error === 404 ? <p role="alert">Listing not found.</p> :
        <SellerLoadState resource="listing details" error={error} retry={retry} />}
      <Link href="/dashboard/seller/listings" className="text-primary underline">Back to My listings</Link>
    </div>
  )
}
