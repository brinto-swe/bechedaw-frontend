import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { beforeLoginRedirect, mutationError } from "@/lib/feedback"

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
        beforeLoginRedirect("signout")
        window.location.replace("/login")
        return
      }
    } catch {
      // A failed request leaves the current session in place.
    }
    setPending(false)
    mutationError(null, "Couldn’t sign out. Please try again.")
    setFailed(true)
  }

  return { signOut, pending, failed }
}
