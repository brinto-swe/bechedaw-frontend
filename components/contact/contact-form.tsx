"use client"

import { ArrowRight, CircleCheck } from "lucide-react"
import { useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { mutationError, success } from "@/lib/feedback"

const field = "w-full min-w-0 rounded-xl border bg-white px-3 py-2.5 text-base font-normal focus-visible:outline-2 focus-visible:outline-ring"
const label = "grid min-w-0 gap-2 text-sm font-semibold"

export function ContactForm() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const sending = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = new FormData(event.currentTarget)
    const input = Object.fromEntries([...form].map(([key, value]) => [key, String(value).trim()]))
    if (Object.values(input).some((value) => !value)) {
      setError("Please complete all fields.")
      return
    }
    sending.current = true
    setPending(true)
    setError("")
    try {
      const response = await fetch(new URL("/api/contact", process.env.NEXT_PUBLIC_AUTH_BASE_URL), {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (response.status === 429) setError(mutationError(null, "Please wait a minute before sending another message."))
      else if (response.status === 400) setError("Check your name, email, subject and message.")
      else if (!response.ok || !(await response.json()).received) throw new Error()
      else {
        setSent(true)
        success("Message received.")
      }
    } catch (cause) {
      setError(mutationError(cause, "Couldn’t send your message. Please try again."))
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  if (sent) return (
    <div className="space-y-4 self-start rounded-2xl bg-primary/10 p-6">
      <p role="status" className="flex items-center gap-2 font-semibold text-primary">
        <CircleCheck aria-hidden="true" /> Your message has been received.
      </p>
      <Button variant="outline" onClick={() => setSent(false)}>Send another message</Button>
    </div>
  )

  return (
    <form onSubmit={submit} className="rounded-[1.25rem] border bg-white p-5 sm:p-7">
      <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Name
          <input className={field} name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label className={label}>Email
          <input className={field} type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        <label className={`${label} sm:col-span-2`}>Subject
          <input className={field} name="subject" required maxLength={120} />
        </label>
        <label className={`${label} sm:col-span-2`}>Message
          <textarea className={field} name="message" rows={5} required maxLength={2000} />
        </label>
        {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
        <Button className="h-12 sm:col-span-2" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send message"} <ArrowRight aria-hidden="true" />
        </Button>
      </fieldset>
    </form>
  )
}
