"use client"

import { Reveal } from "@/components/ui/reveal"
import Link from "next/link"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { getDashboard } from "@/lib/dashboard"
import { beforeLoginRedirect, mutationError, showLoginNotice } from "@/lib/feedback"
import { EmailForm } from "./email-form"
import { GoogleLogin, signInWithGoogle } from "./google-login"

type AuthPanelProps = {
  mode: "login" | "register"
  callbackFailed?: boolean
  banned?: boolean
  returnPath?: string
}

export function AuthPanel({ mode, callbackFailed, banned, returnPath }: AuthPanelProps) {
  const { data: session, isPending, error, refetch } = authClient.useSession()
  const [pending, setPending] = useState<"email" | "google" | null>(null)
  const [emailError, setEmailError] = useState("")
  const [googleError, setGoogleError] = useState("")
  const [accessError, setAccessError] = useState("")
  const registering = mode === "register"
  const callbackError = callbackFailed && !session && pending !== "google"
    ? banned ? "Your account has been banned. Contact an administrator." : "Google sign-in didn’t finish. Please try again."
    : ""

  const userId = session?.user.id
  useEffect(() => {
    if (!registering) showLoginNotice()
  }, [registering])

  useEffect(() => {
    if (!userId) return
    let active = true
    getDashboard().then((dashboard) => {
      if (!active) return
      if (dashboard) {
        window.location.replace(returnPath ?? dashboard.path)
      } else {
        setAccessError("Your session has expired. Please log in again.")
      }
    }).catch(() => {
      if (active) setAccessError("Couldn’t verify dashboard access. Please try again.")
    })
    return () => { active = false }
  }, [userId, returnPath])

  async function submitEmail(name: string, email: string, password: string, accountIntent?: "buy" | "sell") {
    setPending("email")
    setEmailError("")
    try {
      const result = registering
        ? await authClient.signUp.email({ name, email, password, accountIntent })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        if (registering && (result.error.status === 429 || result.error.status >= 500)) {
          setEmailError(mutationError(result.error, "Couldn’t create your account. Please try again later."))
          return
        }
        setEmailError(result.error.code === "BANNED_USER"
          ? "Your account has been banned. Contact an administrator."
          : registering
          ? "Couldn’t create your account. Check your details or try logging in."
          : "Couldn’t log in. Check your email and password and try again.")
        return
      }
      if (registering) {
        beforeLoginRedirect("signup")
        window.location.replace("/login")
        return
      }
      await refetch()
    } catch (cause) {
      setEmailError(mutationError(cause, "Couldn’t reach Bechedaw. Check your connection and try again."))
    } finally {
      setPending(null)
    }
  }

  async function startGoogleLogin() {
    setPending("google")
    setGoogleError("")
    try {
      const result = await signInWithGoogle(returnPath)
      if (result.data?.redirect && result.data.url) return
    } catch {
      // Handle failed requests and rejected sign-in attempts alike.
    }
    setGoogleError("Couldn’t connect to Google. Please try again.")
    setPending(null)
  }

  return (
    <main className="site-container py-10 md:py-16">
      <Reveal className="mx-auto max-w-md space-y-5 rounded-[22px] bg-primary/10 p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          {session ? "Your account" : registering ? "Create an account" : "Log in to Bechedaw"}
        </h1>
        {isPending ? (
          <p role="status">Checking your session…</p>
        ) : error ? (
          <>
            <p role="alert">Couldn’t check your session. Please try again.</p>
            <Button onClick={() => refetch()}>Try again</Button>
          </>
        ) : session ? (
          <>
            <p className="wrap-anywhere text-muted-foreground">
              Signed in as <strong>{session.user.name}</strong>
            </p>
            {accessError ? (
              <p role="alert" className="text-sm text-red-800">{accessError}</p>
            ) : (
              <p role="status">Checking dashboard access…</p>
            )}
          </>
        ) : (
          <>
            <EmailForm
              registering={registering}
              pending={pending === "email"}
              disabled={!!pending}
              error={emailError}
              onSubmit={submitEmail}
            />
            <div className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-primary/20 after:h-px after:flex-1 after:bg-primary/20">
              or
            </div>
            <GoogleLogin
              pending={pending === "google"}
              disabled={!!pending}
              onClick={startGoogleLogin}
            />
            {(googleError || callbackError) && (
              <p role="alert" className="text-sm text-red-800">
                {googleError || callbackError}
              </p>
            )}
            <p className="text-center text-sm text-muted-foreground">
              {registering ? "Already have an account?" : "New to Bechedaw?"}{" "}
              <Link
                href={registering ? "/login" : "/register"}
                className="font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {registering ? "Log in" : "Sign up"}
              </Link>
            </p>
          </>
        )}
      </Reveal>
    </main>
  )
}
