"use client"

import { Dialog } from "@base-ui/react/dialog"
import { ArrowUpRight, MessageCircle, Send, X } from "lucide-react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError, request } from "@/lib/api-request"
import { authClient } from "@/lib/auth-client"
import { formatPrice } from "@/lib/public-listings"
import { isPublicPage } from "@/lib/public-return"

const maxLength = 500
const prompts = ["Furniture under 10,000", "How do I sell?"]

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

function Conversation({ loginPath, close }: { loginPath: string; close: () => void }) {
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
      const result = message === prompts[1]
        ? {
            reply: "Choose Sell when you sign up, then apply from your Buyer dashboard. Once approved, open Create listing in your Seller dashboard to add a photo, price and description.",
            listings: [],
          }
        : await request<Omit<Exchange, "message">>(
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
      <div ref={transcript} data-lenis-prevent role="log" aria-label="Shopping conversation" tabIndex={history.length ? 0 : undefined}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 wrap-anywhere focus-visible:outline-2 focus-visible:outline-ring">
        <p className="max-w-[90%] rounded-2xl bg-[#eff1ed] px-4 py-3 text-sm leading-5">
          Hi there! Looking for something special? Tell me what you need and I’ll help you find it.
        </p>
        {history.map(({ message, reply, listings }, index) => (
          <div key={index} className="space-y-3 text-sm">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground whitespace-pre-wrap">
              <span className="sr-only">You: </span>{message}
            </p>
            <p className="w-fit max-w-[90%] rounded-2xl bg-[#eff1ed] px-4 py-3 whitespace-pre-wrap">
              <span className="sr-only">Assistant: </span>{reply}
            </p>
            {listings.length > 0 && (
              <ul className="grid gap-2">
                {listings.map(({ id, title, price }) => (
                  <li key={id} className="min-w-0">
                    <Link href={`/listings/${encodeURIComponent(id)}`} onClick={close}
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
      <div className="flex flex-wrap gap-2 px-3 pb-2">
        {prompts.map((prompt) => (
          <Button key={prompt} variant="outline" type="button" className="h-9 rounded-full px-3 text-xs font-normal"
            disabled={pending} onClick={() => {
              setDraft(prompt)
              setError("")
              field.current?.focus()
            }}>{prompt}</Button>
        ))}
      </div>
      <form onSubmit={send} className="space-y-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <label htmlFor="assistant-message" className="sr-only">Message the Bechedaw Assistant</label>
        <div className="flex items-stretch gap-2">
          <textarea ref={field} id="assistant-message" rows={1} required maxLength={maxLength}
            readOnly={pending} value={draft} aria-describedby="assistant-hint"
            placeholder="Ask me anything…"
            className="h-12 min-w-0 flex-1 resize-none rounded-xl border bg-background px-3 py-3 text-base focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
            onChange={(event) => { setDraft(event.target.value); setError("") }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
          />
          <Button type="submit" className="h-12 w-11 rounded-xl px-0" disabled={pending || !draft.trim()}
            aria-label={error ? "Retry message" : "Send message"}>
            <Send aria-hidden="true" className="size-5" />
          </Button>
        </div>
        <p id="assistant-hint" className="sr-only">Bangla or English, up to 500 characters. Press Enter to send.</p>
        {draft.length >= 450 && <p className="text-xs text-muted-foreground">{draft.length} / {maxLength}</p>}
        {pending && <p role="status" className="text-sm text-muted-foreground">Finding listings…</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>
    </>
  )
}

export function ShoppingAssistant() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const [open, setOpen] = useState(false)
  const { data: session, isPending, error, refetch } = authClient.useSession()
  useEffect(() => setOpen(false), [pathname, search])

  if (!isPublicPage(pathname)) return null
  const returnPath = search ? `${pathname}?${search}` : pathname
  const loginPath = `/login?returnTo=${encodeURIComponent(returnPath)}`

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={<Button />}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 h-12 gap-2 rounded-full px-4 shadow-lg sm:right-6 sm:bottom-6 sm:h-14 sm:px-5">
        <MessageCircle className="size-5" aria-hidden="true" /> Need a hand?
      </Dialog.Trigger>
      <Dialog.Portal keepMounted>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/25 sm:bg-transparent" />
        <Dialog.Popup data-lenis-prevent className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl border border-primary/20 bg-background shadow-2xl motion-safe:data-starting-style:translate-y-2 motion-safe:transition-[opacity,translate] data-starting-style:opacity-0 data-ending-style:opacity-0 sm:right-6 sm:bottom-24 sm:left-auto sm:w-[23rem] sm:max-h-[calc(100dvh-7rem)] sm:rounded-2xl">
          <div className="flex items-center justify-between gap-2 bg-primary p-4 text-white">
            <div>
              <Dialog.Title className="text-base font-bold">Bechedaw Assistant</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-white/85">Here to help you find a good thing</Dialog.Description>
            </div>
            <Dialog.Close render={<Button variant="ghost" size="icon-lg" />} aria-label="Close Shopping Assistant"
              className="hover:bg-white/15 hover:text-white focus-visible:ring-white">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className={session && !error ? "flex h-[min(28rem,72dvh)] min-h-0 flex-col overflow-y-auto" : "p-4"}>
          {isPending ? (
            <p role="status" className="text-sm">Checking your session…</p>
          ) : error ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <p role="alert">Couldn’t check your session.</p>
              <Button variant="outline" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : session ? (
            <Conversation key={session.user.id} loginPath={loginPath} close={() => setOpen(false)} />
          ) : (
            <p className="rounded-2xl bg-[#eff1ed] p-4 text-sm leading-6">
              <Link href={loginPath} className="font-semibold text-primary underline underline-offset-4">Log in</Link>
              {" "}to ask for recommendations in Bangla or English.
            </p>
          )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
