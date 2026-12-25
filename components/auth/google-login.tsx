"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function GoogleLogin({ callbackFailed }: { callbackFailed: boolean }) {
  const { data: session, isPending, error, refetch } = authClient.useSession()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState("")
  const callbackError = callbackFailed && !session && !busy
    ? "Google sign-in didn’t finish. Please try again."
    : ""
  const message = actionError || callbackError

  async function signIn() {
    setBusy(true)
    setActionError("")
    const callbackURL = new URL("/login", window.location.origin).href
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: callbackURL,
      })
      if (result.data?.redirect && result.data.url) return
    } catch {
      // Network failures can reject before Better Auth returns a response.
    }
    setActionError("Couldn’t connect to Google. Please try again.")
    setBusy(false)
  }

  async function signOut() {
    setBusy(true)
    setActionError("")
    try {
      const result = await authClient.signOut()
      if (result.error) setActionError("Couldn’t sign out. Please try again.")
    } catch {
      setActionError("Couldn’t sign out. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">
        {session ? "Your account" : "Log in to Bechedaw"}
      </h1>
      {isPending ? (
        <p role="status">Checking your session…</p>
      ) : error ? (
        <>
          <p role="alert">Couldn’t check your session. Please try again.</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </>
      ) : (
        <>
          {session && (
            <p className="wrap-anywhere text-muted-foreground">
              Signed in as <strong>{session.user.name}</strong>
            </p>
          )}
          <Button
            className="h-12 w-full"
            disabled={busy}
            onClick={session ? signOut : signIn}
          >
            {session
              ? busy ? "Signing out…" : "Sign out"
              : busy ? "Connecting to Google…" : "Continue with Google"}
          </Button>
          {message && (
            <p role="alert" className="text-sm text-red-800">
              {message}
            </p>
          )}
        </>
      )}
    </div>
  )
}
