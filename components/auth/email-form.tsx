"use client"

import { Eye, EyeOff, ShoppingBag, Store } from "lucide-react"
import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"

const intents = [
  { value: "buy", label: "Buy", icon: ShoppingBag },
  { value: "sell", label: "Sell", icon: Store },
] as const

type AccountIntent = (typeof intents)[number]["value"]

type EmailFormProps = {
  registering: boolean
  pending: boolean
  disabled: boolean
  error: string
  onSubmit: (name: string, email: string, password: string, accountIntent?: AccountIntent) => Promise<void>
}

const inputClass = "h-11 w-full rounded-lg border border-primary/20 bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2"

export function EmailForm({ registering, pending, disabled, error, onSubmit }: EmailFormProps) {
  const [visible, setVisible] = useState(false)
  const [validationError, setValidationError] = useState("")

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name") ?? "").trim()
    const email = String(fields.get("email")).trim()
    const password = String(fields.get("password"))
    if (registering && !name) {
      setValidationError("Enter your name.")
      return
    }
    if (registering && password !== fields.get("confirmPassword")) {
      setValidationError("Passwords don’t match. Please check both fields.")
      return
    }
    const accountIntent = intents.find(({ value }) => value === fields.get("accountIntent"))?.value
    if (registering && !accountIntent) {
      setValidationError("Choose Buy or Sell.")
      return
    }
    setValidationError("")
    void onSubmit(name, email, password, accountIntent)
  }

  return (
    <form className="space-y-4" onSubmit={submit} aria-busy={pending}>
      {registering && (
        <label className="grid gap-1.5 text-sm font-medium">
          Name
          <input name="name" autoComplete="name" className={inputClass} required />
        </label>
      )}
      <label className="grid gap-1.5 text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="email" className={inputClass} required />
      </label>
      <div className="grid gap-1.5 text-sm font-medium">
        <label htmlFor="password">Password</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete={registering ? "new-password" : "current-password"}
            className={inputClass + " pr-12"}
            minLength={8}
            maxLength={128}
            aria-describedby={registering ? "password-hint" : undefined}
            required
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="absolute top-1 right-1"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
        {registering && (
          <p id="password-hint" className="text-xs font-normal text-muted-foreground">
            Use 8–128 characters.
          </p>
        )}
      </div>
      {registering && (
        <label className="grid gap-1.5 text-sm font-medium">
          Confirm password
          <input
            name="confirmPassword"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            className={inputClass}
            required
          />
        </label>
      )}
      {registering && (
        <fieldset disabled={disabled}>
          <legend className="mb-2 text-sm font-medium">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {intents.map(({ value, label, icon: Icon }) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="accountIntent"
                  value={value}
                  defaultChecked={value === "buy"}
                  className="peer sr-only"
                  required
                />
                <span className="flex min-h-14 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-white text-sm font-semibold peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {(validationError || error) && (
        <p role="alert" className="text-sm text-red-800">{validationError || error}</p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={disabled}>
        {pending ? "Please wait…" : registering ? "Create account" : "Log in"}
      </Button>
    </form>
  )
}
