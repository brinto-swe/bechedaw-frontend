"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useDemo } from "./demo-state"
import { fieldClass, panelClass } from "../records"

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
