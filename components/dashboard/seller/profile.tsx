"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { Details, fieldClass, panelClass } from "../records"

export function Profile() {
  const { data, isPending, error, refetch } = authClient.useSession()
  const [profile, setProfile] = useState({ store: "", city: "", bio: "" })
  const [message, setMessage] = useState("")

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={panelClass}>
        <h2 className="mb-4 font-semibold">Account details</h2>
        {isPending ? <p role="status">Loading account…</p> : error || !data ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-800">Couldn’t load your account details.</p>
            <Button variant="outline" onClick={() => refetch()}>Retry</Button>
          </div>
        ) : (
          <Details fields={{ Name: data.user.name, Email: data.user.email, Role: "Seller" }} />
        )}
      </section>
      <form className={`${panelClass} space-y-4`}
        onChange={() => setMessage("")}
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          const store = String(form.get("store")).trim()
          const city = String(form.get("city")).trim()
          if (!store || !city) {
            setMessage("Enter a shop name and city.")
            return
          }
          setProfile({ store, city, bio: String(form.get("bio")).trim() })
          setMessage("Demo profile saved on this page.")
        }}>
        <h2 className="font-semibold">Seller profile · Demo</h2>
        <p className="text-sm text-muted-foreground">These edits reset when you leave this page.</p>
        <label className="block space-y-2 text-sm font-medium">
          <span>Shop name</span>
          <input name="store" className={fieldClass} defaultValue={profile.store} required maxLength={80} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>City</span>
          <input name="city" className={fieldClass} defaultValue={profile.city} required maxLength={60} />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>About your shop</span>
          <textarea name="bio" className={`${fieldClass} h-24 py-3`} defaultValue={profile.bio} maxLength={400} />
        </label>
        <Button type="submit" className="h-11 px-4">Save demo profile</Button>
        <p role="status" className="text-sm text-primary">{message}</p>
        {profile.store && (
          <div className="space-y-1 border-t pt-4 wrap-anywhere">
            <h3 className="font-semibold">{profile.store}</h3>
            <p className="text-sm text-muted-foreground">{profile.city}</p>
            <p className="text-sm">{profile.bio}</p>
          </div>
        )}
      </form>
    </div>
  )
}
