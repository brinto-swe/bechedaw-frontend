"use client"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function signInWithGoogle() {
  const callbackURL = new URL("/login", window.location.origin).href
  return authClient.signIn.social({
    provider: "google",
    callbackURL,
    errorCallbackURL: callbackURL,
  })
}

export function GoogleLogin({ pending, disabled, onClick }: {
  pending: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full border-primary/20"
      disabled={disabled}
      onClick={onClick}
    >
      {pending ? "Connecting to Google…" : "Continue with Google"}
    </Button>
  )
}
