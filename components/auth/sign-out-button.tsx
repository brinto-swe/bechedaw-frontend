"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function SignOutButton() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signOut() {
    setPending(true)
    setFailed(false)
    try {
      const { error } = await authClient.signOut()
      if (!error) {
        window.location.replace("/login")
        return
      }
    } catch {
      // A failed request leaves the current session in place.
    }
    setPending(false)
    setFailed(true)
  }

  return (
    <>
      <Button className="h-11" disabled={pending} onClick={signOut}>
        {pending ? "Signing out…" : "Sign out"}
      </Button>
      {failed && <p role="alert" className="text-sm text-red-800">Couldn’t sign out. Please try again.</p>}
    </>
  )
}
