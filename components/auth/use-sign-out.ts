import { useState } from "react"
import { authClient } from "@/lib/auth-client"

export function useSignOut() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signOut() {
    if (pending) return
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

  return { signOut, pending, failed }
}
