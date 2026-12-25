"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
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

  async function apply() {
    setSubmitting(true)
    setError("")
    try {
      const { status } = await submitApplication()
      setApplication({ status, eligible: false })
    } catch {
      setError("Couldn’t submit your application. Please try again.")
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
      {application?.eligible && !application.status && (
        <Button className="h-11 w-full sm:w-auto" onClick={apply} disabled={submitting}>
          {submitting ? "Submitting…" : "Apply to sell"}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </section>
  )
}
