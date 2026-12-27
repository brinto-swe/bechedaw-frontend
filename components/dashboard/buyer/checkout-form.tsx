"use client"

import { useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { sandboxCheckoutUrl, startCheckout, type BuyerOrder } from "@/lib/buyer-orders"
import { mutationError } from "@/lib/feedback"
import { rememberCheckout } from "./checkout-feedback"

const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "email", label: "Email", autoComplete: "email", type: "email" },
  { name: "phone", label: "Phone", autoComplete: "tel", type: "tel", maxLength: 20 },
  { name: "address", label: "Street address", autoComplete: "address-line1" },
  { name: "address2", label: "Address line 2", autoComplete: "address-line2", optional: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "Division", autoComplete: "address-level1", optional: true },
  { name: "postcode", label: "Postcode", autoComplete: "postal-code", maxLength: 4 },
]

const messages: Record<string, string> = {
  disabled: "Checkout is currently disabled. Please try again later.",
  reserved: "Another buyer has an active checkout for this listing. Please try again later.",
  initializing: "Checkout is already starting. Check your order again shortly.",
  reconciliation: "Payment verification is pending. Check your order before trying again.",
  ineligible: "This order or listing is no longer eligible for checkout.",
  "invalid-amount": "Checkout requires an order total between BDT 10 and 500,000.",
  rejected: "The payment service rejected this checkout. Please try again.",
}

function validate(input: HTMLInputElement, value: string) {
  if (input.required && !value) return "This field is required."
  if (input.name === "name" && !/\p{L}/u.test(value)) return "Enter your full name."
  if (input.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address."
  if (input.name === "phone" && !/^\+?\d{7,15}$/.test(value)) return "Enter 7–15 digits with an optional leading +."
  if (input.name === "postcode" && !/^\d{4}$/.test(value)) return "Enter a four-digit postcode."
}

export function CheckoutForm({ order }: { order: BuyerOrder }) {
  const submitting = useRef(false)
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const customer: Record<string, string> = { country: "Bangladesh" }
    const invalid: Record<string, string> = {}
    for (const { name } of fields) {
      const input = form.elements.namedItem(name) as HTMLInputElement
      customer[name] = input.value.trim()
      const error = validate(input, customer[name])
      if (error) invalid[name] = error
    }
    setMessage("")
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus()
      return
    }

    submitting.current = true
    setPending(true)
    try {
      const result = await startCheckout(order.id, customer)
      const url = sandboxCheckoutUrl(result.checkoutUrl)
      if (url) {
        rememberCheckout(order.id)
        window.location.assign(url)
        return
      }
      setMessage(mutationError(null, "The checkout link is invalid. Check your order before trying again."))
    } catch (error) {
      const api = error instanceof ApiError ? error : undefined
      const details = api?.details
      if (details?.fieldErrors) {
        const issues: Record<string, string> = {}
        for (const { name } of fields) {
          const issue = details.fieldErrors[name]?.[0]
          if (issue) issues[name] = issue
        }
        setErrors(issues)
        setMessage("Please check your contact and address details.")
      } else if (api?.status === 401) {
        setMessage("Sign in again to continue checkout.")
      } else if (api?.status === 403 || api?.status === 404) {
        setMessage(mutationError(error, "This order is unavailable to your account."))
      } else {
        const code = details?.code ?? (api?.status === 503 ? "disabled" : "")
        const message = messages[code] ?? "Couldn’t confirm checkout. Check your order before trying again."
        setMessage(code === "reconciliation" || code === "initializing" ? message : mutationError(error, message))
      }
    }
    submitting.current = false
    setPending(false)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border-t pt-5" aria-labelledby="checkout-heading">
      <h2 id="checkout-heading" className="text-lg font-semibold">Checkout</h2>
      <p className="text-sm text-muted-foreground">Country: Bangladesh. All fields are required unless marked optional.</p>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, autoComplete, optional, type, maxLength }) => (
          <div key={name} className="min-w-0 space-y-1">
            <label htmlFor={`checkout-${name}`} className="text-sm font-medium">
              {label}{optional && " (optional)"}
            </label>
            <input id={`checkout-${name}`} name={name} type={type ?? "text"} required={!optional}
              autoComplete={autoComplete} inputMode={name === "postcode" ? "numeric" : undefined}
              maxLength={maxLength ?? 50} aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? `error-${name}` : undefined}
              className="h-11 w-full rounded-lg border bg-white px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive" />
            {errors[name] && <p id={`error-${name}`} className="text-sm text-destructive">{errors[name]}</p>}
          </div>
        ))}
      </fieldset>
      {message && <p role="alert" className="text-sm">{message}</p>}
      <Button type="submit" disabled={pending} className="h-11 w-full sm:w-auto">
        {pending ? "Opening checkout…" : "Pay now"}
      </Button>
    </form>
  )
}
