"use client"

import { ArrowUpRight, Send, Sparkles } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"
import { authClient } from "@/lib/auth-client"
import { formatPrice } from "@/lib/public-listings"

const loginPath = "/login?returnTo=%2Fbrowse"
const maxLength = 500

type Exchange = {
  message: string
  reply: string
  listings: { id: string; title: string; price: number }[]
}

function failureMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 429) return "Too many requests. Wait a minute before trying again."
    if (error.status === 503) return "The assistant is unavailable right now. Try again later."
    if (error.status === 504) return "The assistant took too long to respond. Please try again."
    if (error.status === 400) return "Enter a message in Bangla or English."
  }
  return "Couldn’t get a reply. Please try again."
}

function Conversation() {
  const [history, setHistory] = useState<Exchange[]>([])
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const sending = useRef(false)
  const transcript = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [history])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (sending.current || !message || message.length > maxLength) return
    sending.current = true
    setPending(true)
    setError("")
    try {
      const result = await request<Omit<Exchange, "message">>(
        "/api/assistant/chat", "POST", undefined, { message }, loginPath,
      )
      setHistory((previous) => [...previous, { ...result, message }])
      setDraft("")
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) return
      setError(failureMessage(cause))
    } finally {
      sending.current = false
      setPending(false)
      field.current?.focus({ preventScroll: true })
    }
  }

  return (
    <>
      <div ref={transcript} role="log" aria-label="Shopping conversation" tabIndex={history.length ? 0 : undefined}
        className="max-h-96 space-y-5 overflow-y-auto wrap-anywhere focus-visible:outline-2 focus-visible:outline-ring">
        {history.map(({ message, reply, listings }, index) => (
          <div key={index} className="space-y-3 text-sm">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground whitespace-pre-wrap">
              <span className="sr-only">You: </span>{message}
            </p>
            <p className="whitespace-pre-wrap">
              <span className="sr-only">Assistant: </span>{reply}
            </p>
            {listings.length > 0 && (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map(({ id, title, price }) => (
                  <li key={id} className="min-w-0">
                    <Link href={`/listings/${encodeURIComponent(id)}`}
                      className="flex h-full items-center justify-between gap-3 rounded-xl border bg-card p-3 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                      <span className="grid min-w-0 gap-1">
                        <span className="font-medium">{title}</span>
                        <span className="font-semibold text-primary">{formatPrice(price)}</span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="space-y-2">
        <label htmlFor="assistant-message" className="text-sm font-medium">What are you looking for?</label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <textarea ref={field} id="assistant-message" rows={2} required maxLength={maxLength}
            readOnly={pending} value={draft} aria-describedby="assistant-hint"
            placeholder="Find a bicycle in Dhaka under BDT 5,000"
            className="min-w-0 flex-1 resize-y rounded-xl border bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
            onChange={(event) => { setDraft(event.target.value); setError("") }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
          />
          <Button type="submit" className="h-11 px-5" disabled={pending || !draft.trim()}>
            <Send aria-hidden="true" /> {pending ? "Sending…" : error ? "Retry" : "Send"}
          </Button>
        </div>
        <div id="assistant-hint" className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          <span>Bangla or English · Enter to send</span>
          <span>{draft.length} / {maxLength}</span>
        </div>
        <p role="status" className="text-sm text-muted-foreground">{pending && "Finding listings…"}</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>
    </>
  )
}

export function ShoppingAssistant() {
  const { data: session, isPending, error, refetch } = authClient.useSession()
  return (
    <section aria-labelledby="assistant-title" className="grid gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-6">
      <h2 id="assistant-title" className="flex items-center gap-2 text-lg font-semibold">
        <Sparkles className="size-5 text-primary" aria-hidden="true" /> Shopping Assistant
      </h2>
      {isPending ? (
        <p role="status" className="text-sm">Checking your session…</p>
      ) : error ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <p role="alert">Couldn’t check your session.</p>
          <Button variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : session ? (
        <Conversation key={session.user.id} />
      ) : (
        <p className="text-sm text-muted-foreground">
          <Link href={loginPath} className="font-semibold text-primary underline underline-offset-4">Log in</Link>
          {" "}to ask for recommendations in Bangla or English.
        </p>
      )}
    </section>
  )
}
