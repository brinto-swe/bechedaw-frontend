"use client"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { Details, panelClass } from "../records"

export function BuyerProfile() {
  const { data, isPending, error, refetch } = authClient.useSession()
  return (
    <section className={panelClass}>
      <h2 className="mb-4 font-semibold">Account details</h2>
      {isPending ? <p role="status">Loading account…</p> : error || !data ? (
        <div className="space-y-3">
          <p role="alert">Couldn’t load your account details.</p>
          <Button variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <Details fields={{
          Name: data.user.name,
          Email: data.user.email,
          Role: "Buyer",
          "Email verification": data.user.emailVerified ? "Verified" : "Unverified",
        }} />
      )}
    </section>
  )
}
