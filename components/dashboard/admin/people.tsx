"use client"

import { useState } from "react"
import { accounts, dateLabel, orders } from "@/lib/admin-demo"
import { Button } from "@/components/ui/button"
import { useDemo } from "./demo-state"
import { fieldClass, panelClass, Records } from "./records"

export function People({ sellers = false }: { sellers?: boolean }) {
  const { items } = useDemo()
  const rows = sellers ? accounts.filter(({ role }) => role === "Seller") : accounts
  const count = (id: string) => items.filter(({ seller }) => seller === id).length

  return (
    <Records
      rows={rows}
      roles={!sellers}
      search={({ name, email }) => `${name} ${email}`}
      title={({ name }) => name}
      columns={[
        { label: "Name", value: (row) => row.name },
        { label: "Email", value: (row) => row.email },
        sellers
          ? { label: "Listings", value: (row) => count(row.id) }
          : { label: "Role", value: (row) => row.role },
      ]}
      details={(row) => ({
        "Account ID": row.id,
        Email: row.email,
        Role: row.role,
        City: row.city,
        Joined: dateLabel(new Date(row.joined)),
        ...(row.role === "Seller" && {
          Listings: count(row.id),
          "Sales orders": orders.filter(({ seller }) => seller === row.id).length,
        }),
      })}
    />
  )
}

export function Profile() {
  const { profile, setProfile } = useDemo()
  const [notice, setNotice] = useState("")
  return (
    <form
      className={`${panelClass} max-w-xl space-y-5`}
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const name = String(form.get("name")).trim()
        const city = String(form.get("city")).trim()
        if (!name || !city) {
          setNotice("Enter a name and city.")
          return
        }
        setProfile({ name, city })
        setNotice("Demo profile saved for this session.")
      }}
      onChange={() => setNotice("")}
    >
      <p className="text-sm text-muted-foreground">Changes apply to this demo profile only.</p>
      <label className="block space-y-2 text-sm font-medium">
        <span>Display name</span>
        <input className={fieldClass} name="name" required maxLength={80} defaultValue={profile.name} />
      </label>
      <label className="block space-y-2 text-sm font-medium">
        <span>City</span>
        <input className={fieldClass} name="city" required maxLength={60} defaultValue={profile.city} />
      </label>
      <Button type="submit" className="h-11 px-4">Save demo profile</Button>
      <p role="status" className="text-sm">{notice}</p>
    </form>
  )
}
