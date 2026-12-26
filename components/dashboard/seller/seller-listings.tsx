"use client"

import { useState } from "react"
import { CreateListing } from "./create-listing"
import { MyListings } from "./my-listings"

export function SellerListings() {
  const [revision, setRevision] = useState(0)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <CreateListing onCreated={() => setRevision((value) => value + 1)} />
      <MyListings key={revision} />
    </div>
  )
}
