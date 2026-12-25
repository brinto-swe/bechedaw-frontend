"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  approveApplication,
  listPendingApplications,
  type PendingApplication,
} from "@/lib/seller-applications"

export function PendingApplications() {
  const [applications, setApplications] = useState<PendingApplication[]>()
  const [approving, setApproving] = useState<string>()
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    listPendingApplications(controller.signal).then(setApplications).catch(() => {
      if (!controller.signal.aborted) setError("Couldn’t load applications. Refresh to try again.")
    })
    return () => controller.abort()
  }, [])

  async function approve(application: PendingApplication) {
    setApproving(application.id)
    setNotice("")
    setError("")
    try {
      await approveApplication(application.id)
      setApplications((current) => current?.filter(({ id }) => id !== application.id))
      setNotice(`Approved ${application.name}’s seller application.`)
    } catch {
      setError("Couldn’t approve this application. Refresh the list and try again.")
    } finally {
      setApproving(undefined)
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">Pending seller applications</h2>
      {notice && <p role="status" className="wrap-anywhere font-medium text-primary">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {!applications && !error && <p role="status">Loading applications…</p>}
      {applications?.length === 0 && <p>No pending applications.</p>}
      <ul className="space-y-3">
        {applications?.map((application) => (
          <li
            key={application.id}
            className="flex flex-col gap-4 rounded-xl border border-primary/15 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 wrap-anywhere">
              <h3 className="font-semibold">{application.name}</h3>
              <p className="text-sm text-muted-foreground">{application.email}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Submitted {new Date(application.submittedAt).toLocaleDateString("en-BD", { dateStyle: "medium" })}
              </p>
            </div>
            <Button
              className="h-11"
              disabled={!!approving}
              onClick={() => approve(application)}
              aria-label={`Approve ${application.name}’s application`}
            >
              {approving === application.id ? "Approving…" : "Approve"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
