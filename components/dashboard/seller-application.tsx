"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-request"
import { fieldClass } from "./records"
import { mutationError, success } from "@/lib/feedback"
import { getApplication, submitApplication, type ApplicationStatus } from "@/lib/seller-applications"

export function SellerApplication() {
  const [application, setApplication] = useState<ApplicationStatus>()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    getApplication(controller.signal).then(setApplication).catch(() => {
      if (!controller.signal.aborted) setError("Couldn’t load your application. Refresh to try again.")
    })
    return () => controller.abort()
  }, [])

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const data = new FormData(event.currentTarget)
    const document = data.get("document")
    if (!String(data.get("businessName")).trim() || !String(data.get("description")).trim()) {
      setError("Enter a business name and description.")
      return
    }
    if (!(document instanceof File) || !document.size || !["application/pdf", "image/jpeg", "image/png"].includes(document.type)) {
      setError("Choose one PDF, JPEG or PNG document.")
      return
    }
    if (document.size > 4 * 1024 * 1024) {
      setError("The document must be 4 MiB or smaller.")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const saved = await submitApplication(data)
      setApplication({ ...saved, eligible: false })
      if (saved.status === "pending") success("Seller application submitted.")
    } catch (cause) {
      setError(mutationError(cause, (cause instanceof ApiError && cause.details?.message) || "Couldn’t submit your application. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  if (!application && !error) return <p role="status">Checking your application…</p>
  if (application && !application.eligible && !application.status) return null

  return (
    <section className="space-y-3 rounded-xl border border-primary/15 bg-white p-5">
      <h2 className="text-lg font-semibold">Seller application</h2>
      {application?.status === "pending" && (
        <p role="status">Pending review. An admin will review your application.</p>
      )}
      {application?.status === "approved" && (
        <p role="status" className="font-medium text-primary">Approved. You can now sell on Bechedaw.</p>
      )}
      {application?.status === "rejected" && (
        <div role="status" className="space-y-2">
          <p className="font-medium text-red-800">Application rejected</p>
          <p className="whitespace-pre-wrap wrap-anywhere">{application.rejectionReason}</p>
        </div>
      )}
      {application?.eligible && !application.status && (
        <form className="space-y-4" onSubmit={apply}>
          <label className="grid gap-2 text-sm font-medium">
            Business name
            <input className={fieldClass} name="businessName" required maxLength={100} disabled={submitting} />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Business description
            <textarea className="rounded-xl border p-3" name="description" rows={4} required maxLength={1000} disabled={submitting} />
          </label>
          <label className="grid min-w-0 gap-2 text-sm font-medium">
            Supporting document
            <input type="file" name="document" accept="application/pdf,image/jpeg,image/png" required disabled={submitting}
              className="w-full min-w-0 rounded-xl border p-2 file:mr-3 file:rounded-lg file:bg-primary/10 file:px-3 file:py-2 file:text-primary" />
            <span className="text-xs text-muted-foreground">PDF, JPEG or PNG · Up to 4 MiB</span>
          </label>
          <Button type="submit" className="h-11 w-full sm:w-auto" disabled={submitting}>
            {submitting ? "Submitting…" : "Apply to sell"}
          </Button>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </section>
  )
}
